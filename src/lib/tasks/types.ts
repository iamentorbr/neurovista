import type { Domain } from "@/lib/questions";

export type TaskId =
  | "stroop"
  | "trilhas"
  | "atencao"
  | "span"
  | "lista"
  | "matrizes"
  | "aritmetica"
  | "fluencia"
  | "classificacao";

export interface TaskResult {
  id: TaskId;
  score: number;
  metrics: Record<string, number>;
  skipped?: boolean;
}

export interface TaskProps {
  onDone: (r: { score: number; metrics: Record<string, number> }) => void;
}

export interface TaskMeta {
  id: TaskId;
  name: string;
  instrument: string;
  goal: string;
  domains: Domain[];
  minutes: number;
}

export function pct(n: number) {
  return Math.max(0, Math.min(100, Math.round(n)));
}

/** Converte um valor bruto em 0–100, onde `best` vale 100 e `worst` vale 0. */
export function scale(value: number, best: number, worst: number) {
  if (best === worst) return 50;
  return pct(((value - worst) / (best - worst)) * 100);
}

export function mean(values: number[]) {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function sd(values: number[]) {
  if (values.length < 2) return 0;
  const m = mean(values);
  return Math.sqrt(mean(values.map((v) => (v - m) ** 2)));
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
