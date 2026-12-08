export type BodyId =
  | "core"
  | "memory"
  | "skills"
  | "tools"
  | "routines"
  | "approvals"
  | "gateway"
  | "learning"
  | "agents";

export type BodyDef = {
  id: BodyId;
  name: string;
  role: string;
  orbit: number;
  radius: number;
  speed: number;
  phase: number;
  rings?: boolean;
  amber?: boolean;
};

export const BODIES: BodyDef[] = [
  { id: "core", name: "Helios", role: "SOUL", orbit: 0, radius: 1.05, speed: 0.15, phase: 0, amber: true },
  { id: "memory", name: "Mneme", role: "MEMORY", orbit: 3.1, radius: 0.32, speed: 0.22, phase: 0.4 },
  { id: "skills", name: "Techne", role: "SKILLS", orbit: 4.7, radius: 0.4, speed: 0.16, phase: 1.3 },
  { id: "tools", name: "Ergon", role: "TOOLS", orbit: 6.4, radius: 0.34, speed: 0.13, phase: 2.2 },
  { id: "routines", name: "Chronos", role: "ROUTINES", orbit: 8.1, radius: 0.3, speed: 0.11, phase: 3.4 },
  { id: "approvals", name: "Aegis", role: "VAULT", orbit: 10.1, radius: 0.55, speed: 0.08, phase: 4.2, rings: true, amber: true },
  { id: "gateway", name: "Iris", role: "GATEWAY", orbit: 12.2, radius: 0.38, speed: 0.07, phase: 5.1 },
  { id: "learning", name: "Noesis", role: "LOOP", orbit: 14.2, radius: 0.36, speed: 0.055, phase: 0.9 },
  { id: "agents", name: "Pleiades", role: "CREW", orbit: 16.2, radius: 0.42, speed: 0.045, phase: 2.8 },
];

export function bodyById(id: BodyId) {
  return BODIES.find((b) => b.id === id)!;
}
