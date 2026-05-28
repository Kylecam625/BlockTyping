import { create } from "zustand";
import { persist } from "zustand/middleware";
import { soundManager } from "../audio/SoundManager";
import { BUILDINGS } from "../data/buildings";
import { SCENES } from "../data/scenes";
import { SOOTHING_SENTENCES } from "../data/sentences";
import { SAVE_KEY, SAVE_VERSION } from "../utils/localStorage";
import { clamp } from "../utils/math";
import {
  computeCities,
  computeNeighborhoods,
} from "./economy";
import { isWordBoundary, keyMatchesExpected } from "./typing";
import type {
  BuildingBlueprint,
  RevealEvent,
  SceneId,
  TypingMode,
} from "./types";

interface SessionStats {
  housesBuilt: number;
  revenueGenerated: number;
  residentsHoused: number;
}

interface GameState {
  saveVersion: number;
  currentBuildingIndex: number;
  currentSentenceIndex: number;
  currentCharIndex: number;
  revealedBlockCount: number;
  activeReveals: RevealEvent[];
  revealEventId: number;
  wrongPulseId: number;
  correctPulseId: number;
  completionPulseId: number;
  isBuildingComplete: boolean;
  housesBuilt: number;
  revenue: number;
  totalRevenueGenerated: number;
  residentsHoused: number;
  completedBuildingCounts: Record<string, number>;
  unlockedScenes: SceneId[];
  selectedScene: SceneId;
  soundEnabled: boolean;
  reducedMotion: boolean;
  typingMode: TypingMode;
  autoBlocks: boolean;
  blocksPerAction: number;
  lastRevenueTick: number;
  sessionStats: SessionStats;
  currentBuilding: () => BuildingBlueprint;
  currentSentence: () => string;
  progressRatio: () => number;
  revenuePerSecond: () => number;
  neighborhoodsBuilt: () => number;
  citiesBuilt: () => number;
  handleKey: (key: string) => void;
  clearRevealEvent: (id: number) => void;
  tickEconomy: () => void;
  setTypingMode: (mode: TypingMode) => void;
  setBlocksPerAction: (blocks: number) => void;
  setAutoBlocks: (enabled: boolean) => void;
  toggleReducedMotion: () => void;
  toggleSound: () => void;
  selectOrBuyScene: (sceneId: SceneId) => void;
  resetProgress: () => void;
  nextBuild: () => void;
  randomBuild: () => void;
  playButton: () => void;
}

const initialSessionStats: SessionStats = {
  housesBuilt: 0,
  revenueGenerated: 0,
  residentsHoused: 0,
};

function now() {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function wallClockNow() {
  return Date.now();
}

function cleanTransientState(): Pick<
  GameState,
  | "activeReveals"
  | "revealEventId"
  | "wrongPulseId"
  | "correctPulseId"
  | "completionPulseId"
  | "isBuildingComplete"
> {
  return {
    activeReveals: [],
    revealEventId: 0,
    wrongPulseId: 0,
    correctPulseId: 0,
    completionPulseId: 0,
    isBuildingComplete: false,
  };
}

function revealAmountForMode(state: GameState, nextIndex: number): number {
  const currentSentence = state.currentSentence();

  if (state.typingMode === "character") {
    return 1;
  }

  if (state.typingMode === "word" && !isWordBoundary(currentSentence, nextIndex)) {
    return 0;
  }

  if (state.typingMode === "line" && nextIndex < currentSentence.length) {
    return 0;
  }

  if (state.autoBlocks) {
    const remaining =
      state.currentBuilding().blocks.length - state.revealedBlockCount;
    const batchSize = state.typingMode === "line" ? 16 : 6;
    return clamp(Math.ceil(remaining / batchSize), 1, 12);
  }

  return state.blocksPerAction;
}

function trimRevealEvents(events: RevealEvent[]): RevealEvent[] {
  return events.slice(-48);
}

function scheduleRevealCleanup(id: number) {
  window.setTimeout(() => {
    useGameStore.getState().clearRevealEvent(id);
  }, 520);
}

function scheduleNextBuild(buildingIndex: number, pulseId: number) {
  window.setTimeout(() => {
    const state = useGameStore.getState();
    if (
      state.currentBuildingIndex === buildingIndex &&
      state.completionPulseId === pulseId &&
      state.isBuildingComplete
    ) {
      state.nextBuild();
    }
  }, 1600);
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      saveVersion: SAVE_VERSION,
      currentBuildingIndex: 0,
      currentSentenceIndex: 0,
      currentCharIndex: 0,
      revealedBlockCount: 0,
      ...cleanTransientState(),
      housesBuilt: 0,
      revenue: 0,
      totalRevenueGenerated: 0,
      residentsHoused: 0,
      completedBuildingCounts: {},
      unlockedScenes: ["sunset"],
      selectedScene: "sunset",
      soundEnabled: true,
      reducedMotion: false,
      typingMode: "character",
      autoBlocks: true,
      blocksPerAction: 1,
      lastRevenueTick: wallClockNow(),
      sessionStats: initialSessionStats,

      currentBuilding: () => BUILDINGS[get().currentBuildingIndex],
      currentSentence: () => SOOTHING_SENTENCES[get().currentSentenceIndex],
      progressRatio: () => {
        const building = get().currentBuilding();
        return building.blocks.length === 0
          ? 0
          : get().revealedBlockCount / building.blocks.length;
      },
      revenuePerSecond: () => {
        const counts = get().completedBuildingCounts;
        return BUILDINGS.reduce((sum, building) => {
          return sum + (counts[building.id] ?? 0) * building.revenuePerSecond;
        }, 0);
      },
      neighborhoodsBuilt: () => computeNeighborhoods(get().housesBuilt),
      citiesBuilt: () => computeCities(get().housesBuilt),

      handleKey: (key) => {
        const state = get();

        if (state.isBuildingComplete) {
          return;
        }

        const sentence = state.currentSentence();
        const expected = sentence[state.currentCharIndex];

        if (!expected || !keyMatchesExpected(key, expected)) {
          soundManager.setEnabled(state.soundEnabled);
          soundManager.play("wrong");
          set({ wrongPulseId: state.wrongPulseId + 1 });
          return;
        }

        const nextCharIndex = state.currentCharIndex + 1;
        const building = state.currentBuilding();
        const revealAmount = revealAmountForMode(state, nextCharIndex);
        const remainingBlocks = building.blocks.length - state.revealedBlockCount;
        const actualRevealAmount = clamp(revealAmount, 0, remainingBlocks);
        const nextRevealEventId = state.revealEventId + actualRevealAmount;
        const startEventId = state.revealEventId + 1;
        const createdAt = now();
        const newEvents: RevealEvent[] = Array.from(
          { length: actualRevealAmount },
          (_, index) => ({
            id: startEventId + index,
            blockIndex: state.revealedBlockCount + index,
            createdAt: createdAt + index * 36,
          }),
        );

        newEvents.forEach((event) => scheduleRevealCleanup(event.id));

        const sentenceComplete = nextCharIndex >= sentence.length;
        const nextSentenceIndex = sentenceComplete
          ? (state.currentSentenceIndex + 1) % SOOTHING_SENTENCES.length
          : state.currentSentenceIndex;
        const wordComplete = isWordBoundary(sentence, nextCharIndex);
        const nextRevealedBlockCount =
          state.revealedBlockCount + actualRevealAmount;
        const buildingComplete =
          nextRevealedBlockCount >= building.blocks.length && remainingBlocks > 0;

        soundManager.setEnabled(state.soundEnabled);
        soundManager.play("correct");
        if (actualRevealAmount > 0) {
          soundManager.play("block");
        }
        if (sentenceComplete) {
          soundManager.play("sentence");
        } else if (wordComplete) {
          soundManager.play("word");
        }

        set((current) => ({
          currentCharIndex: sentenceComplete ? 0 : nextCharIndex,
          currentSentenceIndex: nextSentenceIndex,
          revealedBlockCount: nextRevealedBlockCount,
          activeReveals: trimRevealEvents([
            ...current.activeReveals,
            ...newEvents,
          ]),
          revealEventId: nextRevealEventId,
          correctPulseId: current.correctPulseId + 1,
          ...(buildingComplete
            ? {
                isBuildingComplete: true,
                completionPulseId: current.completionPulseId + 1,
                housesBuilt: current.housesBuilt + 1,
                residentsHoused:
                  current.residentsHoused + building.residentCount,
                completedBuildingCounts: {
                  ...current.completedBuildingCounts,
                  [building.id]:
                    (current.completedBuildingCounts[building.id] ?? 0) + 1,
                },
                sessionStats: {
                  ...current.sessionStats,
                  housesBuilt: current.sessionStats.housesBuilt + 1,
                  residentsHoused:
                    current.sessionStats.residentsHoused +
                    building.residentCount,
                },
              }
            : {}),
        }));

        if (buildingComplete) {
          const updated = get();
          soundManager.play("complete");
          scheduleNextBuild(updated.currentBuildingIndex, updated.completionPulseId);
        }
      },

      clearRevealEvent: (id) => {
        set((state) => ({
          activeReveals: state.activeReveals.filter((event) => event.id !== id),
        }));
      },

      tickEconomy: () => {
        const state = get();
        const currentTime = wallClockNow();
        const elapsedSeconds = Math.max(
          0,
          (currentTime - state.lastRevenueTick) / 1000,
        );
        const perSecond = state.revenuePerSecond();
        const earned = elapsedSeconds * perSecond;

        if (earned <= 0.001) {
          set({ lastRevenueTick: currentTime });
          return;
        }

        set((current) => ({
          revenue: current.revenue + earned,
          totalRevenueGenerated: current.totalRevenueGenerated + earned,
          lastRevenueTick: currentTime,
          sessionStats: {
            ...current.sessionStats,
            revenueGenerated: current.sessionStats.revenueGenerated + earned,
          },
        }));
      },

      setTypingMode: (typingMode) => {
        soundManager.setEnabled(get().soundEnabled);
        soundManager.play("button");
        set({
          typingMode,
          blocksPerAction: typingMode === "character" ? 1 : get().blocksPerAction,
        });
      },

      setBlocksPerAction: (blocks) => {
        set({
          blocksPerAction:
            get().typingMode === "character" ? 1 : clamp(Math.round(blocks), 1, 12),
        });
      },

      setAutoBlocks: (enabled) => {
        soundManager.setEnabled(get().soundEnabled);
        soundManager.play("button");
        set({ autoBlocks: enabled });
      },

      toggleReducedMotion: () => {
        soundManager.setEnabled(get().soundEnabled);
        soundManager.play("button");
        set((state) => ({ reducedMotion: !state.reducedMotion }));
      },

      toggleSound: () => {
        set((state) => {
          const enabled = !state.soundEnabled;
          soundManager.setEnabled(enabled);
          if (enabled) {
            soundManager.play("button");
          }
          return { soundEnabled: enabled };
        });
      },

      selectOrBuyScene: (sceneId) => {
        const state = get();
        const scene = SCENES.find((item) => item.id === sceneId);
        if (!scene) {
          return;
        }

        const isUnlocked = state.unlockedScenes.includes(sceneId);
        if (isUnlocked) {
          soundManager.setEnabled(state.soundEnabled);
          soundManager.play("button");
          set({ selectedScene: sceneId });
          return;
        }

        if (state.revenue < scene.unlockCost) {
          soundManager.setEnabled(state.soundEnabled);
          soundManager.play("wrong");
          set({ wrongPulseId: state.wrongPulseId + 1 });
          return;
        }

        soundManager.setEnabled(state.soundEnabled);
        soundManager.play("purchase");
        set((current) => ({
          revenue: current.revenue - scene.unlockCost,
          unlockedScenes: [...current.unlockedScenes, sceneId],
          selectedScene: sceneId,
        }));
      },

      resetProgress: () => {
        soundManager.setEnabled(get().soundEnabled);
        soundManager.play("button");
        set({
          saveVersion: SAVE_VERSION,
          currentBuildingIndex: 0,
          currentSentenceIndex: 0,
          currentCharIndex: 0,
          revealedBlockCount: 0,
          ...cleanTransientState(),
          housesBuilt: 0,
          revenue: 0,
          totalRevenueGenerated: 0,
          residentsHoused: 0,
          completedBuildingCounts: {},
          unlockedScenes: ["sunset"],
          selectedScene: "sunset",
          lastRevenueTick: wallClockNow(),
          sessionStats: initialSessionStats,
        });
      },

      nextBuild: () => {
        const state = get();
        soundManager.setEnabled(state.soundEnabled);
        soundManager.play("button");
        set({
          currentBuildingIndex:
            (state.currentBuildingIndex + 1) % BUILDINGS.length,
          revealedBlockCount: 0,
          ...cleanTransientState(),
        });
      },

      randomBuild: () => {
        const state = get();
        let nextIndex = Math.floor(Math.random() * BUILDINGS.length);

        if (BUILDINGS.length > 1 && nextIndex === state.currentBuildingIndex) {
          nextIndex = (nextIndex + 1) % BUILDINGS.length;
        }

        soundManager.setEnabled(state.soundEnabled);
        soundManager.play("button");
        set({
          currentBuildingIndex: nextIndex,
          revealedBlockCount: 0,
          ...cleanTransientState(),
        });
      },

      playButton: () => {
        soundManager.setEnabled(get().soundEnabled);
        soundManager.play("button");
      },
    }),
    {
      name: SAVE_KEY,
      version: SAVE_VERSION,
      partialize: (state) => ({
        saveVersion: state.saveVersion,
        currentBuildingIndex: state.currentBuildingIndex,
        currentSentenceIndex: state.currentSentenceIndex,
        currentCharIndex: state.currentCharIndex,
        revealedBlockCount: state.revealedBlockCount,
        housesBuilt: state.housesBuilt,
        revenue: state.revenue,
        totalRevenueGenerated: state.totalRevenueGenerated,
        residentsHoused: state.residentsHoused,
        completedBuildingCounts: state.completedBuildingCounts,
        unlockedScenes: state.unlockedScenes,
        selectedScene: state.selectedScene,
        soundEnabled: state.soundEnabled,
        reducedMotion: state.reducedMotion,
        typingMode: state.typingMode,
        autoBlocks: state.autoBlocks,
        blocksPerAction: state.blocksPerAction,
        lastRevenueTick: state.lastRevenueTick,
      }),
    },
  ),
);
