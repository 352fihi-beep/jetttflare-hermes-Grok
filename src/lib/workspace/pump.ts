import { askHermes } from "@/lib/hermes/ask";
import { useHermes } from "@/lib/hermes/store";
import { localBrief, nextSlot } from "./engine";
import { useWorkspace } from "./store";

function finish(id: string, name: string, text: string, speak: boolean) {
  const routine = useHermes.getState().routines.find((item) => item.id === id);
  if (!routine) return;
  useHermes.setState((state) => ({
    routines: state.routines.map((item) => (item.id === id ? { ...item, lastRun: Date.now() } : item)),
  }));
  useWorkspace.getState().markRun(id, text, nextSlot(routine.cadence));
  useWorkspace.getState().pushInbox({ title: name, text });
  if (speak && !useWorkspace.getState().isMuted()) {
    useHermes.getState().say("hermes", `${name}\n${text}`);
  }
}

export function pumpRoutines() {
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
    finish(
      routine.id,
      routine.name,
      `${localBrief()}\n\nDue: ${routine.name}. This page noticed the timer. I did not spend a model call. Press Run if you want one.`,
      true,
    );
  }
}

export async function runRoutineNow(id: string) {
  const routine = useHermes.getState().routines.find((item) => item.id === id);
  if (!routine) return "I don't have that routine.";
  const context = localBrief();
  let text = context;
  if (routine.id !== "brief") {
    try {
      const res = await askHermes({ data: { prompt: routine.prompt, context } });
      text = res.ok ? res.text : `${context}\n\nNo model reply (${res.error}). Nothing was sent.`;
    } catch {
      text = `${context}\n\nNo model reply. Nothing was sent.`;
    }
  }
  finish(routine.id, routine.name, text, true);
  return text;
}
