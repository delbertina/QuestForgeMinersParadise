export interface Tool {
  id: string;
  label: string;
  value: number;
  icon: string; // lucide icon name
  description: string;
}

export interface ActionRecord {
  toolId: string;
  toolLabel: string;
  value: number;
  resultValue: number;
  timestamp: number;
}

export interface GameConfig {
  targetValue: number;
  startValue: number;
  tools: Tool[];
  timeLimit: number | null; // seconds, null = no time limit
  parMoves: number | null;  // null = no par
  requiredSequence: number[] | null; // last N tool values must match this, null = no sequence req
}

export type Level = {
  id: string;
  name: string;
  description: string;
  summary: string; // e.g., "Target: 5-15, Time: 20-30s, Par: 3-5"
  rounds: GameConfig[];
};

export interface GameState {
  currentValue: number;
  actions: ActionRecord[];
  timeRemaining: number | null;
  isComplete: boolean;
  isFailed: boolean;
  failReason: "time" | "sequence" | null;
  startedAt: number;
}

export type GameResult = {
  won: boolean;
  moves: number;
  par: number | null;
  timeTaken: number;
  underPar: boolean;
  sequenceMet: boolean;
};
