import { create } from "zustand";
import { modelStatus } from "@/lib/hermes/models";

export type AnswerRoute = "unknown" | "grok" | "device";

type RouteState = {
  route: AnswerRoute;
  loaded: boolean;
  load: () => Promise<void>;
};

let inflight: Promise<void> | null = null;

export const useRoute = create<RouteState>((set, get) => ({
  route: "unknown",
  loaded: false,
  load: async () => {
    if (get().loaded) return;
    if (!inflight) {
      inflight = modelStatus()
        .then((res) => set({ route: res.grok ? "grok" : "device", loaded: true }))
        .catch(() => set({ route: "device", loaded: true }))
        .finally(() => {
          inflight = null;
        });
    }
    await inflight;
  },
}));

export function routeShort(route: AnswerRoute) {
  if (route === "grok") return "Answers: Grok, then this device";
  if (route === "device") return "Answers: this device";
  return "Answers: checking";
}

export function routeLine(route: AnswerRoute) {
  if (route === "grok") return "Grok is on for this desk. If it is quiet, the answer is written here instead. No key is typed into the browser.";
  if (route === "device") return "No model key on this desk. Answers are written here. Nothing is stored to unlock another model.";
  return "Checking where answers come from. No key is typed into the browser.";
}
