import type { GameConfig } from "./game-types";

export const DEFAULT_TOOLS = [
  { id: "t1", label: "Hammer",    value: +4,  icon: "Hammer",        description: "Heavy blow" },
  { id: "t2", label: "Mallet",    value: +2,  icon: "Wrench",        description: "Medium strike" },
  { id: "t3", label: "Tap",       value: +1,  icon: "Zap",           description: "Light tap" },
  { id: "t4", label: "File",      value: -1,  icon: "Minus",         description: "Shave a little off" },
  { id: "t5", label: "Grinder",   value: -2,  icon: "Wind",          description: "Grind it down" },
  { id: "t6", label: "Chisel",    value: -3,  icon: "Triangle",      description: "Chip away" },
  { id: "t7", label: "Tongs",  value: +7,  icon: "Grip",          description: "Stretch the metal" },
  { id: "t8", label: "Crusher",  value: -5,  icon: "Mountain",      description: "Crush it back" },
];

export function makeDefaultConfig(): GameConfig {
  return {
    targetValue: 10,
    startValue: 0,
    tools: DEFAULT_TOOLS,
    timeLimit: 30,
    parMoves: 5,
    requiredSequence: null,
  };
}

export function makeRandomConfig(): GameConfig {
  // Randomize tool values slightly
  const tools = DEFAULT_TOOLS.map((t) => ({
    ...t,
    value: t.value + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 2),
  }));
  const target = 5 + Math.floor(Math.random() * 20);
  return {
    targetValue: target,
    startValue: 0,
    tools,
    timeLimit: 30,
    parMoves: Math.ceil(target / 4) + 1,
    requiredSequence: null,
  };
}

export function makeRandomTargetValue(): number {
  return 5 + Math.floor(Math.random() * 20);
}
