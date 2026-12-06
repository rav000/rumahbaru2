const target = UNDANGAN.mulai.getTime();
const kotak = document.getElementById("countdown");

function render() {
    const selisih = target - Date.now();

    if (selisih <= 0) {
        clearInterval(timer);
        kotak.innerHTML = "<h2>Waktu telah tiba!</h2>";
        return;
    }

    document.getElementById("hari").textContent  = Math.floor(selisih / (1000 * 60 * 60 * 24));
    document.getElementById("jam").textContent   = Math.floor((selisih / (1000 * 60 * 60)) % 24);
    document.getElementById("menit").textContent = Math.floor((selisih / (1000 * 60)) % 60);
    document.getElementById("detik").textContent = Math.floor((selisih / 1000) % 60);
}

const timer = setInterval(render, 1000);
render(); // tampil langsung, tidak nunggu 1 detik pertama
