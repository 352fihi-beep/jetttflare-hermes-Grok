export type Rule = "always" | "ask" | "never";
export type Where = "on-this-phone" | "asks-first";
export type ScreenId = "desk" | "day" | "phone" | "crew" | "skills" | "memory" | "link" | "field" | "vault";

export type Job = {
  id: string;
  domain: string;
  name: string;
  summary: string;
  where: Where;
  rule: Rule;
};

export const RULES: { id: Rule; name: string }[] = [
  { id: "always", name: "Always" },
  { id: "ask", name: "Ask me" },
  { id: "never", name: "Never" },
];

export const GUARDRAILS = [
  "Mail, money, and calls wait for Allow once.",
  "Hold menu stops after 2 tries.",
  "No confirmation number unless someone actually said one.",
  "Secrets show a name only, never the value.",
];

export const DOMAINS = [
  { id: "telephony", name: "Calls" },
  { id: "inbox", name: "Mail" },
  { id: "calendar", name: "Calendar" },
  { id: "memory", name: "Memory" },
  { id: "finance", name: "Money" },
  { id: "crew", name: "Tasks" },
  { id: "bridge", name: "Connect" },
  { id: "trust", name: "Rules" },
];

export const SCREENS: { id: ScreenId; name: string; what: string }[] = [
  { id: "desk", name: "Desk", what: "Ask in a sentence, or tap Inbox, Calendar, or Money. Agents-first like the new Hermes Desktop." },
  { id: "day", name: "Day", what: "Today's calendar, reminders, and a receipt photo." },
  { id: "phone", name: "Phone", what: "Your number, the menu, and the live call. A call leaves from this phone." },
  { id: "crew", name: "Routines", what: "Scheduled jobs, morning brief, ring hours. Pause, resume, or run now. Aggregated like Hermes Routines." },
  { id: "skills", name: "Agents", what: "All 42 jobs as agents. Search, run, or set rules. Overview style." },
  { id: "memory", name: "Library", what: "Pinned notes, artifacts, and memory that fade. Searchable." },
  { id: "link", name: "Connections", what: "Gmail, Drive, Calendar live. Answers stay on this phone." },
  { id: "field", name: "Compare", what: "Other apps including the new Hermes Desktop redesign, what they cover, and what they charge." },
  { id: "vault", name: "Rules", what: "Always, Ask me, or Never. Activity log. Start over. Phone app download." },
];

export const SKILLS: Job[] = [
  { id: "own-number", domain: "Calls", name: "Call from your number", summary: "Calls show your real number, not a shared one.", where: "asks-first", rule: "ask" },
  { id: "sip-route", domain: "Calls", name: "Your own phone line", summary: "Use a line you already pay for, not a rented number.", where: "asks-first", rule: "ask" },
  { id: "parallel-call", domain: "Calls", name: "Call a few places", summary: "Try more than one company and keep the first person who answers.", where: "asks-first", rule: "ask" },
  { id: "ivr-hold", domain: "Calls", name: "Hold menu", summary: "Walk a phone menu and wait, without making up a confirmation number.", where: "asks-first", rule: "ask" },
  { id: "live-transcript", domain: "Calls", name: "Write down the call", summary: "Turn a live call into notes, and translate, on this phone.", where: "asks-first", rule: "ask" },
  { id: "warm-transfer", domain: "Calls", name: "Join a call", summary: "Step into a live call, or hand it to someone you name.", where: "asks-first", rule: "ask" },
  { id: "call-notes", domain: "Calls", name: "Notes during a call", summary: "Keep notes while the call is still going.", where: "asks-first", rule: "always" },
  { id: "multilingual", domain: "Calls", name: "Another language", summary: "They hear their language. You keep yours.", where: "asks-first", rule: "ask" },
  { id: "ring-schedule", domain: "Calls", name: "When the phone rings", summary: "Ring only during the hours you choose.", where: "asks-first", rule: "always" },
  { id: "inbox-triage", domain: "Mail", name: "Sort the mail", summary: "Separate what needs you from what can wait.", where: "on-this-phone", rule: "always" },
  { id: "tone-draft", domain: "Mail", name: "Draft a reply", summary: "Write in your voice, and do not send until you say so.", where: "on-this-phone", rule: "ask" },
  { id: "omnichannel", domain: "Mail", name: "Pass a note along", summary: "Carry one note to Messages, WhatsApp, or Slack.", where: "on-this-phone", rule: "ask" },
  { id: "auto-label", domain: "Mail", name: "File the mail", summary: "Sort mail by rules you can read and change.", where: "on-this-phone", rule: "always" },
  { id: "ocr", domain: "Mail", name: "Read a receipt", summary: "Turn a photo of a receipt or ticket into a note on this phone.", where: "on-this-phone", rule: "always" },
  { id: "digest", domain: "Mail", name: "Morning brief", summary: "A short note on what changed overnight.", where: "on-this-phone", rule: "always" },
  { id: "cc-book", domain: "Calendar", name: "Find a time by email", summary: "Suggest a time in the email itself. No scheduling link.", where: "on-this-phone", rule: "ask" },
  { id: "tz-resolve", domain: "Calendar", name: "Time zones", summary: "Find a time that works for everyone, including the hours you protect.", where: "on-this-phone", rule: "always" },
  { id: "focus-defense", domain: "Calendar", name: "Protect focus time", summary: "Keep meetings out of the hours you set aside.", where: "on-this-phone", rule: "always" },
  { id: "slot-pack", domain: "Calendar", name: "Put tasks on the calendar", summary: "Place open tasks in real gaps, not a floating list.", where: "on-this-phone", rule: "always" },
  { id: "dossier", domain: "Calendar", name: "Before the meeting", summary: "Who is coming, the last email, and what is still undecided.", where: "on-this-phone", rule: "always" },
  { id: "pinned", domain: "Memory", name: "Pinned notes", summary: "Facts that are always included, and do not fade.", where: "on-this-phone", rule: "always" },
  { id: "recall", domain: "Memory", name: "Notes that fade", summary: "Notes that matter less if you never use them again.", where: "on-this-phone", rule: "always" },
  { id: "search-memory", domain: "Memory", name: "Search what you saved", summary: "Look through notes, or add one, without leaving this phone.", where: "on-this-phone", rule: "always" },
  { id: "rag", domain: "Memory", name: "Search your files", summary: "Find a passage in documents that never leave this phone.", where: "on-this-phone", rule: "always" },
  { id: "memory-inspector", domain: "Memory", name: "See what it believes", summary: "Read, pin, or delete what the desk thinks it knows about you.", where: "on-this-phone", rule: "always" },
  { id: "semantic-browser", domain: "Money", name: "A private web page", summary: "You see the page. The desk only receives the words on it.", where: "asks-first", rule: "ask" },
  { id: "credential-vault", domain: "Money", name: "Saved secrets", summary: "Passwords stay locked. The desk sees the name, never the value.", where: "on-this-phone", rule: "never" },
  { id: "bill-negotiate", domain: "Money", name: "Ask about a bill", summary: "Ask for a lower rate, and stop if it starts going in circles.", where: "asks-first", rule: "ask" },
  { id: "subs-cancel", domain: "Money", name: "Cancel a subscription", summary: "Find repeating charges in your mail and draft the cancellation.", where: "on-this-phone", rule: "ask" },
  { id: "dispute", domain: "Money", name: "Dispute a charge", summary: "File a claim only with a number you or the company actually gave.", where: "asks-first", rule: "ask" },
  { id: "folders", domain: "Tasks", name: "Separate lists", summary: "Work, errands, sales, and family stay apart.", where: "on-this-phone", rule: "always" },
  { id: "kanban", domain: "Tasks", name: "Finish line", summary: "Work moves from draft to done, and you approve the last step.", where: "on-this-phone", rule: "always" },
  { id: "cron", domain: "Tasks", name: "Morning routine", summary: "An overnight pass and a wake-up pass, only while you leave them on.", where: "on-this-phone", rule: "always" },
  { id: "workflow", domain: "Tasks", name: "Reorder the morning", summary: "Put the morning steps in the order you want.", where: "on-this-phone", rule: "always" },
  { id: "app-intents", domain: "Connect", name: "Reminders", summary: "The same three reminders can sit on your home screen.", where: "on-this-phone", rule: "always" },
  { id: "mcp-bridge", domain: "Connect", name: "Share job names", summary: "A computer on the same Wi-Fi can see job names, not your secrets.", where: "on-this-phone", rule: "ask" },
  { id: "mesh", domain: "Connect", name: "A computer nearby", summary: "Hand a heavy job to a computer on the same Wi-Fi. No account.", where: "on-this-phone", rule: "ask" },
  { id: "model-router", domain: "Connect", name: "Where answers come from", summary: "Grok answers when this desk has a key. Otherwise the answer is written here.", where: "on-this-phone", rule: "always" },
  { id: "permission-gate", domain: "Rules", name: "Allow, ask, or never", summary: "Every job is Always, Ask me, or Never.", where: "on-this-phone", rule: "always" },
  { id: "clarify", domain: "Rules", name: "Ask which you meant", summary: "If a request is unclear, offer real choices instead of guessing.", where: "on-this-phone", rule: "always" },
  { id: "circuit-breaker", domain: "Rules", name: "Stop after two tries", summary: "Two tries, then stop. No made-up confirmation numbers.", where: "on-this-phone", rule: "always" },
  { id: "audit-log", domain: "Rules", name: "What happened", summary: "A list of what the desk did, plus a way to clear this phone.", where: "on-this-phone", rule: "always" },
];

export const FIELD = [
  {
    name: "SecretaryOS",
    covers: "Calls, mail, calendar, memory, money, tasks, connect, and rules. Work stays on this phone. Updated with Hermes Desktop agents-first ideas.",
    charge: "Free here. This desk does not start a subscription.",
  },
  {
    name: "Hermes Desktop (Nous Research, Dec 2026 redesign)",
    covers: "Agents-first sidebar grouped by machine/agent/project. Chats, Agents, Connections, Library, Routines. Agent Overview/History/Settings. Faster loads. Webapp. Bot Screen takeover. Memory Graph.",
    charge: "Free / open-source MIT. Desktop beta on main branch via Every commit channel. Stable v0.23.6+.",
  },
  {
    name: "A hosted phone agent",
    covers: "Places real calls and walks hold menus on their servers.",
    charge: "Those products answer the call on their servers. This one places it through your phone, so the number they see is yours.",
  },
  {
    name: "A hosted inbox agent",
    covers: "Reads and sends mail from their cloud.",
    charge: "Paid tiers belong to that vendor. The amount is not stored on this phone.",
  },
  {
    name: "What this desk will not pretend",
    covers: "No remote Hermes machines, no SSH, no thousand-plugin catalog, no terminal deck, and no server that answers the phone. Routines run only while this page is open. A model call happens when you press Run or send a message, not from a timer.",
    charge: "Free. Calls leave through your phone's dialer.",
  },
  {
    name: "Grok Bot / OpenBot / MausBot",
    covers: "Grok Bot: pages, event triggers, calls from a verified number. OpenBot: WhatsApp agents and Hermes import. MausBot: a team of bots, threads, and webhooks.",
    charge: "Those products have their own plans. This desk stays free and on this page.",
  },
];

export function jobById(id: string) {
  return SKILLS.find((job) => job.id === id) ?? null;
}

export function ruleName(rule: Rule) {
  return RULES.find((item) => item.id === rule)?.name ?? rule;
}

export function counts() {
  return {
    skills: SKILLS.length,
    onThisPhone: SKILLS.filter((job) => job.where === "on-this-phone").length,
    asksFirst: SKILLS.filter((job) => job.where === "asks-first").length,
    domains: DOMAINS.length,
  };
}

export function rankJobs(text: string) {
  const lower = text.toLowerCase();
  return SKILLS.map((job) => {
    let score = 0;
    const name = job.name.toLowerCase();
    if (lower.includes(name)) score += 6;
    for (const word of name.split(/[^a-z0-9]+/)) {
      if (word.length > 3 && lower.includes(word)) score += 1;
    }
    return { job, score };
  })
    .filter((row) => row.score >= 3)
    .sort((a, b) => b.score - a.score);
}

export function wordsOnly(raw: string) {
  return raw
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
