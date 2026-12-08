import { useEffect } from "react";
import type { ErrorComponentProps } from "@tanstack/react-router";

const DESK_KEY = "hermes-aether-v1";
const RECOVERED = "hermes-recovered";

function forceWords() {
  try {
    const raw = localStorage.getItem(DESK_KEY);
    if (!raw) return;
    const data = JSON.parse(raw) as { state?: { view?: string } };
    if (data?.state) data.state.view = "2d";
    localStorage.setItem(DESK_KEY, JSON.stringify(data));
  } catch {
    /* the chat can still reload */
  }
}

function recoverPicture() {
  try {
    if (sessionStorage.getItem(RECOVERED) === "1") return false;
    const raw = localStorage.getItem(DESK_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw) as { state?: { view?: string } };
    if (data?.state?.view !== "3d") return false;
    sessionStorage.setItem(RECOVERED, "1");
    if (sessionStorage.getItem(RECOVERED) !== "1") return false;
    data.state.view = "2d";
    localStorage.setItem(DESK_KEY, JSON.stringify(data));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

export function AppErrorComponent({ error }: ErrorComponentProps) {
  useEffect(() => {
    recoverPicture();
  }, []);

  const detail = error instanceof Error && error.message ? error.message : "";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-bg px-6 text-center text-fg">
      <h1 className="font-sans text-xl">Hermes did not open</h1>
      <p className="max-w-md text-sm leading-6 text-muted">
        The chat is still here. Open it, and stay on words if the picture was the problem.
      </p>
      {detail ? <p className="max-w-md text-xs text-muted">{detail}</p> : null}
      <button
        type="button"
        className="min-h-11 rounded-full bg-primary px-4 text-sm text-bg"
        onClick={() => {
          forceWords();
          try {
            sessionStorage.removeItem(RECOVERED);
          } catch {
            /* reload anyway */
          }
          window.location.reload();
        }}
      >
        Open the chat
      </button>
    </main>
  );
}
