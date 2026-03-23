import { cn } from "../lib/utils";

interface NumberLineProps {
  current: number;
  target: number;
  start?: number;
  min?: number;
  max?: number;
  lastDelta?: number;
}

export function NumberLine({
  current,
  target,
  start = 0,
  min,
  max,
  lastDelta,
}: NumberLineProps) {
  const computedMin = min ?? Math.min(start, current, target) - 4;
  const computedMax = max ?? Math.max(start, current, target) + 4;
  const range = computedMax - computedMin;
  const tickCount = range + 1;

  const toPercent = (v: number) => ((v - computedMin) / range) * 100;

  const currentPct = Math.max(0, Math.min(100, toPercent(current)));
  const targetPct = Math.max(0, Math.min(100, toPercent(target)));

  const ticks = Array.from({ length: tickCount }, (_, i) => computedMin + i);
  const isOnTarget = current === target;

  return (
    <div className="w-full select-none">
      {/* Track container with top padding for labels */}
      <div className="relative mt-6 mb-1">
        {/* Target label above the track */}
        <div
          className="absolute -top-6 -translate-x-1/2 flex flex-col items-center z-20"
          style={{ left: `${targetPct}%` }}
        >
          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-secondary border border-forge-target/60 text-forge-target leading-none">
            {target}
          </span>
        </div>

        {/* Current label above (only when not on target) */}
        {!isOnTarget && (
          <div
            className="absolute -top-6 -translate-x-1/2 flex flex-col items-center z-20"
            style={{ left: `${currentPct}%` }}
          >
            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-secondary border border-border text-foreground leading-none">
              {current}
            </span>
          </div>
        )}

        {/* Track */}
        <div className="relative h-8 rounded bg-secondary border border-border overflow-visible">
          {/* Fill bar */}
          <div
            className="absolute top-0 bottom-0 left-0 rounded transition-all duration-300"
            style={{
              width: `${currentPct}%`,
              background: isOnTarget
                ? "var(--color-forge-target)"
                : "var(--color-forge-ember)",
              opacity: 0.25,
            }}
          />

          {/* Target marker */}
          <div
            className="absolute top-0 bottom-0 w-px z-10"
            style={{
              left: `${targetPct}%`,
              background: "var(--color-forge-target)",
            }}
          />

          {/* Current position marker */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-30 transition-all duration-300"
            style={{ left: `${currentPct}%` }}
          >
            <div
              className="w-4 h-4 rounded-sm border-2 rotate-45"
              style={{
                background: isOnTarget
                  ? "var(--color-forge-target)"
                  : "var(--color-forge-ember)",
                borderColor: isOnTarget
                  ? "var(--color-forge-target)"
                  : "var(--color-forge-hot)",
              }}
            />
          </div>

          {/* Tick marks */}
          <div className="absolute inset-0 pointer-events-none">
            {ticks.map((tick) => {
              const pct = toPercent(tick);
              if (pct < 0 || pct > 100) return null;
              const isMajor = tick % 5 === 0;
              return (
                <div
                  key={tick}
                  className="absolute bottom-0"
                  style={{ left: `${pct}%` }}
                >
                  <div
                    className={cn("w-px", isMajor ? "h-3" : "h-1.5")}
                    style={{
                      background: "var(--color-border)",
                      transform: "translateX(-50%)",
                      opacity: isMajor ? 0.6 : 0.3,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Major tick labels below */}
        <div className="relative h-4 mt-0.5">
          {ticks.map((tick) => {
            if (tick % 5 !== 0) return null;
            const pct = toPercent(tick);
            if (pct < 0 || pct > 100) return null;
            return (
              <span
                key={tick}
                className="absolute text-[9px] font-mono text-muted-foreground -translate-x-1/2"
                style={{ left: `${pct}%` }}
              >
                {tick}
              </span>
            );
          })}
        </div>
      </div>

      {/* Delta indicator */}
      {lastDelta !== undefined && lastDelta !== 0 && (
        <div className="text-center mt-1">
          <span
            className={cn(
              "text-xs font-mono",
              lastDelta > 0 ? "text-forge-hot" : "text-forge-cool"
            )}
          >
            {lastDelta > 0 ? "+" : ""}
            {lastDelta} &rarr; {current}
          </span>
        </div>
      )}
    </div>
  );
}
