// Semua data acara ada di sini. Cukup edit file ini, tidak perlu ubah HTML.
// (Script biasa, bukan module, supaya bisa dibaca semua file JS lain.)
window.UNDANGAN = {
  judul: "Syukuran Rumah Baru",

  // Waktu acara (zona WIB). TODO: samakan jam dengan jadwal asli.
  tanggal: "2027-01-01",
  jamMulai: "10:00",
  jamSelesai: "13:00",
  zona: "+07:00",

  // Lokasi
  lokasiNama: "Rumah Baru",
  alamat: "Jl. Magnolia VI No.6, Jelupang, Kec. Serpong Utara, Kota Tangerang Selatan, Banten 15323",
  mapsUrl: "https://maps.app.goo.gl/Pdn6JrJMCar3q6LP8?g_st=ic",

  // Amplop digital. Kartu rekening cuma muncul kalau diisi.
  // Contoh: { bank: "BCA", nomor: "1234567890", atasNama: "Nama Pemilik" }
  rekening: [],
  alamatKado: "Jl. Magnolia VI No.6, Jelupang, Kec. Serpong Utara, Kota Tangerang Selatan, Banten 15323",

  // Musik latar (ganti file ini dengan lagu pilihanmu, nama tetap musik.mp3)
  musik: "audio/musik.mp3",

  // Galeri (minimal 4). Tambah/ganti file di folder images/ lalu daftarkan di sini.
  foto: [
    { src: "images/rumah1.jpg", alt: "Tampak depan rumah" },
    { src: "images/rumah2.jpg", alt: "Fasad dan jendela rumah" },
    { src: "images/rumah3.jpg", alt: "Sisi samping dengan pohon" },
    { src: "images/rumah4.jpg", alt: "Area masuk rumah" }
  ]
};

// Penanda waktu acara dalam ms, dipakai countdown & kalender
window.UNDANGAN.mulai = new Date(
  `${UNDANGAN.tanggal}T${UNDANGAN.jamMulai}:00${UNDANGAN.zona}`
);
window.UNDANGAN.selesai = new Date(
  `${UNDANGAN.tanggal}T${UNDANGAN.jamSelesai}:00${UNDANGAN.zona}`
);
