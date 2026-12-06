// Cover: layar terkunci sampai "Buka Undangan" diklik.
const cover = document.getElementById("cover");
document.body.classList.add("terkunci");

document.getElementById("cta").addEventListener("click", () => {
  document.body.classList.remove("terkunci");
  cover.classList.add("buka");
  window.scrollTo(0, 0);

  // Kabari file lain (musik, animasi kartu) bahwa undangan sudah dibuka
  document.dispatchEvent(new CustomEvent("undangan:buka"));

  // Lepas cover dari layout setelah transisi selesai (timeout = cadangan)
  const lepas = () => { cover.hidden = true; };
  cover.addEventListener("transitionend", (e) => {
    if (e.target === cover && e.propertyName === "transform") lepas();
  });
  setTimeout(lepas, 1300);
}, { once: true });
