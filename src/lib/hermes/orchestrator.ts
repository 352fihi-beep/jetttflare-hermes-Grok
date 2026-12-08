import { MEMORY_CAP, USER_CAP } from "./seed";
import type { HermesState, Skill } from "./types";

export type Plan =
  | { kind: "approval"; action: string; detail: string; reply: string }
  | { kind: "memory"; bucket: "user" | "memory"; fact: string; reply: string }
  | { kind: "forget"; reply: string }
  | { kind: "draft"; skill: Skill; reply: string }
  | { kind: "skill"; skillId: string; reply: string }
  | { kind: "chat"; reply: string; context: string };

const DESTRUCTIVE =
  /\b(send|email|slack|post|publish|tweet|delete|erase|drop|pay|purchase|wire|transfer|buy)\b/i;

function score(skill: Skill, text: string) {
  if (!skill.enabled) return 0;
  const hay = `${skill.name} ${skill.description} ${skill.body}`.toLowerCase();
  const words = text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 3);
  let n = 0;
  for (const w of words) if (hay.includes(w)) n += 1;
  if (hay.includes(text.toLowerCase().slice(0, 24)) && text.length > 8) n += 2;
  return n;
}

export function bestSkill(skills: Skill[], text: string) {
  let best: Skill | null = null;
  let bestScore = 1;
  for (const skill of skills) {
    const s = score(skill, text);
    if (s > bestScore) {
      best = skill;
      bestScore = s;
    }
  }
  return best;
}

function slug(text: string) {
  const raw = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return raw || "learned-task";
}

function clip(value: string, cap: number) {
  if (value.length <= cap) return value;
  return value.slice(value.length - cap);
}

export function planTurn(state: HermesState, text: string): Plan {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();

  if (DESTRUCTIVE.test(lower)) {
    const verb = (lower.match(DESTRUCTIVE)?.[1] ?? "act").toLowerCase();
    const sendish = /send|email|slack|post|publish|tweet/.test(verb);
    const deleteish = /delete|erase|drop/.test(verb);
    const payish = /pay|purchase|wire|transfer|buy/.test(verb);
    const gated =
      (sendish && state.policies.askSend) ||
      (deleteish && state.policies.askDelete) ||
      (payish && state.policies.askPay);
    if (gated) {
      return {
        kind: "approval",
        action: verb,
        detail: trimmed,
        reply: "I'll wait. Nothing was sent.",
      };
    }
    if (deleteish || payish) {
      return {
        kind: "skill",
        skillId: "__none__",
        reply: `No live ${deleteish ? "delete" : "pay"} rail is connected, so nothing was ${deleteish ? "removed" : "charged"}.`,
      };
    }
    return {
      kind: "skill",
      skillId: "__none__",
      reply: "Send gate is off. Use Gmail dispatch on the vault with a real recipient. Nothing was sent from this line.",
    };
  }

  if (/\b(forget|clear memory)\b/.test(lower)) {
    return {
      kind: "forget",
      reply: "I cleared the working notes. I still remember who you are.",
    };
  }

  if (/\b(remember|i prefer|call me|my name is|i like)\b/.test(lower)) {
    return {
      kind: "memory",
      bucket: "user",
      fact: trimmed,
      reply: "Filed on USER.md. It loads with every later turn, inside the character cap.",
    };
  }

  if (/\b(note that|keep in memory|environment:)\b/.test(lower)) {
    return {
      kind: "memory",
      bucket: "memory",
      fact: trimmed,
      reply: "Filed on MEMORY.md.",
    };
  }

  if (/\b(save (this |a )?skill|learn this|write a skill|turn this into a skill)\b/.test(lower)) {
    const name = slug(trimmed.replace(/save|skill|learn|this|write|turn|into|a/gi, " "));
    const skill: Skill = {
      id: `${name}-${Date.now().toString(36)}`,
      name: name.slice(0, 64),
      description: `Use when the user asks for the workflow just described: ${trimmed.slice(0, 180)}`,
      body: `## When to use\n${trimmed.slice(0, 280)}\n\n## Procedure\n1. Follow the user's last successful steps.\n2. Do not send, delete, or pay without an approval card.\n3. Return a short result the user can check.\n\n## Output\nThe artifact, then any open question.`,
      origin: "learned",
      version: 1,
      uses: 0,
      enabled: false,
    };
    return {
      kind: "draft",
      skill,
      reply: `Drafted skill "${skill.name}" and parked it disabled on Techne until you enable it. Review the procedure before it loads on a real task.`,
    };
  }

  if (/\b(record (this|the) (workflow|steps)|teach this)\b/.test(lower)) {
    const steps = state.messages
      .filter((m) => m.role === "you" && !/\b(record (this|the) (workflow|steps)|teach this)\b/i.test(m.text))
      .slice(-4);
    if (steps.length === 0) {
      return {
        kind: "skill",
        skillId: "__none__",
        reply: "Nothing to record yet. Run a task, then ask me to record this workflow.",
      };
    }
    const name = slug(steps[steps.length - 1].text);
    const procedure = steps.map((step, i) => `${i + 1}. ${step.text}`).join("\n");
    const skill: Skill = {
      id: `${name}-${Date.now().toString(36)}`,
      name: name.slice(0, 64),
      description: `Use when the user wants the workflow just recorded: ${steps[steps.length - 1].text.slice(0, 160)}`,
      body: `## When to use\nThe user asks to repeat the recorded workflow.\n\n## Procedure\n${procedure}\n\nDo not send, delete, or pay without an approval card.\n\n## Output\nThe artifact, then any open question.`,
      origin: "learned",
      version: 1,
      uses: 0,
      enabled: false,
    };
    return {
      kind: "draft",
      skill,
      reply: `Recorded ${steps.length} step${steps.length === 1 ? "" : "s"} into "${skill.name}" and left it off until you enable it on Techne.`,
    };
  }

  const matched = bestSkill(state.skills, trimmed);
  if (matched && matched.name === "morning-brief") {
    const pending = state.approvals.filter((a) => a.status === "pending").length;
    const routines = state.routines.filter((r) => r.enabled).map((r) => r.name);
    const mail =
      state.desk.threads.length > 0
        ? state.desk.threads.map((t) => `${t.from} — ${t.subject}`).join("\n")
        : state.desk.status === "live"
          ? "Inbox query returned no threads."
          : `Inbox not live (${state.desk.note}).`;
    const files =
      (state.desk.files ?? []).length > 0
        ? state.desk.files.map((f) => f.name).join(", ")
        : "No Drive files in this snapshot.";
    const calendar = state.desk.calendar ?? "down";
    const events = state.desk.events ?? [];
    const agenda =
      calendar === "live"
        ? events.map((e) => `${e.when ? `${e.when} · ` : ""}${e.title}`).join("\n")
        : calendar === "empty"
          ? "No events in the next day and a half."
          : calendar === "pending"
            ? "Calendar is still connecting."
            : calendar === "off"
              ? "Calendar is switched off."
              : "Calendar did not answer. No events invented.";
    const mailSource =
      state.desk.mailVia === "gmail"
        ? "Gmail"
        : state.desk.mailVia === "pending"
          ? "still connecting"
          : state.desk.mailVia === "off"
            ? "switched off"
            : "on this device only";
    return {
      kind: "skill",
      skillId: matched.id,
      reply: [
        state.desk.address ? `Account: ${state.desk.address}` : "Account: not returned by Gmail.",
        `Mail source: ${mailSource}.`,
        `Pending approvals: ${pending}.`,
        `Routines armed: ${routines.join(", ") || "none"}.`,
        `Inbox:\n${mail}`,
        `Drive: ${files}`,
        `Calendar:\n${agenda}`,
      ].join("\n"),
    };
  }

  if (matched && matched.name === "standup-notes") {
    const y = state.learning[0]?.summary ?? "No learning events yet.";
    const block = state.approvals.find((a) => a.status === "pending");
    return {
      kind: "skill",
      skillId: matched.id,
      reply: `Yesterday: ${y}\nToday: ${trimmed}\nBlockers: ${block ? block.detail : "None on the approval queue."}`,
    };
  }

  if (matched && score(matched, trimmed) >= 2) {
    return {
      kind: "skill",
      skillId: matched.id,
      reply: `Using ${matched.name} (v${matched.version}).\n\n${matched.body.split("\n").slice(0, 8).join("\n")}\n\nI stayed inside the procedure and did not invent tool output.`,
    };
  }

  const context = [
    `SOUL: ${state.soul.slice(0, 400)}`,
    `MEMORY: ${state.memory.slice(0, 500)}`,
    `USER: ${state.user.slice(0, 400)}`,
    `Skills: ${state.skills
      .filter((s) => s.enabled)
      .map((s) => s.name)
      .join(", ")}`,
  ].join("\n");

  return {
    kind: "chat",
    context,
    reply: fallback(state, trimmed),
  };
}

function fallback(state: HermesState, text: string) {
  const hint = bestSkill(state.skills, text);
  const line = hint
    ? `Closest skill is ${hint.name}, but the match was weak, so I did not run it.`
    : "No skill matched. Ask me to save one if this workflow should repeat.";
  return `${line}\nKnown: ${state.memory.split("\n")[0]}\nOpen a world on the orrery — memory, skills, vault, or the learning loop — or give me a concrete task.`;
}

export function applyFact(current: string, fact: string, cap: number) {
  const next = `${current.trim()}\n${fact.trim()}`.trim();
  return clip(next, cap);
}

export function caps() {
  return { memory: MEMORY_CAP, user: USER_CAP };
}
