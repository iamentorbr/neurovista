import { useMemo, useState } from "react";
import { TaskShell, btn } from "./task-shell";
import { mean, pct, scale, shuffle, type TaskProps } from "@/lib/tasks/types";

const COLORS = [
  { id: "vermelho", label: "Vermelho", hex: "#d9534f" },
  { id: "azul", label: "Azul", hex: "#4f7de0" },
  { id: "verde", label: "Verde", hex: "#3faa74" },
  { id: "amarelo", label: "Amarelo", hex: "#c9971f" },
];

interface Trial {
  word: string;
  ink: string;
  congruent: boolean;
}

function buildTrials(): Trial[] {
  const trials: Trial[] = [];
  for (let i = 0; i < 8; i++) {
    const c = COLORS[i % COLORS.length]!;
    trials.push({ word: c.label, ink: c.id, congruent: true });
  }
  for (let i = 0; i < 16; i++) {
    const w = COLORS[i % COLORS.length]!;
    const others = COLORS.filter((c) => c.id !== w.id);
    const ink = others[i % others.length]!;
    trials.push({ word: w.label, ink: ink.id, congruent: false });
  }
  return shuffle(trials);
}

export function StroopTask({ onDone }: TaskProps) {
  const trials = useMemo(buildTrials, []);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [t0, setT0] = useState(0);
  const [rtC, setRtC] = useState<number[]>([]);
  const [rtI, setRtI] = useState<number[]>([]);
  const [hits, setHits] = useState(0);

  const trial = trials[i];

  function respond(colorId: string) {
    if (!trial) return;
    const rt = Date.now() - t0;
    const correct = colorId === trial.ink;
    if (correct) setHits((h) => h + 1);
    if (trial.congruent) setRtC((a) => [...a, rt]);
    else setRtI((a) => [...a, rt]);

    if (i === trials.length - 1) {
      const allC = trial.congruent ? [...rtC, rt] : rtC;
      const allI = trial.congruent ? rtI : [...rtI, rt];
      const acc = ((correct ? hits + 1 : hits) / trials.length) * 100;
      const mC = Math.round(mean(allC));
      const mI = Math.round(mean(allI));
      const interf = Math.max(0, mI - mC);
      const speed = scale(mI, 700, 2600);
      onDone({
        score: pct(acc * 0.6 + speed * 0.25 + scale(interf, 50, 700) * 0.15),
        metrics: {
          acertos: Math.round(acc),
          tempoCongruente: mC,
          tempoIncongruente: mI,
          interferencia: Math.round(interf),
        },
      });
      return;
    }
    setI(i + 1);
    setT0(Date.now());
  }

  if (!started) {
    return (
      <TaskShell
        title="Interferência cor–palavra"
        instrument="Inspirado no D-KEFS · Stroop"
        instruction="Vai aparecer o nome de uma cor escrito com tinta de outra cor. Toque no botão da COR DA TINTA, ignorando o que está escrito. Responda o mais rápido que conseguir sem errar."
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
      title="Interferência cor–palavra"
      instrument="Inspirado no D-KEFS · Stroop"
      instruction="Toque na cor da tinta, não na palavra escrita."
      progress={(i / trials.length) * 100}
    >
      <div className="grid place-items-center rounded-3xl border border-border bg-secondary py-14">
        <span
          className="font-display text-5xl font-bold"
          style={{ color: COLORS.find((c) => c.id === trial?.ink)?.hex }}
        >
          {trial?.word}
        </span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {COLORS.map((c) => (
          <button
            key={c.id}
            onClick={() => respond(c.id)}
            className="rounded-2xl border border-border bg-secondary px-3 py-3 text-[13px] font-semibold hover:bg-accent"
          >
            {c.label}
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-[12px] text-muted-foreground">
        {i + 1} de {trials.length}
      </p>
    </TaskShell>
  );
}
