// Nama tamu dinamis di cover.
//   ?to=Nama+Tamu  -> langsung pakai teks di URL
//   ?id=3          -> cari di data/data-tamu.csv berdasarkan kolom id
// Kalau dua-duanya ada, ?id= yang menang (data resmi dari daftar tamu).
(async function () {
  const el = document.getElementById("tamu");
  const params = new URLSearchParams(location.search);
  let nama = "";

  const id = (params.get("id") || "").trim();
  if (id) {
    try {
      const res = await fetch("data/data-tamu.csv", { cache: "no-store" });
      if (!res.ok) throw new Error(res.status);
      const { data } = Papa.parse(await res.text(), { header: true, skipEmptyLines: true });
      const baris = data.find((r) => String(r.id).trim() === id);
      if (baris) nama = (baris.nama_tamu || "").trim();
    } catch (err) {
      console.warn("Gagal baca data tamu:", err);
    }
  }
  if (!nama) nama = (params.get("to") || "").trim().slice(0, 80);

  if (nama) el.textContent = nama;   // textContent: aman dari injeksi HTML
  window.NAMA_TAMU = nama;           // dipakai form RSVP untuk isi otomatis
  document.dispatchEvent(new CustomEvent("tamu:siap", { detail: { nama } }));
})();
