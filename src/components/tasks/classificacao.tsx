import { useMemo, useState } from "react";
import { TaskShell, btn } from "./task-shell";
import { pct, scale, type TaskProps } from "@/lib/tasks/types";

type Rule = "cor" | "forma" | "numero";

interface Card {
  color: number; // 0-3
  shape: number; // 0-3
  count: number; // 1-4
}

const COLOR_HEX = ["#d9534f", "#4f7de0", "#3faa74", "#c9971f"];
const SHAPE_GLYPH = ["▲", "●", "■", "✚"];

const KEYS: Card[] = [
  { color: 0, shape: 0, count: 1 },
  { color: 1, shape: 1, count: 2 },
  { color: 2, shape: 2, count: 3 },
  { color: 3, shape: 3, count: 4 },
];

const RULES: Rule[] = ["cor", "forma", "numero", "cor", "forma", "numero"];
const TOTAL = 48;

function randomCard(): Card {
  return {
    color: Math.floor(Math.random() * 4),
    shape: Math.floor(Math.random() * 4),
    count: Math.floor(Math.random() * 4) + 1,
  };
}

function matchIndex(card: Card, rule: Rule) {
  if (rule === "cor") return card.color;
  if (rule === "forma") return card.shape;
  return card.count - 1;
}

function CardView({ card, small }: { card: Card; small?: boolean }) {
  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-1 rounded-2xl border border-border bg-background ${
        small ? "h-20 w-full p-2" : "h-28 w-24 p-3"
      }`}
    >
      {Array.from({ length: card.count }).map((_, i) => (
        <span
          key={i}
          style={{ color: COLOR_HEX[card.color] }}
          className={small ? "text-lg leading-none" : "text-2xl leading-none"}
        >
          {SHAPE_GLYPH[card.shape]}
        </span>
      ))}
    </div>
  );
}

export function ClassificacaoTask({ onDone }: TaskProps) {
  const deck = useMemo(() => Array.from({ length: TOTAL }, randomCard), []);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [ruleIdx, setRuleIdx] = useState(0);
  const [streak, setStreak] = useState(0);
  const [categories, setCategories] = useState(0);
  const [errors, setErrors] = useState(0);
  const [persev, setPersev] = useState(0);
  const [prevRule, setPrevRule] = useState<Rule | null>(null);
  const [feedback, setFeedback] = useState<"certo" | "errado" | null>(null);

  const rule = RULES[Math.min(ruleIdx, RULES.length - 1)]!;
  const card = deck[i]!;

  function finish(cat: number, err: number, per: number) {
    onDone({
      score: pct(scale(cat, 6, 0) * 0.5 + scale(err, 4, 24) * 0.25 + scale(per, 1, 14) * 0.25),
      metrics: {
        categorias: cat,
        errosTotais: err,
        errosPerseverativos: per,
        tentativas: i + 1,
      },
    });
  }

  function choose(keyIdx: number) {
    const correct = keyIdx === matchIndex(card, rule);
    let cat = categories;
    let err = errors;
    let per = persev;

    if (correct) {
      const s = streak + 1;
      if (s >= 6) {
        cat += 1;
        setCategories(cat);
        setPrevRule(rule);
        setRuleIdx(ruleIdx + 1);
        setStreak(0);
      } else {
        setStreak(s);
      }
      setFeedback("certo");
    } else {
      err += 1;
      setErrors(err);
      if (prevRule && keyIdx === matchIndex(card, prevRule)) {
        per += 1;
        setPersev(per);
      }
      setStreak(0);
      setFeedback("errado");
    }

    if (cat >= 6 || i === TOTAL - 1) {
      finish(cat, err, per);
      return;
    }
    setI(i + 1);
    setTimeout(() => setFeedback(null), 450);
  }

  if (!started) {
    return (
      <TaskShell
        title="Flexibilidade cognitiva"
        instrument="Inspirado no WCST"
        instruction="Combine a carta de baixo com uma das quatro cartas de cima. Ninguém dirá a regra: descubra pelo retorno 'certo' ou 'errado'. Atenção — a regra muda sozinha durante a tarefa."
      >
        <button className={btn} onClick={() => setStarted(true)}>
          Começar
        </button>
      </TaskShell>
    );
  }

  return (
    <TaskShell
      title="Flexibilidade cognitiva"
      instrument="Inspirado no WCST"
      instruction="Descubra a regra pelo retorno de cada tentativa."
      progress={(i / TOTAL) * 100}
    >
      <div className="grid grid-cols-4 gap-2">
        {KEYS.map((k, idx) => (
          <button key={idx} onClick={() => choose(idx)} className="rounded-2xl p-1 hover:bg-accent">
            <CardView card={k} small />
          </button>
        ))}
      </div>
      <div className="mt-6 grid place-items-center">
        <CardView card={card} />
        <p
          className={`mt-3 h-5 text-[13px] font-semibold ${
            feedback === "certo" ? "text-brand" : "text-destructive"
          }`}
        >
          {feedback === "certo" ? "Certo" : feedback === "errado" ? "Errado" : ""}
        </p>
        <p className="text-[12px] text-muted-foreground">
          Tentativa {i + 1} de {TOTAL} · categorias completas: {categories}
        </p>
      </div>
    </TaskShell>
  );
}
