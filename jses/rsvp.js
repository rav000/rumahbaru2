// RSVP + Buku Tamu.
// - Kirim ke Firestore (koleksi "rsvp")
// - Ucapan langsung muncul di daftar dan disimpan di localStorage,
//   jadi tidak hilang saat halaman di-refresh (walau server gagal dijangkau)
import { db } from "./firebaseConfig.js";
import {
  collection, doc, setDoc, serverTimestamp, query, orderBy, limit, onSnapshot
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const form = document.getElementById("rsvp-form");
const pesan = document.getElementById("pesan");
const kirim = document.getElementById("kirim");
const jumlahWrap = document.getElementById("jumlah-wrap");
const inputNama = document.getElementById("nama");
const daftar = document.getElementById("buku-list");
const ringkas = document.getElementById("buku-ringkas");

const KUNCI = "rumahbaru:buku-tamu";

// ---------- util ----------
function tampilPesan(teks, tipe) {
  pesan.hidden = false;
  pesan.className = "pesan " + tipe;
  pesan.textContent = teks;
}

function bacaLokal() {
  try { return JSON.parse(localStorage.getItem(KUNCI)) || []; }
  catch { return []; }
}
function simpanLokal(arr) {
  try { localStorage.setItem(KUNCI, JSON.stringify(arr.slice(0, 50))); }
  catch (err) { console.warn("localStorage tidak tersedia:", err); }
}

const fmtTanggal = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });
function waktuRelatif(ms) {
  const m = Math.floor((Date.now() - ms) / 60000);
  if (m < 1) return "baru saja";
  if (m < 60) return `${m} menit lalu`;
  const j = Math.floor(m / 60);
  if (j < 24) return `${j} jam lalu`;
  const h = Math.floor(j / 24);
  return h < 7 ? `${h} hari lalu` : fmtTanggal.format(ms);
}

// ---------- isi nama otomatis dari link undangan ----------
function isiNamaTamu(nama) {
  if (nama && !inputNama.value) inputNama.value = nama;
}
isiNamaTamu(window.NAMA_TAMU);
document.addEventListener("tamu:siap", (e) => isiNamaTamu(e.detail.nama));

// ---------- buku tamu ----------
let dataRemote = null;          // null = belum / gagal terhubung
let sudahTampil = new Set();
let renderPertama = true;

function gabung() {
  const lokal = bacaLokal();
  const semua = new Map();
  (dataRemote || []).forEach((d) => semua.set(d.id, d));
  lokal.forEach((d) => { if (!semua.has(d.id)) semua.set(d.id, d); });
  return [...semua.values()]
    .filter((d) => d.ucapan)
    .sort((a, b) => b.waktu - a.waktu);
}

function render() {
  const items = gabung();
  ringkas.textContent = items.length
    ? `${items.length} ucapan dan doa dari tamu undangan:`
    : "Belum ada ucapan. Jadi yang pertama yuk!";

  daftar.replaceChildren(...items.map((d) => {
    const li = document.createElement("li");
    li.className = "buku-item";
    if (!renderPertama && !sudahTampil.has(d.id)) li.classList.add("baru");

    const av = document.createElement("div");
    av.className = "buku-avatar";
    av.setAttribute("aria-hidden", "true");
    av.textContent = (d.nama.trim()[0] || "?").toUpperCase();

    const isi = document.createElement("div");
    const kepala = document.createElement("div");
    kepala.className = "buku-kepala";
    const nama = document.createElement("span");
    nama.className = "buku-nama";
    nama.textContent = d.nama;
    const status = document.createElement("span");
    status.className = "buku-status" + (d.status === "tidak" ? " tidak" : "");
    status.textContent = d.status === "tidak" ? "Tidak hadir" : "Hadir";
    kepala.append(nama, status);

    const ucapan = document.createElement("p");
    ucapan.className = "buku-ucapan";
    ucapan.textContent = d.ucapan;
    const waktu = document.createElement("small");
    waktu.className = "buku-waktu";
    waktu.textContent = waktuRelatif(d.waktu);

    isi.append(kepala, ucapan, waktu);
    li.append(av, isi);
    return li;
  }));

  sudahTampil = new Set(items.map((d) => d.id));
  renderPertama = false;
}

// Dengarkan perubahan dari server (real-time). Kalau gagal (misal aturan
// Firestore melarang baca), tetap tampil dari localStorage.
onSnapshot(
  query(collection(db, "rsvp"), orderBy("waktu", "desc"), limit(100)),
  (snap) => {
    dataRemote = snap.docs.map((d) => {
      const x = d.data();
      return {
        id: d.id,
        nama: String(x.nama || ""),
        status: x.status,
        ucapan: String(x.ucapan || ""),
        // waktu masih null sesaat setelah kirim (menunggu server)
        waktu: x.waktu && x.waktu.toMillis ? x.waktu.toMillis() : Date.now()
      };
    });
    render();
  },
  (err) => {
    console.warn("Buku tamu: tidak bisa baca dari server, pakai data lokal.", err);
    dataRemote = null;
    render();
  }
);
render();
setInterval(render, 60000); // perbarui "x menit lalu"

// ---------- form ----------
form.addEventListener("change", () => {
  jumlahWrap.hidden = form.status.value === "tidak";
});

const batasWaktu = (p, ms) =>
  Promise.race([p, new Promise((_, tolak) => setTimeout(() => tolak(new Error("timeout")), ms))]);

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nama = inputNama.value.trim();
  const status = form.status.value;
  const ucapan = document.getElementById("ucapan").value.trim();
  if (!nama) return tampilPesan("Nama wajib diisi.", "err");
  if (!status) return tampilPesan("Pilih hadir atau tidak hadir dulu.", "err");

  kirim.disabled = true;
  const ref = doc(collection(db, "rsvp"));   // id dibuat dulu, supaya tidak dobel di daftar
  const jumlah = status === "hadir" ? parseInt(document.getElementById("jumlah").value, 10) : 0;

  // 1) simpan lokal + tampil langsung
  simpanLokal([{ id: ref.id, nama, status, ucapan, waktu: Date.now() }, ...bacaLokal()]);
  render();

  // 2) kirim ke server
  try {
    await batasWaktu(
      setDoc(ref, { nama, status, jumlah, ucapan, waktu: serverTimestamp() }),
      10000
    );
    tampilPesan("Terima kasih, RSVP Anda sudah tersimpan.", "ok");
  } catch (err) {
    console.error(err);
    tampilPesan(
      err.message === "timeout"
        ? "Koneksi lambat. RSVP tersimpan di perangkat ini dan akan dikirim saat koneksi pulih."
        : "RSVP belum terkirim ke server, tapi sudah tersimpan di perangkat ini. Coba lagi sebentar.",
      "err"
    );
  } finally {
    form.reset();
    isiNamaTamu(window.NAMA_TAMU);
    jumlahWrap.hidden = false;
    kirim.disabled = false;
  }
});
