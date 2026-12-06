// 1) Hero: pecah judul jadi huruf, lalu naik satu per satu
  const judul = document.getElementById("judul");
  const teks = judul.textContent;
  judul.setAttribute("aria-label", teks);
  judul.innerHTML = "";
  // pecah per KATA dulu, baru per huruf, supaya baris hanya putus di antara kata
  let n = 0;
  teks.split(" ").forEach((kata, i, arr) => {
    const wrap = document.createElement("span");
    wrap.className = "kata";
    wrap.setAttribute("aria-hidden", "true");
    [...kata].forEach((c) => {
      const span = document.createElement("span");
      span.className = "ch";
      span.textContent = c;
      span.style.transitionDelay = (n++ * 60) + "ms";
      wrap.appendChild(span);
    });
    judul.appendChild(wrap);
    if (i < arr.length - 1) judul.appendChild(document.createTextNode(" ")); // spasi asli = titik putus baris
  });
  requestAnimationFrame(() => {
    judul.classList.add("ready");
    document.getElementById("lead").classList.add("ready");
    document.getElementById("cta").classList.add("ready");
    document.getElementById("penerima").classList.add("ready");
  });

  // 2) Card: muncul saat masuk layar, angka menghitung naik
  function hitungNaik(el) {
    const target = +el.dataset.count;
    const durasi = 1200;
    const mulai = performance.now();
    (function tick(now) {
      const p = Math.min((now - mulai) / durasi, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(mulai);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("show");
      const angka = e.target.querySelector("[data-count]");
      if (angka) hitungNaik(angka);
      observer.unobserve(e.target);
    });
  }, { threshold: 0.2 });

  // Kartu baru diamati setelah cover dibuka, supaya animasi munculnya kelihatan
  document.addEventListener("undangan:buka", () => {
    document.querySelectorAll(".card").forEach((c) => observer.observe(c));
  }, { once: true });