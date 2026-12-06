// Galeri foto: grid + animasi saat digulir, tap untuk pratinjau besar,
// geser kanan/kiri (touch & mouse), tombol panah, keyboard (←/→/Esc).
(function () {
  const foto = UNDANGAN.foto;
  const grid = document.getElementById("galeri");

  // ---------- Grid + animasi muncul saat digulir ----------
  foto.forEach((f, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "foto";
    btn.style.setProperty("--tunda", (i % 3) * 120 + "ms"); // muncul bergantian
    btn.setAttribute("aria-label", `Buka foto ${i + 1}: ${f.alt}`);

    const img = document.createElement("img");
    img.src = f.src;
    img.alt = f.alt;
    img.loading = "lazy";
    img.decoding = "async";
    btn.appendChild(img);
    btn.addEventListener("click", () => buka(i, btn));
    grid.appendChild(btn);
  });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("tampil");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  grid.querySelectorAll(".foto").forEach((el) => io.observe(el));

  // ---------- Lightbox ----------
  const lb = document.getElementById("lightbox");
  const panggung = document.getElementById("lb-panggung");
  const track = document.getElementById("lb-track");
  const btnTutup = document.getElementById("lb-tutup");
  const btnPrev = document.getElementById("lb-prev");
  const btnNext = document.getElementById("lb-next");
  const hitung = document.getElementById("lb-hitung");
  const caption = document.getElementById("lb-caption");

  const slides = foto.map((f) => {
    const s = document.createElement("div");
    s.className = "lb-slide";
    const img = document.createElement("img");
    img.alt = f.alt;
    img.draggable = false;
    s.appendChild(img);
    track.appendChild(s);
    return img;
  });

  let idx = 0;
  let terbuka = false;
  let fokusSebelumnya = null;

  // Muat gambar slide aktif + tetangganya saja (hemat kuota)
  function muat(i) {
    [i - 1, i, i + 1].forEach((j) => {
      if (slides[j] && !slides[j].src) slides[j].src = foto[j].src;
    });
  }

  function tampil(i, animasi = true) {
    idx = Math.max(0, Math.min(foto.length - 1, i));
    muat(idx);
    track.classList.toggle("tanpa-transisi", !animasi);
    track.style.transform = `translate3d(${-idx * 100}%, 0, 0)`;
    hitung.textContent = `${idx + 1} / ${foto.length}`;
    caption.textContent = foto[idx].alt;
    btnPrev.disabled = idx === 0;
    btnNext.disabled = idx === foto.length - 1;
  }

  function buka(i, pemicu) {
    fokusSebelumnya = pemicu || document.activeElement;
    terbuka = true;
    lb.hidden = false;
    document.body.classList.add("lb-terbuka");
    tampil(i, false);
    btnTutup.focus();
    // tombol Back di HP menutup pratinjau, bukan keluar dari halaman
    history.pushState({ lightbox: true }, "");
  }

  function sembunyi() {
    if (!terbuka) return;
    terbuka = false;
    lb.hidden = true;
    document.body.classList.remove("lb-terbuka");
    if (fokusSebelumnya && fokusSebelumnya.focus) fokusSebelumnya.focus({ preventScroll: true });
  }

  function tutup() {
    if (history.state && history.state.lightbox) history.back(); // memicu popstate -> sembunyi
    else sembunyi();
  }
  window.addEventListener("popstate", sembunyi);

  btnTutup.addEventListener("click", tutup);
  btnPrev.addEventListener("click", () => tampil(idx - 1));
  btnNext.addEventListener("click", () => tampil(idx + 1));

  document.addEventListener("keydown", (e) => {
    if (!terbuka) return;
    if (e.key === "Escape") tutup();
    else if (e.key === "ArrowLeft") tampil(idx - 1);
    else if (e.key === "ArrowRight") tampil(idx + 1);
    else if (e.key === "Tab") {           // fokus tetap di dalam dialog
      const el = [btnTutup, btnPrev, btnNext].filter((b) => !b.disabled);
      const i = el.indexOf(document.activeElement);
      e.preventDefault();
      el[(i + (e.shiftKey ? -1 : 1) + el.length) % el.length].focus();
    }
  });

  // ---------- Geser (swipe) ----------
  let mulaiX = 0, mulaiY = 0, dx = 0, waktu = 0, aktif = false, bergeser = false;

  panggung.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    aktif = true; bergeser = false;
    mulaiX = e.clientX; mulaiY = e.clientY; dx = 0; waktu = performance.now();
    panggung.setPointerCapture(e.pointerId);
  });

  panggung.addEventListener("pointermove", (e) => {
    if (!aktif) return;
    dx = e.clientX - mulaiX;
    if (!bergeser && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - mulaiY)) {
      bergeser = true;
      panggung.classList.add("menggeser");
      track.classList.add("tanpa-transisi");
    }
    if (!bergeser) return;
    // di ujung galeri geseran dibuat "berat" supaya terasa mentok
    const mentok = (idx === 0 && dx > 0) || (idx === foto.length - 1 && dx < 0);
    const geser = mentok ? dx / 3 : dx;
    track.style.transform = `translate3d(calc(${-idx * 100}% + ${geser}px), 0, 0)`;
  });

  function selesai(e) {
    if (!aktif) return;
    aktif = false;
    panggung.classList.remove("menggeser");
    track.classList.remove("tanpa-transisi");
    if (bergeser) {
      const kecepatan = Math.abs(dx) / (performance.now() - waktu); // px/ms
      const jauh = Math.abs(dx) > panggung.clientWidth * 0.2 || kecepatan > 0.5;
      if (jauh && dx < 0) tampil(idx + 1);
      else if (jauh && dx > 0) tampil(idx - 1);
      else tampil(idx);
    } else if (e && e.type === "pointerup") {
      // tap di area gelap (bukan di foto) -> tutup
      if (!kenaFoto(e)) tutup();
    }
  }
  function kenaFoto(e) {
    const r = slides[idx].getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  }
  panggung.addEventListener("pointerup", selesai);
  panggung.addEventListener("pointercancel", selesai);
})();
