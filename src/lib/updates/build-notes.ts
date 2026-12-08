/**
 * STORE_CUTOVER: delete this file's notes before a public Play Store listing.
 * They are tester instructions, not a secret. `npm run check:store` refuses
 * to pass while TEST_CHANNEL is still true, and it rejects credentials in this file.
 */
export const BUILD_NOTES = [
  "Test channel only. Set TEST_CHANNEL to false in src/lib/updates/channel.ts before Play Store or a public build, then run npm run check:store.",
  "Delete apk/test.keystore and the hermes-secretary apk files in public before that public build. The test signature is only so sideload updates keep installing. It is not a Play signing key.",
  "Obtainium can watch a GitHub Releases page you name, or this desk's install file when the desk has a public address. Prereleases count.",
  "Phone and Chromebook are the same install file under two names. No native code. The first open asks for this desk's address. It does not start a virtual machine.",
  "The check calls the public GitHub API. No token is asked for or stored.",
  "Build notes on this screen are for the person testing. They are not the public store listing.",
].join("\n");
