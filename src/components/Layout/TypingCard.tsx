import { useEffect, useMemo, useState } from "react";
import { SOOTHING_SENTENCES } from "../../data/sentences";
import { useGameStore } from "../../game/store";

function visibleCharacter(char: string) {
  return char === " " ? "\u00a0" : char;
}

function sentenceTokens(sentence: string) {
  return sentence.match(/(\s+|\S+)/g) ?? [];
}

export function TypingCard() {
  const sentence = useGameStore((state) => state.currentSentence());
  const currentSentenceIndex = useGameStore((state) => state.currentSentenceIndex);
  const currentCharIndex = useGameStore((state) => state.currentCharIndex);
  const wrongPulseId = useGameStore((state) => state.wrongPulseId);
  const correctPulseId = useGameStore((state) => state.correctPulseId);
  const revealedBlockCount = useGameStore((state) => state.revealedBlockCount);
  const building = useGameStore((state) => state.currentBuilding());
  const isBuildingComplete = useGameStore((state) => state.isBuildingComplete);
  const [pulseClass, setPulseClass] = useState("");
  const tokens = useMemo(() => sentenceTokens(sentence), [sentence]);

  useEffect(() => {
    if (wrongPulseId === 0) {
      return;
    }

    setPulseClass("wrong-pulse");
    const timeout = window.setTimeout(() => setPulseClass(""), 190);
    return () => window.clearTimeout(timeout);
  }, [wrongPulseId]);

  useEffect(() => {
    if (correctPulseId === 0) {
      return;
    }

    setPulseClass("correct-pulse");
    const timeout = window.setTimeout(() => setPulseClass(""), 170);
    return () => window.clearTimeout(timeout);
  }, [correctPulseId]);

  const segments = useMemo(() => {
    const ratio =
      building.blocks.length === 0 ? 0 : revealedBlockCount / building.blocks.length;
    return Array.from({ length: 8 }, (_, index) => ratio >= (index + 1) / 8);
  }, [building.blocks.length, revealedBlockCount]);

  return (
    <div className={`typing-card ${pulseClass}`}>
      <div className="typing-card-top">
        <span>Keep Building</span>
        <span>
          Line {currentSentenceIndex + 1} of {SOOTHING_SENTENCES.length}
        </span>
      </div>

      <div className="sentence" aria-label={sentence}>
        {tokens.map((token, tokenIndex) => {
          const startIndex = tokens.slice(0, tokenIndex).join("").length;
          const isSpaceToken = /^\s+$/.test(token);

          if (isSpaceToken) {
            return token.split("").map((char, charIndex) => {
              const index = startIndex + charIndex;
              const className =
                index < currentCharIndex
                  ? "done space-char"
                  : index === currentCharIndex
                    ? "current space-char"
                    : "upcoming space-char";

              return (
                <span key={`space-${index}`} className={className}>
                  {visibleCharacter(char)}
                </span>
              );
            });
          }

          return (
            <span className="word-token" key={`${token}-${tokenIndex}`}>
              {token.split("").map((char, charIndex) => {
                const index = startIndex + charIndex;
                const className =
                  index < currentCharIndex
                    ? "done"
                    : index === currentCharIndex
                      ? "current"
                      : "upcoming";

                return (
                  <span key={`${char}-${index}`} className={className}>
                    {visibleCharacter(char)}
                  </span>
                );
              })}
            </span>
          );
        })}
      </div>

      <div className="typing-progress-row">
        <div className="typing-segments" aria-hidden="true">
          {segments.map((filled, index) => (
            <span key={index} className={filled ? "filled" : ""} />
          ))}
        </div>
        <span className="typing-count">
          {currentCharIndex} / {sentence.length}
        </span>
      </div>

      {isBuildingComplete ? (
        <div className="completion-strip">Blueprint complete. Preparing next build.</div>
      ) : null}
    </div>
  );
}
