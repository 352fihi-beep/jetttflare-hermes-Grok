import { useHermes } from "@/lib/hermes/store";
import { useWorkspace, type RailId } from "@/lib/workspace/store";

const MODES: { id: RailId; label: string }[] = [
  { id: "chats", label: "Chat" },
  { id: "day", label: "Look up" },
  { id: "agents", label: "Make" },
  { id: "routines", label: "Later" },
];

export function ModeBar({ more, setMore }: { more: boolean; setMore: (value: boolean) => void }) {
  const rail = useWorkspace((s) => s.rail);
  const setRail = useWorkspace((s) => s.setRail);
  const setLayout = useWorkspace((s) => s.setLayout);
  const view = useHermes((s) => s.view);
  const setView = useHermes((s) => s.setView);
  return (
    <div className="flex gap-2 overflow-x-auto border-b border-line px-3 py-2 pr-28">
      {MODES.map((mode) => (
        <button
          key={mode.id}
          type="button"
          className={`min-h-11 shrink-0 rounded-full px-4 text-sm ${rail === mode.id ? "bg-primary text-bg" : "bg-surface text-fg"}`}
          onClick={() => {
            setMore(false);
            setLayout("focus");
            setRail(mode.id);
          }}
        >
          {mode.label}
        </button>
      ))}
      <button type="button" className={`min-h-11 shrink-0 rounded-full px-4 text-sm ${view === "2d" ? "bg-primary text-bg" : "bg-surface"}`} onClick={() => setView("2d")}>
        Words
      </button>
      <button type="button" className={`min-h-11 shrink-0 rounded-full px-4 text-sm ${view === "3d" ? "bg-primary text-bg" : "bg-surface"}`} onClick={() => setView("3d")}>
        Scene
      </button>
      <button type="button" className={`min-h-11 shrink-0 rounded-full px-4 text-sm ${more ? "bg-primary text-bg" : "text-muted"}`} onClick={() => setMore(!more)}>
        More
      </button>
    </div>
  );
}
