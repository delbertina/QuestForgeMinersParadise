import { useRef, useEffect } from "react";
import type { ActionRecord } from "../lib/game-types";
import { cn } from "../lib/utils";
import { ScrollText } from "lucide-react";

interface ActionLogProps {
  actions: ActionRecord[];
  requiredSequence?: number[] | null;
  highlightLastN?: number;
  compact?: boolean;
}

export function ActionLog({
  actions,
  requiredSequence,
  highlightLastN,
  compact = false,
}: ActionLogProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [actions.length]);

  const seqLen = requiredSequence?.length ?? 0;
  const lastNStart = highlightLastN ? actions.length - highlightLastN : -1;

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center gap-2 mb-2 shrink-0">
        <ScrollText className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-xs font-sans font-semibold uppercase tracking-wider text-muted-foreground">
          Work Log
        </span>
        <span className="ml-auto text-xs font-mono text-muted-foreground">
          {actions.length}
        </span>
      </div>

      <div className={cn("flex-1 overflow-y-auto min-h-0 space-y-0.5 pr-0.5", compact && "flex flex-row gap-1 space-y-0 flex-wrap")}>
        {actions.length === 0 ? (
          <div className="flex items-center justify-center h-full py-4">
            <p className="text-xs text-muted-foreground italic">No strikes yet</p>
          </div>
        ) : (
          actions.map((action, idx) => {
            const isInSeqWindow = !!(highlightLastN && idx >= lastNStart);
            const seqIdx = idx - lastNStart;
            const matchesSeq =
              isInSeqWindow &&
              !!requiredSequence &&
              seqIdx >= 0 &&
              requiredSequence[seqIdx] === action.value;

            if (compact) {
              // Compact: pill-style chips for mobile strip
              return (
                <div
                  key={`${action.timestamp}-${idx}`}
                  className={cn(
                    "flex items-center gap-1 px-2 py-1 rounded text-xs font-mono border",
                    isInSeqWindow
                      ? matchesSeq
                        ? "border-forge-target/50 bg-forge-target/10 text-forge-target"
                        : "border-border bg-secondary/60 text-foreground"
                      : "border-border/40 bg-secondary/40 text-muted-foreground"
                  )}
                >
                  <span className="text-[10px] text-muted-foreground">{idx + 1}.</span>
                  <span className={action.value > 0 ? "text-forge-hot" : "text-forge-cool"}>
                    {action.value > 0 ? "+" : ""}{action.value}
                  </span>
                  <span className="text-muted-foreground">=</span>
                  <span className="font-bold text-foreground">{action.resultValue}</span>
                </div>
              );
            }

            return (
              <div
                key={`${action.timestamp}-${idx}`}
                className={cn(
                  "flex items-center gap-2 px-2 py-1.5 rounded text-xs font-mono border",
                  isInSeqWindow
                    ? matchesSeq
                      ? "border-forge-target/40 bg-forge-target/10 text-forge-target"
                      : "border-border bg-secondary/60 text-foreground"
                    : "border-transparent bg-secondary/40 text-foreground/80"
                )}
              >
                <span className="text-muted-foreground w-5 text-right shrink-0 text-[10px]">
                  {idx + 1}.
                </span>
                <span className="flex-1 truncate font-sans text-[10px] text-muted-foreground">
                  {action.toolLabel}
                </span>
                <span className={cn("font-bold w-7 text-right shrink-0", action.value > 0 ? "text-forge-hot" : "text-forge-cool")}>
                  {action.value > 0 ? "+" : ""}{action.value}
                </span>
                <span className="text-muted-foreground shrink-0">&rarr;</span>
                <span className="font-bold w-5 text-right shrink-0 text-foreground">
                  {action.resultValue}
                </span>
                {isInSeqWindow && (
                  <span className={cn(
                    "text-[9px] px-1 rounded shrink-0 border",
                    matchesSeq
                      ? "border-forge-target/40 text-forge-target"
                      : "border-border text-muted-foreground"
                  )}>
                    {seqIdx + 1}/{seqLen}
                  </span>
                )}
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
