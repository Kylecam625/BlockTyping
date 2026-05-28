import { useEffect } from "react";
import { AppShell } from "./components/Layout/AppShell";
import { useGameStore } from "./game/store";
import { isEditableTarget } from "./game/typing";

export default function App() {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        isEditableTarget(event.target) ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }

      if (event.key.length !== 1 && event.key !== "Spacebar") {
        return;
      }

      if (event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
      }

      useGameStore.getState().handleKey(event.key);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const tick = () => useGameStore.getState().tickEconomy();
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return <AppShell />;
}
