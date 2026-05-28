import {
  ArrowRight,
  Building2,
  Coins,
  Home,
  RotateCcw,
  Shuffle,
  Users,
  Warehouse,
} from "lucide-react";
import { BUILDINGS } from "../../data/buildings";
import { formatNumber } from "../../game/economy";
import { useGameStore } from "../../game/store";
import type { TypingMode } from "../../game/types";
import { SegmentedControl } from "../Controls/SegmentedControl";
import { SceneSelector } from "../Controls/SceneSelector";
import { Toggle } from "../Controls/Toggle";
import { StatCard } from "./StatCard";

const typingOptions: { value: TypingMode; label: string }[] = [
  { value: "character", label: "Per character" },
  { value: "word", label: "Per word" },
  { value: "line", label: "Per line" },
];

export function Sidebar() {
  const building = useGameStore((state) => state.currentBuilding());
  const currentBuildingIndex = useGameStore((state) => state.currentBuildingIndex);
  const revealedBlockCount = useGameStore((state) => state.revealedBlockCount);
  const housesBuilt = useGameStore((state) => state.housesBuilt);
  const neighborhoodsBuilt = useGameStore((state) => state.neighborhoodsBuilt());
  const citiesBuilt = useGameStore((state) => state.citiesBuilt());
  const revenue = useGameStore((state) => state.revenue);
  const totalRevenueGenerated = useGameStore(
    (state) => state.totalRevenueGenerated,
  );
  const residentsHoused = useGameStore((state) => state.residentsHoused);
  const sessionStats = useGameStore((state) => state.sessionStats);
  const selectedScene = useGameStore((state) => state.selectedScene);
  const unlockedScenes = useGameStore((state) => state.unlockedScenes);
  const typingMode = useGameStore((state) => state.typingMode);
  const autoBlocks = useGameStore((state) => state.autoBlocks);
  const blocksPerAction = useGameStore((state) => state.blocksPerAction);
  const soundEnabled = useGameStore((state) => state.soundEnabled);
  const reducedMotion = useGameStore((state) => state.reducedMotion);
  const setTypingMode = useGameStore((state) => state.setTypingMode);
  const setBlocksPerAction = useGameStore((state) => state.setBlocksPerAction);
  const setAutoBlocks = useGameStore((state) => state.setAutoBlocks);
  const toggleReducedMotion = useGameStore((state) => state.toggleReducedMotion);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const selectOrBuyScene = useGameStore((state) => state.selectOrBuyScene);
  const resetProgress = useGameStore((state) => state.resetProgress);
  const nextBuild = useGameStore((state) => state.nextBuild);
  const randomBuild = useGameStore((state) => state.randomBuild);
  const progressRatio =
    building.blocks.length === 0 ? 0 : revealedBlockCount / building.blocks.length;
  const effectiveBlocksPerAction = typingMode === "character" ? 1 : blocksPerAction;

  return (
    <aside className="sidebar-panel">
      <section className="blueprint-section">
        <div className="blueprint-kicker">Blueprint</div>
        <div className="blueprint-heading-row">
          <h1>{building.name}</h1>
          <span>
            {currentBuildingIndex + 1} / {BUILDINGS.length}
          </span>
        </div>
        <p>{building.description}</p>
        <div className="building-meta">{building.style}</div>
        <div className="progress-line">
          <div className="progress-track">
            <span style={{ width: `${Math.round(progressRatio * 100)}%` }} />
          </div>
          <strong>{Math.round(progressRatio * 100)}%</strong>
        </div>
      </section>

      <section className="stats-grid" aria-label="City stats">
        <StatCard
          icon={Home}
          label="Houses Built"
          value={formatNumber(housesBuilt)}
          delta={`+${sessionStats.housesBuilt} this session`}
        />
        <StatCard
          icon={Building2}
          label="Neighborhoods"
          value={formatNumber(neighborhoodsBuilt)}
          delta="10 houses each"
        />
        <StatCard
          icon={Warehouse}
          label="Cities Built"
          value={formatNumber(citiesBuilt)}
          delta="100 houses each"
        />
        <StatCard
          icon={Coins}
          label="Revenue"
          value={formatNumber(totalRevenueGenerated)}
          delta={`+${formatNumber(sessionStats.revenueGenerated)} this session`}
          tone="gold"
        />
        <StatCard
          icon={Users}
          label="Residents"
          value={formatNumber(residentsHoused)}
          delta={`+${sessionStats.residentsHoused} this session`}
          tone="blue"
        />
      </section>

      <SegmentedControl
        label="Typing Mode"
        options={typingOptions}
        value={typingMode}
        onChange={setTypingMode}
      />

      <SceneSelector
        selectedScene={selectedScene}
        unlockedScenes={unlockedScenes}
        revenue={revenue}
        onSelect={selectOrBuyScene}
      />

      <div className="control-group">
        <div className="range-heading">
          <div className="control-label">Blocks Per Action</div>
          <Toggle
            checked={autoBlocks}
            label="Auto"
            onChange={() => setAutoBlocks(!autoBlocks)}
          />
        </div>
        <input
          className="range"
          type="range"
          min="1"
          max="12"
          value={effectiveBlocksPerAction}
          disabled={typingMode === "character" || autoBlocks}
          onChange={(event) => setBlocksPerAction(Number(event.target.value))}
        />
        <div className="range-values">
          <span>1</span>
          <span>{effectiveBlocksPerAction}</span>
          <span>12</span>
        </div>
      </div>

      <div className="toggle-row">
        <Toggle
          checked={reducedMotion}
          label="Reduced motion"
          onChange={toggleReducedMotion}
        />
        <Toggle checked={soundEnabled} label="Sound" onChange={toggleSound} />
      </div>

      <div className="sidebar-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={() => {
            if (window.confirm("Reset Block Type Builder progress?")) {
              resetProgress();
            }
          }}
        >
          <RotateCcw size={17} />
          Reset
        </button>
        <button type="button" className="secondary-button" onClick={randomBuild}>
          <Shuffle size={17} />
          Random
        </button>
        <button type="button" className="primary-button" onClick={nextBuild}>
          Next build
          <ArrowRight size={18} />
        </button>
      </div>
    </aside>
  );
}
