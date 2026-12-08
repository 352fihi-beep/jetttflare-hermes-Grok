#!/usr/bin/env node
/**
 * Public-store gate. Tester notes are not a secret; they just must not ship.
 * `npm run check:store` fails while the test channel is on, and always fails
 * if the notes file contains a credential.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const channel = readFileSync(join(root, "src/lib/updates/channel.ts"), "utf8");
const notes = readFileSync(join(root, "src/lib/updates/build-notes.ts"), "utf8");
const testOn = /export const TEST_CHANNEL = true\b/.test(channel);
const expectStore = process.argv.includes("--store");

if (/ghp_[A-Za-z0-9]|github_pat_|AKIA[0-9A-Z]{16}|BEGIN (?:RSA |OPENSSH )?PRIVATE KEY/.test(notes + channel)) {
  console.error("Tester files contain a credential. Remove it. This channel does not take a token.");
  process.exit(1);
}

if (expectStore && testOn) {
  console.error("TEST_CHANNEL is still true. Set it to false in src/lib/updates/channel.ts and delete the tester notes before Play Store.");
  process.exit(1);
}

if (expectStore && existsSync(join(root, "apk/test.keystore"))) {
  console.error("Delete apk/test.keystore before a public build. That test signature is only for sideload updates.");
  process.exit(1);
}

for (const file of [
  "public/hermes-secretary-universal.apk",
  "public/hermes-secretary-phone.apk",
  "public/hermes-secretary-chromebook.apk",
]) {
  if (expectStore && existsSync(join(root, file))) {
    console.error(`Remove ${file} before a public build. It is the tester sideload, not a Play listing.`);
    process.exit(1);
  }
}

if (!expectStore && !testOn) {
  console.error("Expected the test channel.");
  process.exit(1);
}

console.log(expectStore ? "store cutover ok" : "test channel ok, no credentials in tester notes");
