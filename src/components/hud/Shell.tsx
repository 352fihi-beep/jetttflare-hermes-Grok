import { Component, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { redirectToLoginIfRequired, useRefetchWhenConnectorReady } from "@/lib/app-data";
import { askHermes } from "@/lib/hermes/ask";
import { loadDesk } from "@/lib/hermes/mail";
import { useHermes } from "@/lib/hermes/store";
import { rankJobs } from "@/lib/secretary/catalog";
import { useSecretary } from "@/lib/secretary/store";
import { talk } from "@/lib/secretary/talk";
import { Ivr } from "./Ivr";
import { Secretary } from "./Secretary";
import { Workspace } from "./Workspace";
import { ApprovalBar } from "./ApprovalBar";
import { UpdateBanner } from "./Updates";
import { useWorkspace } from "@/lib/workspace/store";
import { pumpRoutines } from "@/lib/workspace/pump";
import { TEST_CHANNEL } from "@/lib/updates/channel";
import { useUpdates } from "@/lib/updates/store";
import { routeShort, useRoute } from "@/lib/desk/route";

const GREETING = "Hi. Just type what you need. Chat talks. Look up is mail and today. Make is a job. Later is a reminder.";

function deviceKind() {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent;
  const narrow = window.matchMedia("(max-width: 800px)").matches;
  if (/CrOS/.test(ua)) return "chromebook";
  if (/Android/.test(ua)) return "android";
  if (narrow) return "phone";
  return "desktop";
}

export function Shell() {
  const [Solar, setSolar] = useState<ComponentType | null>(null);
  const boot = useHermes((s) => s.boot);
  const dismissBoot = useHermes((s) => s.dismissBoot);
  const selected = useHermes((s) => s.selected);
  const select = useHermes((s) => s.select);
  const messages = useHermes((s) => s.messages);
  const busy = useHermes((s) => s.busy);
  const send = useHermes((s) => s.send);
  const installOpen = useHermes((s) => s.installOpen);
  const setInstallOpen = useHermes((s) => s.setInstallOpen);
  const dial = useSecretary((s) => s.dial);
  const takingCall = useSecretary((s) => s.takingCall);
  const phoneOpen = useSecretary((s) => s.phoneOpen);
  const openPhone = useSecretary((s) => s.openPhone);
  const setDesk = useHermes((s) => s.setDesk);
  const view = useHermes((s) => s.view);
  const setView = useHermes((s) => s.setView);
  const screen = useSecretary((s) => s.screen);
  const showPhone = phoneOpen || takingCall || screen === "phone";
  const setScreen = useSecretary((s) => s.setScreen);
  const shellMode = useWorkspace((s) => s.shell);
  const choices = useSecretary((s) => s.choices);
  const requestJob = useSecretary((s) => s.request);
  const threadRef = useRef<HTMLOListElement>(null);
  const [text, setText] = useState("");
  const [kind, setKind] = useState("desktop");
  const [canInstall, setCanInstall] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [listening, setListening] = useState(false);
  const [power, setPower] = useState<"asleep" | "awake">("asleep");
  const route = useRoute((s) => s.route);
  const promptEvent = useRef<BeforeInstallPromptEvent | null>(null);
  const idleRef = useRef(0);
  const lastDesk = useRef(0);

  useEffect(() => {
    setKind(deviceKind());
    void useRoute.getState().load();
    const onPrompt = (e: Event) => {
      e.preventDefault();
      promptEvent.current = e as BeforeInstallPromptEvent;
      setCanInstall(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    const onResize = () => setKind(deviceKind());
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    if (view !== "3d") return;
    let cancel = false;
    try {
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") || probe.getContext("webgl");
      if (!gl) {
        useHermes.getState().setView("2d");
        return;
      }
    } catch {
      useHermes.getState().setView("2d");
      return;
    }
    void import("@/components/solar/SolarScene")
      .then((m) => {
        if (!cancel) setSolar(() => m.SolarScene);
      })
      .catch(() => {
        useHermes.getState().setView("2d");
      });
    return () => {
      cancel = true;
    };
  }, [view]);

  useEffect(() => {
    if (power !== "awake") return;
    const arm = () => {
      window.clearTimeout(idleRef.current);
      idleRef.current = window.setTimeout(() => setPower("asleep"), 45000);
    };
    arm();
    const onVis = () => {
      if (document.hidden) setPower("asleep");
    };
    window.addEventListener("pointerdown", arm);
    window.addEventListener("keydown", arm);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearTimeout(idleRef.current);
      window.removeEventListener("pointerdown", arm);
      window.removeEventListener("keydown", arm);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [power]);

  async function refreshDesk() {
    lastDesk.current = Date.now();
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
      setWaiting(snap.status === "pending");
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
      setWaiting(false);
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
    }
  }

  useEffect(() => {
    void refreshDesk();
  }, []);

  useEffect(() => {
    if (!TEST_CHANNEL || !useUpdates.getState().repo) return;
    void useUpdates.getState().check(false);
  }, []);

  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    const tick = () => {
      pumpRoutines();
      const enabled = useHermes.getState().routines.some((routine) => routine.enabled);
      if (!enabled || document.hidden) {
        void lock?.release().catch(() => undefined);
        lock = null;
        return;
      }
      if (!lock && "wakeLock" in navigator) {
        void navigator.wakeLock
          .request("screen")
          .then((sent) => {
            lock = sent;
          })
          .catch(() => undefined);
      }
    };
    tick();
    const timer = window.setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
      void lock?.release().catch(() => undefined);
    };
  }, []);

  useRefetchWhenConnectorReady(waiting, () => {
    void refreshDesk();
  });

  function wake() {
    setPower("awake");
    if (Date.now() - lastDesk.current > 60_000) void refreshDesk();
  }

  function sleep() {
    setPower("asleep");
  }

  async function submit(value: string) {
    const next = value.trim();
    if (!next) return;
    setText("");
    useWorkspace.getState().touchActive(next);
    if (talk(next)) return;
    if (/\b(send|email|slack|post|publish|tweet|delete|erase|drop|pay|purchase|wire|transfer|buy)\b/i.test(next)) {
      await send(next, ask);
      return;
    }
    const ranked = rankJobs(next);
    if (ranked[0] && ranked[1] && ranked[0].score - ranked[1].score < 1) {
      useSecretary.getState().clarify(next, [ranked[0].job, ranked[1].job]);
      return;
    }
    if (ranked[0]) {
      useSecretary.getState().request(ranked[0].job.id, next);
      return;
    }
    await send(next, ask);
  }

  async function ask({ prompt, context }: { prompt: string; context: string }) {
    try {
      const res = await askHermes({ data: { prompt, context } });
      if (res.ok) return res.text;
      return null;
    } catch {
      return null;
    }
  }

  const label =
    kind === "chromebook" ? "Chromebook" : kind === "android" || kind === "phone" ? "Android" : "Desk";
  const last = messages[messages.length - 1];

  useEffect(() => {
    const node = threadRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, busy]);

  useEffect(() => {
    const current = useHermes.getState().messages;
    if (!current.some((message) => /Helios|orrery/i.test(message.text))) return;
    useHermes.setState({
      messages: current.map((message) =>
        /Helios|orrery/i.test(message.text) ? { ...message, text: GREETING } : message,
      ),
    });
  }, []);

  function dictate() {
    if (useHermes.getState().tools.voice === false) {
      setText("Voice is switched off under Tools.");
      return;
    }
    const w = window as Window & { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setText("Voice is not available in this browser.");
      return;
    }
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.onresult = (event) => {
      const said = event.results[0]?.[0]?.transcript ?? "";
      setListening(false);
      if (said) void submit(said);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    setListening(true);
    rec.start();
  }

  const picture = view === "3d" && (
    <PictureBoundary>
      <div className="h-2/5 min-h-0 shrink-0 border-b border-line">
        {Solar ? <Solar /> : <p className="grid h-full place-items-center text-sm text-muted">Opening the picture…</p>}
      </div>
    </PictureBoundary>
  );

  if (shellMode === "redesign") {
    return (
      <div className="flex h-dvh flex-col bg-bg text-fg">
        {picture}
        <div className="min-h-0 flex-1">
          <Workspace
            text={text}
            setText={setText}
            listening={listening}
            busy={busy}
            onSubmit={(value) => void submit(value)}
            onSpeak={dictate}
          />
        </div>
        {showPhone && <Ivr />}
        {installOpen && (
          <InstallSheet canInstall={canInstall} prompt={promptEvent} onDone={() => setCanInstall(false)} onClose={() => setInstallOpen(false)} />
        )}
      </div>
    );
  }

  return (
    <div className="relative flex h-dvh flex-col bg-bg text-fg">
      <header className="flex items-center justify-between px-4 py-4 pr-28">
        <h1 className="font-sans text-xl">Hermes</h1>
        <div className="hidden md:flex gap-2 text-sm">
          <button type="button" className="min-h-11 rounded-full px-3" onClick={() => setScreen("skills")}>Agents</button>
          <button type="button" className="min-h-11 rounded-full px-3" onClick={() => setScreen("crew")}>Routines</button>
          <button type="button" className="min-h-11 rounded-full px-3" onClick={() => setScreen("memory")}>Library</button>
          <button type="button" className="min-h-11 rounded-full px-3" onClick={() => setScreen("link")}>Connections</button>
        </div>
        <button type="button" className="min-h-11 rounded-full px-3 text-sm" onClick={() => useWorkspace.getState().setShell("redesign")}>
          Workspace
        </button>
        {TEST_CHANNEL && (
          <button
            type="button"
            className="min-h-11 rounded-full px-3 text-sm"
            onClick={() => {
              useWorkspace.getState().setShell("redesign");
              useWorkspace.getState().setRail("updates");
            }}
          >
            Updates
          </button>
        )}
        <button type="button" className="min-h-11 rounded-full px-3 text-sm" onClick={() => openPhone("number")}>
          Phone
        </button>
      </header>
      {picture}
      <UpdateBanner />
      {route !== "unknown" && <p className="px-4 pb-2 text-sm text-muted">{label} · {routeShort(route)}</p>}
      <ol ref={threadRef} className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4">
        {messages.map((message) => (
          <li
            key={message.id}
            className={
              message.role === "you"
                ? "max-w-[85%] self-end rounded-2xl bg-surface px-4 py-3 text-base leading-6"
                : "max-w-[85%] self-start rounded-2xl px-4 py-3 text-base leading-6 text-fg"
            }
          >
            <p className="whitespace-pre-wrap">{message.text}</p>
          </li>
        ))}
        {busy && <li className="self-start text-sm text-muted">One moment.</li>}
      </ol>
      <div className="border-t border-line px-4 py-3">
        <ApprovalBar />
        {dial && (
          <a href={`tel:${dial}`} className="mb-3 flex min-h-11 items-center justify-center rounded-full bg-accent text-sm text-bg">
            Call
          </a>
        )}
        {takingCall && <p className="mb-2 text-sm text-muted">Say billing, a person, or again.</p>}
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void submit(text);
          }}
        >
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={listening ? "Listening" : "Message"}
            className="min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4 text-base outline-none"
          />
          <button type="button" onClick={dictate} className="min-h-12 rounded-full px-3 text-sm text-muted">
            Speak
          </button>
          <button type="submit" disabled={busy} className="min-h-12 rounded-full bg-primary px-4 text-sm text-bg disabled:opacity-50">
            Send
          </button>
        </form>
      </div>
      {showPhone && <Ivr />}
      {!showPhone && screen !== "desk" && <Secretary />}
      {installOpen && (
        <InstallSheet canInstall={canInstall} prompt={promptEvent} onDone={() => setCanInstall(false)} onClose={() => setInstallOpen(false)} />
      )}
    </div>
  );
}

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
};

function InstallSheet({
  canInstall,
  prompt,
  onDone,
  onClose,
}: {
  canInstall: boolean;
  prompt: { current: BeforeInstallPromptEvent | null };
  onDone: () => void;
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-0 z-50 flex items-end justify-center bg-bg/70 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-surface p-4">
        <h2 className="font-sans text-xl">Put Hermes on a phone or Chromebook</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Same app either way. On a phone, use the browser menu and choose Add to Home screen, or download the phone file below. On a Chromebook, download the Chromebook file and open it. The first screen asks for this desk’s address.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <a className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm text-bg" href="/hermes-secretary-phone.apk" download="hermes-secretary-phone.apk">
            Phone
          </a>
          <a className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm" href="/hermes-secretary-chromebook.apk" download="hermes-secretary-chromebook.apk">
            Chromebook
          </a>
          {canInstall && (
            <button
              type="button"
              className="min-h-11 rounded-full bg-primary px-4 text-sm text-bg"
              onClick={() => {
                void prompt.current?.prompt();
                onDone();
              }}
            >
              Add
            </button>
          )}
          <button type="button" className="min-h-11 px-3 text-sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

type SpeechCtor = new () => {
  lang: string;
  start: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

class PictureBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    useHermes.getState().setView("2d");
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

