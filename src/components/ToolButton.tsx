import React, { useState } from "react";
import { cn } from "../lib/utils";
import type { Tool } from "../lib/game-types";
import {
  Hammer, Wrench, Zap, Minus, Wind, Triangle, Grip, Mountain,
  Flame, Snowflake, Star, ArrowUp, ArrowDown, Circle, Square, Plus,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Hammer, Wrench, Zap, Minus, Wind, Triangle, Grip, Mountain,
  Flame, Snowflake, Star, ArrowUp, ArrowDown, Circle, Square, Plus,
};

interface ToolButtonProps {
  tool: Tool;
  disabled?: boolean;
  onClick: (tool: Tool) => void;
  isLastUsed?: boolean;
  isInSequence?: boolean;
}

export function ToolButton({
  tool,
  disabled = false,
  onClick,
  isLastUsed = false,
  isInSequence = false,
}: ToolButtonProps) {
  const [striking, setStriking] = useState(false);
  const Icon = ICON_MAP[tool.icon] ?? Hammer;
  const isPositive = tool.value > 0;

  const handleClick = () => {
    if (disabled) return;
    setStriking(true);
    setTimeout(() => setStriking(false), 240);
    onClick(tool);
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      aria-label={`${tool.label}: ${tool.value > 0 ? "+" : ""}${tool.value}`}
      title={tool.description}
      className={cn(
        "relative flex flex-col items-center justify-center gap-1 p-3 rounded-lg border transition-colors duration-100",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        "select-none cursor-pointer",
        disabled
          ? "opacity-40 cursor-not-allowed border-border bg-secondary/30"
          : isLastUsed
          ? "border-forge-ember bg-secondary"
          : isInSequence
          ? "border-forge-target bg-secondary/70"
          : "border-border bg-secondary/50 hover:border-border/80 hover:bg-secondary active:bg-secondary/80",
        striking ? "animate-hammer" : ""
      )}
    >
      {/* Icon */}
      <div
        className={cn(
          "flex items-center justify-center",
          disabled
            ? "text-muted-foreground"
            : isPositive
            ? "text-forge-hot"
            : "text-forge-cool"
        )}
      >
        <Icon className="w-5 h-5" />
      </div>

      {/* Label */}
      <span className="text-[10px] font-sans font-medium text-muted-foreground leading-none truncate w-full text-center">
        {tool.label}
      </span>

      {/* Value badge */}
      <span
        className={cn(
          "text-sm font-bold font-mono leading-none",
          disabled
            ? "text-muted-foreground"
            : isPositive
            ? "text-forge-hot"
            : "text-forge-cool"
        )}
      >
        {tool.value > 0 ? "+" : ""}
        {tool.value}
      </span>
    </button>
  );
}
