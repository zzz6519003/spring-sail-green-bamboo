import { createFileRoute } from "@tanstack/react-router";
import { HiveGame } from "@/components/hive/game";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <HiveGame />;
}
