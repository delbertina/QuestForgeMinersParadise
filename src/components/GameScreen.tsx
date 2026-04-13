import { useCallback, useEffect, useRef, useState } from "react";
import type {
  GameConfig,
  GameState,
  ActionRecord,
  GameResult,
} from "../lib/game-types";
import { NumberLine } from "./NumberLine.tsx";
import { ToolButton } from "./ToolButton.tsx";
import { HeatTimer } from "./HeatTimer.tsx";
import { ActionLog } from "./ActionLog.tsx";
import { SequenceIndicator } from "./SequenceIndicator.tsx";
import { ScoreModal } from "./ScoreModal.tsx";
import { cn } from "../lib/utils";
import { Hammer, Settings, Target } from "lucide-react";

interface GameScreenProps {
  config: GameConfig;
  levelName: string;
  levelDescription: string;
  currentRound: number;
  totalRounds: number;
  onOpenLevelInfo: () => void;
  onRoundComplete: (result: GameResult) => void;
  levelResults: GameResult[];
  onReturnToLevelSelect: () => void;
  onNextRound?: () => void;
}

function buildInitialState(config: GameConfig): GameState {
  return {
    currentValue: config.startValue,
    actions: [],
    timeRemaining: config.timeLimit,
    isComplete: false,
    isFailed: false,
    failReason: null,
    startedAt: Date.now(),
  };
}

export function GameScreen({
  config,
  levelName,
  levelDescription,
  currentRound,
  totalRounds,
  onOpenLevelInfo,
  onRoundComplete,
  levelResults,
  onReturnToLevelSelect,
  onNextRound,
}: GameScreenProps) {
  const [state, setState] = useState<GameState>(() =>
    buildInitialState(config),
  );
  const [lastDelta, setLastDelta] = useState<number>(0);
  const [result, setResult] = useState<GameResult | null>(null);
  const [lastUsedToolId, setLastUsedToolId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    startTimeRef.current = Date.now();
  }, [config]);

  useEffect(() => {
    setState(buildInitialState(config));
    setLastDelta(0);
    setLastUsedToolId(null);
  }, [config]);

  const checkWinCondition = useCallback(
    (currentValue: number, actions: ActionRecord[]): boolean => {
      if (currentValue !== config.targetValue) return false;
      if (!config.requiredSequence || config.requiredSequence.length === 0)
        return true;
      const seqLen = config.requiredSequence.length;
      const lastN = actions.slice(-seqLen);
      if (lastN.length < seqLen) return false;
      return lastN.every((a, i) => a.value === config.requiredSequence![i]);
    },
    [config],
  );

  useEffect(() => {
    if (!config.timeLimit) return;
    if (state.isComplete || state.isFailed) return;
    if (result) return;

    timerRef.current = setInterval(() => {
      setState((prev) => {
        if (prev.timeRemaining === null) return prev;
        const next = prev.timeRemaining - 0.1;
        if (next <= 0) {
          clearInterval(timerRef.current!);
          const timeTaken = (Date.now() - startTimeRef.current) / 1000;
          const result = {
            won: false,
            moves: prev.actions.length,
            par: config.parMoves,
            timeTaken,
            underPar: false,
            sequenceMet: false,
          };
          onRoundComplete(result);
          setResult(result);
          return {
            ...prev,
            timeRemaining: 0,
            isFailed: true,
            failReason: "time",
          };
        }
        return { ...prev, timeRemaining: next };
      });
    }, 100);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.isComplete, state.isFailed, config.timeLimit, config.parMoves, result]);

  const handleToolClick = useCallback(
    (tool: (typeof config.tools)[0]) => {
      if (state.isComplete || state.isFailed) return;
      const newValue = state.currentValue + tool.value;
      const newAction: ActionRecord = {
        toolId: tool.id,
        toolLabel: tool.label,
        value: tool.value,
        resultValue: newValue,
        timestamp: Date.now(),
      };
      const newActions = [...state.actions, newAction];

      setLastDelta(tool.value);
      setLastUsedToolId(tool.id);

      const won = checkWinCondition(newValue, newActions);

      if (won) {
        if (timerRef.current) clearInterval(timerRef.current);
        const timeTaken = (Date.now() - startTimeRef.current) / 1000;
        const moves = newActions.length;
        const result = {
          won: true,
          moves,
          par: config.parMoves,
          timeTaken,
          underPar: config.parMoves !== null ? moves <= config.parMoves : false,
          sequenceMet: true,
        };
        onRoundComplete(result);
        setResult(result);
        setState((prev) => ({
          ...prev,
          currentValue: newValue,
          actions: newActions,
          isComplete: true,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          currentValue: newValue,
          actions: newActions,
        }));
      }
    },
    [state, config, checkWinCondition],
  );

  const handlePlayAgain = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    startTimeRef.current = Date.now();
    setState(buildInitialState(config));
    setResult(null);
    setLastDelta(0);
    setLastUsedToolId(null);
  }, [config]);

  const isDisabled = state.isComplete || state.isFailed;
  const seqLen = config.requiredSequence?.length ?? 0;

  return (
    <div className="flex flex-col h-svh max-h-svh overflow-hidden bg-background">
      {/* ── HEADER ── */}
      <header className="flex items-center justify-between px-3 py-2 border-b border-border bg-card shrink-0 gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Hammer className="w-4 h-4 text-forge-ember shrink-0" />
          <div className="min-w-0">
            <p className="font-sans font-bold text-sm tracking-wider text-foreground truncate">
              Quest Forge: Miner's Paradise
            </p>
            <p className="truncate text-xs text-muted-foreground">{levelName}</p>
            <p className="text-[10px] leading-4 text-muted-foreground mt-0.5">
              {levelDescription}
            </p>
            <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
              Round {currentRound} of {totalRounds}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Target className="w-3.5 h-3.5 text-forge-target" />
          <span className="font-mono text-xs text-muted-foreground">
            Target
          </span>
          <span className="font-mono font-bold text-base text-forge-target">
            {config.targetValue}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0 font-mono text-sm">
          <button
            onClick={() => onOpenLevelInfo()}
            className="p-1.5 rounded border border-border bg-card text-muted-foreground hover:text-foreground hover:border-border/80 transition-colors"
            aria-label="Level info"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ── BODY: stacks on mobile, side-by-side on desktop ── */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* ── MAIN COLUMN ── */}
        <div className="flex flex-col flex-1 min-w-0 min-h-0 overflow-y-auto">
          {/* Current value + Number line */}
          <div className="px-3 pt-3 pb-2 shrink-0">
            {/* Current value */}
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-[10px] font-sans uppercase tracking-widest text-muted-foreground">
                Current
              </span>
              <span
                className="font-mono font-bold text-3xl leading-none"
                style={{
                  color:
                    state.currentValue === config.targetValue
                      ? "var(--color-forge-target)"
                      : "var(--color-forge-hot)",
                }}
              >
                {state.currentValue}
              </span>
              {lastDelta !== 0 && (
                <span
                  className={cn(
                    "font-mono text-sm",
                    lastDelta > 0 ? "text-forge-hot" : "text-forge-cool",
                  )}
                >
                  ({lastDelta > 0 ? "+" : ""}
                  {lastDelta})
                </span>
              )}
            </div>

            {/* Number line */}
            <NumberLine
              current={state.currentValue}
              target={config.targetValue}
              start={config.startValue}
              lastDelta={lastDelta}
            />
          </div>

          {/* Heat timer */}
          {config.timeLimit !== null && state.timeRemaining !== null && (
            <div className="px-3 pb-2 shrink-0">
              <div className="border border-border rounded-md p-3 bg-card">
                <HeatTimer
                  timeRemaining={state.timeRemaining}
                  totalTime={config.timeLimit}
                />
              </div>
            </div>
          )}

          {/* Sequence indicator */}
          {config.requiredSequence && config.requiredSequence.length > 0 && (
            <div className="px-3 pb-2 shrink-0">
              <div className="border border-border rounded-md p-3 bg-card">
                <SequenceIndicator
                  requiredSequence={config.requiredSequence}
                  actions={state.actions}
                />
              </div>
            </div>
          )}

          {/* Tools grid */}
          <div className="px-3 pb-3 shrink-0">
            <div className="border border-border rounded-md p-3 bg-card">
              <p className="text-[10px] font-sans uppercase tracking-widest text-muted-foreground mb-2">
                Tools
              </p>
              <div className="grid grid-cols-4 gap-2">
                {config.tools.map((tool) => (
                  <ToolButton
                    key={tool.id}
                    tool={tool}
                    disabled={isDisabled}
                    onClick={handleToolClick}
                    isLastUsed={tool.id === lastUsedToolId}
                    isInSequence={false}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Action log — inline on mobile, hidden on desktop */}
          <div className="lg:hidden px-3 pb-3 shrink-0">
            <div
              className="border border-border rounded-md p-3 bg-card"
              style={{
                maxHeight: "160px",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <ActionLog
                actions={state.actions}
                requiredSequence={config.requiredSequence}
                highlightLastN={seqLen > 0 ? seqLen : undefined}
                compact={false}
              />
            </div>
          </div>
        </div>

        {/* ── SIDEBAR: action log on desktop only ── */}
        <aside className="hidden lg:flex flex-col w-56 shrink-0 border-l border-border bg-card p-3 min-h-0">
          <ActionLog
            actions={state.actions}
            requiredSequence={config.requiredSequence}
            highlightLastN={seqLen > 0 ? seqLen : undefined}
          />
        </aside>
      </div>

      {/* Score modal */}
      {result && (
        <ScoreModal
          result={result}
          config={config}
          onPlayAgain={handlePlayAgain}
          onReturnToLevelSelect={onReturnToLevelSelect}
          isLastRound={currentRound === totalRounds}
          levelResults={levelResults}
          onNextRound={onNextRound ? () => { onNextRound(); setResult(null); } : undefined}
        />
      )}
    </div>
  );
}
