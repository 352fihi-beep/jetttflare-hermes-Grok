import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useHermes } from "@/lib/hermes/store";
import { SKILLS, jobById, ruleName, type Rule, type ScreenId } from "./catalog";
import { runJob, type Note, type Receipt, type Task } from "./run";

type Choice = { id: string; name: string };
type Audit = { id: string; at: number; text: string };
type Named = { id: string; text: string };
type Secret = { id: string; name: string };

export type MenuAction = "billing" | "agent" | "repeat";
export type MenuItem = { key: string; label: string; action: MenuAction };
export type IvrStep =
  | "number"
  | "hours"
  | "greeting"
  | "menu"
  | "in"
  | "out"
  | "queue"
  | "hold"
  | "person"
  | "notes"
  | "transcript"
  | "transfer"
  | "language";
export type Spoken = { id: string; who: "you" | "them" | "hermes"; text: string };

const MENU: MenuItem[] = [
  { key: "1", label: "Billing", action: "billing" },
  { key: "2", label: "A person", action: "agent" },
  { key: "3", label: "Hear it again", action: "repeat" },
];

type Secretary = {
  screen: ScreenId;
  rules: Record<string, Rule>;
  tasks: Task[];
  notes: Note[];
  audit: Audit[];
  reminders: Named[];
  receipts: Receipt[];
  secrets: Secret[];
  pageWords: string;
  ringStart: number | null;
  ringEnd: number | null;
  focusStart: number | null;
  focusEnd: number | null;
  morningOn: boolean;
  order: string[];
  holdTries: number;
  holdStopped: boolean;
  choices: Choice[];
  myNumber: string | null;
  greeting: string;
  dial: string | null;
  takingCall: boolean;
  clearArmed: boolean;
  phoneOpen: boolean;
  step: IvrStep;
  lang: string;
  menu: MenuItem[];
  transcript: Spoken[];
  queue: string[];
  queueAt: number;
  kept: string | null;
  heard: string | null;
  transfer: string | null;
  setScreen: (screen: ScreenId) => void;
  setRule: (id: string, rule: Rule) => void;
  request: (id: string, input: string) => void;
  execute: (id: string, input: string) => void;
  clarify: (input: string, choices: Choice[]) => void;
  addTask: (title: string, folder: string) => void;
  moveTask: (id: string) => void;
  finishTask: (id: string) => void;
  addNote: (text: string, pinned: boolean) => void;
  pinNote: (id: string) => void;
  deleteNote: (id: string) => void;
  addReminder: (text: string) => void;
  addReceipt: (name: string, words: string) => void;
  addSecret: (name: string) => void;
  setPageWords: (words: string) => void;
  setRing: (start: number, end: number) => void;
  setFocus: (start: number, end: number) => void;
  setMorning: (on: boolean) => void;
  moveOrder: (index: number, dir: -1 | 1) => void;
  pressHold: (choice: string) => string;
  resetHold: () => void;
  setMyNumber: (value: string) => void;
  setGreeting: (value: string) => void;
  armDial: (value: string) => void;
  beginCall: () => void;
  armClear: () => void;
  openPhone: (step?: IvrStep) => void;
  closePhone: () => void;
  setStep: (step: IvrStep) => void;
  setLang: (lang: string) => void;
  setMenuLabel: (key: string, label: string) => void;
  addQueue: (number: string) => void;
  miss: () => string;
  keep: () => void;
  addLine: (who: Spoken["who"], text: string) => void;
  setHeard: (value: string) => void;
  setTransfer: (value: string) => void;
  answer: () => "ok" | "quiet" | "never";
  hangUp: () => void;
  startOver: () => void;
};

function nid() {
  return Math.random().toString(36).slice(2, 10);
}

function say(role: "you" | "hermes", text: string) {
  useHermes.getState().say(role, text);
}

const base = {
  screen: "desk" as ScreenId,
  rules: Object.fromEntries(SKILLS.map((job) => [job.id, job.rule])) as Record<string, Rule>,
  tasks: [] as Task[],
  notes: [] as Note[],
  audit: [] as Audit[],
  reminders: [] as Named[],
  receipts: [] as Receipt[],
  secrets: [] as Secret[],
  pageWords: "",
  ringStart: null as number | null,
  ringEnd: null as number | null,
  focusStart: null as number | null,
  focusEnd: null as number | null,
  morningOn: false,
  order: ["Sort the mail", "Morning brief", "Before the meeting"],
  holdTries: 0,
  holdStopped: false,
  choices: [] as Choice[],
  myNumber: null as string | null,
  greeting: "Hi, you've reached me.",
  dial: null as string | null,
  takingCall: false,
  clearArmed: false,
  phoneOpen: false,
  step: "number" as IvrStep,
  lang: "en-US",
  menu: MENU,
  transcript: [] as Spoken[],
  queue: [] as string[],
  queueAt: 0,
  kept: null as string | null,
  heard: null as string | null,
  transfer: null as string | null,
};

function log(text: string): Audit {
  return { id: nid(), at: Date.now(), text };
}

export const useSecretary = create<Secretary>()(
  persist(
    (set, get) => ({
      ...base,
      setScreen: (screen) => set({ screen, choices: [] }),
      setRule: (id, rule) =>
        set((state) => ({
          rules: { ...state.rules, [id]: rule },
          audit: [log(`${jobById(id)?.name ?? id} set to ${ruleName(rule)}.`), ...state.audit].slice(0, 40),
        })),
      clarify: (input, choices) => {
        say("you", input);
        say("hermes", `Which did you mean?\n${choices.map((choice) => choice.name).join("\n")}`);
        set({ choices, screen: "desk" });
      },
      request: (id, input) => {
        const job = jobById(id);
        if (!job) return;
        const rule = get().rules[id] ?? job.rule;
        say("you", input);
        set((state) => ({ audit: [log(`Asked ${job.name} (${ruleName(rule)}).`), ...state.audit].slice(0, 40), choices: [] }));
        if (rule === "never" && id !== "credential-vault") {
          say("hermes", `I won't do that. You set “${job.name}” to never.`);
          return;
        }
        if (rule === "ask") {
          useHermes.getState().queueApproval({
            action: `job:${id}`,
            detail: job.name,
            skillId: id,
          });
          say("hermes", `I can do “${job.name}.” Nothing happens until you allow it.`);
          set({ screen: "desk" });
          return;
        }
        get().execute(id, input);
      },
      execute: (id, input) => {
        const state = get();
        const desk = useHermes.getState().desk;
        const reply = runJob(id, {
          threads: desk.threads,
          events: desk.events,
          calendar: desk.calendar,
          mailNote: desk.note,
          notes: state.notes,
          tasks: state.tasks,
          reminders: state.reminders,
          receipts: state.receipts,
          pageWords: state.pageWords,
          secrets: state.secrets,
          ringStart: state.ringStart,
          ringEnd: state.ringEnd,
          focusStart: state.focusStart,
          focusEnd: state.focusEnd,
          morningOn: state.morningOn,
          order: state.order,
          holdTries: state.holdTries,
          holdStopped: state.holdStopped,
          myNumber: state.myNumber,
          lang: state.lang,
          queueCount: state.queue.length,
          lineCount: state.transcript.length,
          heard: state.heard,
          input,
        });
        if (id === "call-notes" && input.trim()) {
          set((current) => ({
            notes: [{ id: nid(), text: input.trim(), pinned: false, touched: Date.now() }, ...current.notes].slice(0, 40),
          }));
        }
        const phoneStep: Partial<Record<string, IvrStep>> = {
          "own-number": "number",
          "sip-route": "number",
          "parallel-call": "queue",
          "ivr-hold": "menu",
          "live-transcript": "transcript",
          "warm-transfer": "transfer",
          "call-notes": "notes",
          "multilingual": "language",
          "ring-schedule": "hours",
        };
        const screen = phoneStep[id]
          ? "phone"
          : id === "ocr" || id === "focus-defense" || id === "dossier" || id === "app-intents"
            ? "day"
            : id === "folders" || id === "kanban" || id === "cron" || id === "workflow"
              ? "crew"
              : id === "recall" || id === "memory-inspector" || id === "pinned"
                ? "memory"
                : id === "semantic-browser" || id === "mcp-bridge" || id === "mesh" || id === "model-router"
                  ? "link"
                  : id === "permission-gate" || id === "audit-log" || id === "credential-vault" || id === "circuit-breaker"
                    ? "vault"
                    : state.screen;
        say("hermes", reply);
        set((current) => ({
          screen,
          phoneOpen: phoneStep[id] ? true : current.phoneOpen,
          step: phoneStep[id] ?? current.step,
          audit: [log(`Ran ${jobById(id)?.name ?? id}.`), ...current.audit].slice(0, 40),
        }));
      },
      addTask: (title, folder) =>
        set((state) => ({
          tasks: [...state.tasks, { id: nid(), title, column: "draft", folder }],
        })),
      moveTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) => {
            if (task.id !== id || task.column === "ok" || task.column === "done") return task;
            const next = task.column === "draft" ? "waiting" : task.column === "waiting" ? "doing" : "ok";
            return { ...task, column: next };
          }),
        })),
      finishTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) => (task.id === id && task.column === "ok" ? { ...task, column: "done" } : task)),
          audit: [log("You finished the last step."), ...state.audit].slice(0, 40),
        })),
      addNote: (text, pinned) =>
        set((state) => ({
          notes: [{ id: nid(), text, pinned, touched: Date.now() }, ...state.notes].slice(0, 40),
        })),
      pinNote: (id) =>
        set((state) => ({
          notes: state.notes.map((note) => (note.id === id ? { ...note, pinned: !note.pinned, touched: Date.now() } : note)),
        })),
      deleteNote: (id) => set((state) => ({ notes: state.notes.filter((note) => note.id !== id) })),
      addReminder: (text) =>
        set((state) => ({ reminders: [...state.reminders, { id: nid(), text }].slice(0, 3) })),
      addReceipt: (name, words) =>
        set((state) => ({
          receipts: [{ id: nid(), name, words }, ...state.receipts].slice(0, 12),
        })),
      addSecret: (name) =>
        set((state) => ({
          secrets: [...state.secrets, { id: nid(), name: name.slice(0, 48) }].slice(0, 20),
          audit: [log(`Saved secret name ${name.slice(0, 48)}. Value not stored.`), ...state.audit].slice(0, 40),
        })),
      setPageWords: (pageWords) => set({ pageWords: pageWords.slice(0, 4000) }),
      setRing: (ringStart, ringEnd) => set({ ringStart, ringEnd }),
      setFocus: (focusStart, focusEnd) => set({ focusStart, focusEnd }),
      setMorning: (morningOn) => set({ morningOn }),
      moveOrder: (index, dir) =>
        set((state) => {
          const next = state.order.slice();
          const to = index + dir;
          if (to < 0 || to >= next.length) return {};
          const [row] = next.splice(index, 1);
          next.splice(to, 0, row);
          return { order: next };
        }),
      pressHold: (choice) => {
        const state = get();
        if (state.holdStopped) return "Stopped after 2 tries. No confirmation number.";
        const tries = state.holdTries + 1;
        const stopped = tries >= 2 && choice !== "agent";
        const line =
          choice === "agent"
            ? "They're with you now."
            : stopped
              ? "Stopped after 2 tries. No confirmation number was given."
              : `Try ${tries} of 2. No confirmation number.`;
        set({
          holdTries: choice === "agent" ? state.holdTries : tries,
          holdStopped: stopped,
          step: choice === "agent" ? "person" : stopped ? "hold" : choice === "repeat" ? "menu" : "hold",
          phoneOpen: true,
          audit: [log(`Hold menu: ${choice}. ${line}`), ...state.audit].slice(0, 40),
        });
        return line;
      },
      resetHold: () => set({ holdTries: 0, holdStopped: false }),
      setMyNumber: (myNumber) =>
        set((state) => ({
          myNumber,
          audit: [log(`Saved your number ${myNumber}.`), ...state.audit].slice(0, 40),
        })),
      setGreeting: (greeting) => set({ greeting: greeting.slice(0, 240) }),
      armDial: (dial) => set({ dial, phoneOpen: true, step: "out" }),
      beginCall: () => set({ takingCall: true, holdTries: 0, holdStopped: false, phoneOpen: true, step: "menu" }),
      armClear: () => set({ clearArmed: true }),
      openPhone: (step = "number") => set({ phoneOpen: true, step }),
      closePhone: () => set({ phoneOpen: false, screen: "desk" }),
      setStep: (step) => set({ step, phoneOpen: true }),
      setLang: (lang) => set({ lang }),
      setMenuLabel: (key, label) =>
        set((state) => ({
          menu: state.menu.map((item) => (item.key === key ? { ...item, label: label.slice(0, 40) } : item)),
        })),
      addQueue: (number) =>
        set((state) => ({ queue: [...state.queue, number].slice(0, 6) })),
      miss: () => {
        const state = get();
        const tries = state.holdTries + 1;
        const next = state.queueAt + 1;
        const stopped = tries >= 2 || next >= state.queue.length;
        set({
          holdTries: tries,
          queueAt: Math.min(next, Math.max(state.queue.length - 1, 0)),
          holdStopped: stopped,
          step: "queue",
        });
        return stopped
          ? "Stopped after 2 tries. No one was kept, and no confirmation number was made up."
          : "No answer. Next number is ready.";
      },
      keep: () => {
        const state = get();
        const number = state.queue[state.queueAt] ?? state.dial;
        set({ kept: number, step: "person", takingCall: true, phoneOpen: true });
      },
      addLine: (who, text) =>
        set((state) => ({
          transcript: text.trim()
            ? [...state.transcript, { id: nid(), who, text: text.trim() }].slice(-40)
            : state.transcript,
        })),
      setHeard: (heard) => set({ heard: heard.trim() || null }),
      setTransfer: (transfer) => set({ transfer }),
      answer: () => {
        const state = get();
        const hour = new Date().getHours();
        const blocked = ["own-number", "ivr-hold", "warm-transfer"].some((id) => state.rules[id] === "never");
        if (blocked) return "never";
        if (state.ringStart != null && state.ringEnd != null && (hour < state.ringStart || hour >= state.ringEnd)) {
          set({ phoneOpen: true, step: "hours", takingCall: false });
          return "quiet";
        }
        set({ takingCall: true, phoneOpen: true, step: "in", holdTries: 0, holdStopped: false });
        return "ok";
      },
      hangUp: () =>
        set({ takingCall: false, dial: null, step: "number", holdTries: 0, holdStopped: false }),
      startOver: () => {
        set({ ...base, rules: Object.fromEntries(SKILLS.map((job) => [job.id, job.rule])) });
        useHermes.getState().clearPhone();
      },
    }),
    { name: "secretary-os-v1" },
  ),
);
