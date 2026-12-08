/**
 * STORE_CUTOVER: set TEST_CHANNEL to false before a Play Store or public build.
 * Then run `npm run check:store`. Tester notes and the Obtainium screen drop out.
 * Nothing in this folder is a credential. Do not add a GitHub token here.
 */
export const TEST_CHANNEL = true;

export const APP_VERSION = "0.24.1-test";

export const ANDROID_PACKAGE_ID = "os.secretary.hermes";

export const APK_NAME_PATTERN = "hermes-secretary-.*\\.apk$";

export const APK_VERSION_CODE = 24001;
