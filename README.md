# Suara Aman - Aduan Bullying SMPN 15 Semarang (GitHub Pages)

## Uji di komputer
    python3 -m http.server 8000
lalu buka http://localhost:8000 (jangan buka index.html langsung, modul JS butuh server).

## Mode percobaan (bawaan)
Tanpa pengaturan apa pun website sudah jalan, termasuk login di admin.html.
Tetapi laporan hanya tersimpan di browser yang dipakai, jadi guru BK TIDAK menerima
laporan siswa lain. Cocok untuk demo atau tugas, belum untuk dipakai sungguhan.

## Mode asli (Firebase gratis, laporan sampai ke guru BK)
1. console.firebase.google.com -> Add project.
2. Build -> Authentication -> Get started -> Sign-in method -> Email/Password -> Enable.
   Di tab Users -> Add user: email gurumolaz15@aduan.smpn15.id dan password pilihanmu.
3. Build -> Firestore Database -> Create database (production mode).
   Tab Rules -> tempel seluruh isi firestore.rules -> Publish.
4. Project settings -> Your apps -> Web (</>) -> salin apiKey, authDomain, projectId, appId
   ke js/config.js (bagian firebaseConfig).
5. Authentication -> Settings -> User actions: matikan "Enable create (sign-up)" bila ada.
6. Login di admin.html dengan username GuruMolaz15 dan password dari langkah 2.

## GitHub Pages
Repo -> Settings -> Pages -> Source: Deploy from a branch -> main / (root).
