// Lokasi (peta + arah) dan Amplop Digital (salin ke clipboard + toast).
(function () {
  const U = UNDANGAN;

  // ---- Peta: embed Google Maps tanpa API key (pakai teks alamat)
  document.getElementById("peta-embed").src =
    "https://www.google.com/maps?q=" + encodeURIComponent(U.alamat) + "&output=embed";
  document.getElementById("alamat-teks").textContent = U.alamat;
  document.getElementById("btn-arah").href = U.mapsUrl;

  // ---- Toast
  const toast = document.getElementById("toast");
  let timerToast;
  function tampilToast(teks, galat) {
    clearTimeout(timerToast);
    toast.textContent = teks;
    toast.className = "toast" + (galat ? " err" : "");
    toast.hidden = false;
    timerToast = setTimeout(() => {
      toast.classList.add("keluar");
      timerToast = setTimeout(() => { toast.hidden = true; }, 260);
    }, 2200);
  }

  // ---- Salin: Clipboard API, cadangan execCommand (HTTP / browser lama)
  async function salin(teks) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(teks);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = teks;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, teks.length);
    const ok = document.execCommand("copy");
    ta.remove();
    if (!ok) throw new Error("copy gagal");
  }

  function pasangSalin(tombol, teks, label) {
    tombol.addEventListener("click", async () => {
      try {
        await salin(teks);
        tampilToast(`${label} berhasil disalin ✓`);
      } catch (err) {
        console.error(err);
        tampilToast("Gagal menyalin, silakan salin manual.", true);
      }
    });
  }

  // ---- Amplop: alamat kado
  document.getElementById("kado-teks").textContent = U.alamatKado;
  pasangSalin(document.getElementById("btn-salin-alamat"), U.alamatKado, "Alamat");

  // ---- Amplop: rekening (kartu hanya dibuat kalau config.rekening diisi)
  const daftar = document.getElementById("amplop-list");
  U.rekening.forEach((r) => {
    const kartu = document.createElement("div");
    kartu.className = "amplop-item";

    const kecil = document.createElement("small");
    kecil.textContent = r.bank;
    const nomor = document.createElement("strong");
    nomor.textContent = r.nomor;
    const nama = document.createElement("span");
    nama.textContent = "a.n. " + r.atasNama;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-kecil garis";
    btn.textContent = "Salin Nomor Rekening";

    kartu.append(kecil, nomor, nama, btn);
    daftar.prepend(kartu);
    pasangSalin(btn, r.nomor, "Nomor rekening");
  });
})();
