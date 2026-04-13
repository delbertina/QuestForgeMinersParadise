import { useState } from "react";
import { GameScreen } from "./components/GameScreen";
import type { GameConfig, Level, GameResult } from "./lib/game-types";
import { LEVELS } from "./lib/game-data";
import { Hammer, Play, X } from "lucide-react";

type ScreenState = "levelSelect" | "playing";

export default function Home() {
  const [screen, setScreen] = useState<ScreenState>("levelSelect");
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null);
  const [config, setConfig] = useState<GameConfig>(LEVELS[0].rounds[0]);
  const [modalLevel, setModalLevel] = useState<Level | null>(null);
  const [currentRound, setCurrentRound] = useState(0);
  const [levelResults, setLevelResults] = useState<GameResult[]>([]);

  const openLevelModal = (level: Level) => setModalLevel(level);
  const closeLevelModal = () => setModalLevel(null);

  const startLevel = (level: Level) => {
    setSelectedLevel(level);
    setCurrentRound(0);
    setConfig(level.rounds[0]);
    setLevelResults([]);
    setScreen("playing");
    closeLevelModal();
  };

  const returnToLevelSelect = () => {
    setScreen("levelSelect");
    setModalLevel(null);
  };

  if (screen === "playing" && selectedLevel) {
    return (
      <>
        <GameScreen
          config={config}
          levelName={selectedLevel.name}
          levelDescription={selectedLevel.description}
          currentRound={currentRound + 1}
          totalRounds={selectedLevel.rounds.length}
          onOpenLevelInfo={() => openLevelModal(selectedLevel)}
          onRoundComplete={(result: GameResult) => {
            const newResults = [...levelResults, result];
            setLevelResults(newResults);
          }}
          levelResults={levelResults}
          onReturnToLevelSelect={returnToLevelSelect}
          onNextRound={currentRound < selectedLevel.rounds.length - 1 ? () => {
            setCurrentRound(currentRound + 1);
            setConfig(selectedLevel.rounds[currentRound + 1]);
          } : undefined}
        />

        {modalLevel && (
          <LevelModal
            level={modalLevel}
            onClose={closeLevelModal}
            onStart={startLevel}
            onReturnToSelect={returnToLevelSelect}
          />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background px-4 py-8 text-foreground">
      <div className="mx-auto w-full max-w-5xl space-y-8">
        <header className="rounded-3xl border border-border bg-card p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forge-ember/10 text-forge-ember">
              <Hammer className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                Level Select
              </p>
              <h1 className="text-3xl font-bold">Choose your next forge</h1>
            </div>
          </div>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Pick a predefined challenge. Each level consists of multiple rounds with varying difficulty.
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          {LEVELS.map((level) => (
            <button
              key={level.id}
              type="button"
              onClick={() => openLevelModal(level)}
              className="group rounded-3xl border border-border bg-card p-6 text-left transition hover:border-forge-ember/60 hover:bg-card-foreground/5"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">
                    Level
                  </p>
                  <h2 className="text-xl font-semibold text-foreground">
                    {level.name}
                  </h2>
                </div>
                <div className="rounded-2xl bg-forge-ember/10 p-2 text-forge-ember transition group-hover:bg-forge-ember/20">
                  <Play className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">
                {level.description}
              </p>
            </button>
          ))}
        </div>

        {modalLevel && (
          <LevelModal level={modalLevel} onClose={closeLevelModal} onStart={startLevel} />
        )}
      </div>
    </div>
  );
}

interface LevelModalProps {
  level: Level;
  onClose: () => void;
  onStart: (level: Level) => void;
  onReturnToSelect?: () => void;
}

function LevelModal({
  level,
  onClose,
  onStart,
  onReturnToSelect,
}: LevelModalProps) {
  const { name, description, summary, rounds } = level;
  const isSelectionModal = !onReturnToSelect;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-border px-6 py-5">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
              {isSelectionModal ? "Level Details" : "Current Level"}
            </p>
            <h2 className="text-2xl font-bold text-foreground">{name}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-muted-foreground transition hover:text-foreground"
            aria-label="Close level details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-6 space-y-4">
          <div className="flex flex-col gap-2 rounded-3xl border border-border bg-secondary/80 p-4">
            <p className="text-sm font-semibold text-foreground">Rounds</p>
            <p className="text-base text-muted-foreground">{rounds.length} rounds</p>
          </div>
          <div className="flex flex-col gap-2 rounded-3xl border border-border bg-secondary/80 p-4">
            <p className="text-sm font-semibold text-foreground">Challenge Summary</p>
            <p className="text-base text-muted-foreground">{summary}</p>
          </div>
        </div>

        <div className="border-t border-border px-6 py-5 sm:flex sm:items-center sm:justify-between sm:gap-3">
          <button
            type="button"
            onClick={() => onStart(level)}
            className="mb-3 w-full rounded-3xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:mb-0 sm:w-auto sm:px-8"
          >
            {isSelectionModal ? "Start Level" : "Restart Level"}
          </button>
          {onReturnToSelect && (
            <button
              type="button"
              onClick={onReturnToSelect}
              className="w-full rounded-3xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-card-foreground/5 sm:w-auto"
            >
              Choose Another Level
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
