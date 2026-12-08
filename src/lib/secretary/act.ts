import { useHermes } from "@/lib/hermes/store";
import { useSecretary } from "./store";

function speak(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const line = new SpeechSynthesisUtterance(text);
  line.lang = "en-US";
  window.speechSynthesis.speak(line);
}

export function decide(id: string, status: "allowed" | "denied") {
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
  else {
    useSecretary.setState((state) => ({
      audit: [
        { id: Math.random().toString(36).slice(2, 10), at: Date.now(), text: `Denied ${found.detail}.` },
        ...state.audit,
      ].slice(0, 40),
    }));
  }
}

export function allowAlways(id: string) {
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