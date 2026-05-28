import { Lock } from "lucide-react";
import { SCENES } from "../../data/scenes";
import { formatNumber } from "../../game/economy";
import type { SceneId } from "../../game/types";

interface SceneSelectorProps {
  selectedScene: SceneId;
  unlockedScenes: SceneId[];
  revenue: number;
  onSelect: (sceneId: SceneId) => void;
}

export function SceneSelector({
  selectedScene,
  unlockedScenes,
  revenue,
  onSelect,
}: SceneSelectorProps) {
  return (
    <div className="control-group">
      <div className="control-label">Weather</div>
      <div className="scene-buttons">
        {SCENES.map((scene) => {
          const unlocked = unlockedScenes.includes(scene.id);
          const affordable = revenue >= scene.unlockCost;
          const active = selectedScene === scene.id;

          return (
            <button
              key={scene.id}
              type="button"
              className={active ? "active" : ""}
              onClick={() => onSelect(scene.id)}
              title={unlocked ? scene.description : `Unlock for ${scene.unlockCost}`}
            >
              <span>{scene.buttonLabel}</span>
              {!unlocked ? (
                <span className={affordable ? "scene-cost affordable" : "scene-cost"}>
                  <Lock size={12} />
                  {formatNumber(scene.unlockCost)}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
