export type MachineKind = "android" | "chromebook" | "desktop";

export function thisMachine(): MachineKind {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent;
  if (/CrOS/.test(ua)) return "chromebook";
  if (/Android/.test(ua)) return "android";
  return "desktop";
}

export const APK_FILE = "hermes-secretary-universal.apk";
export const PHONE_APK = "hermes-secretary-phone.apk";
export const CHROMEBOOK_APK = "hermes-secretary-chromebook.apk";

export function hostCanInstall(hostname: string) {
  const host = hostname.trim().toLowerCase();
  return host !== "" && host !== "localhost" && host !== "127.0.0.1" && host !== "0.0.0.0";
}

export function apkUrl() {
  if (typeof window === "undefined") return `/${APK_FILE}`;
  return `${window.location.origin}/${APK_FILE}`;
}

export function apkOnThisHost() {
  if (typeof window === "undefined") return false;
  return hostCanInstall(window.location.hostname);
}

export function machineLine(kind: MachineKind) {
  if (kind === "chromebook") {
    return "This is a Chromebook. The same install file works in its Android apps. This page cannot start a virtual machine.";
  }
  if (kind === "android") {
    return "This is Android. One install file covers phones and Chromebooks. This page cannot start a virtual machine.";
  }
  return "This is a desk browser. A phone or Chromebook installs the same file. This page cannot start a virtual machine.";
}
