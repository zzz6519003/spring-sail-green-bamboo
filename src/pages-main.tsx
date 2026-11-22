import { createRoot } from "react-dom/client";
import { HiveGame } from "@/components/hive/game";
import "./styles.css";

const root = document.getElementById("root");
if (root) createRoot(root).render(<HiveGame />);
