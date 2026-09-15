import { useMemo, useState } from "react";
import { TaskShell, btn } from "./task-shell";
import { pct, scale, shuffle, type TaskProps } from "@/lib/tasks/types";

type Shape = "circulo" | "quadrado" | "triangulo" | "losango";

interface Cell {
  shape: Shape;
  count: number;
  filled: boolean;
  rotate: number;
}

interface Item {
  grid: (Cell | null)[];
  options: Cell[];
  answer: number;
}

const SHAPES: Shape[] = ["circulo", "quadrado", "triangulo", "losango"];

function cell(shape: Shape, count: number, filled: boolean, rotate = 0): Cell {
  return { shape, count, filled, rotate };
}

/** 8 matrizes 3x3: a última célula está faltando. */
function buildItems(): Item[] {
  const raw: { grid: (Cell | null)[]; correct: Cell; wrong: Cell[] }[] = [];

  // 1. quantidade cresce na linha
  raw.push({
    grid: [
      cell("circulo", 1, true), cell("circulo", 2, true), cell("circulo", 3, true),
      cell("quadrado", 1, true), cell("quadrado", 2, true), cell("quadrado", 3, true),
      cell("triangulo", 1, true), cell("triangulo", 2, true), null,
    ],
    correct: cell("triangulo", 3, true),
    wrong: [cell("triangulo", 2, true), cell("quadrado", 3, true), cell("triangulo", 3, false)],
  });

  // 2. preenchimento alterna
  raw.push({
    grid: [
      cell("quadrado", 1, true), cell("quadrado", 1, false), cell("quadrado", 1, true),
      cell("circulo", 2, true), cell("circulo", 2, false), cell("circulo", 2, true),
      cell("losango", 3, true), cell("losango", 3, false), null,
    ],
    correct: cell("losango", 3, true),
    wrong: [cell("losango", 3, false), cell("losango", 2, true), cell("circulo", 3, true)],
  });

  // 3. rotação progressiva
  raw.push({
    grid: [
      cell("triangulo", 1, true, 0), cell("triangulo", 1, true, 90), cell("triangulo", 1, true, 180),
      cell("triangulo", 2, true, 0), cell("triangulo", 2, true, 90), cell("triangulo", 2, true, 180),
      cell("triangulo", 3, true, 0), cell("triangulo", 3, true, 90), null,
    ],
    correct: cell("triangulo", 3, true, 180),
    wrong: [
      cell("triangulo", 3, true, 0),
      cell("triangulo", 2, true, 180),
      cell("triangulo", 3, false, 180),
    ],
  });

  // 4. forma muda por coluna, quantidade por linha
  raw.push({
    grid: [
      cell("circulo", 1, true), cell("quadrado", 1, true), cell("triangulo", 1, true),
      cell("circulo", 2, true), cell("quadrado", 2, true), cell("triangulo", 2, true),
      cell("circulo", 3, true), cell("quadrado", 3, true), null,
    ],
    correct: cell("triangulo", 3, true),
    wrong: [cell("circulo", 3, true), cell("triangulo", 1, true), cell("quadrado", 3, false)],
  });

  // 5. quantidade decresce
  raw.push({
    grid: [
      cell("losango", 4, true), cell("losango", 3, true), cell("losango", 2, true),
      cell("circulo", 4, false), cell("circulo", 3, false), cell("circulo", 2, false),
      cell("quadrado", 4, true), cell("quadrado", 3, true), null,
    ],
    correct: cell("quadrado", 2, true),
    wrong: [cell("quadrado", 4, true), cell("quadrado", 2, false), cell("losango", 2, true)],
  });

  // 6. combinação de forma diagonal
  raw.push({
    grid: [
      cell("circulo", 2, true), cell("quadrado", 2, false), cell("triangulo", 2, true),
      cell("quadrado", 2, false), cell("triangulo", 2, true), cell("circulo", 2, false),
      cell("triangulo", 2, true), cell("circulo", 2, false), null,
    ],
    correct: cell("quadrado", 2, true),
    wrong: [cell("circulo", 2, true), cell("quadrado", 2, false), cell("triangulo", 2, false)],
  });

  // 7. quantidade = soma das duas colunas anteriores
  raw.push({
    grid: [
      cell("circulo", 1, true), cell("circulo", 1, true), cell("circulo", 2, true),
      cell("quadrado", 1, true), cell("quadrado", 2, true), cell("quadrado", 3, true),
      cell("triangulo", 2, true), cell("triangulo", 2, true), null,
    ],
    correct: cell("triangulo", 4, true),
    wrong: [cell("triangulo", 3, true), cell("triangulo", 2, true), cell("circulo", 4, true)],
  });

  // 8. rotação + preenchimento
  raw.push({
    grid: [
      cell("triangulo", 1, true, 0), cell("triangulo", 2, false, 90), cell("triangulo", 3, true, 180),
      cell("losango", 1, true, 0), cell("losango", 2, false, 90), cell("losango", 3, true, 180),
      cell("quadrado", 1, true, 0), cell("quadrado", 2, false, 90), null,
    ],
    correct: cell("quadrado", 3, true, 180),
    wrong: [
      cell("quadrado", 3, false, 180),
      cell("quadrado", 2, true, 180),
      cell("losango", 3, true, 180),
    ],
  });

  return raw.map((r) => {
    const options = shuffle([r.correct, ...r.wrong]);
    return { grid: r.grid, options, answer: options.indexOf(r.correct) };
  });
}

function ShapeSvg({ c, size = 60 }: { c: Cell; size?: number }) {
  const items = Array.from({ length: c.count });
  const cols = c.count > 2 ? 2 : c.count;
  return (
    <div
      className="grid place-items-center gap-1"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, width: size }}
    >
      {items.map((_, i) => (
        <svg key={i} viewBox="0 0 24 24" className="size-5 text-brand">
          <g
            transform={`rotate(${c.rotate} 12 12)`}
            fill={c.filled ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2"
          >
            {c.shape === "circulo" && <circle cx="12" cy="12" r="8" />}
            {c.shape === "quadrado" && <rect x="4" y="4" width="16" height="16" rx="2" />}
            {c.shape === "triangulo" && <polygon points="12,3 21,20 3,20" />}
            {c.shape === "losango" && <polygon points="12,2 22,12 12,22 2,12" />}
          </g>
        </svg>
      ))}
    </div>
  );
}

export function MatrizesTask({ onDone }: TaskProps) {
  const items = useMemo(buildItems, []);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [hits, setHits] = useState(0);
  const [t0, setT0] = useState(0);

  const item = items[i]!;

  function pick(idx: number) {
    const correct = idx === item.answer;
    const total = correct ? hits + 1 : hits;
    if (correct) setHits(total);
    if (i === items.length - 1) {
      const secs = Math.round((Date.now() - t0) / 1000);
      const acc = (total / items.length) * 100;
      onDone({
        score: pct(acc * 0.85 + scale(secs, 90, 480) * 0.15),
        metrics: {
          acertos: total,
          itens: items.length,
          precisao: Math.round(acc),
          tempoSegundos: secs,
        },
      });
      return;
    }
    setI(i + 1);
  }

  if (!started) {
    return (
      <TaskShell
        title="Raciocínio visual por padrões"
        instrument="Inspirado no WAIS-IV · Raciocínio Matricial"
        instruction="Cada quadro segue uma regra lógica (quantidade, forma, preenchimento ou rotação). Descubra a regra e escolha a figura que completa o espaço vazio."
      >
        <button
          className={btn}
          onClick={() => {
            setStarted(true);
            setT0(Date.now());
          }}
        >
          Começar
        </button>
      </TaskShell>
    );
  }

  return (
    <TaskShell
      title="Raciocínio visual por padrões"
      instrument="Inspirado no WAIS-IV · Raciocínio Matricial"
      instruction="Escolha a figura que completa a sequência."
      progress={(i / items.length) * 100}
    >
      <div className="mx-auto grid w-fit grid-cols-3 gap-2 rounded-3xl border border-border bg-secondary p-4">
        {item.grid.map((c, idx) => (
          <div
            key={idx}
            className="grid size-20 place-items-center rounded-2xl border border-border bg-background"
          >
            {c ? <ShapeSvg c={c} /> : <span className="text-2xl text-muted-foreground">?</span>}
          </div>
        ))}
      </div>
      <div className="mt-5 grid grid-cols-4 gap-2">
        {item.options.map((c, idx) => (
          <button
            key={idx}
            onClick={() => pick(idx)}
            className="grid h-20 place-items-center rounded-2xl border border-border bg-secondary hover:bg-accent"
          >
            <ShapeSvg c={c} size={52} />
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-[12px] text-muted-foreground">
        {i + 1} de {items.length}
      </p>
    </TaskShell>
  );
}
