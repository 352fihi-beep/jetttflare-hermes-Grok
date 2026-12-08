import { i as __toESM } from "../_runtime.mjs";
import { l as require_jsx_runtime, u as require_react } from "../_libs/@react-three/drei+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { n as CONNECTOR_TOKEN_READY_EVENT } from "./types-4jafLSle.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
import { a as Pin, c as Library, d as Cable, f as Bot, i as Plus, l as Download, n as Shield, o as PanelLeft, r as Share2, s as MessageSquare, t as Sun, u as CalendarClock } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BgmUIH9b.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var MEMORY_CAP = 2200;
var USER_CAP = 1375;
var TOOLS = [
	"gmail",
	"drive",
	"calendar",
	"voice",
	"memory",
	"skills",
	"vault",
	"routines",
	"crew"
];
var SOUL = `You are Hermes Aether, a long-running agent updated with the December 2026 Hermes Desktop redesign ideas: agents-first, Routines, Library, Connections. Facts live in short memory files. Procedures live in skills and load only when a task matches. You ask before sending, deleting, or paying. You write a skill after a workflow is worth repeating, and you refine it the next time it runs.`;
var MEMORY = `Live desk: Gmail, Drive, and Calendar load from the connected account. If one fails, the others still fill the brief. Nothing is invented when a connector is down.
Learning loop writes a skill only from a task you ran here. Ask to record this workflow after a run.
Send, delete, and pay stop for an approval. Mail leaves only after Allow plus a typed recipient.`;
var USER = `Prefers a HUD that stays readable on a phone and a Chromebook window.
Short answers. Show the skill that was used.`;
function skill(name, description, body, origin = "bundled") {
	return {
		id: name,
		name,
		description,
		body,
		origin,
		version: 1,
		uses: 0,
		enabled: true
	};
}
var SEED_SKILLS = [
	skill("morning-brief", "When asked for a morning brief or what needs attention today, produce a tight status from memory, open routines, and pending approvals.", `## When to use
The user asks what is on deck, a morning brief, or today's attention list.

## Procedure
1. Read USER.md and MEMORY.md. Do not invent calendar events.
2. List pending approvals first.
3. List enabled routines and whether they have run.
4. End with one question only if a decision is blocked.

## Output
Four short lines. No greeting paragraph.`),
	skill("standup-notes", "When asked for a standup, write Yesterday, Today, and Blockers from the recent learning log and chat. Do not invent meetings.", `## When to use
Standup, daily notes, or a three-line status.

## Procedure
1. Yesterday = latest learning events.
2. Today = the user's current request.
3. Blockers = pending approvals or disabled tools.

## Output
Exactly three labeled lines.`),
	skill("evidence-brief", "When asked to research or fact-check, separate what is in memory from what is only a suggestion. Never invent sources.", `## When to use
Research, compare, or "is this true" questions.

## Procedure
1. Quote only facts already in MEMORY.md or USER.md as Known.
2. Put everything else under Inference and say it is not sourced.
3. Offer to save a durable fact if the user confirms it.

## Output
Known, then Inference. No fake citations.`),
	skill("skill-author", "When the user asks to save, learn, or write a skill, draft a SKILL.md with name, description, when to use, and procedure. Wait for approval before it becomes active.", `## When to use
Save a skill, learn this, or turn a workflow into a procedure.

## Procedure
1. Name is lowercase, hyphens, max 64 characters.
2. Description says what it does and when to use it.
3. Body has When to use, Procedure, and Output.
4. Stage it as pending until the user allows it.`),
	skill("approval-gate", "When a request would send, post, delete, pay, or publish, stop and open an approval card. Do not claim the action happened.", `## When to use
Any outbound or destructive verb.

## Procedure
1. Name the verb and the object.
2. Create a pending approval.
3. Tell the user nothing was sent.

## Output
One sentence plus the card.`)
];
function initialState() {
	const tools = {};
	for (const t of TOOLS) tools[t] = true;
	return {
		soul: SOUL,
		memory: MEMORY,
		user: USER,
		skills: SEED_SKILLS,
		routines: [{
			id: "brief",
			name: "Weekday brief",
			prompt: "Run the morning brief.",
			cadence: "weekday-morning",
			enabled: true,
			lastRun: null
		}],
		approvals: [],
		messages: [{
			id: "hello",
			role: "hermes",
			at: Date.now(),
			text: "Hi. Just type what you need. Chat talks. Look up is mail and today. Make is a job. Later is a reminder."
		}],
		learning: [],
		tools,
		policies: {
			askSend: true,
			askDelete: true,
			askPay: true
		},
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
			loginUrl: null
		},
		outbox: [],
		view: "2d"
	};
}
var DESTRUCTIVE = /\b(send|email|slack|post|publish|tweet|delete|erase|drop|pay|purchase|wire|transfer|buy)\b/i;
function score(skill, text) {
	if (!skill.enabled) return 0;
	const hay = `${skill.name} ${skill.description} ${skill.body}`.toLowerCase();
	const words = text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3);
	let n = 0;
	for (const w of words) if (hay.includes(w)) n += 1;
	if (hay.includes(text.toLowerCase().slice(0, 24)) && text.length > 8) n += 2;
	return n;
}
function bestSkill(skills, text) {
	let best = null;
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
function slug(text) {
	return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "learned-task";
}
function clip(value, cap) {
	if (value.length <= cap) return value;
	return value.slice(value.length - cap);
}
function planTurn(state, text) {
	const trimmed = text.trim();
	const lower = trimmed.toLowerCase();
	if (DESTRUCTIVE.test(lower)) {
		const verb = (lower.match(DESTRUCTIVE)?.[1] ?? "act").toLowerCase();
		const sendish = /send|email|slack|post|publish|tweet/.test(verb);
		const deleteish = /delete|erase|drop/.test(verb);
		const payish = /pay|purchase|wire|transfer|buy/.test(verb);
		if (sendish && state.policies.askSend || deleteish && state.policies.askDelete || payish && state.policies.askPay) return {
			kind: "approval",
			action: verb,
			detail: trimmed,
			reply: "I'll wait. Nothing was sent."
		};
		if (deleteish || payish) return {
			kind: "skill",
			skillId: "__none__",
			reply: `No live ${deleteish ? "delete" : "pay"} rail is connected, so nothing was ${deleteish ? "removed" : "charged"}.`
		};
		return {
			kind: "skill",
			skillId: "__none__",
			reply: "Send gate is off. Use Gmail dispatch on the vault with a real recipient. Nothing was sent from this line."
		};
	}
	if (/\b(forget|clear memory)\b/.test(lower)) return {
		kind: "forget",
		reply: "I cleared the working notes. I still remember who you are."
	};
	if (/\b(remember|i prefer|call me|my name is|i like)\b/.test(lower)) return {
		kind: "memory",
		bucket: "user",
		fact: trimmed,
		reply: "Filed on USER.md. It loads with every later turn, inside the character cap."
	};
	if (/\b(note that|keep in memory|environment:)\b/.test(lower)) return {
		kind: "memory",
		bucket: "memory",
		fact: trimmed,
		reply: "Filed on MEMORY.md."
	};
	if (/\b(save (this |a )?skill|learn this|write a skill|turn this into a skill)\b/.test(lower)) {
		const name = slug(trimmed.replace(/save|skill|learn|this|write|turn|into|a/gi, " "));
		const skill = {
			id: `${name}-${Date.now().toString(36)}`,
			name: name.slice(0, 64),
			description: `Use when the user asks for the workflow just described: ${trimmed.slice(0, 180)}`,
			body: `## When to use\n${trimmed.slice(0, 280)}\n\n## Procedure\n1. Follow the user's last successful steps.\n2. Do not send, delete, or pay without an approval card.\n3. Return a short result the user can check.\n\n## Output\nThe artifact, then any open question.`,
			origin: "learned",
			version: 1,
			uses: 0,
			enabled: false
		};
		return {
			kind: "draft",
			skill,
			reply: `Drafted skill "${skill.name}" and parked it disabled on Techne until you enable it. Review the procedure before it loads on a real task.`
		};
	}
	if (/\b(record (this|the) (workflow|steps)|teach this)\b/.test(lower)) {
		const steps = state.messages.filter((m) => m.role === "you" && !/\b(record (this|the) (workflow|steps)|teach this)\b/i.test(m.text)).slice(-4);
		if (steps.length === 0) return {
			kind: "skill",
			skillId: "__none__",
			reply: "Nothing to record yet. Run a task, then ask me to record this workflow."
		};
		const name = slug(steps[steps.length - 1].text);
		const procedure = steps.map((step, i) => `${i + 1}. ${step.text}`).join("\n");
		const skill = {
			id: `${name}-${Date.now().toString(36)}`,
			name: name.slice(0, 64),
			description: `Use when the user wants the workflow just recorded: ${steps[steps.length - 1].text.slice(0, 160)}`,
			body: `## When to use\nThe user asks to repeat the recorded workflow.\n\n## Procedure\n${procedure}\n\nDo not send, delete, or pay without an approval card.\n\n## Output\nThe artifact, then any open question.`,
			origin: "learned",
			version: 1,
			uses: 0,
			enabled: false
		};
		return {
			kind: "draft",
			skill,
			reply: `Recorded ${steps.length} step${steps.length === 1 ? "" : "s"} into "${skill.name}" and left it off until you enable it on Techne.`
		};
	}
	const matched = bestSkill(state.skills, trimmed);
	if (matched && matched.name === "morning-brief") {
		const pending = state.approvals.filter((a) => a.status === "pending").length;
		const routines = state.routines.filter((r) => r.enabled).map((r) => r.name);
		const mail = state.desk.threads.length > 0 ? state.desk.threads.map((t) => `${t.from} — ${t.subject}`).join("\n") : state.desk.status === "live" ? "Inbox query returned no threads." : `Inbox not live (${state.desk.note}).`;
		const files = (state.desk.files ?? []).length > 0 ? state.desk.files.map((f) => f.name).join(", ") : "No Drive files in this snapshot.";
		const calendar = state.desk.calendar ?? "down";
		const events = state.desk.events ?? [];
		const agenda = calendar === "live" ? events.map((e) => `${e.when ? `${e.when} · ` : ""}${e.title}`).join("\n") : calendar === "empty" ? "No events in the next day and a half." : calendar === "pending" ? "Calendar is still connecting." : calendar === "off" ? "Calendar is switched off." : "Calendar did not answer. No events invented.";
		const mailSource = state.desk.mailVia === "gmail" ? "Gmail" : state.desk.mailVia === "pending" ? "still connecting" : state.desk.mailVia === "off" ? "switched off" : "on this device only";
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
				`Calendar:\n${agenda}`
			].join("\n")
		};
	}
	if (matched && matched.name === "standup-notes") {
		const y = state.learning[0]?.summary ?? "No learning events yet.";
		const block = state.approvals.find((a) => a.status === "pending");
		return {
			kind: "skill",
			skillId: matched.id,
			reply: `Yesterday: ${y}\nToday: ${trimmed}\nBlockers: ${block ? block.detail : "None on the approval queue."}`
		};
	}
	if (matched && score(matched, trimmed) >= 2) return {
		kind: "skill",
		skillId: matched.id,
		reply: `Using ${matched.name} (v${matched.version}).\n\n${matched.body.split("\n").slice(0, 8).join("\n")}\n\nI stayed inside the procedure and did not invent tool output.`
	};
	return {
		kind: "chat",
		context: [
			`SOUL: ${state.soul.slice(0, 400)}`,
			`MEMORY: ${state.memory.slice(0, 500)}`,
			`USER: ${state.user.slice(0, 400)}`,
			`Skills: ${state.skills.filter((s) => s.enabled).map((s) => s.name).join(", ")}`
		].join("\n"),
		reply: fallback(state, trimmed)
	};
}
function fallback(state, text) {
	const hint = bestSkill(state.skills, text);
	return `${hint ? `Closest skill is ${hint.name}, but the match was weak, so I did not run it.` : "No skill matched. Ask me to save one if this workflow should repeat."}\nKnown: ${state.memory.split("\n")[0]}\nOpen a world on the orrery — memory, skills, vault, or the learning loop — or give me a concrete task.`;
}
function applyFact(current, fact, cap) {
	return clip(`${current.trim()}\n${fact.trim()}`.trim(), cap);
}
function id() {
	return Math.random().toString(36).slice(2, 10);
}
var useHermes = create()(persist((set, get) => ({
	...initialState(),
	hydrated: false,
	busy: false,
	installOpen: false,
	boot: false,
	turn: 0,
	setHydrated: (v) => set({ hydrated: v }),
	select: (selected) => set({ selected }),
	setInstallOpen: (installOpen) => set({ installOpen }),
	dismissBoot: () => set({ boot: false }),
	setSoul: (soul) => set({ soul: soul.slice(0, 900) }),
	setMemory: (memory) => set({ memory: memory.slice(0, MEMORY_CAP) }),
	setUser: (user) => set({ user: user.slice(0, USER_CAP) }),
	toggleTool: (name) => set((s) => ({ tools: {
		...s.tools,
		[name]: !s.tools[name]
	} })),
	togglePolicy: (key) => set((s) => ({ policies: {
		...s.policies,
		[key]: !s.policies[key]
	} })),
	toggleSkill: (sid) => set((s) => ({ skills: s.skills.map((sk) => sk.id === sid ? {
		...sk,
		enabled: !sk.enabled
	} : sk) })),
	addSkill: (skill) => set((s) => ({ skills: [skill, ...s.skills] })),
	refineSkill: (sid) => set((s) => ({
		skills: s.skills.map((sk) => sk.id === sid ? {
			...sk,
			version: sk.version + 1,
			body: `${sk.body}\n\n## Refinement v${sk.version + 1}\nKept the same output shape. Tightened the failure line: if a source is missing, say so instead of guessing.`
		} : sk),
		learning: [{
			id: id(),
			at: Date.now(),
			summary: `Refined ${sid} after reuse.`
		}, ...s.learning].slice(0, 24)
	})),
	addRoutine: (name, prompt, cadence) => set((s) => ({ routines: [...s.routines, {
		id: id(),
		name,
		prompt,
		cadence,
		enabled: true,
		lastRun: null
	}] })),
	toggleRoutine: (rid) => set((s) => ({ routines: s.routines.map((r) => r.id === rid ? {
		...r,
		enabled: !r.enabled
	} : r) })),
	resolveApproval: (aid, status) => {
		const found = get().approvals.find((item) => item.id === aid);
		set((s) => ({
			approvals: s.approvals.map((a) => a.id === aid ? {
				...a,
				status
			} : a),
			messages: found?.skillId && status === "allowed" ? s.messages : [...s.messages, {
				id: id(),
				role: "hermes",
				at: Date.now(),
				text: status === "allowed" ? "Allowed. Type the recipient on the vault and press Send. Nothing has left Gmail yet." : "Denied. The action stays unsent."
			}]
		}));
	},
	queueApproval: (item) => set((s) => ({ approvals: [{
		id: id(),
		action: item.action,
		detail: item.detail,
		skillId: item.skillId,
		status: "pending",
		createdAt: Date.now()
	}, ...s.approvals] })),
	say: (role, text) => set((s) => ({ messages: [...s.messages, {
		id: id(),
		role,
		text,
		at: Date.now()
	}] })),
	replaceMessages: (messages) => set({ messages }),
	stopTurn: () => {
		if (!get().busy) return;
		set((s) => ({
			busy: false,
			turn: s.turn + 1,
			messages: [...s.messages, {
				id: id(),
				role: "hermes",
				text: "Stopped. I dropped the rest of this turn.",
				at: Date.now()
			}]
		}));
	},
	clearPhone: () => set({
		messages: [{
			id: id(),
			role: "hermes",
			text: "This phone was cleared. Jobs remain. Notes and the log are gone.",
			at: Date.now()
		}],
		approvals: [],
		outbox: []
	}),
	setDesk: (desk) => set({ desk }),
	addOutbox: (item) => set((s) => ({ outbox: [{
		...item,
		id: id(),
		at: Date.now()
	}, ...s.outbox].slice(0, 12) })),
	setView: (view) => set({ view }),
	send: async (text, ai) => {
		const trimmed = text.trim();
		if (!trimmed || get().busy) return;
		const turn = get().turn;
		const you = {
			id: id(),
			role: "you",
			text: trimmed,
			at: Date.now()
		};
		set((s) => ({
			messages: [...s.messages, you],
			busy: true,
			selected: s.selected
		}));
		const plan = planTurn(get(), trimmed);
		let reply = "reply" in plan ? plan.reply : "";
		if (plan.kind === "approval") set((s) => ({
			approvals: [{
				id: id(),
				action: plan.action,
				detail: plan.detail,
				status: "pending",
				createdAt: Date.now()
			}, ...s.approvals],
			selected: "approvals"
		}));
		else if (plan.kind === "memory") {
			const cap = plan.bucket === "user" ? USER_CAP : MEMORY_CAP;
			set((s) => plan.bucket === "user" ? {
				user: applyFact(s.user, plan.fact, cap),
				selected: "memory"
			} : {
				memory: applyFact(s.memory, plan.fact, cap),
				selected: "memory"
			});
		} else if (plan.kind === "forget") set({
			memory: "Working notes cleared by request.",
			selected: "memory"
		});
		else if (plan.kind === "draft") set((s) => ({
			skills: [plan.skill, ...s.skills],
			learning: [{
				id: id(),
				at: Date.now(),
				summary: `Drafted skill ${plan.skill.name}.`
			}, ...s.learning].slice(0, 24),
			selected: "skills"
		}));
		else if (plan.kind === "skill") set((s) => ({ skills: s.skills.map((sk) => sk.id === plan.skillId ? {
			...sk,
			uses: sk.uses + 1
		} : sk) }));
		else if (ai) {
			const extra = await ai({
				prompt: trimmed,
				context: plan.context
			});
			if (extra) reply = extra;
		}
		if (get().turn !== turn) return;
		set((s) => ({
			busy: false,
			aiNote: "",
			messages: [...s.messages, {
				id: id(),
				role: "hermes",
				text: reply,
				at: Date.now()
			}]
		}));
	},
	runRoutine: async (rid) => {
		const routine = get().routines.find((r) => r.id === rid);
		if (!routine) return;
		set((s) => ({ routines: s.routines.map((r) => r.id === rid ? {
			...r,
			lastRun: Date.now()
		} : r) }));
		await get().send(routine.prompt);
	}
}), {
	name: "hermes-aether-v1",
	partialize: (s) => ({
		soul: s.soul,
		memory: s.memory,
		user: s.user,
		skills: s.skills,
		routines: s.routines,
		approvals: s.approvals,
		messages: s.messages.slice(-40),
		learning: s.learning,
		tools: s.tools,
		policies: s.policies,
		outbox: s.outbox,
		view: s.view,
		selected: null,
		aiNote: s.aiNote
	}),
	onRehydrateStorage: () => (state) => {
		state?.setHydrated(true);
	}
}));
function isLoginRequired(result) {
	return result.ok === false && result.loginRequired === true;
}
function isFramed() {
	try {
		return window.self !== window.top;
	} catch {
		return true;
	}
}
function redirectToLoginIfRequired(result) {
	if (!isLoginRequired(result)) return false;
	const url = result.loginUrl;
	if (!url) return false;
	if (typeof window === "undefined") return false;
	if (isFramed()) {
		const opened = window.open(url, "_blank");
		if (opened) {
			opened.opener = null;
			return true;
		}
	}
	window.location.assign(url);
	return true;
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var getConnectorReadiness = createServerFn({ method: "POST" }).handler(createSsrRpc("ac303419f3bd6f94ee837f95e91005a600278deed4876cb96a25aa0d69185951"));
var READINESS_PROBE_DELAYS_MS = [
	1e3,
	2e3,
	3e3,
	5e3
];
var READINESS_PROBE_MAX_TOTAL_MS = 18e4;
function readinessProbeDelayMs(attempt) {
	return READINESS_PROBE_DELAYS_MS[Math.min(Math.max(attempt, 0), READINESS_PROBE_DELAYS_MS.length - 1)];
}
function readinessProbeExhausted(startedAtMs, nowMs) {
	return nowMs - startedAtMs >= READINESS_PROBE_MAX_TOTAL_MS;
}
var READINESS_PROBE_TIMEOUT_MS = 1e4;
function withTimeout(promise, ms) {
	return new Promise((resolve) => {
		const timer = setTimeout(() => resolve(null), ms);
		const settle = (value) => {
			clearTimeout(timer);
			resolve(value);
		};
		promise.then(settle, () => settle(null));
	});
}
async function isConnectorReady() {
	return (await withTimeout(getConnectorReadiness(), READINESS_PROBE_TIMEOUT_MS))?.ready === true;
}
/**
* While `waiting` is true (a connector call returned `pending`), probes the
* server for the connector token and calls `refetch` once it is present. The
* probe is a header check on the app's own server — it never reaches the gate.
* A `connector-token-ready` bridge event from the Grok preview chrome triggers
* `refetch` immediately. A top-level page (download/export, local dev, the
* sandbox's own `npm run preview`) is not framed by any preview, so no token
* can ever arrive: the hook reports `not_embedded` without probing. Any framed
* page probes, even when the parent origin cannot be resolved (empty referrer,
* no `ancestorOrigins`): the token comes through the preview proxy, and the
* bridge event is only the faster signal.
*/
function useRefetchWhenConnectorReady(waiting, refetch) {
	const refetchRef = (0, import_react.useRef)(refetch);
	const [timedOut, setTimedOut] = (0, import_react.useState)(false);
	const [notEmbedded, setNotEmbedded] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		refetchRef.current = refetch;
	}, [refetch]);
	(0, import_react.useEffect)(() => {
		if (!waiting) return;
		if (!isFramed()) {
			setNotEmbedded(true);
			return () => setNotEmbedded(false);
		}
		let cancelled = false;
		let refetching = false;
		let attempt = 0;
		let timer;
		const startedAt = Date.now();
		const runRefetch = async () => {
			if (refetching) return;
			refetching = true;
			try {
				await refetchRef.current();
			} catch {} finally {
				refetching = false;
			}
		};
		const schedule = () => {
			timer = setTimeout(probe, readinessProbeDelayMs(attempt));
			attempt += 1;
		};
		const probe = async () => {
			if (cancelled || readinessProbeExhausted(startedAt, Date.now())) return;
			const ready = await isConnectorReady();
			if (cancelled) return;
			if (ready) await runRefetch();
			if (!cancelled) schedule();
		};
		const onTokenReady = () => {
			runRefetch();
		};
		const deadline = setTimeout(() => {
			if (!cancelled) setTimedOut(true);
		}, READINESS_PROBE_MAX_TOTAL_MS);
		window.addEventListener(CONNECTOR_TOKEN_READY_EVENT, onTokenReady);
		schedule();
		return () => {
			cancelled = true;
			clearTimeout(deadline);
			if (timer !== void 0) clearTimeout(timer);
			window.removeEventListener(CONNECTOR_TOKEN_READY_EVENT, onTokenReady);
			setTimedOut(false);
		};
	}, [waiting]);
	if (!waiting) return "idle";
	if (notEmbedded) return "not_embedded";
	return timedOut ? "timed_out" : "waiting";
}
var askHermes = createServerFn({ method: "POST" }).validator((input) => {
	const prompt = String(input?.prompt ?? "").trim().slice(0, 1800);
	const context = String(input?.context ?? "").slice(0, 2400);
	if (!prompt) throw new Error("Empty prompt");
	return {
		prompt,
		context
	};
}).handler(createSsrRpc("66f493e585a39ee74160f5d6dc96b3d8b61169c23dc82ad918d9a2016f5a57f7"));
var loadDesk = createServerFn({ method: "POST" }).validator((input) => ({
	gmail: input?.gmail !== false,
	drive: input?.drive !== false,
	calendar: input?.calendar !== false
})).handler(createSsrRpc("0f485f71869ac419e7d27e967a1d23080a3cee3bae9f526d149f7c908667bbae"));
createServerFn({ method: "POST" }).validator((input) => {
	const to = String(input?.to ?? "").trim();
	const subject = String(input?.subject ?? "").trim().slice(0, 180);
	const body = String(input?.body ?? "").trim().slice(0, 4e3);
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw new Error("Need a real recipient address");
	if (!subject || !body) throw new Error("Subject and body are required");
	return {
		to,
		subject,
		body
	};
}).handler(createSsrRpc("7b69477d6f3f0ede59540c2a0818369e8d231348a4dabb235ac21f0de8fe0c98"));
var RULES = [
	{
		id: "always",
		name: "Always"
	},
	{
		id: "ask",
		name: "Ask me"
	},
	{
		id: "never",
		name: "Never"
	}
];
var GUARDRAILS = [
	"Mail, money, and calls wait for Allow once.",
	"Hold menu stops after 2 tries.",
	"No confirmation number unless someone actually said one.",
	"Secrets show a name only, never the value."
];
var DOMAINS = [
	{
		id: "telephony",
		name: "Calls"
	},
	{
		id: "inbox",
		name: "Mail"
	},
	{
		id: "calendar",
		name: "Calendar"
	},
	{
		id: "memory",
		name: "Memory"
	},
	{
		id: "finance",
		name: "Money"
	},
	{
		id: "crew",
		name: "Tasks"
	},
	{
		id: "bridge",
		name: "Connect"
	},
	{
		id: "trust",
		name: "Rules"
	}
];
var SCREENS = [
	{
		id: "desk",
		name: "Desk",
		what: "Ask in a sentence, or tap Inbox, Calendar, or Money. Agents-first like the new Hermes Desktop."
	},
	{
		id: "day",
		name: "Day",
		what: "Today's calendar, reminders, and a receipt photo."
	},
	{
		id: "phone",
		name: "Phone",
		what: "Your number, the menu, and the live call. A call leaves from this phone."
	},
	{
		id: "crew",
		name: "Routines",
		what: "Scheduled jobs, morning brief, ring hours. Pause, resume, or run now. Aggregated like Hermes Routines."
	},
	{
		id: "skills",
		name: "Agents",
		what: "All 42 jobs as agents. Search, run, or set rules. Overview style."
	},
	{
		id: "memory",
		name: "Library",
		what: "Pinned notes, artifacts, and memory that fade. Searchable."
	},
	{
		id: "link",
		name: "Connections",
		what: "Gmail, Drive, Calendar live. Answers stay on this phone."
	},
	{
		id: "field",
		name: "Compare",
		what: "Other apps including the new Hermes Desktop redesign, what they cover, and what they charge."
	},
	{
		id: "vault",
		name: "Rules",
		what: "Always, Ask me, or Never. Activity log. Start over. Phone app download."
	}
];
var SKILLS = [
	{
		id: "own-number",
		domain: "Calls",
		name: "Call from your number",
		summary: "Calls show your real number, not a shared one.",
		where: "asks-first",
		rule: "ask"
	},
	{
		id: "sip-route",
		domain: "Calls",
		name: "Your own phone line",
		summary: "Use a line you already pay for, not a rented number.",
		where: "asks-first",
		rule: "ask"
	},
	{
		id: "parallel-call",
		domain: "Calls",
		name: "Call a few places",
		summary: "Try more than one company and keep the first person who answers.",
		where: "asks-first",
		rule: "ask"
	},
	{
		id: "ivr-hold",
		domain: "Calls",
		name: "Hold menu",
		summary: "Walk a phone menu and wait, without making up a confirmation number.",
		where: "asks-first",
		rule: "ask"
	},
	{
		id: "live-transcript",
		domain: "Calls",
		name: "Write down the call",
		summary: "Turn a live call into notes, and translate, on this phone.",
		where: "asks-first",
		rule: "ask"
	},
	{
		id: "warm-transfer",
		domain: "Calls",
		name: "Join a call",
		summary: "Step into a live call, or hand it to someone you name.",
		where: "asks-first",
		rule: "ask"
	},
	{
		id: "call-notes",
		domain: "Calls",
		name: "Notes during a call",
		summary: "Keep notes while the call is still going.",
		where: "asks-first",
		rule: "always"
	},
	{
		id: "multilingual",
		domain: "Calls",
		name: "Another language",
		summary: "They hear their language. You keep yours.",
		where: "asks-first",
		rule: "ask"
	},
	{
		id: "ring-schedule",
		domain: "Calls",
		name: "When the phone rings",
		summary: "Ring only during the hours you choose.",
		where: "asks-first",
		rule: "always"
	},
	{
		id: "inbox-triage",
		domain: "Mail",
		name: "Sort the mail",
		summary: "Separate what needs you from what can wait.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "tone-draft",
		domain: "Mail",
		name: "Draft a reply",
		summary: "Write in your voice, and do not send until you say so.",
		where: "on-this-phone",
		rule: "ask"
	},
	{
		id: "omnichannel",
		domain: "Mail",
		name: "Pass a note along",
		summary: "Carry one note to Messages, WhatsApp, or Slack.",
		where: "on-this-phone",
		rule: "ask"
	},
	{
		id: "auto-label",
		domain: "Mail",
		name: "File the mail",
		summary: "Sort mail by rules you can read and change.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "ocr",
		domain: "Mail",
		name: "Read a receipt",
		summary: "Turn a photo of a receipt or ticket into a note on this phone.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "digest",
		domain: "Mail",
		name: "Morning brief",
		summary: "A short note on what changed overnight.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "cc-book",
		domain: "Calendar",
		name: "Find a time by email",
		summary: "Suggest a time in the email itself. No scheduling link.",
		where: "on-this-phone",
		rule: "ask"
	},
	{
		id: "tz-resolve",
		domain: "Calendar",
		name: "Time zones",
		summary: "Find a time that works for everyone, including the hours you protect.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "focus-defense",
		domain: "Calendar",
		name: "Protect focus time",
		summary: "Keep meetings out of the hours you set aside.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "slot-pack",
		domain: "Calendar",
		name: "Put tasks on the calendar",
		summary: "Place open tasks in real gaps, not a floating list.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "dossier",
		domain: "Calendar",
		name: "Before the meeting",
		summary: "Who is coming, the last email, and what is still undecided.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "pinned",
		domain: "Memory",
		name: "Pinned notes",
		summary: "Facts that are always included, and do not fade.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "recall",
		domain: "Memory",
		name: "Notes that fade",
		summary: "Notes that matter less if you never use them again.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "search-memory",
		domain: "Memory",
		name: "Search what you saved",
		summary: "Look through notes, or add one, without leaving this phone.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "rag",
		domain: "Memory",
		name: "Search your files",
		summary: "Find a passage in documents that never leave this phone.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "memory-inspector",
		domain: "Memory",
		name: "See what it believes",
		summary: "Read, pin, or delete what the desk thinks it knows about you.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "semantic-browser",
		domain: "Money",
		name: "A private web page",
		summary: "You see the page. The desk only receives the words on it.",
		where: "asks-first",
		rule: "ask"
	},
	{
		id: "credential-vault",
		domain: "Money",
		name: "Saved secrets",
		summary: "Passwords stay locked. The desk sees the name, never the value.",
		where: "on-this-phone",
		rule: "never"
	},
	{
		id: "bill-negotiate",
		domain: "Money",
		name: "Ask about a bill",
		summary: "Ask for a lower rate, and stop if it starts going in circles.",
		where: "asks-first",
		rule: "ask"
	},
	{
		id: "subs-cancel",
		domain: "Money",
		name: "Cancel a subscription",
		summary: "Find repeating charges in your mail and draft the cancellation.",
		where: "on-this-phone",
		rule: "ask"
	},
	{
		id: "dispute",
		domain: "Money",
		name: "Dispute a charge",
		summary: "File a claim only with a number you or the company actually gave.",
		where: "asks-first",
		rule: "ask"
	},
	{
		id: "folders",
		domain: "Tasks",
		name: "Separate lists",
		summary: "Work, errands, sales, and family stay apart.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "kanban",
		domain: "Tasks",
		name: "Finish line",
		summary: "Work moves from draft to done, and you approve the last step.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "cron",
		domain: "Tasks",
		name: "Morning routine",
		summary: "An overnight pass and a wake-up pass, only while you leave them on.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "workflow",
		domain: "Tasks",
		name: "Reorder the morning",
		summary: "Put the morning steps in the order you want.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "app-intents",
		domain: "Connect",
		name: "Reminders",
		summary: "The same three reminders can sit on your home screen.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "mcp-bridge",
		domain: "Connect",
		name: "Share job names",
		summary: "A computer on the same Wi-Fi can see job names, not your secrets.",
		where: "on-this-phone",
		rule: "ask"
	},
	{
		id: "mesh",
		domain: "Connect",
		name: "A computer nearby",
		summary: "Hand a heavy job to a computer on the same Wi-Fi. No account.",
		where: "on-this-phone",
		rule: "ask"
	},
	{
		id: "model-router",
		domain: "Connect",
		name: "Where answers come from",
		summary: "Grok answers when this desk has a key. Otherwise the answer is written here.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "permission-gate",
		domain: "Rules",
		name: "Allow, ask, or never",
		summary: "Every job is Always, Ask me, or Never.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "clarify",
		domain: "Rules",
		name: "Ask which you meant",
		summary: "If a request is unclear, offer real choices instead of guessing.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "circuit-breaker",
		domain: "Rules",
		name: "Stop after two tries",
		summary: "Two tries, then stop. No made-up confirmation numbers.",
		where: "on-this-phone",
		rule: "always"
	},
	{
		id: "audit-log",
		domain: "Rules",
		name: "What happened",
		summary: "A list of what the desk did, plus a way to clear this phone.",
		where: "on-this-phone",
		rule: "always"
	}
];
var FIELD = [
	{
		name: "SecretaryOS",
		covers: "Calls, mail, calendar, memory, money, tasks, connect, and rules. Work stays on this phone. Updated with Hermes Desktop agents-first ideas.",
		charge: "Free here. This desk does not start a subscription."
	},
	{
		name: "Hermes Desktop (Nous Research, Dec 2026 redesign)",
		covers: "Agents-first sidebar grouped by machine/agent/project. Chats, Agents, Connections, Library, Routines. Agent Overview/History/Settings. Faster loads. Webapp. Bot Screen takeover. Memory Graph.",
		charge: "Free / open-source MIT. Desktop beta on main branch via Every commit channel. Stable v0.23.6+."
	},
	{
		name: "A hosted phone agent",
		covers: "Places real calls and walks hold menus on their servers.",
		charge: "Those products answer the call on their servers. This one places it through your phone, so the number they see is yours."
	},
	{
		name: "A hosted inbox agent",
		covers: "Reads and sends mail from their cloud.",
		charge: "Paid tiers belong to that vendor. The amount is not stored on this phone."
	},
	{
		name: "What this desk will not pretend",
		covers: "No remote Hermes machines, no SSH, no thousand-plugin catalog, no terminal deck, and no server that answers the phone. Routines run only while this page is open. A model call happens when you press Run or send a message, not from a timer.",
		charge: "Free. Calls leave through your phone's dialer."
	},
	{
		name: "Grok Bot / OpenBot / MausBot",
		covers: "Grok Bot: pages, event triggers, calls from a verified number. OpenBot: WhatsApp agents and Hermes import. MausBot: a team of bots, threads, and webhooks.",
		charge: "Those products have their own plans. This desk stays free and on this page."
	}
];
function jobById(id) {
	return SKILLS.find((job) => job.id === id) ?? null;
}
function ruleName(rule) {
	return RULES.find((item) => item.id === rule)?.name ?? rule;
}
function counts() {
	return {
		skills: SKILLS.length,
		onThisPhone: SKILLS.filter((job) => job.where === "on-this-phone").length,
		asksFirst: SKILLS.filter((job) => job.where === "asks-first").length,
		domains: DOMAINS.length
	};
}
function rankJobs(text) {
	const lower = text.toLowerCase();
	return SKILLS.map((job) => {
		let score = 0;
		const name = job.name.toLowerCase();
		if (lower.includes(name)) score += 6;
		for (const word of name.split(/[^a-z0-9]+/)) if (word.length > 3 && lower.includes(word)) score += 1;
		return {
			job,
			score
		};
	}).filter((row) => row.score >= 3).sort((a, b) => b.score - a.score);
}
function wordsOnly(raw) {
	return raw.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
function lines(rows) {
	return rows.length ? rows.join("\n") : "None.";
}
function hourLabel(start, end) {
	if (start == null || end == null) return "No hours saved yet.";
	return `${String(start).padStart(2, "0")}:00–${String(end).padStart(2, "0")}:00`;
}
function runJob(id, snap) {
	const name = jobById(id)?.name ?? id;
	const needs = snap.threads.filter((thread) => /urgent|today|invoice|receipt|asap|action/i.test(`${thread.subject} ${thread.from}`));
	const wait = snap.threads.filter((thread) => !needs.includes(thread));
	const mailLine = snap.threads.length === 0 ? `No mail rows on this phone. ${snap.mailNote || "Nothing was invented."}` : `Needs you:\n${lines(needs.map((thread) => `${thread.from} — ${thread.subject}`))}\nCan wait:\n${lines(wait.map((thread) => `${thread.from} — ${thread.subject}`))}`;
	const agenda = snap.calendar === "live" ? lines(snap.events.map((event) => `${event.when ? `${event.when} · ` : ""}${event.title}`)) : snap.calendar === "empty" ? "No events in the loaded window." : "Calendar is not live. No events were invented.";
	switch (id) {
		case "own-number":
		case "sip-route": return snap.myNumber ? `This phone's number is ${snap.myNumber}. A call leaves from this phone, so that is the number people see. Nothing is dialed until you allow it and tap Call.` : "I need your number before a call can show it. Say: my number is …";
		case "parallel-call": return snap.queueCount ? `${snap.queueCount} numbers are waiting. I call one at a time and keep the first person who answers. I stop after two misses.` : "Add the numbers on the phone. I call one at a time and keep the first person who answers.";
		case "live-transcript": return snap.lineCount ? `The call has ${snap.lineCount} lines of what was actually heard. I did not fill in the rest.` : "Nothing has been heard yet. On the call, tap Listen, and I will write only what comes through.";
		case "warm-transfer": return "Type the number to hand the call to, then tap Call. I do not dial it on my own.";
		case "multilingual": return `They hear the greeting in ${snap.lang}. Write that greeting in their language. Your notes stay in the words you type.`;
		case "ivr-hold": return snap.holdStopped ? "Stopped after 2 tries. No confirmation number was given." : "The menu is open. It stops after 2 tries and will not invent a confirmation number.";
		case "call-notes": return snap.input.trim() ? "Written on the call notes." : snap.lineCount ? "The notes from this call are on the phone." : "The call notes are empty. Type what you want kept.";
		case "ring-schedule": return `Ringing hours: ${hourLabel(snap.ringStart, snap.ringEnd)}. Outside those hours I stay quiet.`;
		case "inbox-triage":
		case "auto-label": return id === "auto-label" ? `Filing rules: subject contains receipt, invoice, or urgent. ${mailLine}` : mailLine;
		case "tone-draft":
		case "omnichannel": return `Draft, not sent:\n${snap.input.replace(/draft a reply|pass a note along/i, "").trim() || "Say what the note should say."}`;
		case "ocr": return snap.receipts.length ? lines(snap.receipts.map((receipt) => receipt.words ? `${receipt.name}: ${receipt.words}` : `${receipt.name}: photo kept. No amount was read.`)) : "No receipt is on this phone yet. Add a photo on Day. Amounts are not guessed.";
		case "digest": return `Morning brief\nMail: ${snap.threads.length} loaded row${snap.threads.length === 1 ? "" : "s"}.\n${mailLine}\nCalendar:\n${agenda}`;
		case "cc-book": return snap.events.length ? `You could answer in the email, not with a scheduling link: "I can do ${snap.events[0]?.when || snap.events[0]?.title}." Nothing was sent.` : "No open time is on the calendar, so no time was suggested and nothing was sent.";
		case "tz-resolve": return `Protected hours ${hourLabel(snap.focusStart, snap.focusEnd)}. Name the cities in the sentence if you want a clock conversion. No zone was assumed.`;
		case "focus-defense": return `Focus stays on ${hourLabel(snap.focusStart, snap.focusEnd)}. Loaded events were not moved.`;
		case "slot-pack": return snap.events.length ? `Open tasks stay on the board. ${snap.tasks.filter((task) => task.column !== "done").length} are unfinished, and this desk will not invent a gap.` : "No calendar gaps are loaded, so tasks stay on the board.";
		case "dossier": return snap.events.length || snap.threads.length ? `Next loaded event:\n${agenda}\nLast loaded mail:\n${lines(snap.threads.slice(0, 3).map((thread) => `${thread.from} — ${thread.subject}`))}` : "No meeting and no mail are loaded, so there is no brief to invent.";
		case "pinned": return snap.notes.filter((note) => note.pinned).length ? lines(snap.notes.filter((note) => note.pinned).map((note) => note.text)) : "No pinned notes yet. Add one on Memory. Pinned notes do not fade.";
		case "recall":
		case "memory-inspector": return snap.notes.length ? lines(snap.notes.map((note) => `${note.pinned ? "Pinned" : "Fading"} · ${note.text}`)) : "No notes saved on this phone.";
		case "search-memory":
		case "rag": {
			const words = snap.input.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 2);
			const hits = [...snap.notes.map((note) => note.text), ...snap.receipts.map((receipt) => receipt.words)].filter((text) => words.some((word) => text.toLowerCase().includes(word)));
			return hits.length ? lines(hits) : "Nothing saved on this phone matched. No outside file was opened.";
		}
		case "semantic-browser": return snap.pageWords ? `Words from the page you supplied:\n${snap.pageWords.slice(0, 700)}` : "No page is reduced yet. Paste one on Connect. Nothing was downloaded in its place.";
		case "credential-vault": return snap.secrets.length ? `Names only:\n${lines(snap.secrets.map((secret) => secret.name))}\nValues are not stored.` : "No secret names saved. This desk never stores the value.";
		case "bill-negotiate": return "No call was placed. Two tries is the limit. No confirmation number exists, because nobody gave one.";
		case "subs-cancel": {
			const hits = snap.threads.filter((thread) => /subscription|renew|billing|membership/i.test(thread.subject));
			return hits.length ? `Mail that looks repeating:\n${lines(hits.map((thread) => thread.subject))}\nDraft, not sent: Please cancel and reply with the result in writing.` : "No repeating-charge mail is in the loaded inbox. Nothing was cancelled.";
		}
		case "dispute": {
			const given = snap.input.match(/\b[A-Z0-9][A-Z0-9-]{5,}\b/);
			return given ? `You wrote ${given[0]}. No claim was filed from this phone.` : "No dispute was filed. There is no claim number in what you or the loaded mail actually gave.";
		}
		case "folders": return "Lists stay separate: Work, Errands, Sales, Family. They start empty until you add a task.";
		case "kanban": return `Draft ${snap.tasks.filter((task) => task.column === "draft").length}, Waiting ${snap.tasks.filter((task) => task.column === "waiting").length}, Doing ${snap.tasks.filter((task) => task.column === "doing").length}, Your OK ${snap.tasks.filter((task) => task.column === "ok").length}, Done ${snap.tasks.filter((task) => task.column === "done").length}. You finish the last step.`;
		case "cron": return snap.morningOn ? "Morning routine is on. It runs when you press it. A closed phone cannot wake this page by itself." : "Morning routine is off. Turn it on under Tasks. Nothing ran overnight.";
		case "workflow": return snap.order.length ? `Morning order:\n${lines(snap.order)}` : "No morning steps yet.";
		case "app-intents": return snap.reminders.length ? `Home-screen reminders:\n${lines(snap.reminders.slice(0, 3).map((item) => item.text))}` : "No reminders yet. Add up to three on Day.";
		case "mcp-bridge": return `Job names this phone can share:\n${lines(SKILLS.map((item) => item.name))}\nSecrets are not included.`;
		case "mesh": return "No nearby computer is paired. Nothing left this phone.";
		case "model-router": return "Grok answers when this desk already has a key. Otherwise the answer is written on this device. No key is typed in, and this page does not start a virtual machine.";
		case "permission-gate": return "Every job is Always, Ask me, or Never. Change one under Rules.";
		case "clarify": return "Say which job you meant. This desk will not guess.";
		case "circuit-breaker": return snap.holdStopped ? "Stopped after 2 tries. No confirmation number was made up." : `Hold menu has used ${snap.holdTries} of 2 tries.`;
		case "audit-log": return "The activity log is on Rules, with Start over.";
		default: return `${name} is on this phone. Nothing was sent, paid, or dialed.`;
	}
}
var MENU = [
	{
		key: "1",
		label: "Billing",
		action: "billing"
	},
	{
		key: "2",
		label: "A person",
		action: "agent"
	},
	{
		key: "3",
		label: "Hear it again",
		action: "repeat"
	}
];
function nid$1() {
	return Math.random().toString(36).slice(2, 10);
}
function say$1(role, text) {
	useHermes.getState().say(role, text);
}
var base = {
	screen: "desk",
	rules: Object.fromEntries(SKILLS.map((job) => [job.id, job.rule])),
	tasks: [],
	notes: [],
	audit: [],
	reminders: [],
	receipts: [],
	secrets: [],
	pageWords: "",
	ringStart: null,
	ringEnd: null,
	focusStart: null,
	focusEnd: null,
	morningOn: false,
	order: [
		"Sort the mail",
		"Morning brief",
		"Before the meeting"
	],
	holdTries: 0,
	holdStopped: false,
	choices: [],
	myNumber: null,
	greeting: "Hi, you've reached me.",
	dial: null,
	takingCall: false,
	clearArmed: false,
	phoneOpen: false,
	step: "number",
	lang: "en-US",
	menu: MENU,
	transcript: [],
	queue: [],
	queueAt: 0,
	kept: null,
	heard: null,
	transfer: null
};
function log(text) {
	return {
		id: nid$1(),
		at: Date.now(),
		text
	};
}
var useSecretary = create()(persist((set, get) => ({
	...base,
	setScreen: (screen) => set({
		screen,
		choices: []
	}),
	setRule: (id, rule) => set((state) => ({
		rules: {
			...state.rules,
			[id]: rule
		},
		audit: [log(`${jobById(id)?.name ?? id} set to ${ruleName(rule)}.`), ...state.audit].slice(0, 40)
	})),
	clarify: (input, choices) => {
		say$1("you", input);
		say$1("hermes", `Which did you mean?\n${choices.map((choice) => choice.name).join("\n")}`);
		set({
			choices,
			screen: "desk"
		});
	},
	request: (id, input) => {
		const job = jobById(id);
		if (!job) return;
		const rule = get().rules[id] ?? job.rule;
		say$1("you", input);
		set((state) => ({
			audit: [log(`Asked ${job.name} (${ruleName(rule)}).`), ...state.audit].slice(0, 40),
			choices: []
		}));
		if (rule === "never" && id !== "credential-vault") {
			say$1("hermes", `I won't do that. You set “${job.name}” to never.`);
			return;
		}
		if (rule === "ask") {
			useHermes.getState().queueApproval({
				action: `job:${id}`,
				detail: job.name,
				skillId: id
			});
			say$1("hermes", `I can do “${job.name}.” Nothing happens until you allow it.`);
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
			input
		});
		if (id === "call-notes" && input.trim()) set((current) => ({ notes: [{
			id: nid$1(),
			text: input.trim(),
			pinned: false,
			touched: Date.now()
		}, ...current.notes].slice(0, 40) }));
		const phoneStep = {
			"own-number": "number",
			"sip-route": "number",
			"parallel-call": "queue",
			"ivr-hold": "menu",
			"live-transcript": "transcript",
			"warm-transfer": "transfer",
			"call-notes": "notes",
			"multilingual": "language",
			"ring-schedule": "hours"
		};
		const screen = phoneStep[id] ? "phone" : id === "ocr" || id === "focus-defense" || id === "dossier" || id === "app-intents" ? "day" : id === "folders" || id === "kanban" || id === "cron" || id === "workflow" ? "crew" : id === "recall" || id === "memory-inspector" || id === "pinned" ? "memory" : id === "semantic-browser" || id === "mcp-bridge" || id === "mesh" || id === "model-router" ? "link" : id === "permission-gate" || id === "audit-log" || id === "credential-vault" || id === "circuit-breaker" ? "vault" : state.screen;
		say$1("hermes", reply);
		set((current) => ({
			screen,
			phoneOpen: phoneStep[id] ? true : current.phoneOpen,
			step: phoneStep[id] ?? current.step,
			audit: [log(`Ran ${jobById(id)?.name ?? id}.`), ...current.audit].slice(0, 40)
		}));
	},
	addTask: (title, folder) => set((state) => ({ tasks: [...state.tasks, {
		id: nid$1(),
		title,
		column: "draft",
		folder
	}] })),
	moveTask: (id) => set((state) => ({ tasks: state.tasks.map((task) => {
		if (task.id !== id || task.column === "ok" || task.column === "done") return task;
		const next = task.column === "draft" ? "waiting" : task.column === "waiting" ? "doing" : "ok";
		return {
			...task,
			column: next
		};
	}) })),
	finishTask: (id) => set((state) => ({
		tasks: state.tasks.map((task) => task.id === id && task.column === "ok" ? {
			...task,
			column: "done"
		} : task),
		audit: [log("You finished the last step."), ...state.audit].slice(0, 40)
	})),
	addNote: (text, pinned) => set((state) => ({ notes: [{
		id: nid$1(),
		text,
		pinned,
		touched: Date.now()
	}, ...state.notes].slice(0, 40) })),
	pinNote: (id) => set((state) => ({ notes: state.notes.map((note) => note.id === id ? {
		...note,
		pinned: !note.pinned,
		touched: Date.now()
	} : note) })),
	deleteNote: (id) => set((state) => ({ notes: state.notes.filter((note) => note.id !== id) })),
	addReminder: (text) => set((state) => ({ reminders: [...state.reminders, {
		id: nid$1(),
		text
	}].slice(0, 3) })),
	addReceipt: (name, words) => set((state) => ({ receipts: [{
		id: nid$1(),
		name,
		words
	}, ...state.receipts].slice(0, 12) })),
	addSecret: (name) => set((state) => ({
		secrets: [...state.secrets, {
			id: nid$1(),
			name: name.slice(0, 48)
		}].slice(0, 20),
		audit: [log(`Saved secret name ${name.slice(0, 48)}. Value not stored.`), ...state.audit].slice(0, 40)
	})),
	setPageWords: (pageWords) => set({ pageWords: pageWords.slice(0, 4e3) }),
	setRing: (ringStart, ringEnd) => set({
		ringStart,
		ringEnd
	}),
	setFocus: (focusStart, focusEnd) => set({
		focusStart,
		focusEnd
	}),
	setMorning: (morningOn) => set({ morningOn }),
	moveOrder: (index, dir) => set((state) => {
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
		const line = choice === "agent" ? "They're with you now." : stopped ? "Stopped after 2 tries. No confirmation number was given." : `Try ${tries} of 2. No confirmation number.`;
		set({
			holdTries: choice === "agent" ? state.holdTries : tries,
			holdStopped: stopped,
			step: choice === "agent" ? "person" : stopped ? "hold" : choice === "repeat" ? "menu" : "hold",
			phoneOpen: true,
			audit: [log(`Hold menu: ${choice}. ${line}`), ...state.audit].slice(0, 40)
		});
		return line;
	},
	resetHold: () => set({
		holdTries: 0,
		holdStopped: false
	}),
	setMyNumber: (myNumber) => set((state) => ({
		myNumber,
		audit: [log(`Saved your number ${myNumber}.`), ...state.audit].slice(0, 40)
	})),
	setGreeting: (greeting) => set({ greeting: greeting.slice(0, 240) }),
	armDial: (dial) => set({
		dial,
		phoneOpen: true,
		step: "out"
	}),
	beginCall: () => set({
		takingCall: true,
		holdTries: 0,
		holdStopped: false,
		phoneOpen: true,
		step: "menu"
	}),
	armClear: () => set({ clearArmed: true }),
	openPhone: (step = "number") => set({
		phoneOpen: true,
		step
	}),
	closePhone: () => set({
		phoneOpen: false,
		screen: "desk"
	}),
	setStep: (step) => set({
		step,
		phoneOpen: true
	}),
	setLang: (lang) => set({ lang }),
	setMenuLabel: (key, label) => set((state) => ({ menu: state.menu.map((item) => item.key === key ? {
		...item,
		label: label.slice(0, 40)
	} : item) })),
	addQueue: (number) => set((state) => ({ queue: [...state.queue, number].slice(0, 6) })),
	miss: () => {
		const state = get();
		const tries = state.holdTries + 1;
		const next = state.queueAt + 1;
		const stopped = tries >= 2 || next >= state.queue.length;
		set({
			holdTries: tries,
			queueAt: Math.min(next, Math.max(state.queue.length - 1, 0)),
			holdStopped: stopped,
			step: "queue"
		});
		return stopped ? "Stopped after 2 tries. No one was kept, and no confirmation number was made up." : "No answer. Next number is ready.";
	},
	keep: () => {
		const state = get();
		set({
			kept: state.queue[state.queueAt] ?? state.dial,
			step: "person",
			takingCall: true,
			phoneOpen: true
		});
	},
	addLine: (who, text) => set((state) => ({ transcript: text.trim() ? [...state.transcript, {
		id: nid$1(),
		who,
		text: text.trim()
	}].slice(-40) : state.transcript })),
	setHeard: (heard) => set({ heard: heard.trim() || null }),
	setTransfer: (transfer) => set({ transfer }),
	answer: () => {
		const state = get();
		const hour = (/* @__PURE__ */ new Date()).getHours();
		if ([
			"own-number",
			"ivr-hold",
			"warm-transfer"
		].some((id) => state.rules[id] === "never")) return "never";
		if (state.ringStart != null && state.ringEnd != null && (hour < state.ringStart || hour >= state.ringEnd)) {
			set({
				phoneOpen: true,
				step: "hours",
				takingCall: false
			});
			return "quiet";
		}
		set({
			takingCall: true,
			phoneOpen: true,
			step: "in",
			holdTries: 0,
			holdStopped: false
		});
		return "ok";
	},
	hangUp: () => set({
		takingCall: false,
		dial: null,
		step: "number",
		holdTries: 0,
		holdStopped: false
	}),
	startOver: () => {
		set({
			...base,
			rules: Object.fromEntries(SKILLS.map((job) => [job.id, job.rule]))
		});
		useHermes.getState().clearPhone();
	}
}), { name: "secretary-os-v1" }));
function localBrief() {
	const desk = useHermes.getState().desk;
	const sec = useSecretary.getState();
	const pending = useHermes.getState().approvals.filter((item) => item.status === "pending");
	return [
		desk.address ? `Account: ${desk.address}` : "No account address on this page yet.",
		desk.mailVia === "gmail" ? desk.threads.length ? `Mail: ${desk.threads.slice(0, 3).map((thread) => thread.subject || thread.from).join("; ")}` : "Gmail is connected and the inbox list is empty." : `Mail: ${desk.note || desk.mailVia}.`,
		desk.calendar === "live" ? desk.events.length ? `Calendar: ${desk.events.slice(0, 3).map((event) => event.title).join("; ")}` : "Calendar is connected and empty." : `Calendar: ${desk.calendar}.`,
		desk.filesVia === "drive" ? desk.files.length ? `Drive: ${desk.files.slice(0, 3).map((file) => file.name).join(", ")}` : "Drive is connected and the file list is empty." : `Drive: ${desk.filesVia}.`,
		pending.length ? `Waiting for Allow: ${pending.slice(0, 3).map((item) => item.detail).join("; ")}` : "Nothing is waiting for Allow.",
		sec.reminders.length ? `Reminders: ${sec.reminders.map((item) => item.text).join("; ")}` : "No reminders.",
		"Timers run only while this page is open. Nothing was sent."
	].join("\n");
}
function nextSlot(cadence, from = Date.now()) {
	if (cadence === "hourly") return from + 36e5;
	const next = new Date(from);
	if (cadence === "evening") {
		next.setHours(18, 0, 0, 0);
		if (next.getTime() <= from) next.setDate(next.getDate() + 1);
		return next.getTime();
	}
	next.setHours(8, 0, 0, 0);
	if (next.getTime() <= from) next.setDate(next.getDate() + 1);
	while (next.getDay() === 0 || next.getDay() === 6) next.setDate(next.getDate() + 1);
	return next.getTime();
}
function memoryLinks(notes, soul) {
	const nodes = [{
		id: "soul",
		kind: "Instructions",
		text: soul.trim().slice(0, 180) || "No instructions yet."
	}, ...notes.slice(0, 18).map((note) => ({
		id: note.id,
		kind: note.pinned ? "Pinned" : "Note",
		text: note.text
	}))];
	const edges = [];
	const words = (value) => new Set(value.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 4));
	for (let i = 0; i < nodes.length; i += 1) for (let j = i + 1; j < nodes.length; j += 1) {
		const a = words(nodes[i].text);
		const b = words(nodes[j].text);
		let shared = 0;
		for (const word of a) if (b.has(word)) shared += 1;
		if (shared > 0) edges.push({
			from: nodes[i].id,
			to: nodes[j].id
		});
	}
	return {
		nodes,
		edges
	};
}
var AGENTS = [
	{
		id: "hermes",
		name: "Hermes",
		brief: "The desk you talk to. Instructions, memory, and approvals stay on this page.",
		channels: ["Chat"]
	},
	{
		id: "desk",
		name: "Desk",
		brief: "Reads the connected Gmail, Drive, and Calendar. If a source is down, it says so and invents nothing.",
		channels: [
			"Gmail",
			"Drive",
			"Calendar"
		]
	},
	{
		id: "phone",
		name: "Phone",
		brief: "Calls leave through this phone's dialer, showing your number. Menus stop after two tries. No confirmation number is invented.",
		channels: ["This phone"]
	},
	{
		id: "memory",
		name: "Library",
		brief: "Pinned notes stay. Other notes fade. Secrets are names only.",
		channels: ["Notes"]
	}
];
function nid() {
	return Math.random().toString(36).slice(2, 10);
}
var HOME = "home";
var useWorkspace = create()(persist((set, get) => ({
	shell: "redesign",
	layout: "focus",
	rail: "chats",
	agentId: "hermes",
	agentTab: "overview",
	sidebar: false,
	projects: [{
		id: HOME,
		name: "Home"
	}],
	threads: [{
		id: HOME,
		title: "Home",
		projectId: HOME,
		agentId: "hermes",
		pinned: true,
		archived: false,
		updatedAt: Date.now()
	}],
	activeThreadId: HOME,
	archives: {},
	inbox: [],
	marks: {},
	mutedUntil: null,
	setShell: (shell) => set({ shell }),
	setLayout: (layout) => set({ layout }),
	setRail: (rail) => set({
		rail,
		shell: "redesign"
	}),
	setAgent: (agentId) => set({
		agentId,
		rail: "agents",
		shell: "redesign"
	}),
	setAgentTab: (agentTab) => set({ agentTab }),
	setSidebar: (sidebar) => set({ sidebar }),
	isMuted: () => {
		const until = get().mutedUntil;
		return until != null && Date.now() < until;
	},
	muteUntil: (mutedUntil) => set({ mutedUntil }),
	touchActive: (text) => set((state) => ({ threads: state.threads.map((thread) => thread.id === state.activeThreadId ? {
		...thread,
		title: thread.title === "New chat" ? text.slice(0, 48) : thread.title,
		updatedAt: Date.now()
	} : thread) })),
	switchThread: (id) => {
		const state = get();
		if (!state.threads.some((thread) => thread.id === id) || id === state.activeThreadId) return;
		const live = useHermes.getState().messages;
		const archives = {
			...state.archives,
			[state.activeThreadId]: live.slice(-80)
		};
		useHermes.getState().replaceMessages(archives[id] ?? []);
		set({
			archives,
			activeThreadId: id,
			agentId: state.threads.find((item) => item.id === id)?.agentId ?? state.agentId,
			rail: "chats"
		});
	},
	newChat: () => {
		const state = get();
		const current = state.threads.find((thread) => thread.id === state.activeThreadId);
		const live = useHermes.getState().messages;
		const id = nid();
		useHermes.getState().replaceMessages([]);
		set({
			archives: {
				...state.archives,
				[state.activeThreadId]: live.slice(-80)
			},
			activeThreadId: id,
			rail: "chats",
			threads: [{
				id,
				title: "New chat",
				projectId: current?.projectId ?? HOME,
				agentId: state.agentId,
				pinned: false,
				archived: false,
				updatedAt: Date.now()
			}, ...state.threads]
		});
	},
	pinActive: (pinned) => set((state) => ({ threads: state.threads.map((thread) => thread.id === state.activeThreadId ? {
		...thread,
		pinned
	} : thread) })),
	newProject: (name) => set((state) => ({ projects: [...state.projects, {
		id: nid(),
		name: name.slice(0, 48)
	}] })),
	fileActive: (name) => {
		const project = get().projects.find((item) => item.name.toLowerCase() === name.toLowerCase());
		if (!project) return false;
		set((state) => ({ threads: state.threads.map((thread) => thread.id === state.activeThreadId ? {
			...thread,
			projectId: project.id
		} : thread) }));
		return true;
	},
	forkAt: (messageId) => {
		const state = get();
		const live = useHermes.getState().messages;
		const index = live.findIndex((message) => message.id === messageId);
		if (index < 0) return false;
		const current = state.threads.find((thread) => thread.id === state.activeThreadId);
		const id = nid();
		useHermes.getState().replaceMessages(live.slice(0, index + 1));
		set({
			archives: {
				...state.archives,
				[state.activeThreadId]: live.slice(-80)
			},
			activeThreadId: id,
			rail: "chats",
			threads: [{
				id,
				title: "Rewind",
				projectId: current?.projectId ?? HOME,
				agentId: current?.agentId ?? "hermes",
				pinned: false,
				archived: false,
				updatedAt: Date.now()
			}, ...state.threads]
		});
		return true;
	},
	handoff: (agentId) => {
		const state = get();
		const live = useHermes.getState().messages;
		const existing = state.threads.find((thread) => thread.agentId === agentId && !thread.archived);
		const id = existing?.id ?? nid();
		const archives = {
			...state.archives,
			[state.activeThreadId]: live.slice(-80)
		};
		const lastYou = [...live].reverse().find((message) => message.role === "you");
		const prior = existing ? archives[id] ?? [] : [];
		const next = lastYou && prior[prior.length - 1]?.text !== lastYou.text ? [...prior, lastYou] : prior;
		if (!existing) set({ threads: [{
			id,
			title: AGENTS.find((agent) => agent.id === agentId)?.name ?? "Chat",
			projectId: HOME,
			agentId,
			pinned: false,
			archived: false,
			updatedAt: Date.now()
		}, ...state.threads] });
		useHermes.getState().replaceMessages(next.length ? next : []);
		set({
			archives,
			activeThreadId: id,
			agentId,
			rail: "chats"
		});
	},
	markRun: (routineId, text, nextRun) => set((state) => ({ marks: {
		...state.marks,
		[routineId]: {
			nextRun,
			lastText: text.slice(0, 2e3)
		}
	} })),
	setNext: (routineId, nextRun) => set((state) => ({ marks: {
		...state.marks,
		[routineId]: {
			nextRun,
			lastText: state.marks[routineId]?.lastText ?? ""
		}
	} })),
	pushInbox: (item) => set((state) => ({ inbox: [{
		id: nid(),
		at: Date.now(),
		title: item.title,
		text: item.text
	}, ...state.inbox].slice(0, 30) }))
}), {
	name: "hermes-workspace-v1",
	partialize: (state) => ({
		shell: state.shell,
		layout: state.layout,
		rail: state.rail,
		agentId: state.agentId,
		agentTab: state.agentTab,
		projects: state.projects,
		threads: state.threads,
		activeThreadId: state.activeThreadId,
		archives: state.archives,
		inbox: state.inbox,
		marks: state.marks,
		mutedUntil: state.mutedUntil
	})
}));
function finish(id, name, text, speak) {
	const routine = useHermes.getState().routines.find((item) => item.id === id);
	if (!routine) return;
	useHermes.setState((state) => ({ routines: state.routines.map((item) => item.id === id ? {
		...item,
		lastRun: Date.now()
	} : item) }));
	useWorkspace.getState().markRun(id, text, nextSlot(routine.cadence));
	useWorkspace.getState().pushInbox({
		title: name,
		text
	});
	if (speak && !useWorkspace.getState().isMuted()) useHermes.getState().say("hermes", `${name}\n${text}`);
}
function pumpRoutines() {
	const now = Date.now();
	const marks = useWorkspace.getState().marks;
	for (const routine of useHermes.getState().routines) {
		if (!routine.enabled) continue;
		const next = marks[routine.id]?.nextRun;
		if (next == null) {
			useWorkspace.getState().setNext(routine.id, nextSlot(routine.cadence, now));
			continue;
		}
		if (now < next) continue;
		finish(routine.id, routine.name, `${localBrief()}\n\nDue: ${routine.name}. This page noticed the timer. I did not spend a model call. Press Run if you want one.`, true);
	}
}
async function runRoutineNow(id) {
	const routine = useHermes.getState().routines.find((item) => item.id === id);
	if (!routine) return "I don't have that routine.";
	const context = localBrief();
	let text = context;
	if (routine.id !== "brief") try {
		const res = await askHermes({ data: {
			prompt: routine.prompt,
			context
		} });
		text = res.ok ? res.text : `${context}\n\nNo model reply (${res.error}). Nothing was sent.`;
	} catch {
		text = `${context}\n\nNo model reply. Nothing was sent.`;
	}
	finish(routine.id, routine.name, text, true);
	return text;
}
var APP_VERSION = "0.24.1-test";
var ANDROID_PACKAGE_ID = "os.secretary.hermes";
var APK_NAME_PATTERN = "hermes-secretary-.*\\.apk$";
function parseRepo(raw) {
	const text = raw.trim().replace(/\.git$/, "");
	const url = text.match(/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/i);
	if (url) return {
		owner: url[1],
		name: url[2]
	};
	const slash = text.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
	if (slash) return {
		owner: slash[1],
		name: slash[2]
	};
	return null;
}
function compareVersions(left, right) {
	const parts = (value) => value.trim().replace(/^v/i, "").split("-")[0].split(".").map((part) => Number.parseInt(part, 10) || 0);
	const a = parts(left);
	const b = parts(right);
	const count = Math.max(a.length, b.length);
	for (let i = 0; i < count; i += 1) {
		const diff = (a[i] ?? 0) - (b[i] ?? 0);
		if (diff !== 0) return diff;
	}
	return 0;
}
function pickRelease(releases, includePrerelease) {
	const release = releases.filter((release) => release && !release.draft && (includePrerelease || !release.prerelease) && release.tag_name)[0];
	if (!release?.tag_name) return null;
	const apk = (release.assets ?? []).find((asset) => new RegExp(APK_NAME_PATTERN, "i").test(asset.name));
	return {
		tag: release.tag_name,
		title: release.name?.trim() || release.tag_name,
		notes: (release.body ?? "").trim().slice(0, 4e3),
		htmlUrl: release.html_url ?? "",
		publishedAt: release.published_at ?? null,
		prerelease: Boolean(release.prerelease),
		apkName: apk?.name ?? null,
		apkUrl: apk?.browser_download_url ?? null
	};
}
function obtainiumConfig(owner, name) {
	const settings = {
		includePrereleases: true,
		apkFilterRegEx: APK_NAME_PATTERN,
		autoApkFilterByArch: false,
		appName: "Hermes Secretary"
	};
	return {
		id: ANDROID_PACKAGE_ID,
		url: `https://github.com/${owner}/${name}`,
		author: owner,
		name: "Hermes Secretary",
		additionalSettings: JSON.stringify(settings)
	};
}
function obtainiumHref(owner, name) {
	const payload = JSON.stringify(obtainiumConfig(owner, name));
	const deep = `obtainium://app/${encodeURIComponent(payload)}`;
	return `https://apps.obtainium.imranr.dev/redirect.html?r=${encodeURIComponent(deep)}`;
}
function obtainiumDirectHref(apkUrl) {
	const payload = JSON.stringify({
		id: ANDROID_PACKAGE_ID,
		url: apkUrl,
		author: "Hermes",
		name: "Hermes Secretary",
		overrideSource: "DirectAPKLink",
		additionalSettings: JSON.stringify({
			directAPKLink: true,
			defaultPseudoVersioningMethod: "partialAPKHash"
		})
	});
	const deep = `obtainium://app/${encodeURIComponent(payload)}`;
	return `https://apps.obtainium.imranr.dev/redirect.html?r=${encodeURIComponent(deep)}`;
}
var MIN_GAP = 18e5;
var useUpdates = create()(persist((set, get) => ({
	repo: null,
	includePrerelease: true,
	checkedAt: null,
	release: null,
	error: null,
	dismissedTag: null,
	busy: false,
	setRepo: (repo) => set({
		repo,
		release: null,
		error: null,
		dismissedTag: null
	}),
	dismiss: (dismissedTag) => set({ dismissedTag }),
	check: async (force) => {
		const repo = get().repo;
		const parsed = repo ? parseRepo(repo) : null;
		if (!parsed) return "Say updates from owner/repo. I don't have a GitHub releases page yet.";
		if (get().busy) return "Already checking.";
		const checkedAt = get().checkedAt;
		if (!force && checkedAt && Date.now() - checkedAt < MIN_GAP && get().release) return `Still ${get().release?.tag}. I checked a few minutes ago.`;
		set({
			busy: true,
			error: null
		});
		try {
			const res = await fetch(`https://api.github.com/repos/${parsed.owner}/${parsed.name}/releases?per_page=10`, { headers: {
				Accept: "application/vnd.github+json",
				"User-Agent": "hermes-secretary-test"
			} });
			if (res.status === 404) {
				set({
					busy: false,
					error: "That repository has no public releases page.",
					checkedAt: Date.now()
				});
				return "That repository was not found, or it is private. I don't use a token.";
			}
			if (res.status === 403) {
				set({
					busy: false,
					error: "GitHub rate limit. No token is stored.",
					checkedAt: Date.now()
				});
				return "GitHub rate limit. Nothing is stored to get around it.";
			}
			if (!res.ok) {
				set({
					busy: false,
					error: `GitHub answered ${res.status}.`,
					checkedAt: Date.now()
				});
				return `GitHub answered ${res.status}.`;
			}
			const body = await res.json();
			const release = pickRelease(Array.isArray(body) ? body : [], get().includePrerelease);
			set({
				busy: false,
				release,
				checkedAt: Date.now(),
				error: release ? null : "No release matched."
			});
			if (!release) return "No public release on that page yet.";
			const apk = release.apkUrl ? ` Install file: ${release.apkName}.` : " No hermes-secretary install file is attached yet.";
			return `${release.tag}${release.prerelease ? " (prerelease)" : ""}.${apk} Web build here is ${APP_VERSION}.`;
		} catch {
			set({
				busy: false,
				error: "Couldn't reach GitHub.",
				checkedAt: Date.now()
			});
			return "Couldn't reach GitHub.";
		}
	}
}), {
	name: "hermes-updates-v1",
	partialize: (state) => ({
		repo: state.repo,
		includePrerelease: state.includePrerelease,
		checkedAt: state.checkedAt,
		release: state.release,
		dismissedTag: state.dismissedTag
	})
}));
function obtainiumLink() {
	const repo = useUpdates.getState().repo;
	const parsed = repo ? parseRepo(repo) : null;
	if (!parsed) return null;
	return obtainiumHref(parsed.owner, parsed.name);
}
var BACKUP_KEYS = [
	"hermes-aether-v1",
	"secretary-os-v1",
	"hermes-workspace-v1",
	"hermes-updates-v1"
];
function backupJson() {
	const keys = {};
	for (const key of BACKUP_KEYS) keys[key] = localStorage.getItem(key);
	return JSON.stringify({
		kind: "secretary-desk-backup",
		version: 1,
		at: Date.now(),
		keys
	});
}
function parseBackup(text) {
	let parsed;
	try {
		parsed = JSON.parse(text);
	} catch {
		throw new Error("Not a desk backup.");
	}
	if (parsed.kind !== "secretary-desk-backup" || !parsed.keys || typeof parsed.keys !== "object" || Array.isArray(parsed.keys)) throw new Error("Not a desk backup.");
	const entries = [];
	const keys = parsed.keys;
	for (const key of BACKUP_KEYS) {
		const value = keys[key];
		if (typeof value === "string") entries.push([key, value]);
	}
	if (entries.length === 0) throw new Error("Not a desk backup.");
	return entries;
}
function downloadBackup() {
	const blob = new Blob([backupJson()], { type: "application/json" });
	const link = document.createElement("a");
	link.href = URL.createObjectURL(blob);
	link.download = "secretary-desk-backup.json";
	link.click();
	URL.revokeObjectURL(link.href);
}
function restoreBackup(text) {
	const entries = parseBackup(text);
	for (const [key, value] of entries) localStorage.setItem(key, value);
	window.location.reload();
}
function thisMachine() {
	if (typeof navigator === "undefined") return "desktop";
	const ua = navigator.userAgent;
	if (/CrOS/.test(ua)) return "chromebook";
	if (/Android/.test(ua)) return "android";
	return "desktop";
}
var APK_FILE = "hermes-secretary-universal.apk";
function hostCanInstall(hostname) {
	const host = hostname.trim().toLowerCase();
	return host !== "" && host !== "localhost" && host !== "127.0.0.1" && host !== "0.0.0.0";
}
function apkUrl() {
	if (typeof window === "undefined") return `/${APK_FILE}`;
	return `${window.location.origin}/${APK_FILE}`;
}
function apkOnThisHost() {
	if (typeof window === "undefined") return false;
	return hostCanInstall(window.location.hostname);
}
var modelStatus = createServerFn({ method: "POST" }).handler(createSsrRpc("3914c697f52c1037d04cd42b226dd8514ca4535ef4b8525aa1ffb2c185f9ef8b"));
var inflight = null;
var useRoute = create((set, get) => ({
	route: "unknown",
	loaded: false,
	load: async () => {
		if (get().loaded) return;
		if (!inflight) inflight = modelStatus().then((res) => set({
			route: res.grok ? "grok" : "device",
			loaded: true
		})).catch(() => set({
			route: "device",
			loaded: true
		})).finally(() => {
			inflight = null;
		});
		await inflight;
	}
}));
function routeShort(route) {
	if (route === "grok") return "Answers: Grok, then this device";
	if (route === "device") return "Answers: this device";
	return "Answers: checking";
}
function routeLine(route) {
	if (route === "grok") return "Grok is on for this desk. If it is quiet, the answer is written here instead. No key is typed into the browser.";
	if (route === "device") return "No model key on this desk. Answers are written here. Nothing is stored to unlock another model.";
	return "Checking where answers come from. No key is typed into the browser.";
}
var CALL_JOBS = [
	"own-number",
	"sip-route",
	"parallel-call",
	"ivr-hold",
	"live-transcript",
	"warm-transfer",
	"multilingual"
];
function sayYou(text) {
	useHermes.getState().say("you", text);
}
function say(text) {
	useHermes.getState().say("hermes", text);
}
function speak$2(text) {
	if (typeof window === "undefined" || !window.speechSynthesis) return;
	window.speechSynthesis.cancel();
	const line = new SpeechSynthesisUtterance(text);
	line.lang = "en-US";
	window.speechSynthesis.speak(line);
}
function phoneDigits(raw) {
	const trimmed = raw.trim();
	const hasPlus = trimmed.startsWith("+");
	const digits = trimmed.replace(/\D/g, "");
	if (digits.length < 10 || digits.length > 15) return null;
	return hasPlus ? `+${digits}` : digits;
}
function ruleWord(text) {
	if (/\bnever\b|\bdon't\b|\bdo not\b/.test(text)) return "never";
	if (/\bask me\b|\balways ask\b/.test(text)) return "ask";
	if (/\balways\b/.test(text)) return "always";
	return null;
}
function talk(raw) {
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
		const span = muteFor ? Number(muteFor[1]) * (muteFor[2] === "h" ? 36e5 : muteFor[2] === "d" ? 864e5 : 6e4) : 864e5;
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
		useRoute.getState().load().then(() => say(routeLine(useRoute.getState().route)));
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
		say(kind === "desktop" ? "Install is under Connections. The same file runs on Android and a Chromebook. This page does not start a virtual machine." : "Install is under Connections. One file for this phone and for a Chromebook. Obtainium can watch it. This page does not start a virtual machine.");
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
		ws.setLayout(layout[1]);
		ws.setShell("redesign");
		say(layout[1] === "focus" ? "Focus. Just this chat." : layout[1] === "deck" ? "Deck. Chat stays beside the page you opened. There is no terminal here." : "Quad. Day, chat, routines, and connections together.");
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
		say(ws.fileActive(fileUnder[1].trim()) ? `Filed under ${fileUnder[1].trim()}.` : "I don't have that project yet. Say new project, then the name.");
		return true;
	}
	const hand = lower.match(/^hand (?:this|it) to (hermes|desk|phone|memory|library)$/);
	if (hand?.[1]) {
		sayYou(text);
		const agent = hand[1] === "library" ? "memory" : hand[1];
		ws.handoff(agent);
		if (agent === "phone") desk.openPhone("number");
		say(`Handed to ${AGENTS.find((item) => item.id === agent)?.name ?? agent}. Same page, no second model, and nothing was sent.`);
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
		useUpdates.getState().setRepo(updatesFrom[1]);
		ws.setShell("redesign");
		ws.setRail("updates");
		say("Saved. I'll read the public releases page. No token.");
		useUpdates.getState().check(true);
		return true;
	}
	if (/^(check updates|show updates|build notes)$/.test(lower)) {
		sayYou(text);
		ws.setShell("redesign");
		ws.setRail("updates");
		if (lower === "build notes") {
			say("Tester notes are on the updates page. They come off before a public store build.");
			return true;
		}
		say("Checking the public releases page.");
		useUpdates.getState().check(true);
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
		runRoutineNow(found.id);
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
		const choice = /person|agent|human|someone|representative/.test(lower) ? "agent" : /again|repeat/.test(lower) ? "repeat" : "billing";
		const line = desk.pressHold(choice);
		say(choice === "agent" ? "Your turn. I won't talk over you." : line);
		if (choice === "agent") speak$2("Your turn.");
		else speak$2(line);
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
		const rail = {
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
			updates: "updates"
		};
		if (page[1] === "updates") {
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
		const screen = page[1] === "day" ? "day" : page[1] === "tasks" || page[1] === "routines" ? "crew" : page[1] === "notes" || page[1] === "memory" || page[1] === "library" ? "memory" : page[1] === "jobs" || page[1] === "agents" ? "skills" : page[1] === "rules" || page[1] === "compare" ? page[1] === "compare" ? "field" : "vault" : "link";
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
		say([
			desk.myNumber ? `Your number is ${desk.myNumber}.` : "I don't have your number yet.",
			`If someone calls, I say: ${desk.greeting}`,
			desk.ringStart == null ? "You haven't set ringing hours." : `Ringing hours are ${desk.ringStart} to ${desk.ringEnd}.`,
			desk.notes.length ? `Notes: ${desk.notes.map((note) => note.text).slice(0, 4).join(" ")}` : "No notes yet.",
			desk.tasks.length ? `Tasks: ${desk.tasks.map((item) => item.title).join(", ")}` : "No tasks yet.",
			desk.reminders.length ? `Reminders: ${desk.reminders.map((item) => item.text).join(", ")}` : "No reminders yet.",
			hermes.user.trim() ? `About you: ${hermes.user.trim().slice(0, 240)}` : ""
		].filter(Boolean).join("\n"));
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
		speak$2(script);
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
			skillId: "place-call"
		});
		say(`I can open your phone and call ${found}. People will see this phone's normal number, ${desk.myNumber}. Nothing is dialed until you allow it.`);
		return true;
	}
	return false;
}
var STEPS = [
	{
		id: "number",
		name: "Your number"
	},
	{
		id: "hours",
		name: "Hours"
	},
	{
		id: "greeting",
		name: "Greeting"
	},
	{
		id: "menu",
		name: "Menu"
	},
	{
		id: "language",
		name: "Language"
	},
	{
		id: "in",
		name: "Incoming"
	},
	{
		id: "out",
		name: "Outgoing"
	},
	{
		id: "queue",
		name: "A few places"
	},
	{
		id: "hold",
		name: "Hold"
	},
	{
		id: "person",
		name: "A person"
	},
	{
		id: "notes",
		name: "Notes"
	},
	{
		id: "transcript",
		name: "What was heard"
	},
	{
		id: "transfer",
		name: "Hand off"
	}
];
var LANGS = [
	{
		id: "en-US",
		name: "English"
	},
	{
		id: "es-ES",
		name: "Spanish"
	},
	{
		id: "fr-FR",
		name: "French"
	}
];
function speak$1(text, lang) {
	if (typeof window === "undefined" || !window.speechSynthesis || !text.trim()) return;
	window.speechSynthesis.cancel();
	const line = new SpeechSynthesisUtterance(text);
	line.lang = lang;
	window.speechSynthesis.speak(line);
}
function listen(onText) {
	const w = window;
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
function Ivr() {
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
	const [draft, setDraft] = (0, import_react.useState)("");
	const [notice, setNotice] = (0, import_react.useState)("");
	function sayHeard(text) {
		if (!text.trim()) {
			setNotice("I didn't hear anything. Nothing was written.");
			return;
		}
		addLine("them", text);
		setNotice("");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "absolute inset-0 z-40 flex flex-col bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between gap-3 px-4 py-3 pr-28",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-sans text-xl",
					children: "Phone"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "min-h-11 px-3 text-sm",
					onClick: closePhone,
					children: "Back"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2 overflow-x-auto px-4 pb-2",
				children: STEPS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setStep(item.id),
					className: step === item.id ? "min-h-11 shrink-0 rounded-full bg-primary px-3 text-sm text-bg" : "min-h-11 shrink-0 rounded-full border border-line px-3 text-sm",
					children: item.name
				}, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 overflow-y-auto px-4 py-3",
				children: [
					step === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-base",
								children: myNumber ? `People see ${myNumber}.` : "No number saved yet."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "A call leaves from this phone. Hermes does not use a shared line."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "flex gap-2",
								onSubmit: (event) => {
									event.preventDefault();
									const saved = phoneDigits(draft);
									if (!saved) {
										setNotice("That needs to be a full phone number.");
										return;
									}
									setMyNumber(saved);
									setDraft("");
									setNotice("Saved.");
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: draft,
									onChange: (event) => setDraft(event.target.value),
									placeholder: "Your number",
									className: "min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "min-h-12 rounded-full bg-primary px-4 text-sm text-bg",
									children: "Save"
								})]
							})
						]
					}),
					step === "hours" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hours, {
						start: ringStart,
						end: ringEnd,
						onSave: setRing
					}),
					step === "greeting" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm",
						children: ["What they hear first", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							value: greeting,
							onChange: (event) => setGreeting(event.target.value),
							rows: 4,
							className: "mt-2 w-full rounded-2xl border border-line bg-surface p-3 text-base"
						})]
					}),
					step === "menu" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "Two tries, then I stop. I never make up a confirmation number."
							}),
							menu.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-sm",
								children: [
									"Press ",
									item.key,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: item.label,
										onChange: (event) => setMenuLabel(item.key, event.target.value),
										className: "mt-1 block min-h-12 w-full rounded-2xl border border-line bg-surface px-4 text-base"
									})
								]
							}, item.key)),
							takingCall && menu.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: holdStopped && item.action !== "agent",
								className: "min-h-12 rounded-full border border-line text-left px-4 disabled:opacity-40",
								onClick: () => setNotice(pressHold(item.action)),
								children: [
									item.key,
									" · ",
									item.label
								]
							}, `go-${item.key}`))
						]
					}),
					step === "language" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "Write the greeting in the language they should hear. Your notes stay in your words."
							}),
							LANGS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setLang(item.id),
								className: lang === item.id ? "min-h-12 rounded-full bg-primary px-4 text-bg" : "min-h-12 rounded-full border border-line px-4",
								children: item.name
							}, item.id)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-12 rounded-full border border-line",
								onClick: () => speak$1(greeting, lang),
								children: "Play greeting"
							})
						]
					}),
					step === "in" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-base",
								children: takingCall ? "On the call." : "Not on a call yet."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-12 rounded-full bg-primary text-bg",
								onClick: () => {
									const result = answer();
									if (result === "never") setNotice("You told me never to take calls.");
									else if (result === "quiet") setNotice("Outside your hours. I stayed quiet.");
									else {
										addLine("hermes", greeting);
										speak$1(`${greeting} ${menu.map((item) => `Press ${item.key} for ${item.label}.`).join(" ")}`, lang);
										setStep("menu");
									}
								},
								children: "Answer"
							}),
							takingCall && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-12 rounded-full border border-line",
								onClick: hangUp,
								children: "Hang up"
							})
						]
					}),
					step === "out" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outgoing, {
						myNumber,
						dial
					}),
					step === "queue" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "I call one at a time and keep the first person who answers."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "flex gap-2",
								onSubmit: (event) => {
									event.preventDefault();
									const saved = phoneDigits(draft);
									if (!saved) {
										setNotice("That needs to be a full number.");
										return;
									}
									addQueue(saved);
									setDraft("");
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: draft,
									onChange: (event) => setDraft(event.target.value),
									placeholder: "A number",
									className: "min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "min-h-12 rounded-full bg-primary px-4 text-sm text-bg",
									children: "Add"
								})]
							}),
							queue.map((number, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: index === queueAt ? "text-base" : "text-sm text-muted",
								children: [index === queueAt ? "Now · " : "", number]
							}, number)),
							queue[queueAt] && !holdStopped && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `tel:${queue[queueAt]}`,
								className: "flex min-h-12 items-center justify-center rounded-full bg-accent text-bg",
								children: ["Call ", queue[queueAt]]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-12 flex-1 rounded-full border border-line",
									onClick: () => {
										keep();
										setNotice(queue[queueAt] ? `Keeping ${queue[queueAt]}.` : "No number to keep.");
									},
									children: "They answered"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-12 flex-1 rounded-full border border-line",
									onClick: () => setNotice(miss()),
									children: "No answer"
								})]
							}),
							kept && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: [
									"Kept ",
									kept,
									"."
								]
							})
						]
					}),
					step === "hold" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-base",
								children: holdStopped ? "Stopped after 2 tries." : `Try ${holdTries} of 2.`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "No confirmation number unless you type one they actually said."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "flex gap-2",
								onSubmit: (event) => {
									event.preventDefault();
									setHeard(draft);
									setDraft("");
									setNotice(draft.trim() ? "Saved the number they gave you." : "Nothing was saved.");
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: draft,
									onChange: (event) => setDraft(event.target.value),
									placeholder: "Number they said",
									className: "min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "min-h-12 rounded-full bg-primary px-4 text-sm text-bg",
									children: "Save"
								})]
							}),
							heard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm",
								children: [
									"They said ",
									heard,
									"."
								]
							})
						]
					}),
					step === "person" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base",
							children: kept ? `With ${kept}.` : "You're with them. I stepped back."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-12 rounded-full border border-line",
							onClick: hangUp,
							children: "Hang up"
						})]
					}),
					step === "notes" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "flex gap-2",
							onSubmit: (event) => {
								event.preventDefault();
								if (!draft.trim()) return;
								addNote(draft.trim(), false);
								addLine("you", draft.trim());
								setDraft("");
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: draft,
								onChange: (event) => setDraft(event.target.value),
								placeholder: "Note from the call",
								className: "min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "min-h-12 rounded-full bg-primary px-4 text-sm text-bg",
								children: "Save"
							})]
						}), notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: note.text
						}, note.id))]
					}),
					step === "transcript" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-12 rounded-full bg-primary text-bg",
								onClick: () => listen(sayHeard),
								children: "Listen"
							}),
							transcript.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "Nothing heard yet."
							}),
							transcript.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-base",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [line.who === "you" ? "You" : line.who === "them" ? "Them" : "Hermes", " · "]
								}), line.text]
							}, line.id))
						]
					}),
					step === "transfer" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: "Hand the call to someone you name. Nothing dials until you tap Call."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "flex gap-2",
								onSubmit: (event) => {
									event.preventDefault();
									const saved = phoneDigits(draft);
									if (!saved) {
										setNotice("That needs to be a full number.");
										return;
									}
									setTransfer(saved);
									setDraft("");
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									value: draft,
									onChange: (event) => setDraft(event.target.value),
									placeholder: "Their number",
									className: "min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "min-h-12 rounded-full bg-primary px-4 text-sm text-bg",
									children: "Use"
								})]
							}),
							transfer && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `tel:${transfer}`,
								className: "flex min-h-12 items-center justify-center rounded-full bg-accent text-bg",
								children: ["Call ", transfer]
							})
						]
					}),
					notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-muted",
						children: notice
					})
				]
			})
		]
	});
}
function Hours({ start, end, onSave }) {
	const [from, setFrom] = (0, import_react.useState)(start ?? 9);
	const [to, setTo] = (0, import_react.useState)(end ?? 17);
	const hour = (/* @__PURE__ */ new Date()).getHours();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "flex flex-col gap-3",
		onSubmit: (event) => {
			event.preventDefault();
			onSave(from, to);
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: start == null ? "No hours yet." : start != null && end != null && hour >= start && hour < end ? "Inside your hours." : "Outside your hours. I stay quiet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "text-sm",
				children: ["From", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					min: 0,
					max: 23,
					value: from,
					onChange: (event) => setFrom(Number(event.target.value)),
					className: "mt-1 block min-h-12 w-28 rounded-2xl border border-line bg-surface px-3"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "text-sm",
				children: ["Until", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					min: 0,
					max: 23,
					value: to,
					onChange: (event) => setTo(Number(event.target.value)),
					className: "mt-1 block min-h-12 w-28 rounded-2xl border border-line bg-surface px-3"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				className: "min-h-12 rounded-full bg-primary px-4 text-bg",
				children: "Save hours"
			})
		]
	});
}
function Outgoing({ myNumber, dial }) {
	const [to, setTo] = (0, import_react.useState)("");
	const [notice, setNotice] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-base",
				children: myNumber ? `They will see ${myNumber}.` : "Save your number first."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex gap-2",
				onSubmit: (event) => {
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
					useHermes.getState().queueApproval({
						action: "call",
						detail: saved,
						skillId: "place-call"
					});
					setNotice("Nothing is dialed until you allow it.");
					setTo("");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: to,
					onChange: (event) => setTo(event.target.value),
					placeholder: "Number to call",
					className: "min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "min-h-12 rounded-full bg-primary px-4 text-sm text-bg",
					children: "Ask"
				})]
			}),
			dial && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: `tel:${dial}`,
				className: "flex min-h-12 items-center justify-center rounded-full bg-accent text-bg",
				children: ["Call ", dial]
			}),
			notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: notice
			})
		]
	});
}
function speak(text) {
	if (typeof window === "undefined" || !window.speechSynthesis) return;
	const line = new SpeechSynthesisUtterance(text);
	line.lang = "en-US";
	window.speechSynthesis.speak(line);
}
function decide(id, status) {
	const found = useHermes.getState().approvals.find((item) => item.id === id);
	useHermes.getState().resolveApproval(id, status);
	if (!found?.skillId) return;
	if (found.skillId === "place-call") {
		if (status === "denied") {
			useHermes.getState().say("hermes", "Okay. I didn't call.");
			return;
		}
		useSecretary.getState().armDial(found.detail);
		useSecretary.getState().beginCall();
		const mine = useSecretary.getState().myNumber;
		const line = `Tap Call. It uses this phone's number${mine ? `, ${mine}` : ""}. If a menu answers, say billing, a person, or again. I stop after two tries.`;
		useHermes.getState().say("hermes", line);
		speak(line);
		return;
	}
	if (status === "allowed") useSecretary.getState().execute(found.skillId, found.detail);
	else useSecretary.setState((state) => ({ audit: [{
		id: Math.random().toString(36).slice(2, 10),
		at: Date.now(),
		text: `Denied ${found.detail}.`
	}, ...state.audit].slice(0, 40) }));
}
function allowAlways(id) {
	const found = useHermes.getState().approvals.find((item) => item.id === id);
	if (found?.action === "call" || found?.skillId === "place-call") {
		decide(id, "allowed");
		useHermes.getState().say("hermes", "I still ask before a call. A call leaves through this phone.");
		return;
	}
	const blob = `${found?.action ?? ""} ${found?.detail ?? ""}`.toLowerCase();
	const key = /\b(pay|purchase|wire|buy)\b/.test(blob) ? "askPay" : /\b(delete|erase|drop)\b/.test(blob) ? "askDelete" : "askSend";
	if (useHermes.getState().policies[key]) useHermes.getState().togglePolicy(key);
	decide(id, "allowed");
	useHermes.getState().say("hermes", "I won't ask again before this kind of step. More can turn asking back on.");
}
function DeskCare() {
	const route = useRoute((s) => s.route);
	const [kind, setKind] = (0, import_react.useState)("desktop");
	const [hosted, setHosted] = (0, import_react.useState)(false);
	const [restoreError, setRestoreError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setKind(thisMachine());
		setHosted(apkOnThisHost());
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-sans text-lg",
				children: "Answers"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6",
				children: routeLine(route)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6 text-muted",
				children: "Words is a normal chat. Scene is the moving picture. The screen stays awake only while a reminder is on and this tab is open. This page cannot start a virtual machine."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-sans text-lg",
				children: "Save this desk"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 self-start rounded-full bg-primary px-4 text-sm text-bg",
				onClick: downloadBackup,
				children: "Save a copy"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "text-sm",
				children: ["Put a copy back", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "file",
					accept: "application/json,.json",
					className: "mt-1 block w-full text-sm",
					onChange: (event) => {
						const file = event.target.files?.[0];
						event.target.value = "";
						if (!file) return;
						file.text().then((text) => {
							try {
								restoreBackup(text);
							} catch {
								setRestoreError("That file is not a desk backup. Nothing was replaced.");
							}
						});
					}
				})]
			}),
			restoreError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-accent",
				children: restoreError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "The copy keeps chats, notes, and reminders on this browser. Secret values are names only."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-sans text-lg",
					children: "Add it to a phone or a Chromebook"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm leading-6",
					children: [
						kind === "chromebook" ? "You are on a Chromebook. Use the Chromebook button. It is the same app as the phone button." : kind === "android" ? "You are on a phone. Use the phone button. The Chromebook button is the same app." : "Use Phone on a phone and Chromebook on a Chromebook. They are the same app.",
						" ",
						"The first time it opens, paste this desk’s address. It does not start a virtual machine."
					]
				}),
				hosted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm leading-6",
					children: "After it is installed, Keep it updated watches this file and replaces it when the file changes."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm leading-6",
					children: "This address is only on this computer. A phone or Chromebook cannot install from it. Open the published desk, then use the same two buttons."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm text-bg",
							href: `/hermes-secretary-phone.apk`,
							download: "hermes-secretary-phone.apk",
							children: "Phone"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm",
							href: `/hermes-secretary-chromebook.apk`,
							download: "hermes-secretary-chromebook.apk",
							children: "Chromebook"
						}),
						hosted && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm",
							href: obtainiumDirectHref(apkUrl()),
							children: "Keep it updated"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted",
					children: [
						"Test build ",
						"0.24.1-test",
						". These files come off before a public store listing."
					]
				})
			] })
		]
	});
}
var COLUMNS = [
	["draft", "Draft"],
	["waiting", "Waiting"],
	["doing", "Doing"],
	["ok", "Your OK"],
	["done", "Done"]
];
function fade(touched, pinned) {
	if (pinned) return 1;
	const days = (Date.now() - touched) / 864e5;
	if (days < 1) return 1;
	if (days < 3) return .62;
	return .35;
}
function Secretary() {
	const screen = useSecretary((s) => s.screen);
	const what = SCREENS.find((item) => item.id === screen)?.what ?? "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "absolute inset-x-0 top-32 bottom-[6.4rem] z-20 overflow-y-auto border-t border-line bg-bg/95 px-3 py-3 md:top-28",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-[11px] tracking-widest text-primary",
				children: SCREENS.find((item) => item.id === screen)?.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted",
				children: what
			}),
			screen === "day" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Day, {}),
			screen === "phone" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {}),
			screen === "crew" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tasks, {}),
			screen === "skills" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Jobs, {}),
			screen === "memory" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Memory, {}),
			screen === "link" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Connect, {}),
			screen === "field" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compare, {}),
			screen === "vault" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rules, {})
		]
	});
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
	const [text, setText] = (0, import_react.useState)("");
	const day = (/* @__PURE__ */ new Date()).toLocaleDateString(void 0, {
		weekday: "long",
		month: "long",
		day: "numeric"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-sans text-2xl",
				children: day
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: calendar === "live" ? events.length ? events.map((event) => `${event.when ? `${event.when} · ` : ""}${event.title}`).join(" · ") : "Calendar is live and empty." : "No calendar rows loaded. Nothing was filled in."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					if (!text.trim() || reminders.length >= 3) return;
					addReminder(text.trim());
					setText("");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: text,
					onChange: (event) => setText(event.target.value),
					placeholder: "Reminder",
					className: "min-h-11 min-w-0 flex-1 border border-line bg-surface px-3 font-mono text-sm"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "min-h-11 bg-primary px-3 font-mono text-xs text-bg",
					children: "Add"
				})]
			}),
			reminders.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "border border-line px-3 py-2 font-mono text-sm",
				children: item.text
			}, item.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm",
				children: ["Receipt photo", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "file",
					accept: "image/*,.txt",
					className: "mt-1 block w-full text-sm",
					onChange: (event) => {
						const file = event.target.files?.[0];
						if (!file) return;
						if (!file.type.startsWith("text")) {
							addReceipt(file.name, "");
							return;
						}
						file.text().then((words) => addReceipt(file.name, wordsOnly(words).slice(0, 500)));
					}
				})]
			}),
			receipts.map((receipt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: receipt.words ? `${receipt.name}: ${receipt.words}` : `${receipt.name}: photo kept. No amount was read.`
			}, receipt.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hour, {
					label: "Focus from",
					value: focusStart,
					onChange: (value) => setFocus(value, focusEnd ?? value + 2)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hour, {
					label: "until",
					value: focusEnd,
					onChange: (value) => setFocus(focusStart ?? Math.max(0, value - 2), value)
				})]
			})
		]
	});
}
function Hour({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "font-mono text-xs text-muted",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "number",
			min: 0,
			max: 23,
			value: value ?? "",
			onChange: (event) => onChange(Number(event.target.value)),
			className: "mt-1 block min-h-11 w-24 border border-line bg-surface px-2 font-mono text-sm text-fg"
		})]
	});
}
function Phone() {
	const ringStart = useSecretary((s) => s.ringStart);
	const ringEnd = useSecretary((s) => s.ringEnd);
	const setRing = useSecretary((s) => s.setRing);
	const pressHold = useSecretary((s) => s.pressHold);
	const resetHold = useSecretary((s) => s.resetHold);
	const holdStopped = useSecretary((s) => s.holdStopped);
	const [line, setLine] = (0, import_react.useState)("Practice menu. This does not dial.");
	const hour = (/* @__PURE__ */ new Date()).getHours();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "border border-accent px-3 py-2 font-mono text-xs text-accent",
				children: "Does not dial."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hour, {
					label: "Ring from",
					value: ringStart,
					onChange: (value) => setRing(value, ringEnd ?? Math.min(23, value + 8))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hour, {
					label: "until",
					value: ringEnd,
					onChange: (value) => setRing(ringStart ?? Math.max(0, value - 8), value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: ringStart == null ? "Set hours before the phone is allowed to ring." : ringStart != null && ringEnd != null && hour >= ringStart && hour < ringEnd ? "Inside ringing hours." : "Outside ringing hours. It would stay quiet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-sm",
				children: line
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [[
					"billing",
					"repeat",
					"agent"
				].map((choice) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: holdStopped && choice !== "agent",
					className: "min-h-11 border border-line px-3 font-mono text-xs disabled:opacity-40",
					onClick: () => setLine(pressHold(choice)),
					children: choice
				}, choice)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "min-h-11 border border-line px-3 font-mono text-xs",
					onClick: () => {
						resetHold();
						setLine("Practice menu reset. This does not dial.");
					},
					children: "Reset"
				})]
			})
		]
	});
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
	const [title, setTitle] = (0, import_react.useState)("");
	const [folder, setFolder] = (0, import_react.useState)("Work");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex flex-wrap gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					if (!title.trim()) return;
					addTask(title.trim(), folder);
					setTitle("");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: title,
						onChange: (event) => setTitle(event.target.value),
						placeholder: "Task",
						className: "min-h-11 min-w-0 flex-1 border border-line bg-surface px-3 font-mono text-sm"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						value: folder,
						onChange: (event) => setFolder(event.target.value),
						className: "min-h-11 border border-line bg-surface px-2 font-mono text-sm",
						children: [
							"Work",
							"Errands",
							"Sales",
							"Family"
						].map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: name }, name))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "min-h-11 bg-primary px-3 font-mono text-xs text-bg",
						children: "Add"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-2 md:grid-cols-5",
				children: COLUMNS.map(([id, name]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border border-line p-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-mono text-[10px] tracking-widest text-primary",
						children: name
					}), tasks.filter((task) => task.column === id).map((task) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 border border-line p-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								children: task.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-mono text-[10px] text-muted",
								children: task.folder
							}),
							id !== "done" && id !== "ok" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mt-1 min-h-11 font-mono text-[11px] text-primary",
								onClick: () => moveTask(task.id),
								children: "Move ahead"
							}),
							id === "ok" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mt-1 min-h-11 font-mono text-[11px] text-accent",
								onClick: () => finishTask(task.id),
								children: "You finish"
							})
						]
					}, task.id))]
				}, id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex min-h-11 items-center gap-2 font-mono text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: morningOn,
					onChange: (event) => setMorning(event.target.checked)
				}), "Morning routine on"]
			}),
			order.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 border border-line px-3 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm",
					children: step
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-2 font-mono text-xs",
						onClick: () => moveOrder(index, -1),
						children: "Up"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-2 font-mono text-xs",
						onClick: () => moveOrder(index, 1),
						children: "Down"
					})]
				})]
			}, step))
		]
	});
}
function Jobs() {
	const request = useSecretary((s) => s.request);
	const rules = useSecretary((s) => s.rules);
	const [query, setQuery] = (0, import_react.useState)("");
	const [domain, setDomain] = (0, import_react.useState)("All");
	const tally = counts();
	const rows = SKILLS.filter((job) => (domain === "All" || job.domain === domain) && `${job.name} ${job.summary}`.toLowerCase().includes(query.toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-xs text-muted",
				children: [
					tally.skills,
					" jobs · ",
					tally.onThisPhone,
					" on this phone · ",
					tally.asksFirst,
					" ask first · ",
					tally.domains,
					" domains"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: query,
				onChange: (event) => setQuery(event.target.value),
				placeholder: "Search jobs",
				className: "min-h-11 border border-line bg-surface px-3 font-mono text-sm"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2 overflow-x-auto",
				children: ["All", ...DOMAINS.map((item) => item.name)].map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: name === domain ? "min-h-11 shrink-0 bg-primary px-3 font-mono text-xs text-bg" : "min-h-11 shrink-0 border border-line px-3 font-mono text-xs",
					onClick: () => setDomain(name),
					children: name
				}, name))
			}),
			rows.map((job) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "border border-line p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-mono text-[10px] tracking-widest text-accent",
						children: [
							job.domain,
							" · ",
							ruleName(rules[job.id] ?? job.rule),
							" · ",
							job.where === "asks-first" ? "asks first" : "on this phone"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-sans text-lg",
						children: job.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: job.summary
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "mt-2 min-h-11 bg-primary px-3 font-mono text-xs text-bg",
						onClick: () => request(job.id, job.name),
						children: "Run"
					})
				]
			}, job.id))
		]
	});
}
function Memory() {
	const notes = useSecretary((s) => s.notes);
	const user = useHermes((s) => s.user);
	const memory = useHermes((s) => s.memory);
	const addNote = useSecretary((s) => s.addNote);
	const pinNote = useSecretary((s) => s.pinNote);
	const deleteNote = useSecretary((s) => s.deleteNote);
	const [text, setText] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					if (!text.trim()) return;
					addNote(text.trim(), false);
					setText("");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: text,
					onChange: (event) => setText(event.target.value),
					placeholder: "Note",
					className: "min-h-11 min-w-0 flex-1 border border-line bg-surface px-3 font-mono text-sm"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "min-h-11 bg-primary px-3 font-mono text-xs text-bg",
					children: "Save"
				})]
			}),
			notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "border border-line p-3",
				style: { opacity: fade(note.touched, note.pinned) },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: note.text
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 font-mono text-xs text-primary",
						onClick: () => pinNote(note.id),
						children: note.pinned ? "Unpin" : "Pin"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 font-mono text-xs text-muted",
						onClick: () => deleteNote(note.id),
						children: "Delete"
					})]
				})]
			}, note.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-[10px] tracking-widest text-primary",
				children: "WHAT IT BELIEVES"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "whitespace-pre-wrap font-mono text-sm",
				children: user
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "whitespace-pre-wrap font-mono text-sm text-muted",
				children: memory
			})
		]
	});
}
function Connect() {
	const pageWords = useSecretary((s) => s.pageWords);
	const setPageWords = useSecretary((s) => s.setPageWords);
	const [url, setUrl] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeskCare, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "A page is reduced to its words. Secrets are not included."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
				value: pageWords,
				onChange: (event) => setPageWords(wordsOnly(event.target.value)),
				rows: 6,
				placeholder: "Paste a page",
				className: "w-full border border-line bg-surface p-3 font-mono text-sm"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					setStatus("Asking for the page…");
					fetch(url).then(async (res) => {
						if (!res.ok) throw new Error(String(res.status));
						setPageWords(wordsOnly(await res.text()));
						setStatus("Reduced to words. The page itself was not kept.");
					}).catch(() => {
						setStatus("That page did not load. Nothing was filled in. Paste the words instead.");
					});
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: url,
					onChange: (event) => setUrl(event.target.value),
					placeholder: "https://",
					className: "min-h-11 min-w-0 flex-1 border border-line bg-surface px-3 font-mono text-sm"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "min-h-11 border border-primary px-3 font-mono text-xs text-primary",
					children: "Reduce"
				})]
			}),
			status && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: status
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-xs text-muted",
				children: [SKILLS.length, " job names can be shared. Secret values cannot."]
			})
		]
	});
}
function Compare() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-col gap-3",
		children: FIELD.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "border border-line p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-sans text-lg",
					children: row.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm",
					children: row.covers
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 font-mono text-xs text-accent",
					children: row.charge
				})
			]
		}, row.name))
	});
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
	const [name, setName] = (0, import_react.useState)("");
	const [armed, setArmed] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3",
		children: [
			GUARDRAILS.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "border border-line px-3 py-2 text-sm",
				children: line
			}, line)),
			approvals.filter((item) => item.status === "pending").map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border border-accent p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "font-mono text-xs text-accent",
					children: ["Ask me · ", item.detail]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 bg-primary px-3 font-mono text-xs text-bg",
						onClick: () => decide(item.id, "allowed"),
						children: "Allow"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 border border-line px-3 font-mono text-xs",
						onClick: () => decide(item.id, "denied"),
						children: "Deny"
					})]
				})]
			}, item.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "flex gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					if (!name.trim()) return;
					addSecret(name.trim());
					setName("");
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: name,
					onChange: (event) => setName(event.target.value),
					placeholder: "Secret name only",
					className: "min-h-11 min-w-0 flex-1 border border-line bg-surface px-3 font-mono text-sm"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "min-h-11 border border-line px-3 font-mono text-xs",
					children: "Save name"
				})]
			}),
			secrets.map((secret) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-sm",
				children: secret.name
			}, secret.id)),
			DOMAINS.map((domain) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 font-mono text-[10px] tracking-widest text-primary",
				children: domain.name
			}), SKILLS.filter((job) => job.domain === domain.name).map((job) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-2 flex items-center justify-between gap-3 border border-line px-3 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sm",
					children: job.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					value: rules[job.id] ?? job.rule,
					onChange: (event) => setRule(job.id, event.target.value),
					className: "min-h-11 border border-line bg-bg px-2 font-mono text-xs",
					children: RULES.map((rule) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: rule.id,
						children: rule.name
					}, rule.id))
				})]
			}, job.id))] }, domain.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-[10px] tracking-widest text-primary",
				children: "WHAT HAPPENED"
			}),
			audit.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Nothing yet."
			}),
			audit.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-xs text-muted",
				children: [
					new Date(item.at).toLocaleString(),
					" · ",
					item.text
				]
			}, item.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 border border-primary px-3 font-mono text-xs text-primary",
				onClick: () => setInstallOpen(true),
				children: "Phone app download"
			}),
			armed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 bg-accent px-3 font-mono text-xs text-bg",
				onClick: () => startOver(),
				children: "Clear this phone"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "min-h-11 border border-accent px-3 font-mono text-xs text-accent",
				onClick: () => setArmed(true),
				children: "Start over"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: jobById("audit-log")?.summary
			})
		]
	});
}
/**
* STORE_CUTOVER: delete this file's notes before a public Play Store listing.
* They are tester instructions, not a secret. `npm run check:store` refuses
* to pass while TEST_CHANNEL is still true, and it rejects credentials in this file.
*/
var BUILD_NOTES = [
	"Test channel only. Set TEST_CHANNEL to false in src/lib/updates/channel.ts before Play Store or a public build, then run npm run check:store.",
	"Delete apk/test.keystore and the hermes-secretary apk files in public before that public build. The test signature is only so sideload updates keep installing. It is not a Play signing key.",
	"Obtainium can watch a GitHub Releases page you name, or this desk's install file when the desk has a public address. Prereleases count.",
	"Phone and Chromebook are the same install file under two names. No native code. The first open asks for this desk's address. It does not start a virtual machine.",
	"The check calls the public GitHub API. No token is asked for or stored.",
	"Build notes on this screen are for the person testing. They are not the public store listing."
].join("\n");
function UpdatesPane() {
	const repo = useUpdates((s) => s.repo);
	const release = useUpdates((s) => s.release);
	const error = useUpdates((s) => s.error);
	const busy = useUpdates((s) => s.busy);
	const check = useUpdates((s) => s.check);
	const dismiss = useUpdates((s) => s.dismiss);
	const link = repo ? obtainiumLink() : null;
	const newer = release ? compareVersions(release.tag, APP_VERSION) > 0 : false;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3 px-4 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-primary",
				children: [
					"Test build ",
					APP_VERSION,
					". Remove this screen before the Play Store."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "whitespace-pre-wrap text-sm leading-6",
				children: BUILD_NOTES
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6",
				children: repo ? `Releases: ${repo}` : "No GitHub repository yet. Say updates from owner/repo."
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-accent",
				children: error
			}),
			release && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-2xl bg-surface px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-base",
						children: release.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							release.tag,
							release.prerelease ? " · prerelease" : "",
							release.publishedAt ? ` · ${new Date(release.publishedAt).toLocaleString()}` : ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 whitespace-pre-wrap text-sm leading-6",
						children: release.notes || "This release has no notes."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: release.apkUrl ? `Install file: ${release.apkName}` : "No hermes-secretary install file on this release yet."
					}),
					newer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-primary",
						children: "This tag is newer than the web build on this page."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap gap-2",
						children: [
							release.htmlUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "inline-flex min-h-11 items-center text-sm text-primary",
								href: release.htmlUrl,
								children: "Open the release"
							}),
							release.apkUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								className: "inline-flex min-h-11 items-center text-sm text-primary",
								href: release.apkUrl,
								children: "Download the APK"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 rounded-full px-3 text-sm text-muted",
								onClick: () => dismiss(release.tag),
								children: "Hide this tag"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "min-h-11 rounded-full bg-primary px-4 text-sm text-bg disabled:opacity-50",
					disabled: busy || !repo,
					onClick: () => void check(true),
					children: busy ? "Checking" : "Check releases"
				}), link && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm",
					href: link,
					children: "Add in Obtainium"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Obtainium installs the file. Android still checks the signature. This page never holds a GitHub token. The same install file, for Android and Chromebook, is also under Connections."
			})
		]
	});
}
function UpdateBanner() {
	const release = useUpdates((s) => s.release);
	const dismissed = useUpdates((s) => s.dismissedTag);
	const setRail = useWorkspace((s) => s.setRail);
	const setShell = useWorkspace((s) => s.setShell);
	if (!release || release.tag === dismissed) return null;
	if (compareVersions(release.tag, "0.24.1-test") <= 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		className: "mx-4 mb-2 min-h-11 rounded-2xl bg-surface px-4 text-left text-sm",
		onClick: () => {
			setShell("redesign");
			setRail("updates");
		},
		children: [
			"Test release ",
			release.tag,
			" is newer than this page. Open updates."
		]
	});
}
function ApprovalBar() {
	const pending = useHermes((s) => s.approvals).filter((item) => item.status === "pending");
	if (pending.length === 0) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mb-2 flex flex-col gap-2",
		children: pending.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl bg-surface px-4 py-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6",
				children: item.action === "call" ? `Call ${item.detail}?` : item.detail
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 rounded-full bg-primary px-4 text-sm text-bg",
						onClick: () => decide(item.id, "allowed"),
						children: "Allow"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 rounded-full border border-line px-4 text-sm",
						onClick: () => decide(item.id, "denied"),
						children: "Not now"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 rounded-full border border-line px-4 text-sm",
						onClick: () => allowAlways(item.id),
						children: "Always"
					})
				]
			})]
		}, item.id))
	});
}
var MODES = [
	{
		id: "chats",
		label: "Chat"
	},
	{
		id: "day",
		label: "Look up"
	},
	{
		id: "agents",
		label: "Make"
	},
	{
		id: "routines",
		label: "Later"
	}
];
function ModeBar({ more, setMore }) {
	const rail = useWorkspace((s) => s.rail);
	const setRail = useWorkspace((s) => s.setRail);
	const setLayout = useWorkspace((s) => s.setLayout);
	const view = useHermes((s) => s.view);
	const setView = useHermes((s) => s.setView);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex gap-2 overflow-x-auto border-b border-line px-3 py-2 pr-28",
		children: [
			MODES.map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `min-h-11 shrink-0 rounded-full px-4 text-sm ${rail === mode.id ? "bg-primary text-bg" : "bg-surface text-fg"}`,
				onClick: () => {
					setMore(false);
					setLayout("focus");
					setRail(mode.id);
				},
				children: mode.label
			}, mode.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `min-h-11 shrink-0 rounded-full px-4 text-sm ${view === "2d" ? "bg-primary text-bg" : "bg-surface"}`,
				onClick: () => setView("2d"),
				children: "Words"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `min-h-11 shrink-0 rounded-full px-4 text-sm ${view === "3d" ? "bg-primary text-bg" : "bg-surface"}`,
				onClick: () => setView("3d"),
				children: "Scene"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `min-h-11 shrink-0 rounded-full px-4 text-sm ${more ? "bg-primary text-bg" : "text-muted"}`,
				onClick: () => setMore(!more),
				children: "More"
			})
		]
	});
}
var RAIL = [
	{
		id: "chats",
		name: "Chats",
		icon: MessageSquare
	},
	{
		id: "agents",
		name: "Agents",
		icon: Bot
	},
	{
		id: "connections",
		name: "Connections",
		icon: Cable
	},
	{
		id: "library",
		name: "Library",
		icon: Library
	},
	{
		id: "routines",
		name: "Routines",
		icon: CalendarClock
	},
	{
		id: "day",
		name: "Day",
		icon: Sun
	},
	{
		id: "graph",
		name: "Memory",
		icon: Share2
	},
	{
		id: "rules",
		name: "Rules",
		icon: Shield
	},
	{
		id: "updates",
		name: "Updates",
		icon: Download
	}
];
function Workspace({ text, setText, listening, busy, onSubmit, onSpeak }) {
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
	const [query, setQuery] = (0, import_react.useState)("");
	const [more, setMore] = (0, import_react.useState)(false);
	const active = threads.find((thread) => thread.id === activeThreadId);
	const pinned = threads.filter((thread) => thread.pinned && !thread.archived);
	const grouped = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		return AGENTS.map((agent) => ({
			agent,
			projects: projects.map((project) => ({
				project,
				threads: threads.filter((thread) => !thread.archived && thread.agentId === agent.id && thread.projectId === project.id && !thread.pinned && (!q || thread.title.toLowerCase().includes(q)))
			})).filter((group) => group.threads.length > 0)
		})).filter((group) => group.projects.length > 0 || !q && group.agent.id === agentId);
	}, [
		threads,
		projects,
		query,
		agentId
	]);
	if (shell !== "redesign") return null;
	const chat = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChatPane, {
		messages,
		busy,
		empty: !messages.length,
		onFork: (id) => useWorkspace.getState().forkAt(id)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-full min-h-0 flex-col bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center gap-2 border-b border-line px-3 py-2 pr-28",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "grid min-h-11 min-w-11 place-items-center rounded-full",
						onClick: () => setSidebar(!sidebar),
						"aria-label": "Your chats",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PanelLeft, { size: 18 })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate font-sans text-lg leading-6",
							children: "Hermes"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm text-muted",
							children: route === "unknown" ? "Just type what you need" : routeShort(route)
						})]
					}),
					more && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "hidden min-h-11 rounded-full px-3 text-sm md:inline",
						onClick: () => setLayout(layout === "focus" ? "deck" : layout === "deck" ? "quad" : "focus"),
						children: layout === "focus" ? "Focus" : layout === "deck" ? "Deck" : "Quad"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 rounded-full px-3 text-sm",
						onClick: () => openPhone("number"),
						children: "Phone"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModeBar, {
				more,
				setMore
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-0 flex-1",
				children: [
					more && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "hidden w-16 shrink-0 flex-col items-center gap-1 border-r border-line py-2 md:flex",
						children: RAIL.filter((item) => true).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							title: item.name,
							className: `grid min-h-11 min-w-11 place-items-center rounded-2xl ${rail === item.id ? "bg-surface text-primary" : "text-muted"}`,
							onClick: () => setRail(item.id),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { size: 18 })
						}, item.id))
					}),
					sidebar && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "absolute inset-y-16 z-30 flex w-72 flex-col border-r border-line bg-bg md:static md:inset-auto md:z-auto",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: query,
								onChange: (event) => setQuery(event.target.value),
								placeholder: "Find a chat",
								className: "min-h-11 min-w-0 flex-1 rounded-full border border-line bg-surface px-3 text-sm outline-none"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "grid min-h-11 min-w-11 place-items-center rounded-full bg-surface",
								onClick: () => newChat(),
								"aria-label": "New chat",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { size: 16 })
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-h-0 flex-1 overflow-y-auto px-3 pb-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mb-2 text-sm text-muted",
									children: "This browser"
								}),
								pinned.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mb-1 text-sm text-primary",
										children: "Pinned"
									}), pinned.map((thread) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThreadButton, {
										id: thread.id,
										title: thread.title,
										active: thread.id === activeThreadId,
										onOpen: switchThread
									}, thread.id))]
								}),
								grouped.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "mb-1 min-h-11 text-left text-sm text-primary",
										onClick: () => useWorkspace.getState().setAgent(group.agent.id),
										children: group.agent.name
									}), group.projects.map((groupProject) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-2 pl-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted",
											children: groupProject.project.name
										}), groupProject.threads.map((thread) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThreadButton, {
											id: thread.id,
											title: thread.title,
											active: thread.id === activeThreadId,
											onOpen: switchThread
										}, thread.id))]
									}, groupProject.project.id))]
								}, group.agent.id)),
								query && grouped.every((group) => group.projects.every((project) => project.threads.length === 0)) && pinned.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted",
									children: "No chat matches that."
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-w-0 flex-1 flex-col",
						children: [
							more && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex gap-1 overflow-x-auto border-b border-line px-2 py-1 md:hidden",
								children: RAIL.filter((item) => true).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `min-h-11 shrink-0 rounded-full px-3 text-sm ${rail === item.id ? "bg-surface text-primary" : "text-muted"}`,
									onClick: () => setRail(item.id),
									children: item.name
								}, item.id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "min-h-0 flex-1 overflow-hidden",
								children: layout === "quad" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid h-full grid-cols-1 gap-px bg-line md:grid-cols-2 md:grid-rows-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pane, {
											title: "Day",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DayPane, {})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pane, {
											title: "Chat",
											children: chat
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pane, {
											title: "Routines",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoutinesPane, {})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pane, {
											title: "Connections",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConnectionsPane, {})
										})
									]
								}) : layout === "deck" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid h-full grid-cols-1 md:grid-cols-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "min-h-0 overflow-y-auto border-b border-line md:border-r md:border-b-0",
										children: chat
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "min-h-0 overflow-y-auto",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RailPage, { rail })
									})]
								}) : rail === "chats" ? chat : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full overflow-y-auto",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RailPage, { rail })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UpdateBanner, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
								className: "border-t border-line px-3 py-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-2 flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "min-h-11 rounded-full px-3 text-sm text-muted",
												onClick: () => pinActive(!(active?.pinned ?? false)),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pin, { size: 14 }),
														" ",
														active?.pinned ? "Unpin" : "Pin"
													]
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "min-h-11 rounded-full px-3 text-sm text-muted",
												onClick: () => setShell("simple"),
												children: "Plain page"
											}),
											busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "min-h-11 rounded-full px-3 text-sm text-accent",
												onClick: () => useHermes.getState().stopTurn(),
												children: "Stop"
											}),
											takingCall && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "min-h-11 rounded-full bg-primary px-3 text-sm text-bg",
												onClick: () => useSecretary.getState().setStep("person"),
												children: "Take over"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "min-h-11 rounded-full border border-line px-3 text-sm",
												onClick: () => useSecretary.getState().setStep("menu"),
												children: "Hand back"
											})] })
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ApprovalBar, {}),
									dial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: `tel:${dial}`,
										className: "mb-2 flex min-h-11 items-center justify-center rounded-full bg-accent text-sm text-bg",
										children: "Call"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										className: "flex items-end gap-2",
										onSubmit: (event) => {
											event.preventDefault();
											onSubmit(text);
										},
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												value: text,
												onChange: (event) => setText(event.target.value),
												placeholder: listening ? "Listening" : "Message",
												className: "min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4 text-base outline-none"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: onSpeak,
												className: "min-h-12 rounded-full px-3 text-sm text-muted",
												children: "Speak"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												disabled: busy,
												className: "min-h-12 rounded-full bg-primary px-4 text-sm text-bg disabled:opacity-50",
												children: "Send"
											})
										]
									})
								]
							})
						]
					})
				]
			})
		]
	});
}
function ThreadButton({ id, title, active, onOpen }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: `block min-h-11 w-full truncate rounded-xl px-2 text-left text-sm ${active ? "bg-surface text-fg" : "text-muted"}`,
		onClick: () => onOpen(id),
		children: title
	});
}
function Pane({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "min-h-0 overflow-y-auto bg-bg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "px-4 pt-3 font-sans text-lg",
			children: title
		}), children]
	});
}
function ChatPane({ messages, busy, empty, onFork }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
		className: "flex flex-col gap-3 px-4 py-4",
		children: [
			empty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "max-w-xl text-base leading-6",
				children: "Ask in a normal sentence. Chat talks. Look up is mail and today. Make is a job. Later is a reminder. Words is plain. Scene is the picture."
			}),
			messages.map((message, index) => {
				const laterYou = messages.slice(index + 1).some((item) => item.role === "you");
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: message.role === "you" ? "max-w-[85%] self-end" : "max-w-[85%] self-start",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "whitespace-pre-wrap rounded-2xl bg-surface px-4 py-3 text-base leading-6",
						children: message.text
					}), message.role === "you" && !laterYou && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 px-2 text-sm text-muted",
						onClick: () => onFork(message.id),
						children: "Back to here"
					})]
				}, message.id);
			}),
			busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "text-sm text-muted",
				children: "One moment."
			})
		]
	});
}
function RailPage({ rail }) {
	if (rail === "agents") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentsPane, {});
	if (rail === "connections") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConnectionsPane, {});
	if (rail === "library") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LibraryPane, {});
	if (rail === "routines") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoutinesPane, {});
	if (rail === "day") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DayPane, {});
	if (rail === "graph") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraphPane, {});
	if (rail === "rules") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RulesPane, {});
	if (rail === "updates") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UpdatesPane, {});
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
	const [jobQuery, setJobQuery] = (0, import_react.useState)("");
	const jobs = SKILLS.filter((job) => job.name.toLowerCase().includes(jobQuery.trim().toLowerCase()));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3 px-4 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2 overflow-x-auto",
				children: AGENTS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `min-h-11 shrink-0 rounded-full px-3 text-sm ${item.id === agent.id ? "bg-primary text-bg" : "bg-surface"}`,
					onClick: () => setAgent(item.id),
					children: item.name
				}, item.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2",
				children: [
					"overview",
					"history",
					"settings"
				].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: `min-h-11 rounded-full px-3 text-sm capitalize ${tab === item ? "bg-surface text-primary" : "text-muted"}`,
					onClick: () => setAgentTab(item),
					children: item
				}, item))
			}),
			tab === "overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base leading-6",
						children: agent.brief
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: ["Channels: ", agent.channels.join(", ")]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "This is a role on this page, not a second model."
					})
				]
			}),
			tab === "history" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "flex flex-col gap-2",
				children: [audit.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm text-muted",
					children: "No history yet. It fills when you run a job or change a rule."
				}), audit.slice(0, 20).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm leading-6",
					children: item.text
				}, item.id))]
			}),
			tab === "settings" && agent.id === "hermes" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex flex-col gap-2 text-sm",
				children: ["Instructions", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					value: soul,
					onChange: (event) => setSoul(event.target.value),
					className: "min-h-32 rounded-2xl border border-line bg-surface p-3 text-base outline-none"
				})]
			}),
			tab === "settings" && agent.id === "phone" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-sm leading-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: myNumber ? `Your number: ${myNumber}` : "No number saved. Say: my number is …" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Greeting: ", greeting] })]
			}),
			tab === "settings" && agent.id !== "hermes" && agent.id !== "phone" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "This role uses the live desk and the notes already on this page. There is no separate settings file."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "mb-2 font-sans text-lg",
					children: "Jobs"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					value: jobQuery,
					onChange: (event) => setJobQuery(event.target.value),
					placeholder: "Search jobs",
					className: "mb-2 min-h-11 w-full rounded-full border border-line bg-surface px-3 text-sm outline-none"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "flex flex-col",
					children: jobs.slice(0, 12).map((job) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-2 border-t border-line py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: job.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: job.summary
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 shrink-0 rounded-full bg-surface px-3 text-sm",
							onClick: () => useSecretary.getState().request(job.id, job.name),
							children: "Run"
						})]
					}, job.id))
				})
			] })
		]
	});
}
function ConnectionsPane() {
	const desk = useHermes((s) => s.desk);
	const myNumber = useSecretary((s) => s.myNumber);
	const rows = [
		[
			"Gmail",
			desk.mailVia,
			desk.threads.length ? `${desk.threads.length} threads` : "No threads loaded"
		],
		[
			"Drive",
			desk.filesVia,
			desk.files.length ? `${desk.files.length} files` : "No files loaded"
		],
		[
			"Calendar",
			desk.calendar,
			desk.events.length ? `${desk.events.length} events` : "No events loaded"
		],
		[
			"Phone",
			myNumber ? "This phone" : "No number yet",
			"Calls use the dialer. No shared line."
		]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3 px-4 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6 text-muted",
				children: desk.note
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6 text-muted",
				children: "Only this browser is connected. No SSH machine and no remote Hermes gateway."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeskCare, {}),
			desk.address && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: ["Signed in as ", desk.address]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-2",
				children: rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-2xl bg-surface px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base",
						children: row[0]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							row[1],
							" · ",
							row[2]
						]
					})]
				}, row[0]))
			}),
			desk.loginUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "inline-flex min-h-11 items-center text-sm text-primary",
				href: desk.loginUrl,
				children: "Connect the account"
			})
		]
	});
}
function LibraryPane() {
	const notes = useSecretary((s) => s.notes);
	const receipts = useSecretary((s) => s.receipts);
	const transcript = useSecretary((s) => s.transcript);
	const memory = useHermes((s) => s.memory);
	const user = useHermes((s) => s.user);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4 px-4 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-sans text-lg",
					children: "Instructions and memory"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 whitespace-pre-wrap text-sm leading-6",
					children: memory
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 whitespace-pre-wrap text-sm leading-6 text-muted",
					children: user
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-sans text-lg",
					children: "Notes"
				}),
				notes.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "No notes yet."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 flex flex-col gap-2",
					children: notes.map((note) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "text-sm leading-6",
						children: [note.pinned ? "Pinned · " : "", note.text]
					}, note.id))
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-sans text-lg",
					children: "Receipts"
				}),
				receipts.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "No receipts read."
				}),
				receipts.map((receipt) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm leading-6",
					children: [
						receipt.name,
						": ",
						receipt.words
					]
				}, receipt.id))
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-sans text-lg",
					children: "Call transcript"
				}),
				transcript.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "No call lines yet."
				}),
				transcript.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm leading-6",
					children: [
						line.who,
						": ",
						line.text
					]
				}, line.id))
			] })
		]
	});
}
function RoutinesPane() {
	const routines = useHermes((s) => s.routines);
	const marks = useWorkspace((s) => s.marks);
	const inbox = useWorkspace((s) => s.inbox);
	const toggle = useHermes((s) => s.toggleRoutine);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3 px-4 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6 text-muted",
				children: "Timers run while this page is open. They do not spend a model call. Run does, once, because you pressed it."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-2",
				children: routines.map((routine) => {
					const next = marks[routine.id]?.nextRun ?? nextSlot(routine.cadence);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl bg-surface px-4 py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-base",
								children: routine.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted",
								children: [
									routine.enabled ? "On" : "Paused",
									" · ",
									routine.cadence
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted",
								children: ["Next ", new Date(next).toLocaleString()]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: routine.lastRun ? `Last ${new Date(routine.lastRun).toLocaleString()}` : "Has not run."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-11 rounded-full bg-primary px-3 text-sm text-bg",
									onClick: () => void runRoutineNow(routine.id),
									children: "Run"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-11 rounded-full border border-line px-3 text-sm",
									onClick: () => toggle(routine.id),
									children: routine.enabled ? "Pause" : "Resume"
								})]
							})
						]
					}, routine.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-sans text-lg",
				children: "Inbox"
			}),
			inbox.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Routine results land here. None yet."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col gap-2",
				children: inbox.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-2xl border border-line px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-primary",
						children: item.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "whitespace-pre-wrap text-sm leading-6",
						children: item.text
					})]
				}, item.id))
			})
		]
	});
}
function DayPane() {
	const events = useHermes((s) => s.desk.events);
	const calendar = useHermes((s) => s.desk.calendar);
	const threads = useHermes((s) => s.desk.threads);
	const reminders = useSecretary((s) => s.reminders);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3 px-4 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-sans text-lg",
				children: "Today"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6 text-muted",
				children: calendar === "live" ? events.length ? events.map((event) => event.title).join(" · ") : "Nothing on the calendar." : "The calendar has not loaded. Nothing was filled in."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-sans text-lg",
				children: "Mail"
			}),
			threads.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No mail loaded. Nothing was filled in."
			}),
			threads.slice(0, 6).map((thread) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6",
				children: thread.subject
			}, thread.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-sans text-lg",
				children: "Reminders"
			}),
			reminders.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "No reminders yet. Say remind me to…"
			}),
			reminders.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6",
				children: item.text
			}, item.id))
		]
	});
}
function GraphPane() {
	const { nodes, edges } = memoryLinks(useSecretary((s) => s.notes), useHermes((s) => s.soul));
	const placed = nodes.map((node, index) => {
		const angle = Math.PI * 2 * index / Math.max(nodes.length, 1);
		return {
			...node,
			x: 160 + Math.cos(angle) * 110,
			y: 130 + Math.sin(angle) * 80
		};
	});
	const at = (id) => placed.find((node) => node.id === id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-muted",
				children: "Lines appear only when two notes share a word. Instructions are included. Nothing else is added."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 320 260",
				className: "h-64 w-full rounded-2xl bg-surface",
				children: [edges.map((edge) => {
					const from = at(edge.from);
					const to = at(edge.to);
					if (!from || !to) return null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: from.x,
						y1: from.y,
						x2: to.x,
						y2: to.y,
						stroke: "currentColor",
						className: "text-line"
					}, `${edge.from}-${edge.to}`);
				}), placed.map((node) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
					cx: node.x,
					cy: node.y,
					r: 8,
					className: "fill-primary"
				}, node.id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 flex flex-col gap-2",
				children: placed.map((node) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "text-sm leading-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-primary",
						children: [node.kind, ". "]
					}), node.text]
				}, node.id))
			})
		]
	});
}
function RulesPane() {
	const rules = useSecretary((s) => s.rules);
	const setRule = useSecretary((s) => s.setRule);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-3 px-4 py-4",
		children: [
			GUARDRAILS.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm leading-6",
				children: line
			}, line)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-col",
				children: SKILLS.map((job) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center justify-between gap-2 border-t border-line py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: job.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1",
						children: [
							"always",
							"ask",
							"never"
						].map((rule) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: `min-h-11 rounded-full px-3 text-sm ${(rules[job.id] ?? job.rule) === rule ? "bg-primary text-bg" : "text-muted"}`,
							onClick: () => setRule(job.id, rule),
							children: ruleName(rule)
						}, rule))
					})]
				}, job.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-sans text-lg",
				children: "Compare"
			}),
			FIELD.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "rounded-2xl bg-surface px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
						className: "text-base",
						children: row.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm leading-6",
						children: row.covers
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: row.charge
					})
				]
			}, row.name))
		]
	});
}
var GREETING = "Hi. Just type what you need. Chat talks. Look up is mail and today. Make is a job. Later is a reminder.";
function deviceKind() {
	if (typeof navigator === "undefined") return "desktop";
	const ua = navigator.userAgent;
	const narrow = window.matchMedia("(max-width: 800px)").matches;
	if (/CrOS/.test(ua)) return "chromebook";
	if (/Android/.test(ua)) return "android";
	if (narrow) return "phone";
	return "desktop";
}
function Shell() {
	const [Solar, setSolar] = (0, import_react.useState)(null);
	useHermes((s) => s.boot);
	useHermes((s) => s.dismissBoot);
	useHermes((s) => s.selected);
	useHermes((s) => s.select);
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
	useHermes((s) => s.setView);
	const screen = useSecretary((s) => s.screen);
	const showPhone = phoneOpen || takingCall || screen === "phone";
	const setScreen = useSecretary((s) => s.setScreen);
	const shellMode = useWorkspace((s) => s.shell);
	useSecretary((s) => s.choices);
	useSecretary((s) => s.request);
	const threadRef = (0, import_react.useRef)(null);
	const [text, setText] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("desktop");
	const [canInstall, setCanInstall] = (0, import_react.useState)(false);
	const [waiting, setWaiting] = (0, import_react.useState)(false);
	const [listening, setListening] = (0, import_react.useState)(false);
	const [power, setPower] = (0, import_react.useState)("asleep");
	const route = useRoute((s) => s.route);
	const promptEvent = (0, import_react.useRef)(null);
	const idleRef = (0, import_react.useRef)(0);
	const lastDesk = (0, import_react.useRef)(0);
	(0, import_react.useEffect)(() => {
		setKind(deviceKind());
		useRoute.getState().load();
		const onPrompt = (e) => {
			e.preventDefault();
			promptEvent.current = e;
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
	(0, import_react.useEffect)(() => {
		if (view !== "3d") return;
		let cancel = false;
		try {
			const probe = document.createElement("canvas");
			if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) {
				useHermes.getState().setView("2d");
				return;
			}
		} catch {
			useHermes.getState().setView("2d");
			return;
		}
		import("./SolarScene-nWxKH2y7.mjs").then((m) => {
			if (!cancel) setSolar(() => m.SolarScene);
		}).catch(() => {
			useHermes.getState().setView("2d");
		});
		return () => {
			cancel = true;
		};
	}, [view]);
	(0, import_react.useEffect)(() => {
		if (power !== "awake") return;
		const arm = () => {
			window.clearTimeout(idleRef.current);
			idleRef.current = window.setTimeout(() => setPower("asleep"), 45e3);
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
			const snap = await loadDesk({ data: {
				gmail: useHermes.getState().tools.gmail !== false,
				drive: useHermes.getState().tools.drive !== false,
				calendar: useHermes.getState().tools.calendar !== false
			} });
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
				loginUrl: snap.loginUrl ?? null
			});
			setWaiting(snap.status === "pending");
			if (snap.loginRequired) redirectToLoginIfRequired({
				ok: false,
				data: null,
				loginRequired: true,
				loginUrl: snap.loginUrl,
				errorMessage: snap.note
			});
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
				loginUrl: null
			});
		}
	}
	(0, import_react.useEffect)(() => {
		refreshDesk();
	}, []);
	(0, import_react.useEffect)(() => {
		if (!useUpdates.getState().repo) return;
		useUpdates.getState().check(false);
	}, []);
	(0, import_react.useEffect)(() => {
		let lock = null;
		const tick = () => {
			pumpRoutines();
			if (!useHermes.getState().routines.some((routine) => routine.enabled) || document.hidden) {
				lock?.release().catch(() => void 0);
				lock = null;
				return;
			}
			if (!lock && "wakeLock" in navigator) navigator.wakeLock.request("screen").then((sent) => {
				lock = sent;
			}).catch(() => void 0);
		};
		tick();
		const timer = window.setInterval(tick, 3e4);
		document.addEventListener("visibilitychange", tick);
		return () => {
			window.clearInterval(timer);
			document.removeEventListener("visibilitychange", tick);
			lock?.release().catch(() => void 0);
		};
	}, []);
	useRefetchWhenConnectorReady(waiting, () => {
		refreshDesk();
	});
	async function submit(value) {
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
	async function ask({ prompt, context }) {
		try {
			const res = await askHermes({ data: {
				prompt,
				context
			} });
			if (res.ok) return res.text;
			return null;
		} catch {
			return null;
		}
	}
	const label = kind === "chromebook" ? "Chromebook" : kind === "android" || kind === "phone" ? "Android" : "Desk";
	messages[messages.length - 1];
	(0, import_react.useEffect)(() => {
		const node = threadRef.current;
		if (!node) return;
		node.scrollTop = node.scrollHeight;
	}, [messages, busy]);
	(0, import_react.useEffect)(() => {
		const current = useHermes.getState().messages;
		if (!current.some((message) => /Helios|orrery/i.test(message.text))) return;
		useHermes.setState({ messages: current.map((message) => /Helios|orrery/i.test(message.text) ? {
			...message,
			text: GREETING
		} : message) });
	}, []);
	function dictate() {
		if (useHermes.getState().tools.voice === false) {
			setText("Voice is switched off under Tools.");
			return;
		}
		const w = window;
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
			if (said) submit(said);
		};
		rec.onerror = () => setListening(false);
		rec.onend = () => setListening(false);
		setListening(true);
		rec.start();
	}
	const picture = view === "3d" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PictureBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-2/5 min-h-0 shrink-0 border-b border-line",
		children: Solar ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Solar, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "grid h-full place-items-center text-sm text-muted",
			children: "Opening the picture…"
		})
	}) });
	if (shellMode === "redesign") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-dvh flex-col bg-bg text-fg",
		children: [
			picture,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-h-0 flex-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Workspace, {
					text,
					setText,
					listening,
					busy,
					onSubmit: (value) => void submit(value),
					onSpeak: dictate
				})
			}),
			showPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ivr, {}),
			installOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstallSheet, {
				canInstall,
				prompt: promptEvent,
				onDone: () => setCanInstall(false),
				onClose: () => setInstallOpen(false)
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative flex h-dvh flex-col bg-bg text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between px-4 py-4 pr-28",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-sans text-xl",
						children: "Hermes"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden md:flex gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 rounded-full px-3",
								onClick: () => setScreen("skills"),
								children: "Agents"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 rounded-full px-3",
								onClick: () => setScreen("crew"),
								children: "Routines"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 rounded-full px-3",
								onClick: () => setScreen("memory"),
								children: "Library"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "min-h-11 rounded-full px-3",
								onClick: () => setScreen("link"),
								children: "Connections"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 rounded-full px-3 text-sm",
						onClick: () => useWorkspace.getState().setShell("redesign"),
						children: "Workspace"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 rounded-full px-3 text-sm",
						onClick: () => {
							useWorkspace.getState().setShell("redesign");
							useWorkspace.getState().setRail("updates");
						},
						children: "Updates"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "min-h-11 rounded-full px-3 text-sm",
						onClick: () => openPhone("number"),
						children: "Phone"
					})
				]
			}),
			picture,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UpdateBanner, {}),
			route !== "unknown" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "px-4 pb-2 text-sm text-muted",
				children: [
					label,
					" · ",
					routeShort(route)
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
				ref: threadRef,
				className: "flex flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4",
				children: [messages.map((message) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: message.role === "you" ? "max-w-[85%] self-end rounded-2xl bg-surface px-4 py-3 text-base leading-6" : "max-w-[85%] self-start rounded-2xl px-4 py-3 text-base leading-6 text-fg",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "whitespace-pre-wrap",
						children: message.text
					})
				}, message.id)), busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "self-start text-sm text-muted",
					children: "One moment."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-t border-line px-4 py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ApprovalBar, {}),
					dial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `tel:${dial}`,
						className: "mb-3 flex min-h-11 items-center justify-center rounded-full bg-accent text-sm text-bg",
						children: "Call"
					}),
					takingCall && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-2 text-sm text-muted",
						children: "Say billing, a person, or again."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "flex items-end gap-2",
						onSubmit: (event) => {
							event.preventDefault();
							submit(text);
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: text,
								onChange: (event) => setText(event.target.value),
								placeholder: listening ? "Listening" : "Message",
								className: "min-h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface px-4 text-base outline-none"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: dictate,
								className: "min-h-12 rounded-full px-3 text-sm text-muted",
								children: "Speak"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: busy,
								className: "min-h-12 rounded-full bg-primary px-4 text-sm text-bg disabled:opacity-50",
								children: "Send"
							})
						]
					})
				]
			}),
			showPhone && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ivr, {}),
			!showPhone && screen !== "desk" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Secretary, {}),
			installOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstallSheet, {
				canInstall,
				prompt: promptEvent,
				onDone: () => setCanInstall(false),
				onClose: () => setInstallOpen(false)
			})
		]
	});
}
function InstallSheet({ canInstall, prompt, onDone, onClose }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "absolute inset-0 z-50 flex items-end justify-center bg-bg/70 p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-lg rounded-2xl bg-surface p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-sans text-xl",
					children: "Put Hermes on a phone or Chromebook"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm leading-6 text-muted",
					children: "Same app either way. On a phone, use the browser menu and choose Add to Home screen, or download the phone file below. On a Chromebook, download the Chromebook file and open it. The first screen asks for this desk’s address."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm text-bg",
							href: "/hermes-secretary-phone.apk",
							download: "hermes-secretary-phone.apk",
							children: "Phone"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: "inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm",
							href: "/hermes-secretary-chromebook.apk",
							download: "hermes-secretary-chromebook.apk",
							children: "Chromebook"
						}),
						canInstall && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 rounded-full bg-primary px-4 text-sm text-bg",
							onClick: () => {
								prompt.current?.prompt();
								onDone();
							},
							children: "Add"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "min-h-11 px-3 text-sm",
							onClick: onClose,
							children: "Close"
						})
					]
				})
			]
		})
	});
}
var PictureBoundary = class extends import_react.Component {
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
};
var routes_exports = /* @__PURE__ */ __exportAll({ component: () => Home });
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "h-dvh",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, {})
	});
}
//#endregion
export { useHermes as i, routes_exports as t };
