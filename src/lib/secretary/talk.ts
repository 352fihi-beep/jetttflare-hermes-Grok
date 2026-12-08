import { useHermes } from "@/lib/hermes/store";
import { SKILLS, type Rule } from "./catalog";
import { useSecretary } from "./store";
import { runRoutineNow } from "@/lib/workspace/pump";
import { AGENTS, type AgentId, type LayoutMode, type RailId, useWorkspace } from "@/lib/workspace/store";
import { TEST_CHANNEL } from "@/lib/updates/channel";
import { useUpdates } from "@/lib/updates/store";
import { downloadBackup } from "@/lib/desk/backup";
import { apkOnThisHost, thisMachine } from "@/lib/desk/machine";
import { routeLine, useRoute } from "@/lib/desk/route";

const CALL_JOBS = ["own-number", "sip-route", "parallel-call", "ivr-hold", "live-transcript", "warm-transfer", "multilingual"];

function sayYou(text: string) {
  useHermes.getState().say("you", text);
}

function say(text: string) {
  useHermes.getState().say("hermes", text);
}

function speak(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const line = new SpeechSynthesisUtterance(text);
  line.lang = "en-US";
  window.speechSynthesis.speak(line);
}

export function phoneDigits(raw: string) {
  const trimmed = raw.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  return hasPlus ? `+${digits}` : digits;
}

function ruleWord(text: string): Rule | null {
  if (/\bnever\b|\bdon't\b|\bdo not\b/.test(text)) return "never";
  if (/\bask me\b|\balways ask\b/.test(text)) return "ask";
  if (/\balways\b/.test(text)) return "always";
  return null;
}

export function talk(raw: string) {
  const text = raw.trim();
  const lower = text.toLowerCase();
  const desk = useSecretary.getState();
  const ws = useWorkspace.getState();

  if (/^unmute\b/.test(lower)) {
    sayYou(text);
    ws.muteUntil(null);
    say("Unmuted.");
    return true;
  }

  const muteFor = lower.match(/^mute(?: for)?\s+(\d+)\s*(m|h|d)\b/);
  if (lower === "mute" || muteFor) {
    sayYou(text);
    const span = muteFor
      ? Number(muteFor[1]) * (muteFor[2] === "h" ? 3_600_000 : muteFor[2] === "d" ? 86_400_000 : 60_000)
      : 86_400_000;
    const until = Date.now() + span;
    ws.muteUntil(until);
    say(`Muted until ${new Date(until).toLocaleString()}. I won't reply until you say unmute.`);
    return true;
  }

  if (ws.isMuted()) {
    sayYou(text);
    return true;
  }

  if (/^(download backup|save a backup|backup this desk)$/.test(lower)) {
    sayYou(text);
    downloadBackup();
    say("Downloaded a backup of this browser. Notes, chats, routines, and the update setting. Secret values are names only. It is not a virtual machine.");
    return true;
  }

  if (/^restore backup$/.test(lower)) {
    sayYou(text);
    ws.setShell("redesign");
    ws.setRail("connections");
    say("Choose the backup file under Connections. I won't replace this desk from a sentence.");
    return true;
  }

  if (/^(which model|what model|where do answers come from)$/.test(lower)) {
    sayYou(text);
    void useRoute.getState().load().then(() => say(routeLine(useRoute.getState().route)));
    return true;
  }

  if (/^(install|install the app|download the app|download apk|obtainium)$/.test(lower)) {
    sayYou(text);
    const kind = thisMachine();
    ws.setShell("redesign");
    ws.setRail("connections");
    if (!apkOnThisHost()) {
      say("The install file is on this desk, but this address is only on this computer. A phone or Chromebook has to open the published desk. This page does not start a virtual machine.");
      return true;
    }
    say(
      kind === "desktop"
        ? "Install is under Connections. The same file runs on Android and a Chromebook. This page does not start a virtual machine."
        : "Install is under Connections. One file for this phone and for a Chromebook. Obtainium can watch it. This page does not start a virtual machine.",
    );
    return true;
  }

  if (/\bvirtual machine\b|\bboot (a )?vm\b|^vms?$/.test(lower)) {
    sayYou(text);
    say("I can't start a virtual machine from this page. Download a backup if you want this desk on another browser. The screen stays awake only while a routine is on and this tab is open.");
    return true;
  }

  if (/^(words|2d)$/.test(lower)) {
    sayYou(text);
    useHermes.getState().setView("2d");
    say("Plain words. Tap Scene if you want the picture.");
    return true;
  }

  if (/^(scene|picture|3d)$/.test(lower)) {
    sayYou(text);
    useHermes.getState().setView("3d");
    say("Picture on, above the chat. Tap Words to put it away. This is not a virtual machine.");
    return true;
  }

  if (/^stop$/.test(lower)) {
    sayYou(text);
    if (!useHermes.getState().busy) say("Nothing is running.");
    else useHermes.getState().stopTurn();
    return true;
  }

  if (/^(simple chat|classic( layout)?)$/.test(lower)) {
    sayYou(text);
    ws.setShell("simple");
    say("Simple chat. Say show workspace when you want the redesigned desk.");
    return true;
  }

  if (/^(show workspace|redesign|workspace)$/.test(lower)) {
    sayYou(text);
    ws.setShell("redesign");
    say("Workspace is open. Chats, agents, connections, library, and routines are on the side.");
    return true;
  }

  const layout = lower.match(/^(focus|deck|quad)( layout)?$/);
  if (layout) {
    sayYou(text);
    ws.setLayout(layout[1] as LayoutMode);
    ws.setShell("redesign");
    say(
      layout[1] === "focus"
        ? "Focus. Just this chat."
        : layout[1] === "deck"
          ? "Deck. Chat stays beside the page you opened. There is no terminal here."
          : "Quad. Day, chat, routines, and connections together.",
    );
    return true;
  }

  if (/^(memory graph|show graph)$/.test(lower)) {
    sayYou(text);
    ws.setRail("graph");
    say("Memory graph is open. It only links notes that share words. No extra nodes.");
    return true;
  }

  if (/^new chat$/.test(lower)) {
    sayYou(text);
    ws.newChat();
    ws.setShell("redesign");
    say("New chat. The previous one is still in the list.");
    return true;
  }

  if (/^pin this chat$/.test(lower)) {
    sayYou(text);
    ws.pinActive(true);
    say("Pinned.");
    return true;
  }

  if (/^unpin this chat$/.test(lower)) {
    sayYou(text);
    ws.pinActive(false);
    say("Unpinned.");
    return true;
  }

  if (/^rewind$/.test(lower)) {
    sayYou(text);
    const last = [...useHermes.getState().messages].reverse().find((message) => message.role === "you");
    if (!last || !ws.forkAt(last.id)) say("Nothing to rewind.");
    else say("Forked a rewind chat up to your last line. The original chat is unchanged.");
    return true;
  }

  const project = text.match(/^new project\s+(.+)/i);
  if (project?.[1]) {
    sayYou(text);
    ws.newProject(project[1].trim());
    say(`Project “${project[1].trim()}” is in the sidebar. Say file this chat under ${project[1].trim()}.`);
    return true;
  }

  const fileUnder = text.match(/^file this chat under\s+(.+)/i);
  if (fileUnder?.[1]) {
    sayYou(text);
    const ok = ws.fileActive(fileUnder[1].trim());
    say(ok ? `Filed under ${fileUnder[1].trim()}.` : "I don't have that project yet. Say new project, then the name.");
    return true;
  }

  const hand = lower.match(/^hand (?:this|it) to (hermes|desk|phone|memory|library)$/);
  if (hand?.[1]) {
    sayYou(text);
    const agent = (hand[1] === "library" ? "memory" : hand[1]) as AgentId;
    ws.handoff(agent);
    if (agent === "phone") desk.openPhone("number");
    const name = AGENTS.find((item) => item.id === agent)?.name ?? agent;
    say(`Handed to ${name}. Same page, no second model, and nothing was sent.`);
    return true;
  }

  if (/\b(take over|hand back)\b/.test(lower)) {
    sayYou(text);
    if (!desk.takingCall) {
      say("There isn't a live call to take over.");
      return true;
    }
    if (/hand back/.test(lower)) {
      desk.setStep("menu");
      say("Handed back to the menu. Say billing, a person, or again.");
    } else {
      desk.setStep("person");
      say("Your turn. I won't talk over you.");
    }
    return true;
  }

  const updatesFrom = text.match(/^updates from\s+(\S+)/i);
  if (updatesFrom?.[1]) {
    sayYou(text);
    if (!TEST_CHANNEL) {
      say("This build has no tester update screen.");
      return true;
    }
    useUpdates.getState().setRepo(updatesFrom[1]);
    ws.setShell("redesign");
    ws.setRail("updates");
    say("Saved. I'll read the public releases page. No token.");
    void useUpdates.getState().check(true);
    return true;
  }

  if (/^(check updates|show updates|build notes)$/.test(lower)) {
    sayYou(text);
    if (!TEST_CHANNEL) {
      say("This build has no tester update screen.");
      return true;
    }
    ws.setShell("redesign");
    ws.setRail("updates");
    if (lower === "build notes") {
      say("Tester notes are on the updates page. They come off before a public store build.");
      return true;
    }
    say("Checking the public releases page.");
    void useUpdates.getState().check(true);
    return true;
  }

  const loop = text.match(/^loop every hour:\s+(.+)/i);
  if (loop?.[1]) {
    sayYou(text);
    useHermes.getState().addRoutine(loop[1].trim().slice(0, 80), loop[1].trim(), "hourly");
    ws.setRail("routines");
    say("Hourly routine saved. It only fires while this page is open, and it won't spend a model call until you press Run.");
    return true;
  }

  const runNamed = text.match(/^run (?:the )?(.+)/i);
  if (runNamed?.[1] && /routine|brief|loop/.test(lower)) {
    const name = runNamed[1].replace(/\broutine\b/g, "").trim().toLowerCase();
    const found = useHermes.getState().routines.find((routine) => routine.name.toLowerCase().includes(name) || name.includes(routine.name.toLowerCase()));
    sayYou(text);
    if (!found) {
      say("I don't have that routine. Weekday brief is the one that ships with this desk.");
      return true;
    }
    say("Running it now. Mail and calendar only include rows that actually loaded.");
    void runRoutineNow(found.id);
    return true;
  }

  const pauseNamed = lower.match(/^(pause|resume) (?:the )?(.+)/);
  if (pauseNamed && /routine|brief|loop/.test(lower)) {
    const name = pauseNamed[2].replace(/\broutine\b/g, "").trim();
    const found = useHermes.getState().routines.find((routine) => routine.name.toLowerCase().includes(name));
    sayYou(text);
    if (!found) {
      say("I don't have that routine.");
      return true;
    }
    const enable = pauseNamed[1] === "resume";
    if (found.enabled !== enable) useHermes.getState().toggleRoutine(found.id);
    say(enable ? `${found.name} is on.` : `${found.name} is paused.`);
    return true;
  }

  if (desk.takingCall && /^(billing|bill|a person|person|agent|again|repeat|someone|representative|1|2|0)$/i.test(lower)) {
    sayYou(text);
    const choice = /person|agent|human|someone|representative/.test(lower)
      ? "agent"
      : /again|repeat/.test(lower)
        ? "repeat"
        : "billing";
    const line = desk.pressHold(choice);
    say(choice === "agent" ? "Your turn. I won't talk over you." : line);
    if (choice === "agent") speak("Your turn.");
    else speak(line);
    return true;
  }

  const number = text.match(/\b(?:my (?:phone )?number is|call me at|this is my number)\s+([+\d][\d\s().-]{8,})/i);
  if (number) {
    const saved = phoneDigits(number[1] ?? "");
    sayYou(text);
    if (!saved) {
      say("That doesn't look like a full phone number. Tell me all the digits.");
      return true;
    }
    desk.setMyNumber(saved);
    say(`Saved. When you call from this phone, people see your normal number, ${saved}. I won't use a shared line.`);
    return true;
  }

  const greeting = text.match(/^(?:when (?:someone|people|they) calls?,?\s*say|answer with|my greeting is|if (?:the|my) phone rings,? say)\s+(.+)/i);
  if (greeting?.[1]) {
    sayYou(text);
    desk.setGreeting(greeting[1].trim());
    say("Got it. When you say someone is calling, I'll say that, then wait for billing, a person, or again.");
    return true;
  }

  const ring = lower.match(/\bring(?:ing)?(?: hours)?(?: from| between)?\s+(\d{1,2})\s*(?:to|and|-)\s*(\d{1,2})/);
  if (ring) {
    sayYou(text);
    desk.setRing(Number(ring[1]), Number(ring[2]));
    say(`I'll only treat calls as in-hours from ${ring[1]} to ${ring[2]}.`);
    return true;
  }

  const focus = lower.match(/\bfocus(?: time)?(?: from| between)?\s+(\d{1,2})\s*(?:to|and|-)\s*(\d{1,2})/);
  if (focus) {
    sayYou(text);
    desk.setFocus(Number(focus[1]), Number(focus[2]));
    say(`Focus time is ${focus[1]} to ${focus[2]}. I won't book over it.`);
    return true;
  }

  if (/\bpassword is\b|\bpin is\b|\bthe secret is\s+\S+/.test(lower) && !/\bnamed\b|\bcalled\b|\bname is\b/.test(lower)) {
    sayYou(text);
    say("I won't save that. Tell me the name only, like: the secret is named bank.");
    return true;
  }

  const secret = text.match(/\b(?:secret|password) (?:is )?named\s+(.+)/i) ?? text.match(/\bsecret name is\s+(.+)/i);
  if (secret?.[1]) {
    sayYou(text);
    desk.addSecret(secret[1].trim());
    say(`I'll remember the name “${secret[1].trim()}.” I did not store a value.`);
    return true;
  }

  const pin = text.match(/^pin[:\s]+(.+)/i);
  if (pin?.[1]) {
    sayYou(text);
    desk.addNote(pin[1].trim(), true);
    say("Pinned. That one stays.");
    return true;
  }

  const note = text.match(/^(?:note|remember this)[:\s]+(.+)/i);
  if (note?.[1]) {
    sayYou(text);
    desk.addNote(note[1].trim(), false);
    say("Noted. It fades if you never use it again.");
    return true;
  }

  const task = text.match(/^add (?:a )?task[:\s]+(.+)/i);
  if (task?.[1]) {
    sayYou(text);
    desk.addTask(task[1].trim(), "Work");
    say("Added. It starts as a draft. You still finish the last step.");
    return true;
  }

  const reminder = text.match(/^remind me(?: to)?\s+(.+)/i);
  if (reminder?.[1]) {
    sayYou(text);
    if (desk.reminders.length >= 3) {
      say("You already have three reminders. Tell me which one to drop, or say start over.");
      return true;
    }
    desk.addReminder(reminder[1].trim());
    say("I'll keep that reminder on this phone.");
    return true;
  }

  if (/\b(open|show) (the )?(phone|menu|line)\b/.test(lower)) {
    sayYou(text);
    desk.openPhone("number");
    say("The phone is open. Your number, the menu, and the call are there.");
    return true;
  }

  const page = lower.match(/\b(?:open|show)(?: me)?(?: my| the)? (day|tasks|notes|memory|jobs|rules|compare|connect|routines|agents|library|connections|graph|updates)\b/);
  if (page?.[1]) {
    sayYou(text);
    const rail: Record<string, RailId> = {
      day: "day",
      tasks: "routines",
      routines: "routines",
      notes: "library",
      memory: "library",
      library: "library",
      jobs: "agents",
      agents: "agents",
      rules: "rules",
      compare: "rules",
      connect: "connections",
      connections: "connections",
      graph: "graph",
      updates: "updates",
    };
    if (page[1] === "updates") {
      if (!TEST_CHANNEL) {
        say("This build has no tester update screen.");
        return true;
      }
      ws.setShell("redesign");
      ws.setRail("updates");
      desk.closePhone();
      say("Opened.");
      return true;
    }
    if (ws.shell === "redesign" || page[1] === "graph") {
      ws.setRail(rail[page[1]] ?? "chats");
      desk.closePhone();
      say("Opened.");
      return true;
    }
    const screen =
      page[1] === "day"
        ? "day"
        : page[1] === "tasks" || page[1] === "routines"
          ? "crew"
          : page[1] === "notes" || page[1] === "memory" || page[1] === "library"
            ? "memory"
            : page[1] === "jobs" || page[1] === "agents"
              ? "skills"
              : page[1] === "rules" || page[1] === "compare"
                ? page[1] === "compare"
                  ? "field"
                  : "vault"
                : "link";
    desk.closePhone();
    desk.setScreen(screen);
    say("Opened.");
    return true;
  }

  if (/^you are\b|^your job is\b/i.test(text)) {
    sayYou(text);
    useHermes.getState().setSoul(text);
    say("Okay. I'll work that way.");
    return true;
  }

  if (/^keep in memory\b|^remember that\b/i.test(text)) {
    sayYou(text);
    useHermes.getState().setMemory(`${useHermes.getState().memory}\n${text}`.slice(-2200));
    say("Saved with the other notes I keep.");
    return true;
  }

  if (/\bmorning routine\b/.test(lower) && /\b(on|off|stop|start)\b/.test(lower)) {
    sayYou(text);
    const on = /\b(on|start)\b/.test(lower) && !/\boff\b/.test(lower);
    desk.setMorning(on);
    say(on ? "Morning routine is on. Ask me for it when you want it." : "Morning routine is off.");
    return true;
  }

  const named = SKILLS.find((job) => lower.includes(job.name.toLowerCase()));
  const rule = ruleWord(lower);
  if (named && rule && /\b(set|make|turn|always|never|ask)\b/.test(lower)) {
    sayYou(text);
    desk.setRule(named.id, rule);
    say(`${named.name} is now ${rule === "ask" ? "ask me first" : rule}.`);
    return true;
  }

  if (rule === "never" && /\bcalls?\b/.test(lower)) {
    sayYou(text);
    for (const id of CALL_JOBS) desk.setRule(id, "never");
    say("I won't call, and I won't pick up a menu, unless you change that.");
    return true;
  }

  if (/\b(what can i (?:say|change|ask)|help)\b/.test(lower)) {
    sayYou(text);
    say("Just tell me. You can say: my number is …, call …, show workspace, new chat, loop every hour: …, hand this to phone, mute for 30m, or rewind.");
    return true;
  }

  if (/\bwhat do you know\b|\bwhat did i tell you\b|\bmy settings\b/.test(lower)) {
    sayYou(text);
    const hermes = useHermes.getState();
    const bits = [
      desk.myNumber ? `Your number is ${desk.myNumber}.` : "I don't have your number yet.",
      `If someone calls, I say: ${desk.greeting}`,
      desk.ringStart == null ? "You haven't set ringing hours." : `Ringing hours are ${desk.ringStart} to ${desk.ringEnd}.`,
      desk.notes.length ? `Notes: ${desk.notes.map((note) => note.text).slice(0, 4).join(" ")}` : "No notes yet.",
      desk.tasks.length ? `Tasks: ${desk.tasks.map((item) => item.title).join(", ")}` : "No tasks yet.",
      desk.reminders.length ? `Reminders: ${desk.reminders.map((item) => item.text).join(", ")}` : "No reminders yet.",
      hermes.user.trim() ? `About you: ${hermes.user.trim().slice(0, 240)}` : "",
    ].filter(Boolean);
    say(bits.join("\n"));
    return true;
  }

  if (/\b(add to (?:my )?home screen|install)\b/.test(lower)) {
    sayYou(text);
    useHermes.getState().setInstallOpen(true);
    say("On a phone, add this page to your home screen. On a Chromebook, install the page as an app.");
    return true;
  }

  if (/\bstart over\b|\bclear this phone\b/.test(lower)) {
    sayYou(text);
    if (!desk.clearArmed) {
      desk.armClear();
      say("Say start over again and I will clear notes, tasks, and your number from this phone.");
      return true;
    }
    desk.startOver();
    return true;
  }

  if (/\b(someone(?: is|'s) calling|answer(?: the phone)?|pick up|take the call)\b/.test(lower)) {
    sayYou(text);
    const result = desk.answer();
    if (result === "never") {
      say("You told me never to take calls. I stayed quiet.");
      return true;
    }
    if (result === "quiet") {
      say("That's outside the hours you set. I stayed quiet.");
      return true;
    }
    const script = `${desk.greeting} Say billing, a person, or again.`;
    say(`I'm answering. ${script} I stop after two tries. Put me on speaker if you want the caller to hear it.`);
    speak(script);
    return true;
  }

  const call = text.match(/^(?:please\s+)?call\s+(.+)/i);
  if (call?.[1] && !/^me\b/i.test(call[1])) {
    sayYou(text);
    if (CALL_JOBS.some((id) => desk.rules[id] === "never")) {
      say("You told me never to call. I didn't.");
      return true;
    }
    const found = phoneDigits(call[1]);
    if (!found) {
      say("What number should I call? Say call, then the digits.");
      return true;
    }
    if (!desk.myNumber) {
      say("Tell me your number first, like: my number is 5551234567. Calls should show that, not a shared line.");
      return true;
    }
    useHermes.getState().queueApproval({
      action: "call",
      detail: found,
      skillId: "place-call",
    });
    say(`I can open your phone and call ${found}. People will see this phone's normal number, ${desk.myNumber}. Nothing is dialed until you allow it.`);
    return true;
  }

  return false;
}
