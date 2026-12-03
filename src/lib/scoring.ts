import { CATEGORIES, DOMAINS, ITEMS, type Category, type Domain } from "./questions";

export const MAX_PER_ITEM = 3;

export interface ScoreResult {
  categories: Record<Category, number>;
  domains: Record<Domain, number>;
  level: Record<Category, "baixo" | "moderado" | "elevado">;
  answered: number;
  total: number;
}

function levelFor(pct: number): "baixo" | "moderado" | "elevado" {
  if (pct >= 65) return "elevado";
  if (pct >= 40) return "moderado";
  return "baixo";
}

export function computeScores(answers: Record<string, number>): ScoreResult {
  const categories = {} as Record<Category, number>;
  const level = {} as Record<Category, "baixo" | "moderado" | "elevado">;

  for (const cat of CATEGORIES) {
    const items = ITEMS.filter((i) => i.category === cat.id);
    const sum = items.reduce((acc, i) => acc + (answers[i.id] ?? 0), 0);
    const pct = Math.round((sum / (items.length * MAX_PER_ITEM)) * 100);
    categories[cat.id] = pct;
    level[cat.id] = levelFor(pct);
  }

  const domains = {} as Record<Domain, number>;
  for (const dom of DOMAINS) {
    const items = ITEMS.filter((i) => i.domain === dom.id);
    const sum = items.reduce((acc, i) => acc + (answers[i.id] ?? 0), 0);
    domains[dom.id] = items.length
      ? Math.round((sum / (items.length * MAX_PER_ITEM)) * 100)
      : 0;
  }

  return {
    categories,
    domains,
    level,
    answered: Object.keys(answers).length,
    total: ITEMS.length,
  };
}

export const LEVEL_LABEL: Record<"baixo" | "moderado" | "elevado", string> = {
  baixo: "Poucos indicadores",
  moderado: "Indicadores moderados",
  elevado: "Indicadores expressivos",
};

/** Lê a pontuação do questionário completo; retorna null para rastreio de AH ou dados ausentes. */
export function asScore(x: unknown): ScoreResult | null {
  return x && typeof x === "object" && "categories" in x ? (x as ScoreResult) : null;
}
