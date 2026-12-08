import { useMemo, useState, type ReactNode } from "react";
import {
  Bot,
  Cable,
  CalendarClock,
  Library,
  MessageSquare,
  PanelLeft,
  Pin,
  Plus,
  Share2,
  Shield,
  Sun,
  Download,
} from "lucide-react";
import { useHermes } from "@/lib/hermes/store";
import { FIELD, GUARDRAILS, SKILLS, ruleName, type Rule } from "@/lib/secretary/catalog";
import { useSecretary } from "@/lib/secretary/store";
import { memoryLinks, nextSlot } from "@/lib/workspace/engine";
import { runRoutineNow } from "@/lib/workspace/pump";
import { UpdatesPane, UpdateBanner } from "./Updates";
import { ApprovalBar } from "./ApprovalBar";
import { ModeBar } from "./ModeBar";
import { DeskCare } from "./DeskCare";
import { TEST_CHANNEL } from "@/lib/updates/channel";
import { AGENTS, useWorkspace, type RailId } from "@/lib/workspace/store";
import { routeShort, useRoute } from "@/lib/desk/route";

const RAIL: { id: RailId; name: string; icon: typeof MessageSquare }[] = [
  { id: "chats", name: "Chats", icon: MessageSquare },
  { id: "agents", name: "Agents", icon: Bot },
  { id: "connections", name: "Connections", icon: Cable },
  { id: "library", name: "Library", icon: Library },
  { id: "routines", name: "Routines", icon: CalendarClock },
  { id: "day", name: "Day", icon: Sun },
  { id: "graph", name: "Memory", icon: Share2 },
  { id: "rules", name: "Rules", icon: Shield },
  { id: "updates", name: "Updates", icon: Download },
];

export function Workspace({
  text,
  setText,
  listening,
  busy,
  onSubmit,
  onSpeak,
}: {
  text: string;
  setText: (value: string) => void;
  listening: boolean;
  busy: boolean;
  onSubmit: (value: string) => void;
  onSpeak: () => void;
}) {
  const shell = useWorkspace((s) => s.shell);
  const layout = useWorkspace((s) => s.layout);
  const rail = useWorkspace((s) => s.rail);
  const sidebar = useWorkspace((s) => s.sidebar);
  const setSidebar = useWorkspace((s) => s.setSidebar);
  const setRail = useWorkspace((s) => s.setRail);
  const setLayout = useWorkspace((s) => s.setLayout);
  const setShell = useWorkspace((s) => s.setShell);
  const threads = useWorkspace((s) => s.threads);
  const projects = useWorkspace((s) => s.projects);
  const activeThreadId = useWorkspace((s) => s.activeThreadId);
  const switchThread = useWorkspace((s) => s.switchThread);
  const newChat = useWorkspace((s) => s.newChat);
  const pinActive = useWorkspace((s) => s.pinActive);
  const agentId = useWorkspace((s) => s.agentId);
  const messages = useHermes((s) => s.messages);
  const dial = useSecretary((s) => s.dial);
  const takingCall = useSecretary((s) => s.takingCall);
  const openPhone = useSecretary((s) => s.openPhone);
  const route = useRoute((s) => s.route);
  const [query, setQuery] = useState("");
  const [more, setMore] = useState(false);
  const active = threads.find((thread) => thread.id === activeThreadId);
  const pinned = threads.filter((thread) => thread.pinned && !thread.archived);
  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AGENTS.map((agent) => ({
      agent,
      projects: projects
        .map((project) => ({
          project,
          threads: threads.filter(
            (thread) =>
              !thread.archived &&
              thread.agentId === agent.id &&
              thread.projectId === project.id &&
              !thread.pinned &&
              (!q || thread.title.toLowerCase().includes(q)),
          ),
        }))
        .filter((group) => group.threads.length > 0),
    })).filter((group) => group.projects.length > 0 || (!q && group.agent.id === agentId));
  }, [threads, projects, query, agentId]);

  if (shell !== "redesign") return null;

  const chat = (
    <ChatPane
      messages={messages}
      busy={busy}
      empty={!messages.length}
      onFork={(id) => useWorkspace.getState().forkAt(id)}
    />
  );

  return (
    <div className="flex h-full min-h-0 flex-col bg-bg text-fg">
      <header className="flex items-center gap-2 border-b border-line px-3 py-2 pr-28">
        <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-full" onClick={() => setSidebar(!sidebar)} aria-label="Your chats">
          <PanelLeft size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-sans text-lg leading-6">Hermes</p>
          <p className="truncate text-sm text-muted">{route === "unknown" ? "Just type what you need" : routeShort(route)}</p>
        </div>
        {more && (
          <button type="button" className="hidden min-h-11 rounded-full px-3 text-sm md:inline" onClick={() => setLayout(layout === "focus" ? "deck" : layout === "deck" ? "quad" : "focus")}>
            {layout === "focus" ? "Focus" : layout === "deck" ? "Deck" : "Quad"}
          </button>
        )}
        <button type="button" className="min-h-11 rounded-full px-3 text-sm" onClick={() => openPhone("number")}>
          Phone
        </button>
      </header>
      <ModeBar more={more} setMore={setMore} />
      <div className="flex min-h-0 flex-1">
        {more && (
        <nav className="hidden w-16 shrink-0 flex-col items-center gap-1 border-r border-line py-2 md:flex">
          {RAIL.filter((item) => TEST_CHANNEL || item.id !== "updates").map((item) => (
            <button
              key={item.id}
              type="button"
              title={item.name}
              className={`grid min-h-11 min-w-11 place-items-center rounded-2xl ${rail === item.id ? "bg-surface text-primary" : "text-muted"}`}
              onClick={() => setRail(item.id)}
            >
              <item.icon size={18} />
            </button>
          ))}
        </nav>
        )}
        {sidebar && (
          <aside className="absolute inset-y-16 z-30 flex w-72 flex-col border-r border-line bg-bg md:static md:inset-auto md:z-auto">
            <div className="flex items-center gap-2 px-3 py-2">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Find a chat"
                className="min-h-11 min-w-0 flex-1 rounded-full border border-line bg-surface px-3 text-sm outline-none"
              />
              <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-full bg-surface" onClick={() => newChat()} aria-label="New chat">
                <Plus size={16} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
              <p className="mb-2 text-sm text-muted">This browser</p>
              {pinned.length > 0 && (
                <div className="mb-3">
                  <p className="mb-1 text-sm text-primary">Pinned</p>
                  {pinned.map((thread) => (
                    <ThreadButton key={thread.id} id={thread.id} title={thread.title} active={thread.id === activeThreadId} onOpen={switchThread} />
                  ))}
                </div>
              )}
              {grouped.map((group) => (
                <div key={group.agent.id} className="mb-3">
                  <button type="button" className="mb-1 min-h-11 text-left text-sm text-primary" onClick={() => useWorkspace.getState().setAgent(group.agent.id)}>
                    {group.agent.name}
                  </button>
                  {group.projects.map((groupProject) => (
                    <div key={groupProject.project.id} className="mb-2 pl-2">
                      <p className="text-sm text-muted">{groupProject.project.name}</p>
                      {groupProject.threads.map((thread) => (
                        <ThreadButton key={thread.id} id={thread.id} title={thread.title} active={thread.id === activeThreadId} onOpen={switchThread} />
                      ))}
                    </div>
                  ))}
                </div>
              ))}
              {query && grouped.every((group) => group.projects.every((project) => project.threads.length === 0)) && pinned.length === 0 && (
                <p className="text-sm text-muted">No chat matches that.</p>
              )}
            </div>
          </aside>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          {more && (
          <div className="flex gap-1 overflow-x-auto border-b border-line px-2 py-1 md:hidden">
            {RAIL.filter((item) => TEST_CHANNEL || item.id !== "updates").map((item) => (
              <button key={item.id} type="button" className={`min-h-11 shrink-0 rounded-full px-3 text-sm ${rail === item.id ? "bg-surface text-primary" : "text-muted"}`} onClick={() => setRail(item.id)}>
                {item.name}
              </button>
            ))}
          </div>
          )}
          <div className="min-h-0 flex-1 overflow-hidden">
            {layout === "quad" ? (
              <div className="grid h-full grid-cols-1 gap-px bg-line md:grid-cols-2 md:grid-rows-2">
                <Pane title="Day"><DayPane /></Pane>
                <Pane title="Chat">{chat}</Pane>
                <Pane title="Routines"><RoutinesPane /></Pane>
                <Pane title="Connections"><ConnectionsPane /></Pane>
              </div>
            ) : layout === "deck" ? (
              <div className="grid h-full grid-cols-1 md:grid-cols-2">
                <div className="min-h-0 overflow-y-auto border-b border-line md:border-r md:border-b-0">{chat}</div>
                <div className="min-h-0 overflow-y-auto"><RailPage rail={rail} /></div>
              </div>
            ) : rail === "chats" ? (
              chat
            ) : (
              <div className="h-full overflow-y-auto">
                <RailPage rail={rail} />
              </div>
            )}
          </div>
          <UpdateBanner />
          <footer className="border-t border-line px-3 py-3">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <button type="button" className="min-h-11 rounded-full px-3 text-sm text-muted" onClick={() => pinActive(!(active?.pinned ?? false))}>
                <span className="inline-flex items-center gap-1"><Pin size={14} /> {active?.pinned ? "Unpin" : "Pin"}</span>
              </button>
              <button type="button" className="min-h-11 rounded-full px-3 text-sm text-muted" onClick={() => setShell("simple")}>
                Plain page
              </button>
              {busy && (
                <button type="button" className="min-h-11 rounded-full px-3 text-sm text-accent" onClick={() => useHermes.getState().stopTurn()}>
                  Stop
                </button>
              )}
              {takingCall && (
                <>
                  <button type="button" className="min-h-11 rounded-full bg-primary px-3 text-sm text-bg" onClick={() => useSecretary.getState().setStep("person")}>
                    Take over
                  </button>
                  <button type="button" className="min-h-11 rounded-full border border-line px-3 text-sm" onClick={() => useSecretary.getState().setStep("menu")}>
                    Hand back
                  </button>
                </>
              )}
            </div>
            <ApprovalBar />
            {dial && (
              <a href={`tel:${dial}`} className="mb-2 flex min-h-11 items-center justify-center rounded-full bg-accent text-sm text-bg">
                Call
              </a>
            )}
            <form
              className="flex items-end gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                onSubmit(text);
              }}
            >
              <input
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder={listening ? "Listening" : "Message"}
                className="min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4 text-base outline-none"
              />
              <button type="button" onClick={onSpeak} className="min-h-12 rounded-full px-3 text-sm text-muted">Speak</button>
              <button type="submit" disabled={busy} className="min-h-12 rounded-full bg-primary px-4 text-sm text-bg disabled:opacity-50">Send</button>
            </form>
          </footer>
        </div>
      </div>
    </div>
  );
}

function ThreadButton({ id, title, active, onOpen }: { id: string; title: string; active: boolean; onOpen: (id: string) => void }) {
  return (
    <button type="button" className={`block min-h-11 w-full truncate rounded-xl px-2 text-left text-sm ${active ? "bg-surface text-fg" : "text-muted"}`} onClick={() => onOpen(id)}>
      {title}
    </button>
  );
}

function Pane({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="min-h-0 overflow-y-auto bg-bg">
      <h2 className="px-4 pt-3 font-sans text-lg">{title}</h2>
      {children}
    </section>
  );
}

function ChatPane({
  messages,
  busy,
  empty,
  onFork,
}: {
  messages: { id: string; role: "you" | "hermes"; text: string }[];
  busy: boolean;
  empty: boolean;
  onFork: (id: string) => void;
}) {
  return (
    <ol className="flex flex-col gap-3 px-4 py-4">
      {empty && (
        <li className="max-w-xl text-base leading-6">
          Ask in a normal sentence. Chat talks. Look up is mail and today. Make is a job. Later is a reminder. Words is plain. Scene is the picture.
        </li>
      )}
      {messages.map((message, index) => {
        const laterYou = messages.slice(index + 1).some((item) => item.role === "you");
        return (
        <li key={message.id} className={message.role === "you" ? "max-w-[85%] self-end" : "max-w-[85%] self-start"}>
          <p className="whitespace-pre-wrap rounded-2xl bg-surface px-4 py-3 text-base leading-6">{message.text}</p>
          {message.role === "you" && !laterYou && (
            <button type="button" className="min-h-11 px-2 text-sm text-muted" onClick={() => onFork(message.id)}>
              Back to here
            </button>
          )}
        </li>
        );
      })}
      {busy && <li className="text-sm text-muted">One moment.</li>}
    </ol>
  );
}

function RailPage({ rail }: { rail: RailId }) {
  if (rail === "agents") return <AgentsPane />;
  if (rail === "connections") return <ConnectionsPane />;
  if (rail === "library") return <LibraryPane />;
  if (rail === "routines") return <RoutinesPane />;
  if (rail === "day") return <DayPane />;
  if (rail === "graph") return <GraphPane />;
  if (rail === "rules") return <RulesPane />;
  if (rail === "updates") return <UpdatesPane />;
  return null;
}

function AgentsPane() {
  const agentId = useWorkspace((s) => s.agentId);
  const tab = useWorkspace((s) => s.agentTab);
  const setAgent = useWorkspace((s) => s.setAgent);
  const setAgentTab = useWorkspace((s) => s.setAgentTab);
  const soul = useHermes((s) => s.soul);
  const setSoul = useHermes((s) => s.setSoul);
  const audit = useSecretary((s) => s.audit);
  const myNumber = useSecretary((s) => s.myNumber);
  const greeting = useSecretary((s) => s.greeting);
  const agent = AGENTS.find((item) => item.id === agentId) ?? AGENTS[0];
  const [jobQuery, setJobQuery] = useState("");
  const jobs = SKILLS.filter((job) => job.name.toLowerCase().includes(jobQuery.trim().toLowerCase()));
  return (
    <div className="flex flex-col gap-3 px-4 py-4">
      <div className="flex gap-2 overflow-x-auto">
        {AGENTS.map((item) => (
          <button key={item.id} type="button" className={`min-h-11 shrink-0 rounded-full px-3 text-sm ${item.id === agent.id ? "bg-primary text-bg" : "bg-surface"}`} onClick={() => setAgent(item.id)}>
            {item.name}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        {(["overview", "history", "settings"] as const).map((item) => (
          <button key={item} type="button" className={`min-h-11 rounded-full px-3 text-sm capitalize ${tab === item ? "bg-surface text-primary" : "text-muted"}`} onClick={() => setAgentTab(item)}>
            {item}
          </button>
        ))}
      </div>
      {tab === "overview" && (
        <div className="flex flex-col gap-2">
          <p className="text-base leading-6">{agent.brief}</p>
          <p className="text-sm text-muted">Channels: {agent.channels.join(", ")}</p>
          <p className="text-sm text-muted">This is a role on this page, not a second model.</p>
        </div>
      )}
      {tab === "history" && (
        <ul className="flex flex-col gap-2">
          {audit.length === 0 && <li className="text-sm text-muted">No history yet. It fills when you run a job or change a rule.</li>}
          {audit.slice(0, 20).map((item) => (
            <li key={item.id} className="text-sm leading-6">{item.text}</li>
          ))}
        </ul>
      )}
      {tab === "settings" && agent.id === "hermes" && (
        <label className="flex flex-col gap-2 text-sm">
          Instructions
          <textarea value={soul} onChange={(event) => setSoul(event.target.value)} className="min-h-32 rounded-2xl border border-line bg-surface p-3 text-base outline-none" />
        </label>
      )}
      {tab === "settings" && agent.id === "phone" && (
        <div className="text-sm leading-6">
          <p>{myNumber ? `Your number: ${myNumber}` : "No number saved. Say: my number is …"}</p>
          <p>Greeting: {greeting}</p>
        </div>
      )}
      {tab === "settings" && agent.id !== "hermes" && agent.id !== "phone" && (
        <p className="text-sm text-muted">This role uses the live desk and the notes already on this page. There is no separate settings file.</p>
      )}
      <div>
        <h3 className="mb-2 font-sans text-lg">Jobs</h3>
        <input value={jobQuery} onChange={(event) => setJobQuery(event.target.value)} placeholder="Search jobs" className="mb-2 min-h-11 w-full rounded-full border border-line bg-surface px-3 text-sm outline-none" />
        <ul className="flex flex-col">
          {jobs.slice(0, 12).map((job) => (
            <li key={job.id} className="flex items-center justify-between gap-2 border-t border-line py-2">
              <div>
                <p className="text-sm">{job.name}</p>
                <p className="text-sm text-muted">{job.summary}</p>
              </div>
              <button type="button" className="min-h-11 shrink-0 rounded-full bg-surface px-3 text-sm" onClick={() => useSecretary.getState().request(job.id, job.name)}>
                Run
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ConnectionsPane() {
  const desk = useHermes((s) => s.desk);
  const myNumber = useSecretary((s) => s.myNumber);
  const rows = [
    ["Gmail", desk.mailVia, desk.threads.length ? `${desk.threads.length} threads` : "No threads loaded"],
    ["Drive", desk.filesVia, desk.files.length ? `${desk.files.length} files` : "No files loaded"],
    ["Calendar", desk.calendar, desk.events.length ? `${desk.events.length} events` : "No events loaded"],
    ["Phone", myNumber ? "This phone" : "No number yet", "Calls use the dialer. No shared line."],
  ] as const;
  return (
    <div className="flex flex-col gap-3 px-4 py-4">
      <p className="text-sm leading-6 text-muted">{desk.note}</p>
      <p className="text-sm leading-6 text-muted">Only this browser is connected. No SSH machine and no remote Hermes gateway.</p>
      <DeskCare />
      {desk.address && <p className="text-sm">Signed in as {desk.address}</p>}
      <ul className="flex flex-col gap-2">
        {rows.map((row) => (
          <li key={row[0]} className="rounded-2xl bg-surface px-4 py-3">
            <p className="text-base">{row[0]}</p>
            <p className="text-sm text-muted">{row[1]} · {row[2]}</p>
          </li>
        ))}
      </ul>
      {desk.loginUrl && (
        <a className="inline-flex min-h-11 items-center text-sm text-primary" href={desk.loginUrl}>
          Connect the account
        </a>
      )}
    </div>
  );
}

function LibraryPane() {
  const notes = useSecretary((s) => s.notes);
  const receipts = useSecretary((s) => s.receipts);
  const transcript = useSecretary((s) => s.transcript);
  const memory = useHermes((s) => s.memory);
  const user = useHermes((s) => s.user);
  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      <section>
        <h3 className="font-sans text-lg">Instructions and memory</h3>
        <p className="mt-1 whitespace-pre-wrap text-sm leading-6">{memory}</p>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">{user}</p>
      </section>
      <section>
        <h3 className="font-sans text-lg">Notes</h3>
        {notes.length === 0 && <p className="text-sm text-muted">No notes yet.</p>}
        <ul className="mt-2 flex flex-col gap-2">
          {notes.map((note) => (
            <li key={note.id} className="text-sm leading-6">
              {note.pinned ? "Pinned · " : ""}
              {note.text}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="font-sans text-lg">Receipts</h3>
        {receipts.length === 0 && <p className="text-sm text-muted">No receipts read.</p>}
        {receipts.map((receipt) => (
          <p key={receipt.id} className="text-sm leading-6">{receipt.name}: {receipt.words}</p>
        ))}
      </section>
      <section>
        <h3 className="font-sans text-lg">Call transcript</h3>
        {transcript.length === 0 && <p className="text-sm text-muted">No call lines yet.</p>}
        {transcript.map((line) => (
          <p key={line.id} className="text-sm leading-6">{line.who}: {line.text}</p>
        ))}
      </section>
    </div>
  );
}

function RoutinesPane() {
  const routines = useHermes((s) => s.routines);
  const marks = useWorkspace((s) => s.marks);
  const inbox = useWorkspace((s) => s.inbox);
  const toggle = useHermes((s) => s.toggleRoutine);
  return (
    <div className="flex flex-col gap-3 px-4 py-4">
      <p className="text-sm leading-6 text-muted">Timers run while this page is open. They do not spend a model call. Run does, once, because you pressed it.</p>
      <ul className="flex flex-col gap-2">
        {routines.map((routine) => {
          const next = marks[routine.id]?.nextRun ?? nextSlot(routine.cadence);
          return (
            <li key={routine.id} className="rounded-2xl bg-surface px-4 py-3">
              <p className="text-base">{routine.name}</p>
              <p className="text-sm text-muted">{routine.enabled ? "On" : "Paused"} · {routine.cadence}</p>
              <p className="text-sm text-muted">Next {new Date(next).toLocaleString()}</p>
              <p className="text-sm text-muted">{routine.lastRun ? `Last ${new Date(routine.lastRun).toLocaleString()}` : "Has not run."}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className="min-h-11 rounded-full bg-primary px-3 text-sm text-bg" onClick={() => void runRoutineNow(routine.id)}>Run</button>
                <button type="button" className="min-h-11 rounded-full border border-line px-3 text-sm" onClick={() => toggle(routine.id)}>{routine.enabled ? "Pause" : "Resume"}</button>
              </div>
            </li>
          );
        })}
      </ul>
      <h3 className="font-sans text-lg">Inbox</h3>
      {inbox.length === 0 && <p className="text-sm text-muted">Routine results land here. None yet.</p>}
      <ul className="flex flex-col gap-2">
        {inbox.map((item) => (
          <li key={item.id} className="rounded-2xl border border-line px-4 py-3">
            <p className="text-sm text-primary">{item.title}</p>
            <p className="whitespace-pre-wrap text-sm leading-6">{item.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DayPane() {
  const events = useHermes((s) => s.desk.events);
  const calendar = useHermes((s) => s.desk.calendar);
  const threads = useHermes((s) => s.desk.threads);
  const reminders = useSecretary((s) => s.reminders);
  return (
    <div className="flex flex-col gap-3 px-4 py-4">
      <h3 className="font-sans text-lg">Today</h3>
      <p className="text-sm leading-6 text-muted">
        {calendar === "live"
          ? events.length
            ? events.map((event) => event.title).join(" · ")
            : "Nothing on the calendar."
          : "The calendar has not loaded. Nothing was filled in."}
      </p>
      <h3 className="font-sans text-lg">Mail</h3>
      {threads.length === 0 && <p className="text-sm text-muted">No mail loaded. Nothing was filled in.</p>}
      {threads.slice(0, 6).map((thread) => (
        <p key={thread.id} className="text-sm leading-6">{thread.subject}</p>
      ))}
      <h3 className="font-sans text-lg">Reminders</h3>
      {reminders.length === 0 && <p className="text-sm text-muted">No reminders yet. Say remind me to…</p>}
      {reminders.map((item) => (
        <p key={item.id} className="text-sm leading-6">{item.text}</p>
      ))}
    </div>
  );
}

function GraphPane() {
  const notes = useSecretary((s) => s.notes);
  const soul = useHermes((s) => s.soul);
  const { nodes, edges } = memoryLinks(notes, soul);
  const placed = nodes.map((node, index) => {
    const angle = (Math.PI * 2 * index) / Math.max(nodes.length, 1);
    return { ...node, x: 160 + Math.cos(angle) * 110, y: 130 + Math.sin(angle) * 80 };
  });
  const at = (id: string) => placed.find((node) => node.id === id);
  return (
    <div className="px-4 py-4">
      <p className="mb-3 text-sm text-muted">Lines appear only when two notes share a word. Instructions are included. Nothing else is added.</p>
      <svg viewBox="0 0 320 260" className="h-64 w-full rounded-2xl bg-surface">
        {edges.map((edge) => {
          const from = at(edge.from);
          const to = at(edge.to);
          if (!from || !to) return null;
          return <line key={`${edge.from}-${edge.to}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="currentColor" className="text-line" />;
        })}
        {placed.map((node) => (
          <circle key={node.id} cx={node.x} cy={node.y} r={8} className="fill-primary" />
        ))}
      </svg>
      <ul className="mt-3 flex flex-col gap-2">
        {placed.map((node) => (
          <li key={node.id} className="text-sm leading-6">
            <span className="text-primary">{node.kind}. </span>
            {node.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function RulesPane() {
  const rules = useSecretary((s) => s.rules);
  const setRule = useSecretary((s) => s.setRule);
  return (
    <div className="flex flex-col gap-3 px-4 py-4">
      {GUARDRAILS.map((line) => (
        <p key={line} className="text-sm leading-6">{line}</p>
      ))}
      <ul className="flex flex-col">
        {SKILLS.map((job) => (
          <li key={job.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-2">
            <p className="text-sm">{job.name}</p>
            <div className="flex gap-1">
              {(["always", "ask", "never"] as Rule[]).map((rule) => (
                <button
                  key={rule}
                  type="button"
                  className={`min-h-11 rounded-full px-3 text-sm ${(rules[job.id] ?? job.rule) === rule ? "bg-primary text-bg" : "text-muted"}`}
                  onClick={() => setRule(job.id, rule)}
                >
                  {ruleName(rule)}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <h3 className="font-sans text-lg">Compare</h3>
      {FIELD.map((row) => (
        <article key={row.name} className="rounded-2xl bg-surface px-4 py-3">
          <h4 className="text-base">{row.name}</h4>
          <p className="text-sm leading-6">{row.covers}</p>
          <p className="text-sm text-muted">{row.charge}</p>
        </article>
      ))}
    </div>
  );
}
