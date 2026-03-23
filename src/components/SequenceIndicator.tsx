import type { ActionRecord } from "../lib/game-types";
import { cn } from "../lib/utils";
import { ListOrdered } from "lucide-react";

interface SequenceIndicatorProps {
  requiredSequence: number[];
  actions: ActionRecord[];
}

export function SequenceIndicator({ requiredSequence, actions }: SequenceIndicatorProps) {
  const n = requiredSequence.length;
  const lastN = actions.slice(-n);

  const slotMatches = requiredSequence.map((reqVal, i) => {
    const correspondingAction = lastN[i];
    return correspondingAction ? correspondingAction.value === reqVal : false;
  });

  const allMatch = slotMatches.every(Boolean) && lastN.length === n;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <ListOrdered className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-xs font-sans font-semibold uppercase tracking-wider text-muted-foreground">
          Required Finish
        </span>
        {allMatch && (
          <span className="ml-auto text-[10px] font-bold font-mono text-forge-target">
            SEQUENCE MET
          </span>
        )}
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {requiredSequence.map((val, i) => {
          const filled = i < lastN.length;
          const matches = slotMatches[i];
          return (
            <div
              key={i}
              className={cn(
                "flex items-center justify-center w-10 h-8 rounded border text-xs font-mono font-bold transition-colors",
                !filled
                  ? "border-border text-muted-foreground bg-secondary/40"
                  : matches
                  ? "border-forge-target/60 bg-forge-target/15 text-forge-target"
                  : "border-destructive/60 bg-destructive/10 text-destructive-foreground"
              )}
            >
              {val > 0 ? "+" : ""}
              {val}
            </div>
          );
        })}
      </div>

      <p className="text-[10px] text-muted-foreground">
        Your last {n} move{n !== 1 ? "s" : ""} must match this sequence.
      </p>
    </div>
  );
}
