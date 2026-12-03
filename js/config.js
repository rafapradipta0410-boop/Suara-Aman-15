// MODE PERCOBAAN: biarkan firebaseConfig kosong. Laporan hanya tersimpan di browser yang dipakai.
// MODE ASLI: isi firebaseConfig dari proyek Firebase kamu (lihat README.md).
export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  appId: ''
};

// Username admin = bagian depan email di Firebase: gurumolaz15@aduan.smpn15.id
export const EMAIL_DOMAIN = 'aduan.smpn15.id';

// Login mode percobaan. Password TIDAK ditulis di sini, hanya sidik jarinya (PBKDF2).
export const DEMO_ADMIN = {
  username: 'GuruMolaz15',
  salt: '89573f025fdceccc9ee5a6ec479a6839',
  hash: '00b6f32f8f506fea7b4848795b17924be704ecb4ee46625762dd3442eaecef05',
  iter: 100000
};
