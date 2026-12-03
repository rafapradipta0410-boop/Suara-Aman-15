import { MODE, kirimLaporan, cekStatus } from './store.js';

var $ = function (s) { return document.querySelector(s); };
var TAHAP = ['Diterima', 'Sedang ditinjau', 'Dalam tindak lanjut', 'Selesai'];
function buat(tag, cls, txt) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt !== undefined) e.textContent = txt;
  return e;
}

if (MODE === 'demo') $('#mode').hidden = false;

var anon = $('#anon'), nama = $('#nama'), kelas = $('#kelas');
anon.addEventListener('change', function () {
  nama.disabled = kelas.disabled = anon.checked;
  if (anon.checked) { nama.value = ''; kelas.value = ''; }
});

var kron = $('#kronologi'), hitung = $('#hitung');
kron.addEventListener('input', function () { hitung.textContent = kron.value.length; });

var form = $('#form'), pesan = $('#pesan'), hasil = $('#hasil');
function tampilPesan(t) { pesan.textContent = t; pesan.hidden = false; }

form.addEventListener('submit', function (e) {
  e.preventDefault();
  var jenis = form.querySelector('input[name=jenis]:checked');
  if (!$('#peran').value) return tampilPesan('Pilih dulu: kamu korban, saksi, atau orang tua.');
  if (!jenis) return tampilPesan('Pilih jenis bullying yang terjadi.');
  if (kron.value.trim().length < 20) return tampilPesan('Ceritakan minimal 20 huruf agar guru BK paham.');
  if (!$('#setuju').checked) return tampilPesan('Centang pernyataan bahwa isi laporan benar.');
  pesan.hidden = true;

  var tombol = form.querySelector('button[type=submit]');
  tombol.disabled = true;
  kirimLaporan({
    anonim: anon.checked, nama: nama.value, kelas: kelas.value, peran: $('#peran').value, jenis: jenis.value,
    tanggal: $('#tanggal').value, tempat: $('#tempat').value, kronologi: kron.value, kontak: $('#kontak').value
  }).then(function (kode) {
    $('#kode').textContent = kode;
    if (MODE === 'demo') hasil.querySelector('h3').textContent = 'Laporan tersimpan di browser ini (mode percobaan)';
    form.hidden = true; hasil.hidden = false; hasil.focus();
  }).catch(function () {
    tampilPesan('Laporan gagal dikirim. Coba lagi, atau datang langsung ke Ruang BK.');
  }).then(function () { tombol.disabled = false; });
});

$('#salin').addEventListener('click', function () {
  var btn = this;
  if (navigator.clipboard) navigator.clipboard.writeText($('#kode').textContent).then(function () {
    btn.textContent = 'Kode tersalin'; setTimeout(function () { btn.textContent = 'Salin kode'; }, 1800);
  });
});
$('#lagi').addEventListener('click', function () {
  form.reset(); nama.disabled = kelas.disabled = false; hitung.textContent = '0';
  hasil.hidden = true; form.hidden = false; form.scrollIntoView();
});

var box = $('#statusHasil');
$('#cek').addEventListener('submit', function (e) {
  e.preventDefault();
  var k = $('#cekKode').value.trim().toUpperCase();
  box.hidden = false; box.textContent = '';
  if (!/^SA-[A-HJ-NP-Z2-9]{6}$/.test(k)) { box.textContent = 'Kode tidak valid. Contoh kode: SA-7K3M9X'; return; }
  cekStatus(k).then(function (d) {
    if (!d) { box.appendChild(buat('strong', '', 'Kode tidak ditemukan.')); return; }
    box.appendChild(buat('h3', '', d.kode));
    box.appendChild(buat('p', '', 'Jenis: ' + d.jenis + '. Dikirim ' +
      new Date(d.dibuat).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) + '.'));
    var ul = buat('ul', 'langkah');
    TAHAP.forEach(function (t, i) { ul.appendChild(buat('li', i <= d.status ? 'on' : '', t)); });
    box.appendChild(ul);
    if (d.tanggapan) {
      box.appendChild(buat('p', '', 'Pesan dari guru BK:'));
      box.appendChild(buat('div', 'balasan', d.tanggapan));
    }
  }).catch(function () { box.appendChild(buat('strong', '', 'Gagal memeriksa status. Coba lagi nanti.')); });
});
