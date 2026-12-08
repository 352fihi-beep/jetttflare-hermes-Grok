import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { BodyId } from "./bodies";
import { applyFact, planTurn } from "./orchestrator";
import { MEMORY_CAP, USER_CAP, SOUL_CAP, initialState } from "./seed";
import type { Approval, DeskLink, HermesState, OutboxItem, Skill } from "./types";

type Store = HermesState & {
  hydrated: boolean;
  busy: boolean;
  installOpen: boolean;
  boot: boolean;
  turn: number;
  setHydrated: (v: boolean) => void;
  select: (id: BodyId | null) => void;
  setInstallOpen: (v: boolean) => void;
  dismissBoot: () => void;
  setSoul: (v: string) => void;
  setMemory: (v: string) => void;
  setUser: (v: string) => void;
  toggleTool: (name: string) => void;
  togglePolicy: (key: "askSend" | "askDelete" | "askPay") => void;
  toggleSkill: (id: string) => void;
  addSkill: (skill: Skill) => void;
  refineSkill: (id: string) => void;
  addRoutine: (name: string, prompt: string, cadence: HermesState["routines"][number]["cadence"]) => void;
  toggleRoutine: (id: string) => void;
  resolveApproval: (id: string, status: Approval["status"]) => void;
  queueApproval: (item: { action: string; detail: string; skillId?: string }) => void;
  say: (role: "you" | "hermes", text: string) => void;
  clearPhone: () => void;
  setDesk: (desk: DeskLink) => void;
  addOutbox: (item: Omit<OutboxItem, "id" | "at">) => void;
  setView: (view: HermesState["view"]) => void;
  replaceMessages: (messages: HermesState["messages"]) => void;
  stopTurn: () => void;
  send: (text: string, ai?: (ctx: { prompt: string; context: string }) => Promise<string | null>) => Promise<void>;
  runRoutine: (id: string) => Promise<void>;
};

function id() {
  return Math.random().toString(36).slice(2, 10);
}

export const useHermes = create<Store>()(
  persist(
    (set, get) => ({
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
      setSoul: (soul) => set({ soul: soul.slice(0, SOUL_CAP) }),
      setMemory: (memory) => set({ memory: memory.slice(0, MEMORY_CAP) }),
      setUser: (user) => set({ user: user.slice(0, USER_CAP) }),
      toggleTool: (name) =>
        set((s) => ({ tools: { ...s.tools, [name]: !s.tools[name] } })),
      togglePolicy: (key) =>
        set((s) => ({ policies: { ...s.policies, [key]: !s.policies[key] } })),
      toggleSkill: (sid) =>
        set((s) => ({
          skills: s.skills.map((sk) => (sk.id === sid ? { ...sk, enabled: !sk.enabled } : sk)),
        })),
      addSkill: (skill) => set((s) => ({ skills: [skill, ...s.skills] })),
      refineSkill: (sid) =>
        set((s) => ({
          skills: s.skills.map((sk) =>
            sk.id === sid
              ? {
                  ...sk,
                  version: sk.version + 1,
                  body: `${sk.body}\n\n## Refinement v${sk.version + 1}\nKept the same output shape. Tightened the failure line: if a source is missing, say so instead of guessing.`,
                }
              : sk,
          ),
          learning: [
            { id: id(), at: Date.now(), summary: `Refined ${sid} after reuse.` },
            ...s.learning,
          ].slice(0, 24),
        })),
      addRoutine: (name, prompt, cadence) =>
        set((s) => ({
          routines: [...s.routines, { id: id(), name, prompt, cadence, enabled: true, lastRun: null }],
        })),
      toggleRoutine: (rid) =>
        set((s) => ({
          routines: s.routines.map((r) => (r.id === rid ? { ...r, enabled: !r.enabled } : r)),
        })),
      resolveApproval: (aid, status) => {
        const found = get().approvals.find((item) => item.id === aid);
        set((s) => ({
          approvals: s.approvals.map((a) => (a.id === aid ? { ...a, status } : a)),
          messages:
            found?.skillId && status === "allowed"
              ? s.messages
              : [
                  ...s.messages,
                  {
                    id: id(),
                    role: "hermes" as const,
                    at: Date.now(),
                    text:
                      status === "allowed"
                        ? "Allowed. Type the recipient on the vault and press Send. Nothing has left Gmail yet."
                        : "Denied. The action stays unsent.",
                  },
                ],
        }));
      },
      queueApproval: (item) =>
        set((s) => ({
          approvals: [
            { id: id(), action: item.action, detail: item.detail, skillId: item.skillId, status: "pending" as const, createdAt: Date.now() },
            ...s.approvals,
          ],
        })),
      say: (role, text) =>
        set((s) => ({
          messages: [...s.messages, { id: id(), role, text, at: Date.now() }],
        })),
      replaceMessages: (messages) => set({ messages }),
      stopTurn: () => {
        if (!get().busy) return;
        set((s) => ({
          busy: false,
          turn: s.turn + 1,
          messages: [
            ...s.messages,
            { id: id(), role: "hermes" as const, text: "Stopped. I dropped the rest of this turn.", at: Date.now() },
          ],
        }));
      },
      clearPhone: () =>
        set({
          messages: [{ id: id(), role: "hermes", text: "This phone was cleared. Jobs remain. Notes and the log are gone.", at: Date.now() }],
          approvals: [],
          outbox: [],
        }),
      setDesk: (desk) => set({ desk }),
      addOutbox: (item) =>
        set((s) => ({
          outbox: [{ ...item, id: id(), at: Date.now() }, ...s.outbox].slice(0, 12),
        })),
      setView: (view) => set({ view }),
      send: async (text, ai) => {
        const trimmed = text.trim();
        if (!trimmed || get().busy) return;
        const turn = get().turn;
        const you = { id: id(), role: "you" as const, text: trimmed, at: Date.now() };
        set((s) => ({ messages: [...s.messages, you], busy: true, selected: s.selected }));
        const plan = planTurn(get(), trimmed);
        let reply = "reply" in plan ? plan.reply : "";
        if (plan.kind === "approval") {
          set((s) => ({
            approvals: [
              {
                id: id(),
                action: plan.action,
                detail: plan.detail,
                status: "pending",
                createdAt: Date.now(),
              },
              ...s.approvals,
            ],
            selected: "approvals",
          }));
        } else if (plan.kind === "memory") {
          const cap = plan.bucket === "user" ? USER_CAP : MEMORY_CAP;
          set((s) =>
            plan.bucket === "user"
              ? { user: applyFact(s.user, plan.fact, cap), selected: "memory" }
              : { memory: applyFact(s.memory, plan.fact, cap), selected: "memory" },
          );
        } else if (plan.kind === "forget") {
          set({ memory: "Working notes cleared by request.", selected: "memory" });
        } else if (plan.kind === "draft") {
          set((s) => ({
            skills: [plan.skill, ...s.skills],
            learning: [
              { id: id(), at: Date.now(), summary: `Drafted skill ${plan.skill.name}.` },
              ...s.learning,
            ].slice(0, 24),
            selected: "skills",
          }));
        } else if (plan.kind === "skill") {
          set((s) => ({
            skills: s.skills.map((sk) =>
              sk.id === plan.skillId ? { ...sk, uses: sk.uses + 1 } : sk,
            ),
          }));
        } else if (ai) {
          const extra = await ai({ prompt: trimmed, context: plan.context });
          if (extra) reply = extra;
        }
        if (get().turn !== turn) return;
        set((s) => ({
          busy: false,
          aiNote: "",
          messages: [...s.messages, { id: id(), role: "hermes", text: reply, at: Date.now() }],
        }));
      },
      runRoutine: async (rid) => {
        const routine = get().routines.find((r) => r.id === rid);
        if (!routine) return;
        set((s) => ({
          routines: s.routines.map((r) => (r.id === rid ? { ...r, lastRun: Date.now() } : r)),
        }));
        await get().send(routine.prompt);
      },
    }),
    {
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
        aiNote: s.aiNote,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
