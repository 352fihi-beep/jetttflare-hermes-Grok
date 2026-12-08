import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/hud/Shell";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <main className="h-dvh">
      <Shell />
    </main>
  );
}
