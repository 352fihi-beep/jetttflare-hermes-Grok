import assert from "node:assert/strict";
import test from "node:test";
import { parseBackup } from "./backup.ts";
import { hostCanInstall, machineLine } from "./machine.ts";

test("a desk backup keeps only the four local keys", () => {
  const raw = JSON.stringify({
    kind: "secretary-desk-backup",
    keys: {
      "hermes-aether-v1": "{\"ok\":1}",
      "secretary-os-v1": "[]",
      "not-a-desk-key": "nope",
      "hermes-workspace-v1": 4,
    },
  });
  assert.deepEqual(parseBackup(raw), [
    ["hermes-aether-v1", "{\"ok\":1}"],
    ["secretary-os-v1", "[]"],
  ]);
});

test("anything else is refused", () => {
  assert.throws(() => parseBackup("{"), /Not a desk backup/);
  assert.throws(() => parseBackup(JSON.stringify({ kind: "other", keys: { "hermes-aether-v1": "x" } })), /Not a desk backup/);
  assert.throws(() => parseBackup(JSON.stringify({ kind: "secretary-desk-backup", keys: {} })), /Not a desk backup/);
});

test("a preview address cannot install onto a phone", () => {
  assert.equal(hostCanInstall("localhost"), false);
  assert.equal(hostCanInstall("127.0.0.1"), false);
  assert.equal(hostCanInstall("0.0.0.0"), false);
  assert.equal(hostCanInstall("desk.example"), true);
});

test("chromebook and android share one machine story", () => {
  assert.match(machineLine("chromebook"), /Android apps/);
  assert.match(machineLine("android"), /Chromebooks/);
  assert.match(machineLine("desktop"), /virtual machine/);
});
