import type { GameResult, GameConfig } from "../lib/game-types";
import { cn } from "../lib/utils";
import { Trophy, Clock, Target, ListChecks, RefreshCw, Snowflake } from "lucide-react";

interface ScoreModalProps {
  result: GameResult;
  config: GameConfig;
  onPlayAgain: () => void;
}

export function ScoreModal({ result, config, onPlayAgain }: ScoreModalProps) {
  const { won, moves, par, timeTaken, underPar, sequenceMet } = result;
  const parDiff = par !== null ? moves - par : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div
        className={cn(
          "relative w-full max-w-sm rounded-lg border bg-card text-card-foreground shadow-xl",
          won ? "border-forge-target/60" : "border-forge-cool/60"
        )}
      >
        {/* Header */}
        <div className={cn(
          "flex items-center gap-3 px-5 py-4 border-b border-border",
          won ? "border-forge-target/30" : "border-forge-cool/30"
        )}>
          {won
            ? <Trophy className="w-6 h-6 text-forge-hot shrink-0" />
            : <Snowflake className="w-6 h-6 text-forge-cool shrink-0" />
          }
          <div>
            <h2 className="font-sans font-bold text-lg text-foreground">
              {won ? "Masterwork" : "Metal Cooled"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {won
                ? "You hit the target with precision."
                : "The metal went cold before you reached the target."}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 p-4">
          {/* Moves */}
          <div className="flex flex-col gap-0.5 p-3 rounded-md bg-secondary border border-border">
            <div className="flex items-center gap-1.5">
              <ListChecks className="w-3.5 h-3.5 text-forge-ember" />
              <span className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">Strikes</span>
            </div>
            <span className="text-2xl font-mono font-bold text-foreground">{moves}</span>
            {par !== null && (
              <span className={cn(
                "text-xs font-mono",
                underPar ? "text-forge-target" : parDiff === 0 ? "text-muted-foreground" : "text-destructive-foreground"
              )}>
                {parDiff === 0 ? "At par" : underPar ? `${Math.abs(parDiff!)} under par` : `${parDiff} over par`}
              </span>
            )}
          </div>

          {/* Par */}
          {par !== null && (
            <div className="flex flex-col gap-0.5 p-3 rounded-md bg-secondary border border-border">
              <div className="flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-forge-target" />
                <span className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">Par</span>
              </div>
              <span className="text-2xl font-mono font-bold text-foreground">{par}</span>
              <span className={cn("text-xs font-mono", underPar ? "text-forge-target" : "text-muted-foreground")}>
                {underPar ? "Under par" : "At or above par"}
              </span>
            </div>
          )}

          {/* Time */}
          {config.timeLimit && (
            <div className="flex flex-col gap-0.5 p-3 rounded-md bg-secondary border border-border">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-forge-hot" />
                <span className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">Time</span>
              </div>
              <span className="text-2xl font-mono font-bold text-foreground">{timeTaken.toFixed(1)}s</span>
              <span className="text-xs font-mono text-muted-foreground">of {config.timeLimit}s</span>
            </div>
          )}

          {/* Sequence */}
          {config.requiredSequence && (
            <div className="flex flex-col gap-0.5 p-3 rounded-md bg-secondary border border-border">
              <div className="flex items-center gap-1.5">
                <ListChecks className="w-3.5 h-3.5 text-forge-target" />
                <span className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">Sequence</span>
              </div>
              <span className={cn(
                "text-lg font-bold font-mono mt-auto",
                sequenceMet ? "text-forge-target" : "text-destructive-foreground"
              )}>
                {sequenceMet ? "Met" : "Missed"}
              </span>
            </div>
          )}
        </div>

        {/* Play again */}
        <div className="px-4 pb-4">
          <button
            onClick={onPlayAgain}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-6 rounded-md bg-primary text-primary-foreground font-sans font-bold text-sm tracking-wide transition-colors hover:opacity-90 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RefreshCw className="w-4 h-4" />
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}
