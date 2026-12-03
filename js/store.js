import { firebaseConfig, EMAIL_DOMAIN, DEMO_ADMIN } from './config.js';

export const MODE = firebaseConfig.apiKey ? 'firebase' : 'demo';
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
const KEY = 'suara_aman_laporan';
const SES = 'suara_aman_admin';
const huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function buatKode() {
  var b = new Uint8Array(6), k = 'SA-';
  crypto.getRandomValues(b);
  for (var i = 0; i < 6; i++) k += huruf[b[i] % 32];
  return k;
}

// ---------- mode percobaan (localStorage) ----------
function lokalBaca() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
function lokalTulis(l) { localStorage.setItem(KEY, JSON.stringify(l)); }
async function turunan(pass, saltHex, iter) {
  var key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  var salt = Uint8Array.from(saltHex.match(/.{2}/g).map(function (h) { return parseInt(h, 16); }));
  var bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: iter }, key, 256);
  return Array.from(new Uint8Array(bits)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
}

// ---------- mode asli (Firebase) ----------
var fb;
async function firebase() {
  if (fb) return fb;
  var m = await Promise.all([import(FB + 'firebase-app.js'), import(FB + 'firebase-auth.js'), import(FB + 'firebase-firestore.js')]);
  var app = m[0].initializeApp(firebaseConfig);
  fb = { au: m[1], fs: m[2], A: m[1].getAuth(app), db: m[2].getFirestore(app) };
  return fb;
}

export async function kirimLaporan(d) {
  var kode = buatKode(), waktu = new Date().toISOString();
  var lap = {
    kode: kode, anonim: !!d.anonim, nama: d.anonim ? '' : d.nama.trim().slice(0, 80), kelas: d.anonim ? '' : d.kelas.trim().slice(0, 10),
    peran: d.peran, jenis: d.jenis, tanggal: d.tanggal || '', tempat: d.tempat.trim().slice(0, 120),
    kronologi: d.kronologi.trim().slice(0, 1000), kontak: d.kontak.trim().slice(0, 80),
    status: 0, tanggapan: '', catatan: '', dibuat: waktu
  };
  if (MODE === 'demo') { var l = lokalBaca(); l.push(lap); lokalTulis(l); return kode; }
  var f = await firebase();
  var b = f.fs.writeBatch(f.db);
  b.set(f.fs.doc(f.db, 'laporan', kode), lap);
  b.set(f.fs.doc(f.db, 'status', kode), { kode: kode, jenis: lap.jenis, dibuat: waktu, status: 0, tanggapan: '' });
  await b.commit();
  return kode;
}

export async function cekStatus(kode) {
  if (MODE === 'demo') {
    var d = lokalBaca().find(function (x) { return x.kode === kode; });
    return d ? { kode: d.kode, jenis: d.jenis, dibuat: d.dibuat, status: d.status, tanggapan: d.tanggapan } : null;
  }
  var f = await firebase();
  var s = await f.fs.getDoc(f.fs.doc(f.db, 'status', kode));
  return s.exists() ? s.data() : null;
}

export async function login(username, password) {
  var salah = new Error('Username atau password salah.');
  if (MODE === 'demo') {
    var h = await turunan(password, DEMO_ADMIN.salt, DEMO_ADMIN.iter);
    if (username !== DEMO_ADMIN.username || h !== DEMO_ADMIN.hash) throw salah;
    sessionStorage.setItem(SES, '1');
    return;
  }
  var f = await firebase();
  try { await f.au.signInWithEmailAndPassword(f.A, username.toLowerCase() + '@' + EMAIL_DOMAIN, password); }
  catch (e) { throw salah; }
}

export async function logout() {
  if (MODE === 'demo') { sessionStorage.removeItem(SES); return; }
  var f = await firebase(); await f.au.signOut(f.A);
}

export async function pantauMasuk(masuk, keluar) {
  if (MODE === 'demo') { (sessionStorage.getItem(SES) ? masuk : keluar)(); return; }
  var f = await firebase();
  f.au.onAuthStateChanged(f.A, function (u) { (u ? masuk : keluar)(); });
}

export async function daftarLaporan() {
  if (MODE === 'demo') return lokalBaca().slice().reverse();
  var f = await firebase();
  var s = await f.fs.getDocs(f.fs.collection(f.db, 'laporan'));
  return s.docs.map(function (x) { return x.data(); }).sort(function (a, b) { return a.dibuat < b.dibuat ? 1 : -1; });
}

export async function simpanLaporan(kode, p) {
  if (MODE === 'demo') {
    var l = lokalBaca(), d = l.find(function (x) { return x.kode === kode; });
    if (d) { d.status = p.status; d.tanggapan = p.tanggapan; d.catatan = p.catatan; lokalTulis(l); }
    return;
  }
  var f = await firebase();
  var b = f.fs.writeBatch(f.db);
  b.update(f.fs.doc(f.db, 'laporan', kode), { status: p.status, tanggapan: p.tanggapan, catatan: p.catatan });
  b.update(f.fs.doc(f.db, 'status', kode), { status: p.status, tanggapan: p.tanggapan });
  await b.commit();
}
