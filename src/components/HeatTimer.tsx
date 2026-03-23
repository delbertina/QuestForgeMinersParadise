import { cn } from "../lib/utils";
import { Flame } from "lucide-react";

interface HeatTimerProps {
  timeRemaining: number;
  totalTime: number;
}

export function HeatTimer({ timeRemaining, totalTime }: HeatTimerProps) {
  const fraction = Math.max(0, Math.min(1, timeRemaining / totalTime));
  const pct = fraction * 100;

  const isCritical = fraction <= 0.2;
  const isDead = timeRemaining <= 0;

  // Color shifts from ember orange → warm yellow → steel blue as heat drains
  const barColor = fraction > 0.6
    ? "var(--color-forge-ember)"
    : fraction > 0.3
    ? "oklch(0.75 0.15 65)"
    : fraction > 0.15
    ? "oklch(0.58 0.10 200)"
    : "var(--color-forge-cool)";

  const labelColor = isCritical ? "text-forge-cool" : fraction > 0.6 ? "text-forge-ember" : "text-forge-hot";

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Flame
            className={cn("w-4 h-4", isCritical ? "text-forge-cool" : "text-forge-ember")}
          />
          <span className="text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wider">
            Heat
          </span>
        </div>
        <span className={cn("font-mono text-sm font-bold", labelColor)}>
          {isDead ? "COLD" : `${Math.ceil(timeRemaining)}s`}
        </span>
      </div>

      {/* Bar track */}
      <div className="relative h-4 rounded bg-secondary border border-border overflow-hidden">
        <div
          className="absolute left-0 top-0 bottom-0 rounded transition-all duration-300"
          style={{ width: `${pct}%`, background: barColor }}
        />
      </div>

      <div className="flex justify-between items-center">
        <span className={cn("text-[10px] font-sans uppercase tracking-widest font-medium", labelColor)}>
          {isDead
            ? "Metal has cooled"
            : isCritical
            ? "Cooling fast"
            : fraction > 0.6
            ? "Blazing hot"
            : "Losing heat"}
        </span>
        <span className="text-[10px] font-mono text-muted-foreground">
          {Math.round(pct)}%
        </span>
      </div>
    </div>
  );
}
