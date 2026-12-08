#!/bin/sh
# Test APK for Android and Chromebook. No native code, so one file covers both.
# STORE_CUTOVER: do not ship apk/test.keystore or this sideload build on Play.
set -e
ROOT=/workspace
SDK=/tmp/android-sdk
BT=$(find "$SDK" -type f -name aapt2 | head -1)
BT_DIR=$(dirname "$BT")
JAR=$(find "$SDK" -name android.jar | head -1)
OUT=$ROOT/public/hermes-secretary-universal.apk
WORK=/tmp/hermes-apk
KS=$ROOT/apk/test.keystore
rm -rf "$WORK"
mkdir -p "$WORK/classes"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -storepass secretary-test -keypass secretary-test \
    -alias secretary -keyalg RSA -keysize 2048 -validity 3650 \
    -dname "CN=Hermes Secretary Test, OU=Test, O=Hermes, C=US"
fi
javac --release 17 -cp "$JAR" -d "$WORK/classes" "$ROOT/apk/src/Main.java"
"$BT_DIR/d8" --lib "$JAR" --min-api 26 --output "$WORK" "$WORK/classes/os/secretary/hermes/"*.class
"$BT" compile --dir "$ROOT/apk/res" -o "$WORK/res.zip"
"$BT" link -o "$WORK/base.apk" --manifest "$ROOT/apk/AndroidManifest.xml" -I "$JAR" \
  --min-sdk-version 26 --target-sdk-version 34 --version-code 24001 --version-name 0.24.1-test \
  "$WORK/res.zip"
cd "$WORK" && python3 -c '
import zipfile
z = zipfile.ZipFile("base.apk", "a")
z.write("classes.dex", "classes.dex", compress_type=zipfile.ZIP_STORED)
z.close()
'
"$BT_DIR/zipalign" -f 4 "$WORK/base.apk" "$WORK/aligned.apk"
"$BT_DIR/apksigner" sign --ks "$KS" --ks-pass pass:secretary-test --key-pass pass:secretary-test \
  --out "$OUT" "$WORK/aligned.apk"
"$BT_DIR/apksigner" verify "$OUT"
cp "$OUT" "$ROOT/public/hermes-secretary-phone.apk"
cp "$OUT" "$ROOT/public/hermes-secretary-chromebook.apk"
ls -l "$OUT" "$ROOT/public/hermes-secretary-phone.apk" "$ROOT/public/hermes-secretary-chromebook.apk"
