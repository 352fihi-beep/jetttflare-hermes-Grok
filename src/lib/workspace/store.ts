import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useHermes } from "@/lib/hermes/store";
import type { ChatMessage } from "@/lib/hermes/types";

export type ShellMode = "redesign" | "simple";
export type LayoutMode = "focus" | "deck" | "quad";
export type RailId = "chats" | "agents" | "connections" | "library" | "routines" | "graph" | "day" | "rules" | "updates";
export type AgentId = "hermes" | "desk" | "phone" | "memory";
export type AgentTab = "overview" | "history" | "settings";

export type Project = { id: string; name: string };
export type Thread = {
  id: string;
  title: string;
  projectId: string;
  agentId: AgentId;
  pinned: boolean;
  archived: boolean;
  updatedAt: number;
};
export type InboxItem = { id: string; at: number; title: string; text: string };
export type Mark = { nextRun: number | null; lastText: string };

export const AGENTS: { id: AgentId; name: string; brief: string; channels: string[] }[] = [
  {
    id: "hermes",
    name: "Hermes",
    brief: "The desk you talk to. Instructions, memory, and approvals stay on this page.",
    channels: ["Chat"],
  },
  {
    id: "desk",
    name: "Desk",
    brief: "Reads the connected Gmail, Drive, and Calendar. If a source is down, it says so and invents nothing.",
    channels: ["Gmail", "Drive", "Calendar"],
  },
  {
    id: "phone",
    name: "Phone",
    brief: "Calls leave through this phone's dialer, showing your number. Menus stop after two tries. No confirmation number is invented.",
    channels: ["This phone"],
  },
  {
    id: "memory",
    name: "Library",
    brief: "Pinned notes stay. Other notes fade. Secrets are names only.",
    channels: ["Notes"],
  },
];

type Workspace = {
  shell: ShellMode;
  layout: LayoutMode;
  rail: RailId;
  agentId: AgentId;
  agentTab: AgentTab;
  sidebar: boolean;
  projects: Project[];
  threads: Thread[];
  activeThreadId: string;
  archives: Record<string, ChatMessage[]>;
  inbox: InboxItem[];
  marks: Record<string, Mark>;
  mutedUntil: number | null;
  setShell: (shell: ShellMode) => void;
  setLayout: (layout: LayoutMode) => void;
  setRail: (rail: RailId) => void;
  setAgent: (agentId: AgentId) => void;
  setAgentTab: (agentTab: AgentTab) => void;
  setSidebar: (sidebar: boolean) => void;
  isMuted: () => boolean;
  muteUntil: (at: number | null) => void;
  touchActive: (text: string) => void;
  switchThread: (id: string) => void;
  newChat: () => void;
  pinActive: (pinned: boolean) => void;
  newProject: (name: string) => void;
  fileActive: (name: string) => boolean;
  forkAt: (messageId: string) => boolean;
  handoff: (agentId: AgentId) => void;
  markRun: (routineId: string, text: string, nextRun: number) => void;
  setNext: (routineId: string, nextRun: number) => void;
  pushInbox: (item: { title: string; text: string }) => void;
};

function nid() {
  return Math.random().toString(36).slice(2, 10);
}

const HOME = "home";

export const useWorkspace = create<Workspace>()(
  persist(
    (set, get) => ({
      shell: "redesign",
      layout: "focus",
      rail: "chats",
      agentId: "hermes",
      agentTab: "overview",
      sidebar: false,
      projects: [{ id: HOME, name: "Home" }],
      threads: [
        {
          id: HOME,
          title: "Home",
          projectId: HOME,
          agentId: "hermes",
          pinned: true,
          archived: false,
          updatedAt: Date.now(),
        },
      ],
      activeThreadId: HOME,
      archives: {},
      inbox: [],
      marks: {},
      mutedUntil: null,
      setShell: (shell) => set({ shell }),
      setLayout: (layout) => set({ layout }),
      setRail: (rail) => set({ rail, shell: "redesign" }),
      setAgent: (agentId) => set({ agentId, rail: "agents", shell: "redesign" }),
      setAgentTab: (agentTab) => set({ agentTab }),
      setSidebar: (sidebar) => set({ sidebar }),
      isMuted: () => {
        const until = get().mutedUntil;
        return until != null && Date.now() < until;
      },
      muteUntil: (mutedUntil) => set({ mutedUntil }),
      touchActive: (text) =>
        set((state) => ({
          threads: state.threads.map((thread) =>
            thread.id === state.activeThreadId
              ? {
                  ...thread,
                  title: thread.title === "New chat" ? text.slice(0, 48) : thread.title,
                  updatedAt: Date.now(),
                }
              : thread,
          ),
        })),
      switchThread: (id) => {
        const state = get();
        if (!state.threads.some((thread) => thread.id === id) || id === state.activeThreadId) return;
        const live = useHermes.getState().messages;
        const archives = { ...state.archives, [state.activeThreadId]: live.slice(-80) };
        useHermes.getState().replaceMessages(archives[id] ?? []);
        const thread = state.threads.find((item) => item.id === id);
        set({
          archives,
          activeThreadId: id,
          agentId: thread?.agentId ?? state.agentId,
          rail: "chats",
        });
      },
      newChat: () => {
        const state = get();
        const current = state.threads.find((thread) => thread.id === state.activeThreadId);
        const live = useHermes.getState().messages;
        const id = nid();
        useHermes.getState().replaceMessages([]);
        set({
          archives: { ...state.archives, [state.activeThreadId]: live.slice(-80) },
          activeThreadId: id,
          rail: "chats",
          threads: [
            {
              id,
              title: "New chat",
              projectId: current?.projectId ?? HOME,
              agentId: state.agentId,
              pinned: false,
              archived: false,
              updatedAt: Date.now(),
            },
            ...state.threads,
          ],
        });
      },
      pinActive: (pinned) =>
        set((state) => ({
          threads: state.threads.map((thread) =>
            thread.id === state.activeThreadId ? { ...thread, pinned } : thread,
          ),
        })),
      newProject: (name) =>
        set((state) => ({
          projects: [...state.projects, { id: nid(), name: name.slice(0, 48) }],
        })),
      fileActive: (name) => {
        const project = get().projects.find((item) => item.name.toLowerCase() === name.toLowerCase());
        if (!project) return false;
        set((state) => ({
          threads: state.threads.map((thread) =>
            thread.id === state.activeThreadId ? { ...thread, projectId: project.id } : thread,
          ),
        }));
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
          archives: { ...state.archives, [state.activeThreadId]: live.slice(-80) },
          activeThreadId: id,
          rail: "chats",
          threads: [
            {
              id,
              title: "Rewind",
              projectId: current?.projectId ?? HOME,
              agentId: current?.agentId ?? "hermes",
              pinned: false,
              archived: false,
              updatedAt: Date.now(),
            },
            ...state.threads,
          ],
        });
        return true;
      },
      handoff: (agentId) => {
        const state = get();
        const live = useHermes.getState().messages;
        const existing = state.threads.find((thread) => thread.agentId === agentId && !thread.archived);
        const id = existing?.id ?? nid();
        const archives = { ...state.archives, [state.activeThreadId]: live.slice(-80) };
        const lastYou = [...live].reverse().find((message) => message.role === "you");
        const prior = existing ? (archives[id] ?? []) : [];
        const next = lastYou && prior[prior.length - 1]?.text !== lastYou.text ? [...prior, lastYou] : prior;
        if (!existing) {
          set({
            threads: [
              {
                id,
                title: AGENTS.find((agent) => agent.id === agentId)?.name ?? "Chat",
                projectId: HOME,
                agentId,
                pinned: false,
                archived: false,
                updatedAt: Date.now(),
              },
              ...state.threads,
            ],
          });
        }
        useHermes.getState().replaceMessages(next.length ? next : []);
        set({ archives, activeThreadId: id, agentId, rail: "chats" });
      },
      markRun: (routineId, text, nextRun) =>
        set((state) => ({
          marks: { ...state.marks, [routineId]: { nextRun, lastText: text.slice(0, 2000) } },
        })),
      setNext: (routineId, nextRun) =>
        set((state) => ({
          marks: {
            ...state.marks,
            [routineId]: { nextRun, lastText: state.marks[routineId]?.lastText ?? "" },
          },
        })),
      pushInbox: (item) =>
        set((state) => ({
          inbox: [{ id: nid(), at: Date.now(), title: item.title, text: item.text }, ...state.inbox].slice(0, 30),
        })),
    }),
    {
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
        mutedUntil: state.mutedUntil,
      }),
    },
  ),
);
