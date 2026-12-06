// Musik latar: mulai otomatis saat "Buka Undangan" diklik (gesture user,
// jadi lolos aturan autoplay browser) + tombol melayang untuk play/pause.
(function () {
  const tombol = document.getElementById("musik-toggle");
  const audio = new Audio(UNDANGAN.musik);
  audio.loop = true;
  audio.volume = 0.6;
  audio.preload = "auto";

  let jedaOtomatis = false; // true kalau dijeda karena tab disembunyikan

  function setTampilan() {
    const main = !audio.paused;
    tombol.classList.toggle("mati", !main);
    tombol.setAttribute("aria-label", main ? "Matikan musik" : "Nyalakan musik");
    tombol.setAttribute("aria-pressed", String(main));
  }

  function putar() {
    return audio.play().catch((err) => console.warn("Musik tidak bisa diputar:", err));
  }

  tombol.addEventListener("click", () => {
    jedaOtomatis = false;
    if (audio.paused) putar(); else audio.pause();
  });
  audio.addEventListener("play", setTampilan);
  audio.addEventListener("pause", setTampilan);

  document.addEventListener("undangan:buka", () => {
    tombol.hidden = false;
    setTampilan();
    putar();
  }, { once: true });

  // Hemat baterai / sopan: jeda saat pindah tab atau layar mati, lanjut saat kembali
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !audio.paused) { jedaOtomatis = true; audio.pause(); }
    else if (!document.hidden && jedaOtomatis) { jedaOtomatis = false; putar(); }
  });
})();
