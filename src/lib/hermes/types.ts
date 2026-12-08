import type { BodyId } from "./bodies";

export type SkillOrigin = "bundled" | "authored" | "learned";

export type Skill = {
  id: string;
  name: string;
  description: string;
  body: string;
  origin: SkillOrigin;
  version: number;
  uses: number;
  enabled: boolean;
};

export type Routine = {
  id: string;
  name: string;
  prompt: string;
  cadence: "weekday-morning" | "hourly" | "evening";
  enabled: boolean;
  lastRun: number | null;
};

export type Approval = {
  id: string;
  action: string;
  detail: string;
  skillId?: string;
  status: "pending" | "allowed" | "denied";
  createdAt: number;
};

export type ChatMessage = {
  id: string;
  role: "you" | "hermes";
  text: string;
  at: number;
};

export type LearnEvent = {
  id: string;
  at: number;
  summary: string;
};

export type Policies = {
  askSend: boolean;
  askDelete: boolean;
  askPay: boolean;
};

export type DeskThread = { id: string; from: string; subject: string; date: string };
export type DeskFile = { id: string; name: string; modified: string };

export type DeskEvent = { id: string; title: string; when: string };

export type DeskLink = {
  status: "idle" | "pending" | "live" | "down";
  address: string | null;
  threads: DeskThread[];
  files: DeskFile[];
  events: DeskEvent[];
  calendar: "live" | "empty" | "pending" | "down" | "off";
  mailVia: "gmail" | "pending" | "local" | "off";
  filesVia: "drive" | "pending" | "local" | "off";
  note: string;
  loginUrl: string | null;
};

export type OutboxItem = {
  id: string;
  to: string;
  subject: string;
  body: string;
  at: number;
};

export type HermesState = {
  soul: string;
  memory: string;
  user: string;
  skills: Skill[];
  routines: Routine[];
  approvals: Approval[];
  messages: ChatMessage[];
  learning: LearnEvent[];
  tools: Record<string, boolean>;
  policies: Policies;
  selected: BodyId | null;
  aiNote: string;
  desk: DeskLink;
  outbox: OutboxItem[];
  view: "2d" | "3d";
};
