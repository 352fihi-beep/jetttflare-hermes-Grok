import { useHermes } from "@/lib/hermes/store";
import type { Routine } from "@/lib/hermes/types";
import { useSecretary } from "@/lib/secretary/store";

export function localBrief() {
  const desk = useHermes.getState().desk;
  const sec = useSecretary.getState();
  const pending = useHermes.getState().approvals.filter((item) => item.status === "pending");
  const lines = [
    desk.address ? `Account: ${desk.address}` : "No account address on this page yet.",
    desk.mailVia === "gmail"
      ? desk.threads.length
        ? `Mail: ${desk.threads
            .slice(0, 3)
            .map((thread) => thread.subject || thread.from)
            .join("; ")}`
        : "Gmail is connected and the inbox list is empty."
      : `Mail: ${desk.note || desk.mailVia}.`,
    desk.calendar === "live"
      ? desk.events.length
        ? `Calendar: ${desk.events
            .slice(0, 3)
            .map((event) => event.title)
            .join("; ")}`
        : "Calendar is connected and empty."
      : `Calendar: ${desk.calendar}.`,
    desk.filesVia === "drive"
      ? desk.files.length
        ? `Drive: ${desk.files
            .slice(0, 3)
            .map((file) => file.name)
            .join(", ")}`
        : "Drive is connected and the file list is empty."
      : `Drive: ${desk.filesVia}.`,
    pending.length
      ? `Waiting for Allow: ${pending
          .slice(0, 3)
          .map((item) => item.detail)
          .join("; ")}`
      : "Nothing is waiting for Allow.",
    sec.reminders.length ? `Reminders: ${sec.reminders.map((item) => item.text).join("; ")}` : "No reminders.",
    "Timers run only while this page is open. Nothing was sent.",
  ];
  return lines.join("\n");
}

export function nextSlot(cadence: Routine["cadence"], from = Date.now()) {
  if (cadence === "hourly") return from + 60 * 60 * 1000;
  const next = new Date(from);
  if (cadence === "evening") {
    next.setHours(18, 0, 0, 0);
    if (next.getTime() <= from) next.setDate(next.getDate() + 1);
    return next.getTime();
  }
  next.setHours(8, 0, 0, 0);
  if (next.getTime() <= from) next.setDate(next.getDate() + 1);
  while (next.getDay() === 0 || next.getDay() === 6) next.setDate(next.getDate() + 1);
  return next.getTime();
}

export function memoryLinks(notes: { id: string; text: string; pinned: boolean }[], soul: string) {
  const nodes = [
    { id: "soul", kind: "Instructions", text: soul.trim().slice(0, 180) || "No instructions yet." },
    ...notes.slice(0, 18).map((note) => ({
      id: note.id,
      kind: note.pinned ? "Pinned" : "Note",
      text: note.text,
    })),
  ];
  const edges: { from: string; to: string }[] = [];
  const words = (value: string) =>
    new Set(
      value
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length > 4),
    );
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = words(nodes[i].text);
      const b = words(nodes[j].text);
      let shared = 0;
      for (const word of a) if (b.has(word)) shared += 1;
      if (shared > 0) edges.push({ from: nodes[i].id, to: nodes[j].id });
    }
  }
  return { nodes, edges };
}
