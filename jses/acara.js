// Informasi acara (diisi dari config) + tombol "Simpan ke Kalender".
(function () {
  const U = UNDANGAN;
  const fmtTanggal = new Intl.DateTimeFormat("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta"
  });

  document.getElementById("info-tanggal").textContent = fmtTanggal.format(U.mulai);
  document.getElementById("info-jam").textContent =
    `${U.jamMulai.replace(":", ".")} – ${U.jamSelesai.replace(":", ".")} WIB`;
  document.getElementById("info-tempat").textContent = U.lokasiNama;

  // Format kalender: waktu UTC, contoh 20270101T030000Z
  const utc = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const deskripsi = `Undangan ${U.judul}. Tanpa mengurangi rasa hormat, mohon konfirmasi kehadiran lewat undangan.`;

  // 1) Google Calendar
  const gcal = new URL("https://calendar.google.com/calendar/render");
  gcal.search = new URLSearchParams({
    action: "TEMPLATE",
    text: U.judul,
    dates: `${utc(U.mulai)}/${utc(U.selesai)}`,
    details: deskripsi,
    location: U.alamat
  }).toString();
  document.getElementById("btn-gcal").href = gcal.toString();

  // 2) File .ics (Apple Calendar, Outlook, dll)
  const esc = (t) => t.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  document.getElementById("btn-ics").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Undangan Rumah Baru//ID",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${utc(U.mulai)}-rumahbaru@undangan`,
      `DTSTAMP:${utc(new Date())}`,
      `DTSTART:${utc(U.mulai)}`,
      `DTEND:${utc(U.selesai)}`,
      `SUMMARY:${esc(U.judul)}`,
      `LOCATION:${esc(U.alamat)}`,
      `DESCRIPTION:${esc(deskripsi)}`,
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc("Besok: " + U.judul)}`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "syukuran-rumah-baru.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
})();
