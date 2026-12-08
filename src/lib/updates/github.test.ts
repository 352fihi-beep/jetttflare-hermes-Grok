import assert from "node:assert/strict";
import test from "node:test";
import { compareVersions, obtainiumDirectHref, obtainiumHref, parseRepo, pickRelease, type GhRelease } from "./github.ts";

const sample: GhRelease[] = [
  {
    tag_name: "v0.24.1-test",
    name: "Test 0.24.1",
    body: "Obtainium filter notes.",
    draft: false,
    prerelease: true,
    html_url: "https://github.com/example/hermes/releases/tag/v0.24.1-test",
    published_at: "2026-12-08T12:00:00Z",
    assets: [
      { name: "hermes-secretary-arm64-v8a.apk", browser_download_url: "https://example.test/app.apk" },
      { name: "notes.txt", browser_download_url: "https://example.test/notes.txt" },
    ],
  },
  {
    tag_name: "v0.24.0",
    name: "Stable",
    body: "Public.",
    draft: false,
    prerelease: false,
    html_url: "https://github.com/example/hermes/releases/tag/v0.24.0",
    published_at: "2026-12-01T12:00:00Z",
    assets: [],
  },
];

test("parseRepo accepts a slug or a GitHub URL", () => {
  assert.deepEqual(parseRepo("acme/hermes-secretary"), { owner: "acme", name: "hermes-secretary" });
  assert.deepEqual(parseRepo("https://github.com/acme/hermes-secretary.git"), { owner: "acme", name: "hermes-secretary" });
  assert.equal(parseRepo("not a repo"), null);
});

test("prereleases are used for the test channel and ignored when excluded", () => {
  const pre = pickRelease(sample, true);
  assert.equal(pre?.tag, "v0.24.1-test");
  assert.equal(pre?.apkName, "hermes-secretary-arm64-v8a.apk");
  assert.equal(pickRelease(sample, false)?.tag, "v0.24.0");
  assert.equal(pickRelease(sample, false)?.apkUrl, null);
});

test("version compare ignores a leading v and a test suffix", () => {
  assert.equal(compareVersions("v0.24.1-test", "0.24.0"), 1);
  assert.equal(compareVersions("0.24.0", "v0.24.0-test"), 0);
  assert.equal(compareVersions("0.9.0", "0.10.0"), -1);
});

test("Obtainium link carries the repo and the prerelease switch", () => {
  const href = obtainiumHref("acme", "hermes-secretary");
  assert.ok(href.startsWith("https://apps.obtainium.imranr.dev/redirect.html?r="));
  const deep = decodeURIComponent(new URL(href).searchParams.get("r") ?? "");
  assert.ok(deep.startsWith("obtainium://app/"));
  const payload = JSON.parse(decodeURIComponent(deep.slice("obtainium://app/".length))) as {
    id: string;
    url: string;
    additionalSettings: string;
  };
  assert.equal(payload.id, "os.secretary.hermes");
  assert.equal(payload.url, "https://github.com/acme/hermes-secretary");
  const settings = JSON.parse(payload.additionalSettings) as { includePrereleases: boolean; apkFilterRegEx: string; autoApkFilterByArch: boolean };
  assert.equal(settings.includePrereleases, true);
  assert.equal(settings.autoApkFilterByArch, false);
  assert.match(settings.apkFilterRegEx, /hermes-secretary/);
});

test("direct APK link is what Obtainium uses for OTA", () => {
  const href = obtainiumDirectHref("https://desk.example/hermes-secretary-universal.apk");
  const deep = decodeURIComponent(new URL(href).searchParams.get("r") ?? "");
  const payload = JSON.parse(decodeURIComponent(deep.slice("obtainium://app/".length))) as {
    url: string;
    overrideSource: string;
    additionalSettings: string;
  };
  assert.equal(payload.url, "https://desk.example/hermes-secretary-universal.apk");
  assert.equal(payload.overrideSource, "DirectAPKLink");
  const settings = JSON.parse(payload.additionalSettings) as { directAPKLink: boolean; defaultPseudoVersioningMethod: string };
  assert.equal(settings.directAPKLink, true);
  assert.equal(settings.defaultPseudoVersioningMethod, "partialAPKHash");
});
