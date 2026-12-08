import { useState } from "react";
import { useHermes } from "@/lib/hermes/store";
import { phoneDigits } from "@/lib/secretary/talk";
import { useSecretary, type IvrStep } from "@/lib/secretary/store";

const STEPS: { id: IvrStep; name: string }[] = [
  { id: "number", name: "Your number" },
  { id: "hours", name: "Hours" },
  { id: "greeting", name: "Greeting" },
  { id: "menu", name: "Menu" },
  { id: "language", name: "Language" },
  { id: "in", name: "Incoming" },
  { id: "out", name: "Outgoing" },
  { id: "queue", name: "A few places" },
  { id: "hold", name: "Hold" },
  { id: "person", name: "A person" },
  { id: "notes", name: "Notes" },
  { id: "transcript", name: "What was heard" },
  { id: "transfer", name: "Hand off" },
];

const LANGS = [
  { id: "en-US", name: "English" },
  { id: "es-ES", name: "Spanish" },
  { id: "fr-FR", name: "French" },
];

function speak(text: string, lang: string) {
  if (typeof window === "undefined" || !window.speechSynthesis || !text.trim()) return;
  window.speechSynthesis.cancel();
  const line = new SpeechSynthesisUtterance(text);
  line.lang = lang;
  window.speechSynthesis.speak(line);
}

function listen(onText: (value: string) => void) {
  const w = window as Window & {
    SpeechRecognition?: new () => SpeechRec;
    webkitSpeechRecognition?: new () => SpeechRec;
  };
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    onText("");
    return;
  }
  const rec = new Ctor();
  rec.lang = "en-US";
  rec.onresult = (event) => onText(event.results[0]?.[0]?.transcript ?? "");
  rec.onerror = () => onText("");
  rec.start();
}

type SpeechRec = {
  lang: string;
  start: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
};

export function Ivr() {
  const step = useSecretary((s) => s.step);
  const setStep = useSecretary((s) => s.setStep);
  const closePhone = useSecretary((s) => s.closePhone);
  const myNumber = useSecretary((s) => s.myNumber);
  const setMyNumber = useSecretary((s) => s.setMyNumber);
  const ringStart = useSecretary((s) => s.ringStart);
  const ringEnd = useSecretary((s) => s.ringEnd);
  const setRing = useSecretary((s) => s.setRing);
  const greeting = useSecretary((s) => s.greeting);
  const setGreeting = useSecretary((s) => s.setGreeting);
  const menu = useSecretary((s) => s.menu);
  const setMenuLabel = useSecretary((s) => s.setMenuLabel);
  const lang = useSecretary((s) => s.lang);
  const setLang = useSecretary((s) => s.setLang);
  const takingCall = useSecretary((s) => s.takingCall);
  const holdTries = useSecretary((s) => s.holdTries);
  const holdStopped = useSecretary((s) => s.holdStopped);
  const pressHold = useSecretary((s) => s.pressHold);
  const answer = useSecretary((s) => s.answer);
  const hangUp = useSecretary((s) => s.hangUp);
  const dial = useSecretary((s) => s.dial);
  const queue = useSecretary((s) => s.queue);
  const queueAt = useSecretary((s) => s.queueAt);
  const addQueue = useSecretary((s) => s.addQueue);
  const miss = useSecretary((s) => s.miss);
  const keep = useSecretary((s) => s.keep);
  const kept = useSecretary((s) => s.kept);
  const transcript = useSecretary((s) => s.transcript);
  const addLine = useSecretary((s) => s.addLine);
  const heard = useSecretary((s) => s.heard);
  const setHeard = useSecretary((s) => s.setHeard);
  const transfer = useSecretary((s) => s.transfer);
  const setTransfer = useSecretary((s) => s.setTransfer);
  const addNote = useSecretary((s) => s.addNote);
  const notes = useSecretary((s) => s.notes);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");

  function sayHeard(text: string) {
    if (!text.trim()) {
      setNotice("I didn't hear anything. Nothing was written.");
      return;
    }
    addLine("them", text);
    setNotice("");
  }

  return (
    <section className="absolute inset-0 z-40 flex flex-col bg-bg text-fg">
      <header className="flex items-center justify-between gap-3 px-4 py-3 pr-28">
        <h2 className="font-sans text-xl">Phone</h2>
        <button type="button" className="min-h-11 px-3 text-sm" onClick={closePhone}>
          Back
        </button>
      </header>
      <div className="flex gap-2 overflow-x-auto px-4 pb-2">
        {STEPS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setStep(item.id)}
            className={
              step === item.id
                ? "min-h-11 shrink-0 rounded-full bg-primary px-3 text-sm text-bg"
                : "min-h-11 shrink-0 rounded-full border border-line px-3 text-sm"
            }
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {step === "number" && (
          <div className="flex flex-col gap-3">
            <p className="text-base">{myNumber ? `People see ${myNumber}.` : "No number saved yet."}</p>
            <p className="text-sm text-muted">A call leaves from this phone. Hermes does not use a shared line.</p>
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const saved = phoneDigits(draft);
                if (!saved) {
                  setNotice("That needs to be a full phone number.");
                  return;
                }
                setMyNumber(saved);
                setDraft("");
                setNotice("Saved.");
              }}
            >
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Your number" className="min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4" />
              <button type="submit" className="min-h-12 rounded-full bg-primary px-4 text-sm text-bg">Save</button>
            </form>
          </div>
        )}
        {step === "hours" && (
          <Hours start={ringStart} end={ringEnd} onSave={setRing} />
        )}
        {step === "greeting" && (
          <label className="block text-sm">
            What they hear first
            <textarea value={greeting} onChange={(event) => setGreeting(event.target.value)} rows={4} className="mt-2 w-full rounded-2xl border border-line bg-surface p-3 text-base" />
          </label>
        )}
        {step === "menu" && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted">Two tries, then I stop. I never make up a confirmation number.</p>
            {menu.map((item) => (
              <label key={item.key} className="block text-sm">
                Press {item.key}
                <input
                  value={item.label}
                  onChange={(event) => setMenuLabel(item.key, event.target.value)}
                  className="mt-1 block min-h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base"
                />
              </label>
            ))}
            {takingCall &&
              menu.map((item) => (
                <button key={`go-${item.key}`} type="button" disabled={holdStopped && item.action !== "agent"} className="min-h-12 rounded-full border border-line text-left px-4 disabled:opacity-40" onClick={() => setNotice(pressHold(item.action))}>
                  {item.key} · {item.label}
                </button>
              ))}
          </div>
        )}
        {step === "language" && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted">Write the greeting in the language they should hear. Your notes stay in your words.</p>
            {LANGS.map((item) => (
              <button key={item.id} type="button" onClick={() => setLang(item.id)} className={lang === item.id ? "min-h-12 rounded-full bg-primary px-4 text-bg" : "min-h-12 rounded-full border border-line px-4"}>
                {item.name}
              </button>
            ))}
            <button type="button" className="min-h-12 rounded-full border border-line" onClick={() => speak(greeting, lang)}>
              Play greeting
            </button>
          </div>
        )}
        {step === "in" && (
          <div className="flex flex-col gap-3">
            <p className="text-base">{takingCall ? "On the call." : "Not on a call yet."}</p>
            <button
              type="button"
              className="min-h-12 rounded-full bg-primary text-bg"
              onClick={() => {
                const result = answer();
                if (result === "never") setNotice("You told me never to take calls.");
                else if (result === "quiet") setNotice("Outside your hours. I stayed quiet.");
                else {
                  addLine("hermes", greeting);
                  speak(`${greeting} ${menu.map((item) => `Press ${item.key} for ${item.label}.`).join(" ")}`, lang);
                  setStep("menu");
                }
              }}
            >
              Answer
            </button>
            {takingCall && (
              <button type="button" className="min-h-12 rounded-full border border-line" onClick={hangUp}>
                Hang up
              </button>
            )}
          </div>
        )}
        {step === "out" && <Outgoing myNumber={myNumber} dial={dial} />}
        {step === "queue" && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted">I call one at a time and keep the first person who answers.</p>
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const saved = phoneDigits(draft);
                if (!saved) {
                  setNotice("That needs to be a full number.");
                  return;
                }
                addQueue(saved);
                setDraft("");
              }}
            >
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="A number" className="min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4" />
              <button type="submit" className="min-h-12 rounded-full bg-primary px-4 text-sm text-bg">Add</button>
            </form>
            {queue.map((number, index) => (
              <p key={number} className={index === queueAt ? "text-base" : "text-sm text-muted"}>
                {index === queueAt ? "Now · " : ""}{number}
              </p>
            ))}
            {queue[queueAt] && !holdStopped && (
              <a href={`tel:${queue[queueAt]}`} className="flex min-h-12 items-center justify-center rounded-full bg-accent text-bg">
                Call {queue[queueAt]}
              </a>
            )}
            <div className="flex gap-2">
              <button type="button" className="min-h-12 flex-1 rounded-full border border-line" onClick={() => { keep(); setNotice(queue[queueAt] ? `Keeping ${queue[queueAt]}.` : "No number to keep."); }}>
                They answered
              </button>
              <button type="button" className="min-h-12 flex-1 rounded-full border border-line" onClick={() => setNotice(miss())}>
                No answer
              </button>
            </div>
            {kept && <p className="text-sm">Kept {kept}.</p>}
          </div>
        )}
        {step === "hold" && (
          <div className="flex flex-col gap-3">
            <p className="text-base">{holdStopped ? "Stopped after 2 tries." : `Try ${holdTries} of 2.`}</p>
            <p className="text-sm text-muted">No confirmation number unless you type one they actually said.</p>
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                setHeard(draft);
                setDraft("");
                setNotice(draft.trim() ? "Saved the number they gave you." : "Nothing was saved.");
              }}
            >
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Number they said" className="min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4" />
              <button type="submit" className="min-h-12 rounded-full bg-primary px-4 text-sm text-bg">Save</button>
            </form>
            {heard && <p className="text-sm">They said {heard}.</p>}
          </div>
        )}
        {step === "person" && (
          <div className="flex flex-col gap-3">
            <p className="text-base">{kept ? `With ${kept}.` : "You're with them. I stepped back."}</p>
            <button type="button" className="min-h-12 rounded-full border border-line" onClick={hangUp}>Hang up</button>
          </div>
        )}
        {step === "notes" && (
          <div className="flex flex-col gap-3">
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!draft.trim()) return;
                addNote(draft.trim(), false);
                addLine("you", draft.trim());
                setDraft("");
              }}
            >
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Note from the call" className="min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4" />
              <button type="submit" className="min-h-12 rounded-full bg-primary px-4 text-sm text-bg">Save</button>
            </form>
            {notes.map((note) => (
              <p key={note.id} className="text-sm">{note.text}</p>
            ))}
          </div>
        )}
        {step === "transcript" && (
          <div className="flex flex-col gap-3">
            <button type="button" className="min-h-12 rounded-full bg-primary text-bg" onClick={() => listen(sayHeard)}>
              Listen
            </button>
            {transcript.length === 0 && <p className="text-sm text-muted">Nothing heard yet.</p>}
            {transcript.map((line) => (
              <p key={line.id} className="text-base">
                <span className="text-muted">{line.who === "you" ? "You" : line.who === "them" ? "Them" : "Hermes"} · </span>
                {line.text}
              </p>
            ))}
          </div>
        )}
        {step === "transfer" && (
          <div className="flex flex-col gap-3">
            <p className="text-sm text-muted">Hand the call to someone you name. Nothing dials until you tap Call.</p>
            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const saved = phoneDigits(draft);
                if (!saved) {
                  setNotice("That needs to be a full number.");
                  return;
                }
                setTransfer(saved);
                setDraft("");
              }}
            >
              <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Their number" className="min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4" />
              <button type="submit" className="min-h-12 rounded-full bg-primary px-4 text-sm text-bg">Use</button>
            </form>
            {transfer && (
              <a href={`tel:${transfer}`} className="flex min-h-12 items-center justify-center rounded-full bg-accent text-bg">
                Call {transfer}
              </a>
            )}
          </div>
        )}
        {notice && <p className="mt-3 text-sm text-muted">{notice}</p>}
      </div>
    </section>
  );
}

function Hours({ start, end, onSave }: { start: number | null; end: number | null; onSave: (start: number, end: number) => void }) {
  const [from, setFrom] = useState(start ?? 9);
  const [to, setTo] = useState(end ?? 17);
  const hour = new Date().getHours();
  const open = start != null && end != null && hour >= start && hour < end;
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(from, to);
      }}
    >
      <p className="text-sm">{start == null ? "No hours yet." : open ? "Inside your hours." : "Outside your hours. I stay quiet."}</p>
      <label className="text-sm">
        From
        <input type="number" min={0} max={23} value={from} onChange={(event) => setFrom(Number(event.target.value))} className="mt-1 block min-h-12 w-28 rounded-2xl border border-line bg-surface px-3" />
      </label>
      <label className="text-sm">
        Until
        <input type="number" min={0} max={23} value={to} onChange={(event) => setTo(Number(event.target.value))} className="mt-1 block min-h-12 w-28 rounded-2xl border border-line bg-surface px-3" />
      </label>
      <button type="submit" className="min-h-12 rounded-full bg-primary px-4 text-bg">Save hours</button>
    </form>
  );
}

function Outgoing({ myNumber, dial }: { myNumber: string | null; dial: string | null }) {
  const [to, setTo] = useState("");
  const [notice, setNotice] = useState("");
  return (
    <div className="flex flex-col gap-3">
      <p className="text-base">{myNumber ? `They will see ${myNumber}.` : "Save your number first."}</p>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const saved = phoneDigits(to);
          if (!saved) {
            setNotice("That needs to be a full number.");
            return;
          }
          if (!myNumber) {
            setNotice("Tell me your number on the first screen.");
            return;
          }
          useHermes.getState().queueApproval({ action: "call", detail: saved, skillId: "place-call" });
          setNotice("Nothing is dialed until you allow it.");
          setTo("");
        }}
      >
        <input value={to} onChange={(event) => setTo(event.target.value)} placeholder="Number to call" className="min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4" />
        <button type="submit" className="min-h-12 rounded-full bg-primary px-4 text-sm text-bg">Ask</button>
      </form>
      {dial && (
        <a href={`tel:${dial}`} className="flex min-h-12 items-center justify-center rounded-full bg-accent text-bg">
          Call {dial}
        </a>
      )}
      {notice && <p className="text-sm text-muted">{notice}</p>}
    </div>
  );
}
