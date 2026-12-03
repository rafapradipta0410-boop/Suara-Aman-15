import { MODE, login, logout, pantauMasuk, daftarLaporan, simpanLaporan } from './store.js';

var $ = function (s) { return document.querySelector(s); };
var TAHAP = ['Diterima', 'Sedang ditinjau', 'Dalam tindak lanjut', 'Selesai'];
var semua = [];

function el(tag, cls, txt) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt !== undefined) e.textContent = txt;
  return e;
}
function tgl(iso) {
  return new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

if (MODE === 'demo') $('#mode').hidden = false;

function tampilMasuk() { $('#masuk').hidden = false; $('#isi').hidden = true; }
function tampilIsi() { $('#masuk').hidden = true; $('#isi').hidden = false; muat(); }

function muat() {
  daftarLaporan().then(function (l) { semua = l; gambar(); })
    .catch(function () { $('#jumlah').textContent = 'Gagal memuat laporan. Pastikan kamu login sebagai guru BK.'; });
}

function gambar() {
  var f = $('#filter').value, box = $('#daftar');
  var l = semua.filter(function (d) { return f === '' || String(d.status) === f; });
  box.textContent = '';
  $('#jumlah').textContent = 'Menampilkan ' + l.length + ' dari ' + semua.length + ' laporan.';
  if (!l.length) { box.appendChild(el('p', '', 'Tidak ada laporan.')); return; }
  l.forEach(function (d) { box.appendChild(kartu(d)); });
}

function kartu(d) {
  var det = el('details', 'kartu');
  var sum = el('summary', '', d.kode + ' | ' + d.jenis + ' | ' + tgl(d.dibuat));
  var lencana = el('span', 'lencana', TAHAP[d.status]);
  sum.appendChild(lencana);
  det.appendChild(sum);

  var dl = el('dl');
  [
    ['Pelapor', d.anonim ? 'Anonim' : (d.nama || '-') + (d.kelas ? ' (' + d.kelas + ')' : '')],
    ['Peran', d.peran], ['Jenis', d.jenis],
    ['Tanggal kejadian', d.tanggal || '-'], ['Tempat', d.tempat || '-'],
    ['Kontak', d.kontak || '-'], ['Kronologi', d.kronologi]
  ].forEach(function (p) { dl.appendChild(el('dt', '', p[0])); dl.appendChild(el('dd', '', p[1])); });
  det.appendChild(dl);

  var isian = el('div', 'isian');
  var lS = el('label', '', 'Status ');
  var sel = el('select');
  TAHAP.forEach(function (t, i) { var o = el('option', '', t); o.value = i; if (i === d.status) o.selected = true; sel.appendChild(o); });
  lS.appendChild(sel);

  var lT = el('label', '', 'Pesan untuk pelapor (terlihat saat pelapor cek kode)');
  var tT = el('textarea'); tT.rows = 3; tT.maxLength = 1000; tT.value = d.tanggapan || ''; lT.appendChild(tT);

  var lC = el('label', '', 'Catatan internal guru BK (tidak terlihat pelapor)');
  var tC = el('textarea'); tC.rows = 3; tC.maxLength = 1000; tC.value = d.catatan || ''; lC.appendChild(tC);

  var simpan = el('button', 'tombol utama', 'Simpan'); simpan.type = 'button';
  var info = el('span', 'tanda');
  var baris = el('div', 'aksi rapat');
  baris.appendChild(simpan); baris.appendChild(info);

  simpan.addEventListener('click', function () {
    simpan.disabled = true; info.textContent = 'Menyimpan...';
    var p = { status: Number(sel.value), tanggapan: tT.value.trim(), catatan: tC.value.trim() };
    simpanLaporan(d.kode, p).then(function () {
      d.status = p.status; d.tanggapan = p.tanggapan; d.catatan = p.catatan;
      lencana.textContent = TAHAP[d.status]; info.textContent = 'Tersimpan.';
    }).catch(function () { info.textContent = 'Gagal menyimpan.'; })
      .then(function () { simpan.disabled = false; });
  });

  isian.appendChild(lS); isian.appendChild(lT); isian.appendChild(lC); isian.appendChild(baris);
  det.appendChild(isian);
  return det;
}

$('#formMasuk').addEventListener('submit', function (e) {
  e.preventDefault();
  var galat = $('#galat'); galat.hidden = true;
  login($('#user').value.trim(), $('#pass').value)
    .then(function () { $('#pass').value = ''; tampilIsi(); })
    .catch(function (err) { galat.textContent = err.message; galat.hidden = false; });
});
$('#filter').addEventListener('change', gambar);
$('#muat').addEventListener('click', muat);
$('#keluar').addEventListener('click', function () {
  logout().then(function () { semua = []; $('#daftar').textContent = ''; tampilMasuk(); });
});

pantauMasuk(tampilIsi, tampilMasuk);
