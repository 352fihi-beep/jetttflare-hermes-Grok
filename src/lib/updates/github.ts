import { ANDROID_PACKAGE_ID, APK_NAME_PATTERN } from "./channel.ts";

export type GhAsset = { name: string; browser_download_url: string };
export type GhRelease = {
  tag_name?: string;
  name?: string;
  body?: string | null;
  draft?: boolean;
  prerelease?: boolean;
  html_url?: string;
  published_at?: string | null;
  assets?: GhAsset[];
};

export type PickedRelease = {
  tag: string;
  title: string;
  notes: string;
  htmlUrl: string;
  publishedAt: string | null;
  prerelease: boolean;
  apkName: string | null;
  apkUrl: string | null;
};

export function parseRepo(raw: string) {
  const text = raw.trim().replace(/\.git$/, "");
  const url = text.match(/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/i);
  if (url) return { owner: url[1], name: url[2] };
  const slash = text.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (slash) return { owner: slash[1], name: slash[2] };
  return null;
}

export function compareVersions(left: string, right: string) {
  const parts = (value: string) =>
    value
      .trim()
      .replace(/^v/i, "")
      .split("-")[0]
      .split(".")
      .map((part) => Number.parseInt(part, 10) || 0);
  const a = parts(left);
  const b = parts(right);
  const count = Math.max(a.length, b.length);
  for (let i = 0; i < count; i += 1) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export function pickRelease(releases: GhRelease[], includePrerelease: boolean): PickedRelease | null {
  const usable = releases.filter((release) => release && !release.draft && (includePrerelease || !release.prerelease) && release.tag_name);
  const release = usable[0];
  if (!release?.tag_name) return null;
  const apk = (release.assets ?? []).find((asset) => new RegExp(APK_NAME_PATTERN, "i").test(asset.name));
  return {
    tag: release.tag_name,
    title: release.name?.trim() || release.tag_name,
    notes: (release.body ?? "").trim().slice(0, 4000),
    htmlUrl: release.html_url ?? "",
    publishedAt: release.published_at ?? null,
    prerelease: Boolean(release.prerelease),
    apkName: apk?.name ?? null,
    apkUrl: apk?.browser_download_url ?? null,
  };
}

export function obtainiumConfig(owner: string, name: string) {
  const settings = {
    includePrereleases: true,
    apkFilterRegEx: APK_NAME_PATTERN,
    autoApkFilterByArch: false,
    appName: "Hermes Secretary",
  };
  return {
    id: ANDROID_PACKAGE_ID,
    url: `https://github.com/${owner}/${name}`,
    author: owner,
    name: "Hermes Secretary",
    additionalSettings: JSON.stringify(settings),
  };
}

export function obtainiumHref(owner: string, name: string) {
  const payload = JSON.stringify(obtainiumConfig(owner, name));
  const deep = `obtainium://app/${encodeURIComponent(payload)}`;
  return `https://apps.obtainium.imranr.dev/redirect.html?r=${encodeURIComponent(deep)}`;
}

export function obtainiumDirectHref(apkUrl: string) {
  const payload = JSON.stringify({
    id: ANDROID_PACKAGE_ID,
    url: apkUrl,
    author: "Hermes",
    name: "Hermes Secretary",
    overrideSource: "DirectAPKLink",
    additionalSettings: JSON.stringify({
      directAPKLink: true,
      defaultPseudoVersioningMethod: "partialAPKHash",
    }),
  });
  const deep = `obtainium://app/${encodeURIComponent(payload)}`;
  return `https://apps.obtainium.imranr.dev/redirect.html?r=${encodeURIComponent(deep)}`;
}
