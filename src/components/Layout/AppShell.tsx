import { Box, Expand } from "lucide-react";
import { useRef } from "react";
import { BuilderCanvas } from "../../three/BuilderCanvas";
import { TypingCard } from "./TypingCard";
import { Sidebar } from "./Sidebar";

export function AppShell() {
  const shellRef = useRef<HTMLDivElement>(null);

  const enterFullscreen = async () => {
    const target = shellRef.current;

    if (!target || !document.fullscreenEnabled) {
      return;
    }

    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }

    await target.requestFullscreen();
  };

  return (
    <main className="app-shell" ref={shellRef}>
      <section className="playfield-panel" aria-label="Block Type Builder scene">
        <div className="scene-header">
          <div className="brand-lockup">
            <span className="brand-cube" aria-hidden="true">
              <Box size={28} />
            </span>
            <span>Block Type Builder</span>
          </div>
          <button
            type="button"
            className="fullscreen-button"
            onClick={enterFullscreen}
          >
            <Expand size={18} />
            Full screen
          </button>
        </div>
        <div className="canvas-stage">
          <BuilderCanvas />
          <TypingCard />
        </div>
      </section>
      <Sidebar />
    </main>
  );
}
