# STATUS_VALIDASI.md — BIKIN Rumah (Android)

Terakhir diperbarui: **4 Desember 2026, ~01:40 WIB** (VM Linux Muse).
Dokumen ini mencatat **persis** apa yang sudah divalidasi dan apa yang
belum — supaya tidak ada yang diklaim jalan padahal belum teruji.

---

## RINGKASAN

| Item | Status |
|---|---|
| Aplikasi web mobile-first (`www/`) | ✅ Teruji — sintaks OK, semua file tersaji HTTP 200 |
| PWA (manifest + service worker + ikon) | ✅ Teruji — manifest valid, SW terdaftar, bisa Add to Home Screen |
| Project Capacitor + `cap add android` + `cap sync` | ✅ Teruji — platform Android ter-generate, www tersalin ke assets |
| Toolchain: JDK 17, Android SDK API 35, build-tools 35.0.0, Gradle 8.11.1 | ✅ Teruji — semua terinstal dan jalan (`java -version`, `aapt2 version`, `gradle --version`) |
| Kode Java native (plugin login + activity WebView) | ✅ Teruji — compile bersih dengan `javac` + API Capacitor 7.6.11 terverifikasi satu per satu |
| **Build APK debug (`.apk`)** | ❌ **MENTOK di VM ini** — Gradle daemon tidak bisa komunikasi (lihat bawah) |
| Isolasi login 2 akun Muse | ❌ **Belum teruji** — butuh HP Android sungguhan |
| Build lewat Android Studio (GUI) | ⚠️ Belum teruji di VM (tidak ada Android Studio di VM) — alurnya standar Capacitor, lihat README §3B |
| Build lewat GitHub Actions | ⚠️ Workflow ditulis lengkap, **belum pernah dijalankan** (butuh push ke GitHub dulu) |

**Solusi yang dipilih supaya user tetap dapat aplikasi yang bisa
dipakai** (sesuai prioritas: jangan berakhir dengan “tidak bisa”):
1. **PWA — bisa dipakai HARI INI.** Folder `www/` + manifest + service
   worker sudah teruji tersaji dengan benar. Hosting di HTTPS lalu
   “Add to Home Screen” di Chrome HP → aplikasi terinstal dan jalan
   full-screen. (Batasan: login Muse di PWA dibuka di tab browser
   biasa, bukan WebView terisolasi — lihat README §0A.)
2. **GitHub Actions — APK tanpa instal apa-apa.** Workflow
   `.github/workflows/build-apk.yml` sudah ditulis. Push project ke
   GitHub → APK otomatis di-build di cloud (gratis, ~5–10 menit) →
   download dari tab Actions. ← **jalan yang paling disarankan untuk
   dapat APK.**
3. **Android Studio di PC** — buka folder `android/`, Build APK.
   Project lengkap, tidak butuh perubahan kode.

---

## YANG SUDAH TERVALIDASI (dengan bukti)

### 1. Aplikasi web (`www/`) — 4 Des 2026
- `node --check www/app.js` → OK (tidak ada error sintaks).
- HTML merujuk file yang benar (`styles.css`, `app.js`, manifest).
- Disajikan lewat `python3 -m http.server`, semua file HTTP 200:
  `index.html` (6.440 B), `manifest.webmanifest` (594 B), `sw.js`
  (1.032 B), `icons/icon-192.png` (3.617 B), `icons/icon-512.png`
  (3.126 B), `styles.css` (12.606 B), `app.js` (24.502 B).
- Tema Neo-Brutalist Dark Tech dipakai di `styles.css` (navy #080D1A,
  pink #FF5680, cyan #00CED8, lime #C6FF00).
- Fitur di `app.js`: 5 karyawan (Abi target 3 pin/hari, Mala target 5
  postingan/hari), tambah karyawan tanpa batas, tugas
  belum/proses/selesai, Obrolan + balasan otomatis lokal, Laporan
  Khusus, tombol +1 target harian, denah ruangan 2D, pemanggil plugin
  `MuseLogin` (profileId UUID per karyawan).

### 2. PWA — 4 Des 2026
- `manifest.webmanifest` valid: `display: standalone`,
  `orientation: portrait`, `theme_color`/`background_color` #080D1A,
  ikon 192 + 512 (termasuk `maskable`), `short_name: "BIKIN Rumah"`.
- `sw.js`: cache-first untuk semua aset aplikasi, `skipWaiting` +
  `clients.claim`; terdaftar dari `app.js:410-411` hanya saat
  `https:` atau `localhost`.
- Semua aset yang didaftar service worker tersaji 200 (cek §1).

### 3. Capacitor + platform Android — 3–4 Des 2026
- Capacitor **7.6.11**, `@capacitor/app` 7.1.2 (npm install sukses).
- `npx cap add android` sukses; `npx cap sync android` sukses
  (menemukan 1 plugin: @capacitor/app@7.1.2; `www/` tersalin ke
  `android/app/src/main/assets/public/`).
- `capacitor.config.js`: appId `id.bikin.rumah`, appName “BIKIN Rumah”,
  webDir `www`, backgroundColor #080D1A.
  (Catatan: `capacitor.config.ts` sempat gagal dimuat, diganti `.js`.)
- `AndroidManifest.xml` mendaftarkan `MuseLoginActivity` dengan
  `android:process=":museweb"`, exported false.

### 4. Toolchain Android di VM — 3–4 Des 2026
- **JDK:** Temurin 17.0.21.1 (`/opt/jdk-17`), `java -version` dan
  `javac -version` terverifikasi.
- **Android SDK** (`/opt/android-sdk`): cmdline-tools 19.0,
  build-tools **35.0.0** (`aapt2 version` → 2.19), platform
  **android-35** (`android.jar` ada), platform-tools (`adb` 1.0.41).
  License file ditulis manual (hash standar).
- **Gradle 8.11.1** (`/opt/gradle-8.11.1`): `gradle --version` jalan.
- Catatan lingkungan VM (penting kalau mau ulangi build di sini):
  `/tmp` hanya 512 MB tmpfs — pernah penuh saat ekstrak SDK; SDK
  di-download ke `.sdk-dl/` dan `TMPDIR` diarahkan ke `.tmp/`.
  `sdkmanager --licenses` gagal karena proxy egress VM (Java
  `HttpURLConnection` gagal tunneling) — SDK diinstal manual lewat
  `curl`. Gradle wrapper juga gagal download distribusi dengan cara
  yang sama — distribusi diunduh manual via `curl` dan diekstrak.
  Gradle user home yang dipakai adalah `/root/.gradle` (bukan
  `/home/hatch/.gradle`) karena Java `user.home` untuk root adalah
  `/root`.

### 5. Kode Java native — 4 Des 2026
- `javac` (dengan stub minimal untuk class Capacitor, karena
  dependensi androidx/cordova lengkap hanya ada saat build Gradle):
  `MainActivity.java`, `MuseLoginPlugin.java`,
  `MuseLoginActivity.java` **compile bersih, tanpa error**
  (hanya 1 catatan deprecation untuk `onBackPressed()` — masih benar
  untuk minSdk 23).
- Setiap API Capacitor yang dipakai **diverifikasi langsung dari
  source @capacitor/android 7.6.11** di `node_modules`:
  `BridgeActivity.registerPlugin(Class)`,
  `Plugin.getContext()`,
  `PluginCall.getString(String)` + `getString(String, String)`,
  `PluginCall.resolve(JSObject)`, `PluginCall.reject(String)`,
  `JSObject.put(String, String)`,
  `@CapacitorPlugin(name = ...)`, `@PluginMethod`.
- API Android terverifikasi dari `android.jar` API 35:
  `WebView.setDataDirectorySuffix(String)`,
  `CookieManager.setAcceptThirdPartyCookies(...)`, `flush()`.

### 6. Desain isolasi login (kode, belum teruji runtime)
- Per karyawan: `profileId` UUID (disimpan di localStorage).
- `MuseLoginActivity` jalan di proses terpisah `:museweb`; sebelum
  WebView pertama dibuat, dipanggil
  `WebView.setDataDirectorySuffix(profileId)` (API resmi Android,
  butuh API 28+).
- Saat jendela ditutup, proses `:museweb` dimatikan (`killProcess`)
  supaya login berikutnya mulai segar dengan suffix baru.
- Kalau suffix tidak bisa dipakai (proses lama belum mati), judul
  jendela ditandai “(profil berbagi!)” — tidak diam-diam lanjut
  seolah terisolasi.
- Plugin **tidak** membaca cookie / token / password dan **tidak**
  mengotomatisasi login / chat / upload.

---

## YANG MENTOK: BUILD APK DI VM INI ❌

**Perintah yang gagal:** `gradlew assembleDebug` (juga `gradle help`
di project kosong — jadi bukan salah project).

**Error persisnya:**
```
Could not receive a message from the daemon.
...
MessageIOException: Could not read message from '/127.0.0.1:40711'
Caused by: IllegalArgumentException: Unexpected type tag 109 found
```

**Yang sudah dicoba (semua gagal dengan error yang sama):**
1. `assembleDebug` dengan Gradle **8.11.1** (AGP 8.7.2) — daemon
   sampai “Daemon server started”, lalu client gagal baca balasan.
2. `gradle help --no-daemon` di **project kosong** — gagal juga
   (~5 detik). Bukan masalah konfigurasi project.
3. Gradle **8.5** (download ulang, 127 MB) — gagal identik.
4. `gradle --daemon` manual + `gradle --status` — daemon tercatat
   STOPPED, tidak ada yang bertahan.
5. Menjalankan perintah daemon manual persis seperti yang Gradle
   jalankan — daemon jalan 15 detik tanpa output lalu berhenti
   (normal untuk daemon yang menunggu; bukan bukti crash).
6. JVM args diturunkan `-Xmx1536m` → `1024m` → `512m` — tetap gagal.
7. Proxy Gradle ditulis ke `/root/.gradle/gradle.properties` (lokasi
   yang benar) — tetap gagal.
8. Cek OOM: `oomKills: 0`, memory pressure rendah, tidak ada jejak
   OOM di `journalctl`, tidak ada file `hs_err_pid`.

**Yang teramati saat diagnosis:**
- Daemon JVM **sempat hidup** (terlihat di `ps`, sampai 8+ detik)
  dan log-nya berhenti di “daemon is running. Sleeping until state
  changes.” — lalu client menghapusnya dari registry karena
  “communication failure” dan daemon dimatikan oleh client itu
  sendiri. Jadi matinya daemon adalah **akibat**, bukan penyebab.
- Penyebabnya: client membaca byte yang bukan pesan Gradle dari
  socket daemon (`type tag 109` = byte `'m'`, bukan tag serialisasi
  yang valid).
- Tes integritas TCP loopback mentah (Python, 1024 byte bolak-balik
  di 127.0.0.1) **lolos tanpa corrupt** — jadi bukan kerusakan
  loopback secara umum, melainkan spesifik pada komunikasi
  daemon Gradle di VM ini.
- Dugaan paling kuat: ada sesuatu di lingkungan VM ini yang
  mengganggu socket/JVM daemon Gradle (bukan RAM, bukan OOM, bukan
  proxy HTTP — loopback tidak lewat proxy). Penyebab pastinya belum
  teridentifikasi; menghabiskan waktu lebih lama untuk ini tidak
  sebanding karena **ada 2 jalan lain yang realistis** (GitHub
  Actions + Android Studio) dan project sudah lengkap.

**Kesimpulan:** APK **tidak bisa** di-build di VM ini sampai masalah
daemon Gradle ini teratasi. Ini **bukan** berarti project-nya rusak —
toolchain, kode Java, dan aplikasi web semuanya terverifikasi.
Jangan coba build ulang di VM ini tanpa perubahan lingkungan dulu.

---

## YANG BELUM TERUJI (jujur)

1. **APK hasil build** — belum ada file `.apk` sama sekali (build
   mentok di VM; GitHub Actions / Android Studio belum dijalankan).
2. **Isolasi login 2 akun Muse** — mekanisme mengikuti dokumentasi
   resmi Android WebView (`setDataDirectorySuffix` + proses
   terpisah), tapi **uji 2 akun bersamaan WAJIB dilakukan di HP**
   setelah APK terinstal. Di Android < 8.0 (API 28) isolasi tidak
   aktif (semua karyawan berbagi cookie).
3. **Alur klik di Android Studio** — langkah-langkah di README §3B
   adalah alur standar Capacitor; belum diklik satu per satu di VM
   ini (tidak ada Android Studio di VM).
4. **Workflow GitHub Actions** — file `.github/workflows/build-apk.yml`
   ditulis lengkap dan mengikuti resep standar (setup-java 17,
   setup-android, sdkmanager android-35, `./gradlew assembleDebug`),
   tapi **belum pernah dijalankan** karena butuh push ke GitHub dulu.
5. **Ruang 3D di Android** — v0.1.0 memakai denah 2D kartu; Ruang 3D
   avatar jalan tetap ada di prototipe web, belum dipindah.

---

*BIKIN Rumah v0.1.0 — Android. Status validasi 4 Desember 2026.*
