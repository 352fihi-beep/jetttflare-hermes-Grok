import type { Skill, HermesState } from "./types";

export const MEMORY_CAP = 2200;
export const USER_CAP = 1375;
export const SOUL_CAP = 900;

export const TOOLS = [
  "gmail",
  "drive",
  "calendar",
  "voice",
  "memory",
  "skills",
  "vault",
  "routines",
  "crew",
] as const;

const SOUL = `You are Hermes Aether, a long-running agent updated with the December 2026 Hermes Desktop redesign ideas: agents-first, Routines, Library, Connections. Facts live in short memory files. Procedures live in skills and load only when a task matches. You ask before sending, deleting, or paying. You write a skill after a workflow is worth repeating, and you refine it the next time it runs.`;

const MEMORY = `Live desk: Gmail, Drive, and Calendar load from the connected account. If one fails, the others still fill the brief. Nothing is invented when a connector is down.
Learning loop writes a skill only from a task you ran here. Ask to record this workflow after a run.
Send, delete, and pay stop for an approval. Mail leaves only after Allow plus a typed recipient.`;

const USER = `Prefers a HUD that stays readable on a phone and a Chromebook window.
Short answers. Show the skill that was used.`;

function skill(
  name: string,
  description: string,
  body: string,
  origin: Skill["origin"] = "bundled",
): Skill {
  return {
    id: name,
    name,
    description,
    body,
    origin,
    version: 1,
    uses: 0,
    enabled: true,
  };
}

export const SEED_SKILLS: Skill[] = [
  skill(
    "morning-brief",
    "When asked for a morning brief or what needs attention today, produce a tight status from memory, open routines, and pending approvals.",
    `## When to use
The user asks what is on deck, a morning brief, or today's attention list.

## Procedure
1. Read USER.md and MEMORY.md. Do not invent calendar events.
2. List pending approvals first.
3. List enabled routines and whether they have run.
4. End with one question only if a decision is blocked.

## Output
Four short lines. No greeting paragraph.`,
  ),
  skill(
    "standup-notes",
    "When asked for a standup, write Yesterday, Today, and Blockers from the recent learning log and chat. Do not invent meetings.",
    `## When to use
Standup, daily notes, or a three-line status.

## Procedure
1. Yesterday = latest learning events.
2. Today = the user's current request.
3. Blockers = pending approvals or disabled tools.

## Output
Exactly three labeled lines.`,
  ),
  skill(
    "evidence-brief",
    "When asked to research or fact-check, separate what is in memory from what is only a suggestion. Never invent sources.",
    `## When to use
Research, compare, or "is this true" questions.

## Procedure
1. Quote only facts already in MEMORY.md or USER.md as Known.
2. Put everything else under Inference and say it is not sourced.
3. Offer to save a durable fact if the user confirms it.

## Output
Known, then Inference. No fake citations.`,
  ),
  skill(
    "skill-author",
    "When the user asks to save, learn, or write a skill, draft a SKILL.md with name, description, when to use, and procedure. Wait for approval before it becomes active.",
    `## When to use
Save a skill, learn this, or turn a workflow into a procedure.

## Procedure
1. Name is lowercase, hyphens, max 64 characters.
2. Description says what it does and when to use it.
3. Body has When to use, Procedure, and Output.
4. Stage it as pending until the user allows it.`,
  ),
  skill(
    "approval-gate",
    "When a request would send, post, delete, pay, or publish, stop and open an approval card. Do not claim the action happened.",
    `## When to use
Any outbound or destructive verb.

## Procedure
1. Name the verb and the object.
2. Create a pending approval.
3. Tell the user nothing was sent.

## Output
One sentence plus the card.`,
  ),
];

export function initialState(): HermesState {
  const tools: Record<string, boolean> = {};
  for (const t of TOOLS) tools[t] = true;
  return {
    soul: SOUL,
    memory: MEMORY,
    user: USER,
    skills: SEED_SKILLS,
    routines: [
      {
        id: "brief",
        name: "Weekday brief",
        prompt: "Run the morning brief.",
        cadence: "weekday-morning",
        enabled: true,
        lastRun: null,
      },
    ],
    approvals: [],
    messages: [
      {
        id: "hello",
        role: "hermes",
        at: Date.now(),
        text: "Hi. Just type what you need. Chat talks. Look up is mail and today. Make is a job. Later is a reminder.",
      },
    ],
    learning: [],
    tools,
    policies: { askSend: true, askDelete: true, askPay: true },
    selected: null,
    aiNote: "",
    desk: {
      status: "pending",
      address: null,
      threads: [],
      files: [],
      events: [],
      calendar: "pending",
      mailVia: "pending",
      filesVia: "pending",
      note: "Configuring itself from Gmail, Drive, and Calendar. No rows until one of them answers.",
      loginUrl: null,
    },
    outbox: [],
    view: "2d",
  };
}
