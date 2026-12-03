# BIKIN Rumah — Kantor Online Muse (Versi Android / APK)

**BIKIN Rumah** adalah aplikasi Android untuk **kantor online Muse**:
tiap akun Muse jadi **satu karyawan**, bisa saling chat, punya tugas
masing-masing, dan setor **Laporan Khusus**. Nama aplikasi: **BIKIN Rumah**
(dari doa user semoga cepat punya rumah beneran).

> ⚠️ **BIKIN Rumah adalah aplikasi pihak ketiga, bukan resmi.**
> Tidak berafiliasi, tidak didukung, dan tidak disetujui oleh Meta atau
> Muse. Muse **tidak punya API publik resmi**, jadi aplikasi ini
> **tidak** memanggil API Muse apa pun. Satu-satunya “koneksi” ke Muse
> adalah halaman web resmi `https://muse.ai` yang dibuka sendiri oleh
> pengguna di dalam aplikasi (WebView).

---

## 0. Yang bisa langsung dipakai HARI INI (tanpa build APK)

Kalau APK belum sempat di-build, ada **dua jalan yang langsung bisa
dipakai** — jangan sampai user berakhir tanpa aplikasi:

### A. PWA — Install dari browser HP (paling cepat)
Folder `www/` di project ini adalah aplikasi web mobile-first yang
sama persis (tema Neo-Brutalist Dark Tech, bottom nav 5 tab, semua
fitur). Cara pakai:
1. Hosting folder `www/` di mana saja yang HTTPS (mis. GitHub Pages,
   Netlify Drop, atau server sendiri). Atau buka prototipe web
   “BIKIN Rumah” yang sudah ada di Muse.
2. Di HP Android, buka alamatnya di **Chrome → titik tiga → “Tambahkan
   ke Layar Utama” / “Install aplikasi”**.
3. Ikon BIKIN Rumah muncul di home screen dan dibuka full-screen
   seperti aplikasi. Data tersimpan lokal di HP (localStorage).
4. Batasan PWA: **login Muse di PWA dibuka di tab browser biasa**
   (bukan WebView terisolasi per karyawan seperti di APK) — jadi
   untuk login multi-akun yang rapi, tetap pakai APK (bagian 3).

### B. APK debug — build dari project ini
APK **belum berhasil di-build di VM Linux ini** (Gradle daemon mentok —
lihat `STATUS_VALIDASI.md` untuk rincian jujurnya). Tapi project ini
sudah **lengkap dan siap build**, ada 3 jalan untuk dapat APK-nya
(lihat §3, diurutkan dari yang paling gampang):

1. **GitHub Actions (cloud, GRATIS, tanpa instal apa-apa)** — push
   project ini ke GitHub, workflow `.github/workflows/build-apk.yml`
   otomatis build APK dan APK-nya tinggal di-download. ← **paling
   disarankan.**
2. **Android Studio di PC** — buka folder `android/`, klik Build APK.
3. **Script `build-apk.sh` di Linux** — kalau PC/VM-nya bisa jalanin
   Gradle dengan normal.

---

## 1. Apa yang sudah jalan di v0.1.0 (Android)

| Fitur | Status |
|---|---|
| Tampilan Android mobile-first, tema **Neo-Brutalist Dark Tech** (navy #080D1A, putih, hot pink #FF5680, cyan #00CED8, lime #C6FF00), bottom navigation 5 tab (Beranda, Tugas, Obrolan, Laporan, Kantor), FAB + | ✅ Jalan |
| 5 karyawan awal: **Abi** (Pinterest, target 3 pin/hari), **Mala** (Threads, target 5 postingan/hari lengkap link), **Fakhira** (Produksi YT), **Mecca** (Upload & Jadwal YT/TikTok), **Gema** (Lab Umum) | ✅ Jalan |
| Tambah karyawan tanpa batas, edit nama / peran / platform / karakter / warna / status / catatan | ✅ Jalan |
| Tugas per karyawan: tambah, ubah status Belum mulai → Dikerjakan → Selesai, hapus | ✅ Jalan |
| Target harian: Abi **3 pin/hari**, Mala **5 postingan/hari** — panel “Target hari ini” + progress bar + tombol +1 manual. Hitungan nambah otomatis saat tugas karyawan itu ditandai Selesai. Hitungan ini **lokal**, bukan dibaca dari Pinterest/Threads | ✅ Jalan |
| Obrolan kantor: kirim sebagai Bos atau sebagai karyawan. Kalau Bos bertanya, karyawan menjawab otomatis **secara lokal** dengan ringkasan tugasnya | ✅ Jalan (balasan lokal — lihat §5) |
| Laporan Khusus: karyawan setor laporan, Bos baca di satu tempat | ✅ Jalan |
| Denah ruangan: Kantor Bos, Kantor Pribadi, Area Kerja, Ruang Santai, Ruang Meeting | ✅ Jalan (denah 2D bergaya kartu; Ruang 3D avatar jalan tetap ada di prototipe web, belum dipindah ke Android) |
| **Login Muse di dalam app, WebView full-screen per karyawan** (plugin `MuseLogin` + `MuseLoginActivity` di proses terpisah `:museweb`, data-directory suffix per karyawan) | ✅ Kode ditulis — **belum teruji end-to-end dengan 2 akun** (lihat §4) |
| Data kantor (karyawan, tugas, chat, laporan, target) tersimpan lokal di HP | ✅ Jalan (localStorage di WebView utama) |
| PWA: manifest + service worker, bisa “Add to Home Screen” | ✅ Jalan (lihat §0A) |

## 2. Apa yang BELUM jalan (jangan salah kira)

- ❌ **Karyawan belum bisa kerja otomatis penuh.** Mereka belum bisa
  menulis naskah, bikin gambar/video, atau membalas chat *sendiri*
  lewat Muse. Untuk kerja beneran, buka jendela Muse karyawan itu
  (tombol “Buka Muse”) dan kerjakan di halaman muse.ai seperti biasa.
- ❌ **Belum ada upload otomatis** ke Pinterest / Threads / YouTube /
  TikTok. Semua upload & penjadwalan masih dilakukan manual di
  platform masing-masing.
- ❌ **Balasan otomatis di Obrolan bukan jawaban Muse.** Itu ringkasan
  lokal dari data tugas di aplikasi ini.
- ❌ **Ruang 3D belum ada di Android.** Denah di v0.1.0 masih kartu 2D.
- ❌ **Tidak ada sinkronisasi antar perangkat / cloud.** Data hanya
  ada di HP tempat aplikasi diinstal.
- ❌ **Status “Terhubung” bukan pengecekan otomatis.** Itu penanda
  manual oleh Bos (tombol “Saya sudah login”).
- ❌ **Isolasi sesi login belum teruji end-to-end** (lihat §4).

---

## 3. Cara build APK

### Teknologi yang dipakai (jujur)
- **Capacitor 7.6.11** — membungkus aplikasi web mobile-first (`www/`)
  menjadi aplikasi Android native. Dipilih karena: satu codebase dengan
  prototipe web, build APK nyata lewat Gradle, dan plugin native
  (login WebView) bisa ditambahkan dalam Java. **Bukan** Tauri Mobile
  (terlalu baru untuk ini) dan **bukan** Kotlin native dari nol (akan
  menduplikasi seluruh logika kantor).
- JDK **17** (Temurin), Android SDK **API 35**, Gradle **8.11.1**,
  Android Gradle Plugin **8.7.2**.

### Syarat (instal sekali saja)
1. **JDK 17** — `java -version` harus 17.x.
2. **Android SDK** — API 35 (`platforms;android-35`), Build-Tools
   35.0.0, platform-tools. Variabel `ANDROID_SDK_ROOT` menunjuk ke
   folder SDK.
3. **Node.js 20+** — untuk `npm install` dan Capacitor CLI.

### A. Build di cloud — GitHub Actions (PALING GAMPANG, gratis)
Tidak perlu instal JDK / SDK / Android Studio sama sekali. GitHub
yang build APK-nya di server mereka, kamu tinggal download hasilnya.
Workflow sudah disiapkan di `.github/workflows/build-apk.yml`.

1. Buat **repo baru di GitHub** (boleh private, gratis).
2. Upload / push **semua isi folder `bikin-rumah-android/`** ke repo
   itu (pastikan folder `android/` ikut — `.gitignore` sudah diatur
   supaya `android/` ter-commit, hanya hasil build yang di-ignore).
3. Buka tab **Actions** di repo — workflow **“Build APK (BIKIN
   Rumah)”** jalan otomatis setiap push ke `main`/`master`, atau klik
   **Run workflow** untuk jalanin manual.
4. Tunggu sampai **hijau (✓)** (sekitar 5–10 menit), buka run-nya,
   scroll ke bawah ke **Artifacts** → download
   **`bikin-rumah-debug-apk`** (file .zip berisi `app-debug.apk`).
5. Kirim APK ke HP dan instal (lihat §5).
- Catatan biaya: GitHub Actions **gratis 2.000 menit/bulan** untuk
  akun gratis — satu build ini ~5–10 menit, jadi cukup untuk puluhan
  build per bulan tanpa bayar.
- Catatan keamanan: workflow ini **hanya** mengubah kode di repo
  menjadi APK. Tidak mengakses akun Muse/Meta, tidak menyimpan
  password, tidak mengupload data ke mana pun.

### B. Build di Android Studio (PC Windows / Mac)
1. Instal **Android Studio** (sudah termasuk JDK + SDK).
2. Buka **Android Studio → Open → pilih folder `bikin-rumah-android/android`**.
3. Tunggu Gradle sync selesai (pertama kali download dependensi).
4. Menu **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
5. Klik **locate** di notifikasi — file `app-debug.apk` ada di sana.
6. Kirim APK ke HP (kabel USB / WhatsApp / Google Drive), instal.

### C. Build lewat terminal (Linux / PC, script sekali jalan)
```bash
cd bikin-rumah-android
npm install
npx cap sync android
cd android
./gradlew assembleDebug --max-workers=1
```
Atau sekali jalan: `./build-apk.sh` (butuh `JAVA_HOME` dan
`ANDROID_SDK_ROOT` sudah di-set). Hasilnya:
```
android/app/build/outputs/apk/debug/app-debug.apk
```
APK debug **tidak perlu signing khusus** untuk diinstal di HP sendiri
(boleh “Install unknown apps” — lihat §5).

### Kalau build gagal di VM Linux ini
**Status 4 Desember 2026 (teruji): build APK di VM ini MENTOK.**
Lihat `STATUS_VALIDASI.md` untuk rincian persisnya. Ringkasnya:
Gradle daemon-nya jalan (sampai “Daemon server started”) tapi
client Gradle **tidak bisa membaca balasan daemon** — selalu gagal
dengan `Could not receive a message from the daemon` /
`Unexpected type tag 109`. Sudah dicoba dengan Gradle 8.11.1 dan
8.5, di project kosong sekalipun, dan tetap gagal — jadi ini
**masalah lingkungan VM, bukan salah project**. Toolchain lain
(JDK 17, SDK API 35, build-tools, `npx cap sync`, kode Java)
semuanya sudah terverifikasi jalan. Solusinya: pakai **GitHub
Actions (§3A)** atau **Android Studio (§3B)** — project ini sudah
lengkap dan tidak butuh perubahan kode untuk di-build di sana.

---

## 4. Cara login tiap karyawan (pertama kali, di HP)

1. Buka **BIKIN Rumah** di HP.
2. Buka tab **Kantor** (atau kartu karyawan di Beranda), klik karyawan
   (contoh: **Abi**), lalu klik **“Buka Muse (Login)”**.
3. Jendela baru terbuka **full-screen di dalam aplikasi** ke halaman
   resmi **https://muse.ai** — bukan popup kecil, bukan Chrome.
4. Login dengan akun Muse karyawan itu (tiap karyawan = **email Meta
   yang berbeda**). Login sekali saja.
5. Klik **✕ TUTUP**. **Sesi tetap tersimpan** di profil karyawan itu
   — besok dibuka lagi masih login, selama Muse tidak mengakhiri sesi
   dari sisi server.
6. Di detail karyawan, klik **“Saya sudah login”** supaya statusnya
   jadi “Terhubung”.
7. Ulangi untuk Mala, Fakhira, Mecca, Gema (dan karyawan baru
   berikutnya). Tiap karyawan otomatis punya profil login sendiri.

### Cara kerja isolasi (teknis, singkat) — DAN BATASAN JUJURNYA
- Tiap karyawan punya `profileId` berupa UUID yang dibuat sekali saat
  karyawan dibuat dan **tidak pernah diubah lagi**.
- Saat membuka jendela Muse, plugin native (`MuseLoginPlugin`) membuka
  `MuseLoginActivity` yang jalan di **proses Android terpisah**
  (`:museweb`). Di proses itu, sebelum WebView dibuat, dipanggil
  `WebView.setDataDirectorySuffix(profileId)` (API Android resmi) —
  cookie / localStorage / IndexedDB / cache tiap karyawan tersimpan
  di direktori data terpisah. Setelah jendela ditutup, proses
  `:museweb` dimatikan supaya login berikutnya mulai dari proses
  segar dengan suffix baru.
- **Batasan — baca dengan jujur:**
  - ⚠️ `setDataDirectorySuffix` butuh **Android 8.0 (API 28) ke atas**.
    Di HP Android 7 ke bawah, suffix tidak dipakai — semua karyawan
    **berbagi cookie WebView yang sama** dan bisa saling logout.
    (Cookie WebView Android itu global secara default — tidak seperti
    WebView2 di Windows yang punya named profile bawaan.)
  - ⚠️ **Isolasi ini BELUM teruji end-to-end dengan 2 akun Muse
    sungguhan.** Di VM ini tidak ada emulator / HP Android, jadi uji
    login 2 akun bersamaan **WAJIB** dilakukan di HP setelah APK
    terinstal. Kalau di HP ternyata akun kedua menendang akun pertama,
    catat apa yang terjadi dan perbaiki dari sana — jangan paksa login
    berulang-ulang.
  - ⚠️ Kalau proses `:museweb` belum sempat mati saat login karyawan
    berikutnya dibuka (mis. dibuka sangat cepat berturut-turut),
    suffix kedua tidak bisa dipakai dan aplikasi menandai judul
    jendela dengan “(profil berbagi!)” — itu tanda isolasi tidak
    aktif untuk login itu. Tutup semua jendela Muse dan coba lagi.

### Logout / putus akun
- **Logout biasa:** buka jendela Muse karyawan itu, logout dari
  dalam halaman muse.ai itu sendiri.
- **Putus total:** logout seperti di atas, lalu di BIKIN Rumah klik
  “Tandai belum login” di detail karyawan.
- **Menghapus karyawan di BIKIN Rumah TIDAK otomatis menghapus sesi
  login Muse-nya.** Untuk menghapus sesi secara total, logout dulu
  dari muse.ai, atau hapus data aplikasi (Pengaturan HP → Aplikasi →
  BIKIN Rumah → Penyimpanan → Hapus data) — hati-hati, ini juga
  menghapus data kantor (karyawan, tugas, chat, laporan) di HP itu.

---

## 5. Cara install APK di HP + keamanan

1. Salin file `app-debug.apk` ke HP (USB / WhatsApp / Drive).
2. Di HP, buka file APK-nya → izinkan **“Install unknown apps”**
   untuk aplikasi yang membuka file itu (Chrome / File Manager).
3. Instal. Kalau muncul peringatan Play Protect (“aplikasi tidak
   dikenal”), itu wajar untuk APK debug yang tidak di-sign Play Store
   — lanjutkan hanya kalau kamu yakin APK itu hasil build dari
   project ini.
4. **Keamanan — baca sebelum login:**
   - Login **hanya** di halaman resmi `muse.ai` di dalam jendela
     aplikasi. BIKIN Rumah **tidak pernah** meminta, membaca, atau
     menyimpan password, kode OTP, atau cookie akun Muse / Meta siapa
     pun. Tidak ada kolom password di aplikasi ini, dan tidak akan
     pernah ada.
   - **Jangan pernah** kirim password / OTP / cookie ke siapa pun
     lewat chat — termasuk ke asisten AI.
   - Sesi login tersimpan di HP kamu sendiri, bukan di server siapa
     pun. Jangan instal aplikasi ini di HP yang dipakai bersama orang
     yang tidak kamu percaya.
   - Karena ini aplikasi pihak ketiga yang membuka halaman Muse di
     WebView, ada risiko sesuai Ketentuan Layanan Muse (termasuk
     pembatasan akun). Pakai dengan risiko sendiri, dan jangan pakai
     akun utama yang tidak boleh hilang kalau kamu tidak siap dengan
     risiko itu.

---

## 6. Struktur project

```
bikin-rumah-android/
├── README_ID.md              ← file ini (baca dulu)
├── STATUS_VALIDASI.md        ← apa yang sudah / belum divalidasi
├── .github/workflows/build-apk.yml ← build APK otomatis di cloud
│                                 (GitHub Actions, gratis — §3A)
├── package.json              ← Capacitor 7.6.11 + @capacitor/app
├── capacitor.config.js       ← appId id.bikin.rumah, webDir www/
├── build-apk.sh              ← build sekali jalan di Linux/VM
├── www/                      ← aplikasi web mobile-first (PWA)
│   ├── index.html            ← shell app: bottom nav 5 tab, FAB
│   ├── app.js                ← logika kantor: karyawan, tugas,
│   │                           target harian, obrolan + balasan
│   │                           lokal, laporan, plugin MuseLogin
│   ├── styles.css            ← tema Neo-Brutalist Dark Tech
│   ├── manifest.webmanifest  ← PWA: Add to Home Screen
│   ├── sw.js                 ← service worker (offline)
│   └── icons/                ← icon 192 + 512
└── android/                  ← project Android (Capacitor)
    ├── app/src/main/
    │   ├── AndroidManifest.xml   ← MainActivity + MuseLoginActivity
    │   │                           (proses :museweb)
    │   └── java/id/bikin/rumah/
    │       ├── MainActivity.java
    │       ├── MuseLoginPlugin.java   ← plugin Capacitor "MuseLogin"
    │       └── MuseLoginActivity.java ← WebView login full-screen,
    │                                    data-directory suffix
    │                                    per karyawan
    └── gradle.properties     ← JVM args hemat RAM (VM kecil)
```

---

*BIKIN Rumah v0.1.0 — kantor online Muse, versi Android.
Dibuat 4 Desember 2026. Bukan produk resmi Meta / Muse.*
