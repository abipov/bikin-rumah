#!/usr/bin/env bash
# BIKIN Rumah — build APK debug di Linux/VM (satu perintah).
# Syarat: JDK 17 (JAVA_HOME), Android SDK API 35 (ANDROID_SDK_ROOT),
# Node.js 20+. Lihat README_ID.md §3 kalau ada yang gagal.
set -e
cd "$(dirname "$0")"

: "${JAVA_HOME:?JAVA_HOME belum di-set (contoh: /opt/jdk-17)}"
: "${ANDROID_SDK_ROOT:?ANDROID_SDK_ROOT belum di-set (contoh: /opt/android-sdk)}"

echo "=== BIKIN Rumah: cek tool ==="
node --version
"$JAVA_HOME/bin/java" -version 2>&1 | head -1
ls "$ANDROID_SDK_ROOT/platforms/android-35" >/dev/null || { echo "[GAGAL] platform android-35 tidak ada di SDK"; exit 1; }
ls "$ANDROID_SDK_ROOT/build-tools/35.0.0" >/dev/null || { echo "[GAGAL] build-tools 35.0.0 tidak ada di SDK"; exit 1; }

echo "=== Install dependensi (npm) ==="
npm install

echo "=== Sync Capacitor -> android/ ==="
npx cap sync android

echo "=== Build APK debug (Gradle, 1 worker, hemat RAM) ==="
cd android
./gradlew assembleDebug --max-workers=1

echo "=== SELESAI ==="
echo "APK ada di: android/app/build/outputs/apk/debug/app-debug.apk"
ls -lh app/build/outputs/apk/debug/app-debug.apk
