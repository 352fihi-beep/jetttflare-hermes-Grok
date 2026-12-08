import { allowAlways, decide } from "@/lib/secretary/act";
import { useHermes } from "@/lib/hermes/store";

export function ApprovalBar() {
  const approvals = useHermes((s) => s.approvals);
  const pending = approvals.filter((item) => item.status === "pending");
  if (pending.length === 0) return null;
  return (
    <div className="mb-2 flex flex-col gap-2">
      {pending.map((item) => (
        <div key={item.id} className="rounded-2xl bg-surface px-4 py-3">
          <p className="text-sm leading-6">{item.action === "call" ? `Call ${item.detail}?` : item.detail}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="min-h-11 rounded-full bg-primary px-4 text-sm text-bg" onClick={() => decide(item.id, "allowed")}>
              Allow
            </button>
            <button type="button" className="min-h-11 rounded-full border border-line px-4 text-sm" onClick={() => decide(item.id, "denied")}>
              Not now
            </button>
            <button type="button" className="min-h-11 rounded-full border border-line px-4 text-sm" onClick={() => allowAlways(item.id)}>
              Always
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
