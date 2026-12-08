import type { DeskEvent, DeskThread } from "@/lib/hermes/types";
import { SKILLS, jobById } from "./catalog";

export type Note = { id: string; text: string; pinned: boolean; touched: number };
export type Task = { id: string; title: string; column: "draft" | "waiting" | "doing" | "ok" | "done"; folder: string };
export type Receipt = { id: string; name: string; words: string };

export type Snap = {
  threads: DeskThread[];
  events: DeskEvent[];
  calendar: string;
  mailNote: string;
  notes: Note[];
  tasks: Task[];
  reminders: { text: string }[];
  receipts: Receipt[];
  pageWords: string;
  secrets: { name: string }[];
  ringStart: number | null;
  ringEnd: number | null;
  focusStart: number | null;
  focusEnd: number | null;
  morningOn: boolean;
  order: string[];
  holdTries: number;
  holdStopped: boolean;
  myNumber: string | null;
  lang: string;
  queueCount: number;
  lineCount: number;
  heard: string | null;
  input: string;
};

function lines(rows: string[]) {
  return rows.length ? rows.join("\n") : "None.";
}

function hourLabel(start: number | null, end: number | null) {
  if (start == null || end == null) return "No hours saved yet.";
  return `${String(start).padStart(2, "0")}:00–${String(end).padStart(2, "0")}:00`;
}

export function runJob(id: string, snap: Snap) {
  const job = jobById(id);
  const name = job?.name ?? id;
  const needs = snap.threads.filter((thread) => /urgent|today|invoice|receipt|asap|action/i.test(`${thread.subject} ${thread.from}`));
  const wait = snap.threads.filter((thread) => !needs.includes(thread));
  const mailLine =
    snap.threads.length === 0
      ? `No mail rows on this phone. ${snap.mailNote || "Nothing was invented."}`
      : `Needs you:\n${lines(needs.map((thread) => `${thread.from} — ${thread.subject}`))}\nCan wait:\n${lines(wait.map((thread) => `${thread.from} — ${thread.subject}`))}`;
  const agenda =
    snap.calendar === "live"
      ? lines(snap.events.map((event) => `${event.when ? `${event.when} · ` : ""}${event.title}`))
      : snap.calendar === "empty"
        ? "No events in the loaded window."
        : "Calendar is not live. No events were invented.";

  switch (id) {
    case "own-number":
    case "sip-route":
      return snap.myNumber
        ? `This phone's number is ${snap.myNumber}. A call leaves from this phone, so that is the number people see. Nothing is dialed until you allow it and tap Call.`
        : "I need your number before a call can show it. Say: my number is …";
    case "parallel-call":
      return snap.queueCount
        ? `${snap.queueCount} numbers are waiting. I call one at a time and keep the first person who answers. I stop after two misses.`
        : "Add the numbers on the phone. I call one at a time and keep the first person who answers.";
    case "live-transcript":
      return snap.lineCount
        ? `The call has ${snap.lineCount} lines of what was actually heard. I did not fill in the rest.`
        : "Nothing has been heard yet. On the call, tap Listen, and I will write only what comes through.";
    case "warm-transfer":
      return "Type the number to hand the call to, then tap Call. I do not dial it on my own.";
    case "multilingual":
      return `They hear the greeting in ${snap.lang}. Write that greeting in their language. Your notes stay in the words you type.`;
    case "ivr-hold":
      return snap.holdStopped
        ? "Stopped after 2 tries. No confirmation number was given."
        : "The menu is open. It stops after 2 tries and will not invent a confirmation number.";
    case "call-notes":
      return snap.input.trim()
        ? "Written on the call notes."
        : snap.lineCount
          ? "The notes from this call are on the phone."
          : "The call notes are empty. Type what you want kept.";
    case "ring-schedule":
      return `Ringing hours: ${hourLabel(snap.ringStart, snap.ringEnd)}. Outside those hours I stay quiet.`;
    case "inbox-triage":
    case "auto-label":
      return id === "auto-label"
        ? `Filing rules: subject contains receipt, invoice, or urgent. ${mailLine}`
        : mailLine;
    case "tone-draft":
    case "omnichannel":
      return `Draft, not sent:\n${snap.input.replace(/draft a reply|pass a note along/i, "").trim() || "Say what the note should say."}`;
    case "ocr":
      return snap.receipts.length
        ? lines(snap.receipts.map((receipt) => (receipt.words ? `${receipt.name}: ${receipt.words}` : `${receipt.name}: photo kept. No amount was read.`)))
        : "No receipt is on this phone yet. Add a photo on Day. Amounts are not guessed.";
    case "digest":
      return `Morning brief\nMail: ${snap.threads.length} loaded row${snap.threads.length === 1 ? "" : "s"}.\n${mailLine}\nCalendar:\n${agenda}`;
    case "cc-book":
      return snap.events.length
        ? `You could answer in the email, not with a scheduling link: "I can do ${snap.events[0]?.when || snap.events[0]?.title}." Nothing was sent.`
        : "No open time is on the calendar, so no time was suggested and nothing was sent.";
    case "tz-resolve":
      return `Protected hours ${hourLabel(snap.focusStart, snap.focusEnd)}. Name the cities in the sentence if you want a clock conversion. No zone was assumed.`;
    case "focus-defense":
      return `Focus stays on ${hourLabel(snap.focusStart, snap.focusEnd)}. Loaded events were not moved.`;
    case "slot-pack":
      return snap.events.length
        ? `Open tasks stay on the board. ${snap.tasks.filter((task) => task.column !== "done").length} are unfinished, and this desk will not invent a gap.`
        : "No calendar gaps are loaded, so tasks stay on the board.";
    case "dossier":
      return snap.events.length || snap.threads.length
        ? `Next loaded event:\n${agenda}\nLast loaded mail:\n${lines(snap.threads.slice(0, 3).map((thread) => `${thread.from} — ${thread.subject}`))}`
        : "No meeting and no mail are loaded, so there is no brief to invent.";
    case "pinned":
      return snap.notes.filter((note) => note.pinned).length
        ? lines(snap.notes.filter((note) => note.pinned).map((note) => note.text))
        : "No pinned notes yet. Add one on Memory. Pinned notes do not fade.";
    case "recall":
    case "memory-inspector":
      return snap.notes.length
        ? lines(snap.notes.map((note) => `${note.pinned ? "Pinned" : "Fading"} · ${note.text}`))
        : "No notes saved on this phone.";
    case "search-memory":
    case "rag": {
      const words = snap.input.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2);
      const hits = [...snap.notes.map((note) => note.text), ...snap.receipts.map((receipt) => receipt.words)].filter((text) =>
        words.some((word) => text.toLowerCase().includes(word)),
      );
      return hits.length ? lines(hits) : "Nothing saved on this phone matched. No outside file was opened.";
    }
    case "semantic-browser":
      return snap.pageWords
        ? `Words from the page you supplied:\n${snap.pageWords.slice(0, 700)}`
        : "No page is reduced yet. Paste one on Connect. Nothing was downloaded in its place.";
    case "credential-vault":
      return snap.secrets.length
        ? `Names only:\n${lines(snap.secrets.map((secret) => secret.name))}\nValues are not stored.`
        : "No secret names saved. This desk never stores the value.";
    case "bill-negotiate":
      return "No call was placed. Two tries is the limit. No confirmation number exists, because nobody gave one.";
    case "subs-cancel": {
      const hits = snap.threads.filter((thread) => /subscription|renew|billing|membership/i.test(thread.subject));
      return hits.length
        ? `Mail that looks repeating:\n${lines(hits.map((thread) => thread.subject))}\nDraft, not sent: Please cancel and reply with the result in writing.`
        : "No repeating-charge mail is in the loaded inbox. Nothing was cancelled.";
    }
    case "dispute": {
      const given = snap.input.match(/\b[A-Z0-9][A-Z0-9-]{5,}\b/);
      return given
        ? `You wrote ${given[0]}. No claim was filed from this phone.`
        : "No dispute was filed. There is no claim number in what you or the loaded mail actually gave.";
    }
    case "folders":
      return "Lists stay separate: Work, Errands, Sales, Family. They start empty until you add a task.";
    case "kanban":
      return `Draft ${snap.tasks.filter((task) => task.column === "draft").length}, Waiting ${snap.tasks.filter((task) => task.column === "waiting").length}, Doing ${snap.tasks.filter((task) => task.column === "doing").length}, Your OK ${snap.tasks.filter((task) => task.column === "ok").length}, Done ${snap.tasks.filter((task) => task.column === "done").length}. You finish the last step.`;
    case "cron":
      return snap.morningOn
        ? "Morning routine is on. It runs when you press it. A closed phone cannot wake this page by itself."
        : "Morning routine is off. Turn it on under Tasks. Nothing ran overnight.";
    case "workflow":
      return snap.order.length ? `Morning order:\n${lines(snap.order)}` : "No morning steps yet.";
    case "app-intents":
      return snap.reminders.length
        ? `Home-screen reminders:\n${lines(snap.reminders.slice(0, 3).map((item) => item.text))}`
        : "No reminders yet. Add up to three on Day.";
    case "mcp-bridge":
      return `Job names this phone can share:\n${lines(SKILLS.map((item) => item.name))}\nSecrets are not included.`;
    case "mesh":
      return "No nearby computer is paired. Nothing left this phone.";
    case "model-router":
      return "Grok answers when this desk already has a key. Otherwise the answer is written on this device. No key is typed in, and this page does not start a virtual machine.";
    case "permission-gate":
      return "Every job is Always, Ask me, or Never. Change one under Rules.";
    case "clarify":
      return "Say which job you meant. This desk will not guess.";
    case "circuit-breaker":
      return snap.holdStopped
        ? "Stopped after 2 tries. No confirmation number was made up."
        : `Hold menu has used ${snap.holdTries} of 2 tries.`;
    case "audit-log":
      return "The activity log is on Rules, with Start over.";
    default:
      return `${name} is on this phone. Nothing was sent, paid, or dialed.`;
  }
}
