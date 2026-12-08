export const BACKUP_KEYS = ["hermes-aether-v1", "secretary-os-v1", "hermes-workspace-v1", "hermes-updates-v1"] as const;

export function backupJson() {
  const keys: Record<string, string | null> = {};
  for (const key of BACKUP_KEYS) keys[key] = localStorage.getItem(key);
  return JSON.stringify({ kind: "secretary-desk-backup", version: 1, at: Date.now(), keys });
}

export function parseBackup(text: string) {
  let parsed: { kind?: unknown; keys?: unknown };
  try {
    parsed = JSON.parse(text) as { kind?: unknown; keys?: unknown };
  } catch {
    throw new Error("Not a desk backup.");
  }
  if (parsed.kind !== "secretary-desk-backup" || !parsed.keys || typeof parsed.keys !== "object" || Array.isArray(parsed.keys)) {
    throw new Error("Not a desk backup.");
  }
  const entries: [string, string][] = [];
  const keys = parsed.keys as Record<string, unknown>;
  for (const key of BACKUP_KEYS) {
    const value = keys[key];
    if (typeof value === "string") entries.push([key, value]);
  }
  if (entries.length === 0) throw new Error("Not a desk backup.");
  return entries;
}

export function downloadBackup() {
  const blob = new Blob([backupJson()], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "secretary-desk-backup.json";
  link.click();
  URL.revokeObjectURL(link.href);
}

export function restoreBackup(text: string) {
  const entries = parseBackup(text);
  for (const [key, value] of entries) localStorage.setItem(key, value);
  window.location.reload();
}
