import { useState } from "react";
import { useHermes } from "@/lib/hermes/store";
import { decide } from "@/lib/secretary/act";
import {
  DOMAINS,
  FIELD,
  GUARDRAILS,
  RULES,
  SKILLS,
  SCREENS,
  counts,
  jobById,
  ruleName,
  wordsOnly,
  type Rule,
} from "@/lib/secretary/catalog";
import { useSecretary } from "@/lib/secretary/store";
import { DeskCare } from "./DeskCare";

const COLUMNS = [
  ["draft", "Draft"],
  ["waiting", "Waiting"],
  ["doing", "Doing"],
  ["ok", "Your OK"],
  ["done", "Done"],
] as const;

function fade(touched: number, pinned: boolean) {
  if (pinned) return 1;
  const days = (Date.now() - touched) / 86_400_000;
  if (days < 1) return 1;
  if (days < 3) return 0.62;
  return 0.35;
}

export function Secretary() {
  const screen = useSecretary((s) => s.screen);
  const what = SCREENS.find((item) => item.id === screen)?.what ?? "";
  return (
    <section className="absolute inset-x-0 top-32 bottom-[6.4rem] z-20 overflow-y-auto border-t border-line bg-bg/95 px-3 py-3 md:top-28">
      <p className="font-mono text-[11px] tracking-widest text-primary">{SCREENS.find((item) => item.id === screen)?.name}</p>
      <p className="mb-3 text-sm text-muted">{what}</p>
      {screen === "day" && <Day />}
      {screen === "phone" && <Phone />}
      {screen === "crew" && <Tasks />}
      {screen === "skills" && <Jobs />}
      {screen === "memory" && <Memory />}
      {screen === "link" && <Connect />}
      {screen === "field" && <Compare />}
      {screen === "vault" && <Rules />}
    </section>
  );
}

function Day() {
  const events = useHermes((s) => s.desk.events);
  const calendar = useHermes((s) => s.desk.calendar);
  const reminders = useSecretary((s) => s.reminders);
  const receipts = useSecretary((s) => s.receipts);
  const addReminder = useSecretary((s) => s.addReminder);
  const addReceipt = useSecretary((s) => s.addReceipt);
  const focusStart = useSecretary((s) => s.focusStart);
  const focusEnd = useSecretary((s) => s.focusEnd);
  const setFocus = useSecretary((s) => s.setFocus);
  const [text, setText] = useState("");
  const day = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  return (
    <div className="flex flex-col gap-3">
      <h2 className="font-sans text-2xl">{day}</h2>
      <p className="text-sm text-muted">
        {calendar === "live"
          ? events.length
            ? events.map((event) => `${event.when ? `${event.when} · ` : ""}${event.title}`).join(" · ")
            : "Calendar is live and empty."
          : "No calendar rows loaded. Nothing was filled in."}
      </p>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim() || reminders.length >= 3) return;
          addReminder(text.trim());
          setText("");
        }}
      >
        <input value={text} onChange={(event) => setText(event.target.value)} placeholder="Reminder" className="min-h-11 min-w-0 flex-1 border border-line bg-surface px-3 font-mono text-sm" />
        <button type="submit" className="min-h-11 bg-primary px-3 font-mono text-xs text-bg">Add</button>
      </form>
      {reminders.map((item) => (
        <p key={item.id} className="border border-line px-3 py-2 font-mono text-sm">{item.text}</p>
      ))}
      <label className="block text-sm">
        Receipt photo
        <input
          type="file"
          accept="image/*,.txt"
          className="mt-1 block w-full text-sm"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            if (!file.type.startsWith("text")) {
              addReceipt(file.name, "");
              return;
            }
            void file.text().then((words) => addReceipt(file.name, wordsOnly(words).slice(0, 500)));
          }}
        />
      </label>
      {receipts.map((receipt) => (
        <p key={receipt.id} className="text-sm text-muted">
          {receipt.words ? `${receipt.name}: ${receipt.words}` : `${receipt.name}: photo kept. No amount was read.`}
        </p>
      ))}
      <div className="flex gap-2">
        <Hour label="Focus from" value={focusStart} onChange={(value) => setFocus(value, focusEnd ?? value + 2)} />
        <Hour label="until" value={focusEnd} onChange={(value) => setFocus(focusStart ?? Math.max(0, value - 2), value)} />
      </div>
    </div>
  );
}

function Hour({ label, value, onChange }: { label: string; value: number | null; onChange: (value: number) => void }) {
  return (
    <label className="font-mono text-xs text-muted">
      {label}
      <input
        type="number"
        min={0}
        max={23}
        value={value ?? ""}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-1 block min-h-11 w-24 border border-line bg-surface px-2 font-mono text-sm text-fg"
      />
    </label>
  );
}

function Phone() {
  const ringStart = useSecretary((s) => s.ringStart);
  const ringEnd = useSecretary((s) => s.ringEnd);
  const setRing = useSecretary((s) => s.setRing);
  const pressHold = useSecretary((s) => s.pressHold);
  const resetHold = useSecretary((s) => s.resetHold);
  const holdStopped = useSecretary((s) => s.holdStopped);
  const [line, setLine] = useState("Practice menu. This does not dial.");
  const hour = new Date().getHours();
  const open = ringStart != null && ringEnd != null && hour >= ringStart && hour < ringEnd;
  return (
    <div className="flex flex-col gap-3">
      <p className="border border-accent px-3 py-2 font-mono text-xs text-accent">Does not dial.</p>
      <div className="flex gap-2">
        <Hour label="Ring from" value={ringStart} onChange={(value) => setRing(value, ringEnd ?? Math.min(23, value + 8))} />
        <Hour label="until" value={ringEnd} onChange={(value) => setRing(ringStart ?? Math.max(0, value - 8), value)} />
      </div>
      <p className="text-sm">{ringStart == null ? "Set hours before the phone is allowed to ring." : open ? "Inside ringing hours." : "Outside ringing hours. It would stay quiet."}</p>
      <p className="font-mono text-sm">{line}</p>
      <div className="flex flex-wrap gap-2">
        {["billing", "repeat", "agent"].map((choice) => (
          <button key={choice} type="button" disabled={holdStopped && choice !== "agent"} className="min-h-11 border border-line px-3 font-mono text-xs disabled:opacity-40" onClick={() => setLine(pressHold(choice))}>
            {choice}
          </button>
        ))}
        <button type="button" className="min-h-11 border border-line px-3 font-mono text-xs" onClick={() => { resetHold(); setLine("Practice menu reset. This does not dial."); }}>
          Reset
        </button>
      </div>
    </div>
  );
}

function Tasks() {
  const tasks = useSecretary((s) => s.tasks);
  const addTask = useSecretary((s) => s.addTask);
  const moveTask = useSecretary((s) => s.moveTask);
  const finishTask = useSecretary((s) => s.finishTask);
  const morningOn = useSecretary((s) => s.morningOn);
  const setMorning = useSecretary((s) => s.setMorning);
  const order = useSecretary((s) => s.order);
  const moveOrder = useSecretary((s) => s.moveOrder);
  const [title, setTitle] = useState("");
  const [folder, setFolder] = useState("Work");
  return (
    <div className="flex flex-col gap-3">
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim()) return;
          addTask(title.trim(), folder);
          setTitle("");
        }}
      >
        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Task" className="min-h-11 min-w-0 flex-1 border border-line bg-surface px-3 font-mono text-sm" />
        <select value={folder} onChange={(event) => setFolder(event.target.value)} className="min-h-11 border border-line bg-surface px-2 font-mono text-sm">
          {["Work", "Errands", "Sales", "Family"].map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <button type="submit" className="min-h-11 bg-primary px-3 font-mono text-xs text-bg">Add</button>
      </form>
      <div className="grid gap-2 md:grid-cols-5">
        {COLUMNS.map(([id, name]) => (
          <div key={id} className="border border-line p-2">
            <p className="font-mono text-[10px] tracking-widest text-primary">{name}</p>
            {tasks.filter((task) => task.column === id).map((task) => (
              <div key={task.id} className="mt-2 border border-line p-2">
                <p className="text-sm">{task.title}</p>
                <p className="font-mono text-[10px] text-muted">{task.folder}</p>
                {id !== "done" && id !== "ok" && (
                  <button type="button" className="mt-1 min-h-11 font-mono text-[11px] text-primary" onClick={() => moveTask(task.id)}>Move ahead</button>
                )}
                {id === "ok" && (
                  <button type="button" className="mt-1 min-h-11 font-mono text-[11px] text-accent" onClick={() => finishTask(task.id)}>You finish</button>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <label className="flex min-h-11 items-center gap-2 font-mono text-sm">
        <input type="checkbox" checked={morningOn} onChange={(event) => setMorning(event.target.checked)} />
        Morning routine on
      </label>
      {order.map((step, index) => (
        <div key={step} className="flex items-center justify-between gap-2 border border-line px-3 py-2">
          <span className="text-sm">{step}</span>
          <span className="flex gap-2">
            <button type="button" className="min-h-11 px-2 font-mono text-xs" onClick={() => moveOrder(index, -1)}>Up</button>
            <button type="button" className="min-h-11 px-2 font-mono text-xs" onClick={() => moveOrder(index, 1)}>Down</button>
          </span>
        </div>
      ))}
    </div>
  );
}

function Jobs() {
  const request = useSecretary((s) => s.request);
  const rules = useSecretary((s) => s.rules);
  const [query, setQuery] = useState("");
  const [domain, setDomain] = useState("All");
  const tally = counts();
  const rows = SKILLS.filter((job) => (domain === "All" || job.domain === domain) && `${job.name} ${job.summary}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-xs text-muted">
        {tally.skills} jobs · {tally.onThisPhone} on this phone · {tally.asksFirst} ask first · {tally.domains} domains
      </p>
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search jobs" className="min-h-11 border border-line bg-surface px-3 font-mono text-sm" />
      <div className="flex gap-2 overflow-x-auto">
        {["All", ...DOMAINS.map((item) => item.name)].map((name) => (
          <button key={name} type="button" className={name === domain ? "min-h-11 shrink-0 bg-primary px-3 font-mono text-xs text-bg" : "min-h-11 shrink-0 border border-line px-3 font-mono text-xs"} onClick={() => setDomain(name)}>
            {name}
          </button>
        ))}
      </div>
      {rows.map((job) => (
        <article key={job.id} className="border border-line p-3">
          <p className="font-mono text-[10px] tracking-widest text-accent">{job.domain} · {ruleName(rules[job.id] ?? job.rule)} · {job.where === "asks-first" ? "asks first" : "on this phone"}</p>
          <h3 className="font-sans text-lg">{job.name}</h3>
          <p className="text-sm text-muted">{job.summary}</p>
          <button type="button" className="mt-2 min-h-11 bg-primary px-3 font-mono text-xs text-bg" onClick={() => request(job.id, job.name)}>Run</button>
        </article>
      ))}
    </div>
  );
}

function Memory() {
  const notes = useSecretary((s) => s.notes);
  const user = useHermes((s) => s.user);
  const memory = useHermes((s) => s.memory);
  const addNote = useSecretary((s) => s.addNote);
  const pinNote = useSecretary((s) => s.pinNote);
  const deleteNote = useSecretary((s) => s.deleteNote);
  const [text, setText] = useState("");
  return (
    <div className="flex flex-col gap-3">
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!text.trim()) return;
          addNote(text.trim(), false);
          setText("");
        }}
      >
        <input value={text} onChange={(event) => setText(event.target.value)} placeholder="Note" className="min-h-11 min-w-0 flex-1 border border-line bg-surface px-3 font-mono text-sm" />
        <button type="submit" className="min-h-11 bg-primary px-3 font-mono text-xs text-bg">Save</button>
      </form>
      {notes.map((note) => (
        <article key={note.id} className="border border-line p-3" style={{ opacity: fade(note.touched, note.pinned) }}>
          <p className="text-sm">{note.text}</p>
          <div className="mt-2 flex gap-2">
            <button type="button" className="min-h-11 font-mono text-xs text-primary" onClick={() => pinNote(note.id)}>{note.pinned ? "Unpin" : "Pin"}</button>
            <button type="button" className="min-h-11 font-mono text-xs text-muted" onClick={() => deleteNote(note.id)}>Delete</button>
          </div>
        </article>
      ))}
      <p className="font-mono text-[10px] tracking-widest text-primary">WHAT IT BELIEVES</p>
      <p className="whitespace-pre-wrap font-mono text-sm">{user}</p>
      <p className="whitespace-pre-wrap font-mono text-sm text-muted">{memory}</p>
    </div>
  );
}

function Connect() {
  const pageWords = useSecretary((s) => s.pageWords);
  const setPageWords = useSecretary((s) => s.setPageWords);
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("");
  return (
    <div className="flex flex-col gap-3">
      <DeskCare />
      <p className="text-sm">A page is reduced to its words. Secrets are not included.</p>
      <textarea value={pageWords} onChange={(event) => setPageWords(wordsOnly(event.target.value))} rows={6} placeholder="Paste a page" className="w-full border border-line bg-surface p-3 font-mono text-sm" />
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setStatus("Asking for the page…");
          void fetch(url)
            .then(async (res) => {
              if (!res.ok) throw new Error(String(res.status));
              setPageWords(wordsOnly(await res.text()));
              setStatus("Reduced to words. The page itself was not kept.");
            })
            .catch(() => {
              setStatus("That page did not load. Nothing was filled in. Paste the words instead.");
            });
        }}
      >
        <input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" className="min-h-11 min-w-0 flex-1 border border-line bg-surface px-3 font-mono text-sm" />
        <button type="submit" className="min-h-11 border border-primary px-3 font-mono text-xs text-primary">Reduce</button>
      </form>
      {status && <p className="text-sm text-muted">{status}</p>}
      <p className="font-mono text-xs text-muted">{SKILLS.length} job names can be shared. Secret values cannot.</p>
    </div>
  );
}

function Compare() {
  return (
    <div className="flex flex-col gap-3">
      {FIELD.map((row) => (
        <article key={row.name} className="border border-line p-3">
          <h3 className="font-sans text-lg">{row.name}</h3>
          <p className="mt-1 text-sm">{row.covers}</p>
          <p className="mt-2 font-mono text-xs text-accent">{row.charge}</p>
        </article>
      ))}
    </div>
  );
}

function Rules() {
  const rules = useSecretary((s) => s.rules);
  const setRule = useSecretary((s) => s.setRule);
  const audit = useSecretary((s) => s.audit);
  const secrets = useSecretary((s) => s.secrets);
  const addSecret = useSecretary((s) => s.addSecret);
  const startOver = useSecretary((s) => s.startOver);
  const approvals = useHermes((s) => s.approvals);
  const setInstallOpen = useHermes((s) => s.setInstallOpen);
  const [name, setName] = useState("");
  const [armed, setArmed] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      {GUARDRAILS.map((line) => (
        <p key={line} className="border border-line px-3 py-2 text-sm">{line}</p>
      ))}
      {approvals.filter((item) => item.status === "pending").map((item) => (
        <div key={item.id} className="border border-accent p-3">
          <p className="font-mono text-xs text-accent">Ask me · {item.detail}</p>
          <div className="mt-2 flex gap-2">
            <button type="button" className="min-h-11 bg-primary px-3 font-mono text-xs text-bg" onClick={() => decide(item.id, "allowed")}>Allow</button>
            <button type="button" className="min-h-11 border border-line px-3 font-mono text-xs" onClick={() => decide(item.id, "denied")}>Deny</button>
          </div>
        </div>
      ))}
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim()) return;
          addSecret(name.trim());
          setName("");
        }}
      >
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Secret name only" className="min-h-11 min-w-0 flex-1 border border-line bg-surface px-3 font-mono text-sm" />
        <button type="submit" className="min-h-11 border border-line px-3 font-mono text-xs">Save name</button>
      </form>
      {secrets.map((secret) => (
        <p key={secret.id} className="font-mono text-sm">{secret.name}</p>
      ))}
      {DOMAINS.map((domain) => (
        <div key={domain.id}>
          <p className="mt-2 font-mono text-[10px] tracking-widest text-primary">{domain.name}</p>
          {SKILLS.filter((job) => job.domain === domain.name).map((job) => (
            <label key={job.id} className="mt-2 flex items-center justify-between gap-3 border border-line px-3 py-2">
              <span className="text-sm">{job.name}</span>
              <select
                value={rules[job.id] ?? job.rule}
                onChange={(event) => setRule(job.id, event.target.value as Rule)}
                className="min-h-11 border border-line bg-bg px-2 font-mono text-xs"
              >
                {RULES.map((rule) => (
                  <option key={rule.id} value={rule.id}>{rule.name}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ))}
      <p className="font-mono text-[10px] tracking-widest text-primary">WHAT HAPPENED</p>
      {audit.length === 0 && <p className="text-sm text-muted">Nothing yet.</p>}
      {audit.map((item) => (
        <p key={item.id} className="font-mono text-xs text-muted">{new Date(item.at).toLocaleString()} · {item.text}</p>
      ))}
      <button type="button" className="min-h-11 border border-primary px-3 font-mono text-xs text-primary" onClick={() => setInstallOpen(true)}>Phone app download</button>
      {armed ? (
        <button type="button" className="min-h-11 bg-accent px-3 font-mono text-xs text-bg" onClick={() => startOver()}>Clear this phone</button>
      ) : (
        <button type="button" className="min-h-11 border border-accent px-3 font-mono text-xs text-accent" onClick={() => setArmed(true)}>Start over</button>
      )}
      <p className="text-xs text-muted">{jobById("audit-log")?.summary}</p>
    </div>
  );
}
