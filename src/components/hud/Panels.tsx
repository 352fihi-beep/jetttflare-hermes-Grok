import { useState } from "react";
import { BODIES, bodyById } from "@/lib/hermes/bodies";
import { MEMORY_CAP, SOUL_CAP, TOOLS, USER_CAP } from "@/lib/hermes/seed";
import { loadDesk, sendApprovedMail } from "@/lib/hermes/mail";
import { redirectToLoginIfRequired } from "@/lib/app-data";
import { useHermes } from "@/lib/hermes/store";
import { decide } from "@/lib/secretary/act";

function Meter({ used, cap }: { used: number; cap: number }) {
  const pct = Math.min(100, Math.round((used / cap) * 100));
  return (
    <div className="mt-1">
      <div className="mb-1 flex justify-between font-mono text-xs text-muted">
        <span>
          {used}/{cap}
        </span>
        <span>{pct}%</span>
      </div>
      <div className="h-1 bg-line">
        <div className="h-1 bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  cap,
  onChange,
}: {
  label: string;
  value: string;
  cap: number;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="font-mono text-xs tracking-widest text-primary">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, cap))}
        rows={5}
        className="mt-2 w-full resize-none border border-line bg-bg p-3 font-mono text-sm text-fg outline-none focus:border-primary"
      />
      <Meter used={value.length} cap={cap} />
    </label>
  );
}

export function BodyPanel() {
  const selected = useHermes((s) => s.selected);
  const soul = useHermes((s) => s.soul);
  const memory = useHermes((s) => s.memory);
  const user = useHermes((s) => s.user);
  const skills = useHermes((s) => s.skills);
  const routines = useHermes((s) => s.routines);
  const approvals = useHermes((s) => s.approvals);
  const learning = useHermes((s) => s.learning);
  const tools = useHermes((s) => s.tools);
  const policies = useHermes((s) => s.policies);
  const setSoul = useHermes((s) => s.setSoul);
  const setMemory = useHermes((s) => s.setMemory);
  const setUser = useHermes((s) => s.setUser);
  const toggleTool = useHermes((s) => s.toggleTool);
  const togglePolicy = useHermes((s) => s.togglePolicy);
  const toggleSkill = useHermes((s) => s.toggleSkill);
  const refineSkill = useHermes((s) => s.refineSkill);
  const addRoutine = useHermes((s) => s.addRoutine);
  const toggleRoutine = useHermes((s) => s.toggleRoutine);
  const runRoutine = useHermes((s) => s.runRoutine);

  const [routineName, setRoutineName] = useState("");
  const [routinePrompt, setRoutinePrompt] = useState("");
  const [openSkill, setOpenSkill] = useState<string | null>(null);

  if (!selected) {
    return (
      <p className="font-mono text-sm text-muted">
        Select a world. Each one is a Hermes subsystem: soul, memory, skills, tools, routines, vault,
        gateway, learning loop, crew.
      </p>
    );
  }

  const body = bodyById(selected);

  return (
    <div className="flex flex-col gap-4">
      <header>
        <p className="font-mono text-xs tracking-widest text-accent">{body.role}</p>
        <h2 className="font-sans text-2xl font-semibold text-fg">{body.name}</h2>
      </header>

      {selected === "core" && (
        <Field label="SOUL.MD" value={soul} cap={SOUL_CAP} onChange={setSoul} />
      )}

      {selected === "memory" && (
        <div className="flex flex-col gap-4">
          <Field label="USER.MD" value={user} cap={USER_CAP} onChange={setUser} />
          <Field label="MEMORY.MD" value={memory} cap={MEMORY_CAP} onChange={setMemory} />
        </div>
      )}

      {selected === "skills" && (
        <ul className="flex flex-col gap-2">
          {skills.map((sk) => (
            <li key={sk.id} className="border border-line bg-bg p-3">
              <div className="flex items-start justify-between gap-3">
                <button type="button" className="text-left" onClick={() => setOpenSkill(openSkill === sk.id ? null : sk.id)}>
                  <p className="font-mono text-sm text-primary">{sk.name}</p>
                  <p className="mt-1 text-sm text-muted">{sk.description}</p>
                </button>
                <button
                  type="button"
                  onClick={() => toggleSkill(sk.id)}
                  className={
                    sk.enabled
                      ? "min-h-11 shrink-0 border border-primary px-3 font-mono text-xs text-primary"
                      : "min-h-11 shrink-0 border border-line px-3 font-mono text-xs text-muted"
                  }
                >
                  {sk.enabled ? "ON" : "OFF"}
                </button>
              </div>
              <p className="mt-2 font-mono text-xs text-muted">
                {sk.origin} · v{sk.version} · used {sk.uses}
              </p>
              {openSkill === sk.id && (
                <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap font-mono text-xs text-fg">
                  {sk.body}
                </pre>
              )}
              <button
                type="button"
                onClick={() => refineSkill(sk.id)}
                className="mt-3 min-h-11 border border-line px-3 font-mono text-xs text-accent"
              >
                Refine on reuse
              </button>
            </li>
          ))}
        </ul>
      )}

      {selected === "tools" && (
        <div className="grid grid-cols-2 gap-2">
          {TOOLS.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => toggleTool(name)}
              className={
                tools[name]
                  ? "min-h-11 border border-primary px-2 font-mono text-xs text-primary"
                  : "min-h-11 border border-line px-2 font-mono text-xs text-muted"
              }
            >
              {name}
            </button>
          ))}
        </div>
      )}

      {selected === "routines" && (
        <div className="flex flex-col gap-3">
          {routines.map((r) => (
            <div key={r.id} className="border border-line p-3">
              <p className="font-mono text-sm text-fg">{r.name}</p>
              <p className="mt-1 text-sm text-muted">{r.prompt}</p>
              <p className="mt-1 font-mono text-xs text-muted">
                {r.cadence}
                {r.lastRun ? ` · last ${new Date(r.lastRun).toLocaleTimeString()}` : " · never run"}
              </p>
              <div className="mt-2 flex gap-2">
                <button type="button" className="min-h-11 border border-line px-3 font-mono text-xs" onClick={() => toggleRoutine(r.id)}>
                  {r.enabled ? "Pause" : "Arm"}
                </button>
                <button type="button" className="min-h-11 border border-primary px-3 font-mono text-xs text-primary" onClick={() => void runRoutine(r.id)}>
                  Run now
                </button>
              </div>
            </div>
          ))}
          <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!routineName.trim() || !routinePrompt.trim()) return;
              addRoutine(routineName.trim(), routinePrompt.trim(), "evening");
              setRoutineName("");
              setRoutinePrompt("");
            }}
          >
            <input
              value={routineName}
              onChange={(e) => setRoutineName(e.target.value)}
              placeholder="Routine name"
              className="min-h-11 border border-line bg-bg px-3 font-mono text-sm outline-none"
            />
            <input
              value={routinePrompt}
              onChange={(e) => setRoutinePrompt(e.target.value)}
              placeholder="What should run"
              className="min-h-11 border border-line bg-bg px-3 font-mono text-sm outline-none"
            />
            <button type="submit" className="min-h-11 bg-primary font-mono text-sm text-bg">
              Add evening routine
            </button>
            <p className="text-xs text-muted">Run now is the live path. A closed browser cannot wake itself later.</p>
          </form>
        </div>
      )}

      {selected === "approvals" && (
        <div className="flex flex-col gap-3">
          {approvals.length === 0 && <p className="text-sm text-muted">Queue is clear. Ask to send mail, then allow it here.</p>}
          {approvals.map((a) => (
            <div key={a.id} className="border border-accent p-3">
              <p className="font-mono text-xs tracking-widest text-accent">{a.status}</p>
              <p className="mt-1 text-sm">{a.detail}</p>
              {a.status === "pending" && (
                <div className="mt-2 flex gap-2">
                  <button type="button" className="min-h-11 bg-primary px-3 font-mono text-xs text-bg" onClick={() => decide(a.id, "allowed")}>
                    Allow
                  </button>
                  <button type="button" className="min-h-11 border border-line px-3 font-mono text-xs" onClick={() => decide(a.id, "denied")}>
                    Deny
                  </button>
                </div>
              )}
            </div>
          ))}
          <Dispatch
            allowed={
              !policies.askSend ||
              approvals.some((a) => a.status === "allowed" && /send|email|post/.test(a.action))
            }
          />
          <div className="flex flex-col gap-2">
            {(
              [
                ["askSend", "Ask before send"],
                ["askDelete", "Ask before delete"],
                ["askPay", "Ask before pay"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => togglePolicy(key)}
                className="flex min-h-11 items-center justify-between border border-line px-3 font-mono text-xs"
              >
                <span>{label}</span>
                <span className={policies[key] ? "text-primary" : "text-muted"}>{policies[key] ? "ON" : "OFF"}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {selected === "gateway" && <Gateway />}

      {selected === "learning" && (
        <div className="flex flex-col gap-3">
          <ol className="grid grid-cols-2 gap-2 font-mono text-xs">
            {["Observe", "Act", "Write skill", "Refine"].map((step, i) => (
              <li key={step} className="border border-primary p-3 text-primary">
                0{i + 1} {step}
              </li>
            ))}
          </ol>
          {learning.length === 0 && (
            <p className="text-sm text-muted">Ask “save a skill for weekly release notes” to watch the loop write one.</p>
          )}
          <ul className="flex flex-col gap-2">
            {learning.map((ev) => (
              <li key={ev.id} className="border border-line p-3 text-sm">
                {ev.summary}
              </li>
            ))}
          </ul>
        </div>
      )}

      {selected === "agents" && (
        <Crew />
      )}

      <p className="font-mono text-xs text-muted">
        Worlds in system: {BODIES.length}. Drag the orrery. Pinch or scroll to dolly.
      </p>
    </div>
  );
}

function Gateway() {
  const desk = useHermes((s) => s.desk);
  const outbox = useHermes((s) => s.outbox);
  const setDesk = useHermes((s) => s.setDesk);
  const [syncing, setSyncing] = useState(false);

  async function sync() {
    setSyncing(true);
    try {
      const snap = await loadDesk({
        data: {
          gmail: useHermes.getState().tools.gmail !== false,
          drive: useHermes.getState().tools.drive !== false,
          calendar: useHermes.getState().tools.calendar !== false,
        },
      });
      setDesk({
        status: snap.status,
        address: snap.address,
        threads: snap.threads,
        files: snap.files,
        events: snap.events,
        calendar: snap.calendar,
        mailVia: snap.mailVia,
        filesVia: snap.filesVia,
        note: snap.note,
        loginUrl: snap.loginUrl ?? null,
      });
      if (snap.loginRequired) {
        redirectToLoginIfRequired({
          ok: false,
          data: null,
          loginRequired: true,
          loginUrl: snap.loginUrl,
          errorMessage: snap.note,
        });
      }
    } catch (err) {
      setDesk({
        status: "down",
        address: null,
        threads: [],
        files: [],
        events: [],
        calendar: "down",
        mailVia: "local",
        filesVia: "local",
        note: err instanceof Error ? err.message : "Desk failed. On-device fallback only. No rows invented.",
        loginUrl: null,
      });
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-xs text-primary">
          {desk.status.toUpperCase()}
          {desk.address ? ` · ${desk.address}` : ""}
        </p>
        <button type="button" onClick={() => void sync()} disabled={syncing} className="min-h-11 border border-primary px-3 font-mono text-xs text-primary disabled:opacity-50">
          {syncing ? "Syncing" : "Sync desk"}
        </button>
      </div>
      <p className="text-sm text-muted">{desk.note}</p>
      <p className="font-mono text-xs text-muted">
        Auto config · mail {desk.mailVia ?? "pending"} · files {desk.filesVia ?? "pending"} · calendar {desk.calendar ?? "pending"}
      </p>
      {desk.loginUrl && (
        <button
          type="button"
          className="min-h-11 border border-accent px-3 font-mono text-xs text-accent"
          onClick={() =>
            redirectToLoginIfRequired({
              ok: false,
              data: null,
              loginRequired: true,
              loginUrl: desk.loginUrl ?? undefined,
            })
          }
        >
          Continue with Grok
        </button>
      )}
      {desk.threads.length === 0 && desk.files.length === 0 && (desk.events ?? []).length === 0 && (
        <p className="text-sm text-fg">No live rows. Empty stays empty.</p>
      )}
      {desk.threads.map((t) => (
        <p key={t.id} className="border border-line p-3 text-sm">
          <span className="font-mono text-xs text-accent">{t.from}</span>
          <span className="mt-1 block">{t.subject}</span>
        </p>
      ))}
      {desk.files.map((f) => (
        <p key={f.id} className="border border-line p-3 font-mono text-xs text-primary">
          Drive · {f.name}
        </p>
      ))}
      {(desk.events ?? []).map((ev) => (
        <p key={ev.id} className="border border-line p-3 text-sm">
          <span className="font-mono text-xs text-accent">Calendar</span>
          <span className="mt-1 block">{ev.when ? `${ev.when} · ` : ""}{ev.title}</span>
        </p>
      ))}
      {(outbox ?? []).map((item) => (
        <p key={item.id} className="border border-accent p-3 text-sm">
          <span className="font-mono text-xs text-accent">On this device · not sent</span>
          <span className="mt-1 block">
            {item.to} · {item.subject}
          </span>
        </p>
      ))}
    </div>
  );
}

function Dispatch({ allowed }: { allowed: boolean }) {
  const brief = useHermes((s) => {
    for (let i = s.messages.length - 1; i >= 0; i--) {
      const message = s.messages[i];
      if (message.role === "hermes" && message.text.includes("Inbox:")) return message.text;
    }
    return "";
  });
  const addOutbox = useHermes((s) => s.addOutbox);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("Hermes brief");
  const [body, setBody] = useState(brief);
  const [result, setResult] = useState("");
  const [sending, setSending] = useState(false);

  return (
    <form
      className="flex flex-col gap-2 border border-line p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!allowed || sending) return;
        setSending(true);
        void sendApprovedMail({ data: { to, subject, body } })
          .then((res) => {
            if (res.via === "down") {
              addOutbox({ to, subject, body });
              setResult(`${res.note} A copy is kept on this device. It was not delivered.`);
              return;
            }
            setResult(res.note);
          })
          .catch((err: unknown) => setResult(err instanceof Error ? err.message : "Send failed. Nothing was delivered."))
          .finally(() => setSending(false));
      }}
    >
      <p className="font-mono text-xs text-accent">Gmail dispatch</p>
      <input value={to} onChange={(e) => setTo(e.target.value)} placeholder="Recipient" className="min-h-11 border border-line bg-bg px-3 font-mono text-sm outline-none" />
      <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="min-h-11 border border-line bg-bg px-3 font-mono text-sm outline-none" />
      <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="Body" className="border border-line bg-bg p-3 font-mono text-sm outline-none" />
      <button type="submit" disabled={!allowed || sending} className="min-h-11 bg-primary font-mono text-sm text-bg disabled:opacity-40">
        {allowed ? "Send through Gmail" : "Allow a send first"}
      </button>
      {result && <p className="text-sm text-muted">{result}</p>}
    </form>
  );
}

function Crew() {
  const send = useHermes((s) => s.send);
  const crew = [
    { name: "Researcher", line: "Using evidence-brief, separate known facts from inference about the last request." },
    { name: "Scribe", line: "Write standup notes from the learning log." },
    { name: "Watch", line: "Run the morning brief and list what still needs me." },
  ];
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted">Hand a bounded job to a specialist. They share this memory and still stop at the vault.</p>
      {crew.map((c) => (
        <button
          key={c.name}
          type="button"
          onClick={() => void send(`${c.name}: ${c.line}`)}
          className="min-h-11 border border-line px-3 text-left"
        >
          <span className="font-mono text-xs text-primary">{c.name}</span>
          <span className="mt-1 block text-sm text-muted">{c.line}</span>
        </button>
      ))}
    </div>
  );
}
