import type { GameResult, GameConfig } from "../lib/game-types";
import { cn } from "../lib/utils";
import { Trophy, Clock, Target, ListChecks, RefreshCw, Snowflake } from "lucide-react";

interface ScoreModalProps {
  result: GameResult;
  config: GameConfig;
  onPlayAgain: () => void;
  onReturnToLevelSelect?: () => void;
  isLastRound?: boolean;
  levelResults?: GameResult[];
  onNextRound?: () => void;
}

export function ScoreModal({ result, config, onPlayAgain, onReturnToLevelSelect, isLastRound, levelResults = [], onNextRound }: ScoreModalProps) {
  const allResults = isLastRound ? levelResults : [result];
  const totalRounds = allResults.length;
  const wonRounds = allResults.filter(r => r.won).length;
  const underParRounds = allResults.filter(r => r.underPar).length;
  const sequenceMetRounds = allResults.filter(r => r.sequenceMet).length;
  const totalMoves = allResults.reduce((sum, r) => sum + r.moves, 0);
  const avgTime = allResults.reduce((sum, r) => sum + r.timeTaken, 0) / totalRounds;

  const displayResult = isLastRound ? { won: wonRounds === totalRounds, moves: totalMoves, par: null, timeTaken: avgTime, underPar: false, sequenceMet: sequenceMetRounds === totalRounds } : result;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div
        className={cn(
          "relative w-full max-w-sm rounded-lg border bg-card text-card-foreground shadow-xl",
          displayResult.won ? "border-forge-target/60" : "border-forge-cool/60"
        )}
      >
        {/* Header */}
        <div className={cn(
          "flex items-center gap-3 px-5 py-4 border-b border-border",
          displayResult.won ? "border-forge-target/30" : "border-forge-cool/30"
        )}>
          {displayResult.won
            ? <Trophy className="w-6 h-6 text-forge-hot shrink-0" />
            : <Snowflake className="w-6 h-6 text-forge-cool shrink-0" />
          }
          <div>
            <h2 className="font-sans font-bold text-lg text-foreground">
              {isLastRound ? (displayResult.won ? "Level Mastered" : "Level Completed") : (displayResult.won ? "Round Won" : "Round Failed")}
            </h2>
            <p className="text-xs text-muted-foreground">
              {isLastRound
                ? (displayResult.won ? "You completed all rounds successfully." : "You finished the level.")
                : (displayResult.won ? "You hit the target with precision." : "The metal went cold before you reached the target.")}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 p-4">
          {isLastRound ? (
            <>
              {/* Level stats */}
              <div className="flex flex-col gap-0.5 p-3 rounded-md bg-secondary border border-border">
                <div className="flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-forge-target" />
                  <span className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">Rounds Won</span>
                </div>
                <span className="text-2xl font-mono font-bold text-foreground">{wonRounds}/{totalRounds}</span>
              </div>

              <div className="flex flex-col gap-0.5 p-3 rounded-md bg-secondary border border-border">
                <div className="flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-forge-target" />
                  <span className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">Under Par</span>
                </div>
                <span className="text-2xl font-mono font-bold text-foreground">{underParRounds}/{totalRounds}</span>
              </div>

              <div className="flex flex-col gap-0.5 p-3 rounded-md bg-secondary border border-border">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-forge-hot" />
                  <span className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">Avg Time</span>
                </div>
                <span className="text-2xl font-mono font-bold text-foreground">{avgTime.toFixed(1)}s</span>
              </div>

              <div className="flex flex-col gap-0.5 p-3 rounded-md bg-secondary border border-border">
                <div className="flex items-center gap-1.5">
                  <ListChecks className="w-3.5 h-3.5 text-forge-target" />
                  <span className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">Sequences Met</span>
                </div>
                <span className="text-2xl font-mono font-bold text-foreground">{sequenceMetRounds}/{totalRounds}</span>
              </div>
            </>
          ) : (
            <>
              {/* Round stats */}
              <div className="flex flex-col gap-0.5 p-3 rounded-md bg-secondary border border-border">
                <div className="flex items-center gap-1.5">
                  <ListChecks className="w-3.5 h-3.5 text-forge-ember" />
                  <span className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">Strikes</span>
                </div>
                <span className="text-2xl font-mono font-bold text-foreground">{displayResult.moves}</span>
                {displayResult.par !== null && (
                  <span className={cn(
                    "text-xs font-mono",
                    displayResult.underPar ? "text-forge-target" : displayResult.moves === displayResult.par ? "text-muted-foreground" : "text-destructive-foreground"
                  )}>
                    {displayResult.underPar ? `${displayResult.par! - displayResult.moves} under par` : displayResult.moves === displayResult.par ? "At par" : `${displayResult.moves - displayResult.par!} over par`}
                  </span>
                )}
              </div>

              {displayResult.par !== null && (
                <div className="flex flex-col gap-0.5 p-3 rounded-md bg-secondary border border-border">
                  <div className="flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-forge-target" />
                    <span className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">Par</span>
                  </div>
                  <span className="text-2xl font-mono font-bold text-foreground">{displayResult.par}</span>
                  <span className={cn("text-xs font-mono", displayResult.underPar ? "text-forge-target" : "text-muted-foreground")}>
                    {displayResult.underPar ? "Under par" : "At or above par"}
                  </span>
                </div>
              )}

              {config.timeLimit && (
                <div className="flex flex-col gap-0.5 p-3 rounded-md bg-secondary border border-border">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-forge-hot" />
                    <span className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">Time</span>
                  </div>
                  <span className="text-2xl font-mono font-bold text-foreground">{displayResult.timeTaken.toFixed(1)}s</span>
                  <span className="text-xs font-mono text-muted-foreground">of {config.timeLimit}s</span>
                </div>
              )}

              {config.requiredSequence && (
                <div className="flex flex-col gap-0.5 p-3 rounded-md bg-secondary border border-border">
                  <div className="flex items-center gap-1.5">
                    <ListChecks className="w-3.5 h-3.5 text-forge-target" />
                    <span className="text-[10px] font-sans uppercase tracking-wider text-muted-foreground">Sequence</span>
                  </div>
                  <span className={cn(
                    "text-lg font-bold font-mono mt-auto",
                    displayResult.sequenceMet ? "text-forge-target" : "text-destructive-foreground"
                  )}>
                    {displayResult.sequenceMet ? "Met" : "Missed"}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Actions */}
        <div className="px-4 pb-4 space-y-3">
          {onReturnToLevelSelect && isLastRound && (
            <button
              onClick={onReturnToLevelSelect}
              className="w-full rounded-md border border-border bg-card text-foreground font-sans font-semibold text-sm tracking-wide transition hover:bg-card-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring px-6 py-2.5"
            >
              Return to Level Select
            </button>
          )}
          {!isLastRound && onNextRound && (
            <button
              onClick={onNextRound}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-6 rounded-md bg-primary text-primary-foreground font-sans font-bold text-sm tracking-wide transition-colors hover:opacity-90 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Next Round
            </button>
          )}
          <button
            onClick={onPlayAgain}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-6 rounded-md bg-primary text-primary-foreground font-sans font-bold text-sm tracking-wide transition-colors hover:opacity-90 active:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RefreshCw className="w-4 h-4" />
            {isLastRound ? "Play Level Again" : "Retry Round"}
          </button>
        </div>
      </div>
    </div>
  );
}
