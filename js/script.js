// ============================================================
// KALKULATOR WEB - script.js
// Pola utama: ubah state -> simpan -> perbarui tampilan
// ============================================================

// 1. Ambil elemen HTML (sekali saja di awal)
const layarEkspresi = document.querySelector("#layar-ekspresi");
const layarUtama = document.querySelector("#layar-utama");
const tombolGrid = document.querySelector("#tombol-grid");
const daftarRiwayat = document.querySelector("#daftar-riwayat");
const btnHapusRiwayat = document.querySelector("#btn-hapus-riwayat");

// 2. State (data) kalkulator
const BATAS_DIGIT = 15;
const BATAS_RIWAYAT = 30;
const KUNCI_RIWAYAT = "riwayatKalkulator";

let angkaSekarang = "0";    // angka yang sedang diketik (string)
let angkaSebelumnya = "";   // angka pertama sebelum operator
let operator = null;        // "+", "-", "*", "/" atau null
let resetLayar = false;     // true = ketikan berikutnya memulai angka baru
let riwayat = [];

try {
    riwayat = JSON.parse(localStorage.getItem(KUNCI_RIWAYAT)) || [];
} catch (e) {
    riwayat = [];
}

// 3. Fungsi pembantu tampilan & penyimpanan
function simbolOperator(op) {
    if (op === "*") return "×";
    if (op === "/") return "÷";
    if (op === "-") return "−";
    return op;
}

function rapikanAngka(angka) {
    return Math.round(angka * 1e10) / 1e10;
}

function perbaruiLayar() {
    layarUtama.textContent = angkaSekarang;
    layarUtama.classList.toggle("error", angkaSekarang === "Error");

if (operator !== null && angkaSebelumnya !== "") {
    layarEkspresi.textContent = `${angkaSebelumnya} ${simbolOperator(operator)}`;
} else {
    layarEkspresi.textContent = "";
}

// Tandai tombol operator yang sedang aktif
document.querySelectorAll(".btn.operator").forEach(function (btn) {
    btn.classList.toggle("aktif", btn.dataset.operator === operator && resetLayar);
  });
}

function simpanRiwayat() {
    try {
        localStorage.setItem(KUNCI_RIWAYAT, JSON.stringify(riwayat));
    } catch (e) {
        console.error("Gagal menyimpan riwayat:", e);
    }
}

function tampilkanRiwayat() {
    daftarRiwayat.innerHTML = "";
    if (riwayat.length === 0) {
    const kosong = document.createElement("li");
    kosong.textContent = "Belum ada riwayat perhitungan.";
    kosong.className = "kosong";
    daftarRiwayat.append(kosong);
    return;
}

riwayat.forEach(function (item) {
    const li = document.createElement("li");
    li.className = "riwayat-item";
    li.tabIndex = 0;
    li.title = "Klik untuk memakai hasil ini";

    const ekspresi = document.createElement("span");
    ekspresi.className = "ekspresi-riwayat";
    ekspresi.textContent = item.ekspresi;
    
    const hasil = document.createElement("span");
    hasil.className = "hasil-riwayat";
    hasil.textContent = item.hasil;

    li.append(ekspresi, hasil);

    function pakaiHasil() {
        angkaSekarang = item.hasil;
        angkaSebelumnya = "";
        operator = null;
        resetLayar = true;
        perbaruiLayar();
    }
    li.addEventListener("click", pakaiHasil);
    li.addEventListener("keydown", function (event) {
        if (event.key === "Enter") pakaiHasil();
    });

    daftarRiwayat.append(li);
  });
}

// 4. Fungsi logika kalkulator
function hitungDua(a, b, op) {
    switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? null : a / b; // null = error
    default: return null;
  }
}

function ketikAngka(digit) {
    if (angkaSekarang === "Error") clearSemua();
    if (resetLayar) {
        angkaSekarang = "0";
        resetLayar = false;
    }
    const jumlahDigit = angkaSekarang.replace(/[-.]/g, "").length;
    if (jumlahDigit >= BATAS_DIGIT) return;

    if (angkaSekarang === "0") {
        angkaSekarang = digit;
    } else if (angkaSekarang === "-0") {
        angkaSekarang = "-" + digit;
    } else {
        angkaSekarang += digit;
    }
  }
  function tambahTitik() {
    if (angkaSekarang === "Error") clearSemua();
    if (resetLayar) {
        angkaSekarang = "0";
        resetLayar = false;
    }
    if (angkaSekarang.includes(".")) return; // tolak titik kedua
    angkaSekarang += ".";
}

function tampilkanError() {
    angkaSekarang = "Error";
    angkaSebelumnya = "";
    operator = null;
    resetLayar = true;
}

function pilihOperator(op) {
    if (angkaSekarang === "Error") return;

// Ganti operator jika pengguna menekan operator dua kali berturut-turut
if (operator !== null && resetLayar) {
    operator = op;
    return;
}

// Perhitungan berantai: selesaikan dulu operasi sebelumnya
if (operator !== null) {
    const hasil = hitungDua(
    parseFloat(angkaSebelumnya),
    parseFloat(angkaSekarang),
    operator
);
if (hasil === null) {
    tampilkanError();
    return;
    }
    angkaSekarang = String(rapikanAngka(hasil));
  }

  angkaSebelumnya = angkaSekarang;
  operator = op;
  resetLayar = true;
}

function hitung() {
  if (operator === null || resetLayar || angkaSekarang === "Error") return;

  const a = parseFloat(angkaSebelumnya);
  const b = parseFloat(angkaSekarang);
  const hasil = hitungDua(a, b, operator);

  if (hasil === null) {
    tampilkanError();
    return;
  }

  const hasilRapi = String(rapikanAngka(hasil));
  const ekspresi = `${angkaSebelumnya} ${simbolOperator(operator)} ${angkaSekarang}`;

  riwayat.unshift({ ekspresi: ekspresi, hasil: hasilRapi }); // terbaru di atas
  if (riwayat.length > BATAS_RIWAYAT) riwayat.pop();
  simpanRiwayat();
  tampilkanRiwayat();

  angkaSekarang = hasilRapi;
  angkaSebelumnya = "";
  operator = null;
  resetLayar = true;
}

function persen() {
  if (angkaSekarang === "Error") return;
  angkaSekarang = String(rapikanAngka(parseFloat(angkaSekarang) / 100));
  resetLayar = true;
}

function hapusSatu() {
  if (resetLayar) return; // jangan edit hasil akhir atau angka dari riwayat
  const sisa = angkaSekarang.length;
  if (angkaSekarang === "Error" || sisa <= 1 || (sisa === 2 && angkaSekarang[0] === "-")) {
    angkaSekarang = "0";
    return;
  }
  angkaSekarang = angkaSekarang.slice(0, -1);
}

function clearSemua() {
  angkaSekarang = "0";
  angkaSebelumnya = "";
  operator = null;
  resetLayar = false;
}

// 5. Event klik tombol (event delegation: 1 listener untuk semua tombol)
tombolGrid.addEventListener("click", function (event) {
  const tombol = event.target.closest("button");
  if (!tombol) return;

  if (tombol.dataset.angka !== undefined) {
    ketikAngka(tombol.dataset.angka);
  } else if (tombol.dataset.operator) {
    pilihOperator(tombol.dataset.operator);
  } else {
    switch (tombol.dataset.aksi) {
      case "clear": clearSemua(); break;
      case "hapus": hapusSatu(); break;
      case "persen": persen(); break;
      case "desimal": tambahTitik(); break;
      case "hitung": hitung(); break;
    }
  }
  perbaruiLayar();
});


// 6. Tombol Hapus Riwayat dan dukungan keyboard
btnHapusRiwayat.addEventListener("click", function () {
  riwayat = [];
  simpanRiwayat();
  tampilkanRiwayat();
});

document.addEventListener("keydown", function (event) {
  // Biarkan item riwayat menangani Enter sendiri
  if (event.target.closest && event.target.closest(".riwayat-item")) return;

  const key = event.key;
  let ditangani = true;

  if (key >= "0" && key <= "9") {
    ketikAngka(key);
  } else if (key === "." || key === ",") {
    tambahTitik();
  } else if (["+", "-", "*", "/"].includes(key)) {
    pilihOperator(key);
  } else if (key === "%") {
    persen();
  } else if (key === "Enter" || key === "=") {
    hitung();
  } else if (key === "Backspace") {
    hapusSatu();
  } else if (key === "Escape") {
    clearSemua();
  } else {
    ditangani = false;
  }

  if (ditangani) {
  event.preventDefault(); // cegah "/" membuka quick-find & Enter menekan tombol fokus
  perbaruiLayar();

  }
});

// 7. Tampilan awal
perbaruiLayar();
tampilkanRiwayat();