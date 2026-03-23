import React, { useState } from "react";
import { GameScreen } from "./components/GameScreen";
import type { GameConfig } from "./lib/game-types";
import { makeRandomConfig, DEFAULT_TOOLS, makeRandomTargetValue } from "./lib/game-config";
import { Hammer, X, Play } from "lucide-react";

type SetupState = "setup" | "playing";

export default function Home() {
  const [screen, setScreen] = useState<SetupState>("setup");
  const [config, setConfig] = useState<GameConfig>(() => makeRandomConfig());
  const [showSetup, setShowSetup] = useState(false);

  const [targetValue, setTargetValue] = useState(config.targetValue);
  const [timeLimit, setTimeLimit] = useState<number | null>(30);
  const [parMoves, setParMoves] = useState<number | null>(5);
  const [useSequence, setUseSequence] = useState(false);
  const [seqInput, setSeqInput] = useState("+4,+4,+2");

  const startGame = () => {
    let requiredSeq: number[] | null = null;
    if (useSequence && seqInput.trim()) {
      requiredSeq = seqInput
        .split(",")
        .map((s) => parseInt(s.trim(), 10))
        .filter((n) => !isNaN(n));
      if (requiredSeq.length === 0) requiredSeq = null;
    }
    const newConfig: GameConfig = {
      targetValue,
      startValue: 0,
      tools: DEFAULT_TOOLS,
      timeLimit,
      parMoves,
      requiredSequence: requiredSeq,
    };
    setConfig(newConfig);
    setScreen("playing");
    setShowSetup(false);
  };

  const handleNewGame = (cfg?: GameConfig) => {
    if (cfg) {
      // Keep all settings but generate new target
      const newConfigWithNewTarget: GameConfig = {
        ...cfg,
        targetValue: makeRandomTargetValue(),
      };
      setConfig(newConfigWithNewTarget);
    }
  };

  if (screen === "playing") {
    return (
      <>
        <GameScreen config={config} onNewGame={handleNewGame} onOpenSetup={() => setShowSetup(true)} />

        {showSetup && (
          <SetupModal
            targetValue={targetValue}
            setTargetValue={setTargetValue}
            timeLimit={timeLimit}
            setTimeLimit={setTimeLimit}
            parMoves={parMoves}
            setParMoves={setParMoves}
            useSequence={useSequence}
            setUseSequence={setUseSequence}
            seqInput={seqInput}
            setSeqInput={setSeqInput}
            onClose={() => setShowSetup(false)}
            onStart={startGame}
            mode="settings"
          />
        )}
      </>
    );
  }

  return (
    <SetupModal
      targetValue={targetValue}
      setTargetValue={setTargetValue}
      timeLimit={timeLimit}
      setTimeLimit={setTimeLimit}
      parMoves={parMoves}
      setParMoves={setParMoves}
      useSequence={useSequence}
      setUseSequence={setUseSequence}
      seqInput={seqInput}
      setSeqInput={setSeqInput}
      onClose={() => {}}
      onStart={startGame}
      mode="splash"
    />
  );
}

// ── Setup modal ─────────────────────────────────────────────────────────────

interface SetupModalProps {
  targetValue: number;
  setTargetValue: (v: number) => void;
  timeLimit: number | null;
  setTimeLimit: (v: number | null) => void;
  parMoves: number | null;
  setParMoves: (v: number | null) => void;
  useSequence: boolean;
  setUseSequence: (v: boolean) => void;
  seqInput: string;
  setSeqInput: (v: string) => void;
  onClose: () => void;
  onStart: () => void;
  mode: "splash" | "settings";
}

function SetupModal({
  targetValue,
  setTargetValue,
  timeLimit,
  setTimeLimit,
  parMoves,
  setParMoves,
  useSequence,
  setUseSequence,
  seqInput,
  setSeqInput,
  onClose,
  onStart,
  mode,
}: SetupModalProps) {
  const isSplash = mode === "splash";

  const inner = (
    <div className="w-full max-w-sm rounded-lg border border-border bg-card text-card-foreground shadow-xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
        <Hammer className="w-5 h-5 text-forge-ember shrink-0" />
        <div className="flex-1 min-w-0">
          <h1 className="font-sans font-bold text-lg text-foreground">
            {isSplash ? "The Forge" : "Settings"}
          </h1>
          {isSplash && (
            <p className="text-xs text-muted-foreground">
              Forge the perfect number. Use your tools wisely.
            </p>
          )}
        </div>
        {!isSplash && (
          <button
            onClick={onClose}
            className="p-1 rounded text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Form */}
      <div className="px-5 py-4 flex flex-col gap-4 overflow-y-auto">
        <SettingRow label="Target Value" hint="The number you need to reach">
          <input
            type="number"
            value={targetValue}
            onChange={(e) => setTargetValue(Number(e.target.value))}
            className="w-24 bg-input border border-border rounded px-3 py-1.5 text-sm font-mono text-foreground text-right focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </SettingRow>

        <SettingRow
          label="Heat Timer"
          hint="Metal cools and becomes unworkable"
        >
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="useTime"
              checked={timeLimit !== null}
              onChange={(e) => setTimeLimit(e.target.checked ? 30 : null)}
              className="w-4 h-4 rounded"
            />
            {timeLimit !== null && (
              <>
                <input
                  type="number"
                  value={timeLimit}
                  min={5}
                  max={300}
                  onChange={(e) => setTimeLimit(Number(e.target.value))}
                  className="w-20 bg-input border border-border rounded px-2 py-1 text-sm font-mono text-foreground text-right focus:outline-none focus:ring-1 focus:ring-ring"
                />
                <span className="text-xs text-muted-foreground">sec</span>
              </>
            )}
          </div>
        </SettingRow>

        <SettingRow label="Par Moves" hint="Target number of strikes">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="usePar"
              checked={parMoves !== null}
              onChange={(e) => setParMoves(e.target.checked ? 5 : null)}
              className="w-4 h-4 rounded"
            />
            {parMoves !== null && (
              <input
                type="number"
                value={parMoves}
                min={1}
                max={50}
                onChange={(e) => setParMoves(Number(e.target.value))}
                className="w-20 bg-input border border-border rounded px-2 py-1 text-sm font-mono text-foreground text-right focus:outline-none focus:ring-1 focus:ring-ring"
              />
            )}
          </div>
        </SettingRow>

        <SettingRow
          label="Required Finish"
          hint="Last N moves must match a sequence"
        >
          <input
            type="checkbox"
            id="useSeq"
            checked={useSequence}
            onChange={(e) => setUseSequence(e.target.checked)}
            className="w-4 h-4 rounded"
          />
        </SettingRow>

        {useSequence && (
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">
              Sequence — comma-separated values, e.g. +4,+2,-1
            </label>
            <input
              type="text"
              value={seqInput}
              onChange={(e) => setSeqInput(e.target.value)}
              placeholder="+4,+4,+2"
              className="w-full bg-input border border-border rounded px-3 py-1.5 text-sm font-mono text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
            <p className="text-[10px] text-muted-foreground">
              Your final moves must match these tool values in order.
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-border">
        <button
          onClick={onStart}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-6 rounded bg-primary text-primary-foreground font-sans font-bold text-sm tracking-wide transition-colors hover:opacity-90 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Play className="w-4 h-4" />
          {isSplash ? "Start Forging" : "Apply & Restart"}
        </button>
      </div>
    </div>
  );

  if (isSplash) {
    return (
      <div className="fixed inset-0 flex items-center justify-center p-4 bg-background">
        {inner}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      {inner}
    </div>
  );
}

// ── Helper ───────────────────────────────────────────────────────────────────

function SettingRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex flex-col min-w-0">
        <span className="text-sm font-sans font-semibold text-foreground">
          {label}
        </span>
        {hint && (
          <span className="text-[10px] text-muted-foreground">{hint}</span>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}
