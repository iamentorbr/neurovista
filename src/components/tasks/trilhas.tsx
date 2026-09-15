import { useMemo, useState } from "react";
import { TaskShell, btn } from "./task-shell";
import { pct, scale, type TaskProps } from "@/lib/tasks/types";

interface Node {
  label: string;
  x: number;
  y: number;
}

function layout(labels: string[]): Node[] {
  const nodes: Node[] = [];
  for (const label of labels) {
    let tries = 0;
    let x = 0;
    let y = 0;
    do {
      x = 8 + Math.random() * 84;
      y = 8 + Math.random() * 84;
      tries++;
    } while (
      tries < 60 &&
      nodes.some((n) => Math.hypot(n.x - x, n.y - y) < 16)
    );
    nodes.push({ label, x, y });
  }
  return nodes;
}

const PART_A = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
const PART_B = ["1", "A", "2", "B", "3", "C", "4", "D", "5", "E", "6", "F"];

export function TrilhasTask({ onDone }: TaskProps) {
  const nodesA = useMemo(() => layout(PART_A), []);
  const nodesB = useMemo(() => layout(PART_B), []);
  const [phase, setPhase] = useState<"intro" | "a" | "pausa" | "b">("intro");
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState(0);
  const [t0, setT0] = useState(0);
  const [timeA, setTimeA] = useState(0);
  const [errA, setErrA] = useState(0);

  const seq = phase === "b" ? PART_B : PART_A;
  const nodes = phase === "b" ? nodesB : nodesA;

  function click(label: string) {
    if (label !== seq[step]) {
      setErrors((e) => e + 1);
      return;
    }
    const next = step + 1;
    if (next < seq.length) {
      setStep(next);
      return;
    }
    const elapsed = (Date.now() - t0) / 1000;
    if (phase === "a") {
      setTimeA(elapsed);
      setErrA(errors);
      setStep(0);
      setErrors(0);
      setPhase("pausa");
    } else {
      const tb = elapsed;
      const scoreA = scale(timeA, 14, 70);
      const scoreB = scale(tb, 24, 130);
      const errPenalty = Math.min(25, (errA + errors) * 4);
      onDone({
        score: pct(scoreA * 0.4 + scoreB * 0.6 - errPenalty),
        metrics: {
          tempoParteA: Math.round(timeA),
          tempoParteB: Math.round(tb),
          errosParteA: errA,
          errosParteB: errors,
          custoAlternancia: Math.round(tb - timeA),
        },
      });
    }
  }

  if (phase === "intro" || phase === "pausa") {
    const isB = phase === "pausa";
    return (
      <TaskShell
        title={isB ? "Trilhas — parte B" : "Trilhas — parte A"}
        instrument="Inspirado no Trail Making Test"
        instruction={
          isB
            ? "Agora alterne entre número e letra, em ordem: 1, A, 2, B, 3, C… até F."
            : "Toque nos números na ordem crescente, de 1 até 12, o mais rápido possível."
        }
      >
        <button
          className={btn}
          onClick={() => {
            setPhase(isB ? "b" : "a");
            setT0(Date.now());
          }}
        >
          {isB ? "Começar parte B" : "Começar parte A"}
        </button>
      </TaskShell>
    );
  }

  return (
    <TaskShell
      title={phase === "b" ? "Trilhas — parte B" : "Trilhas — parte A"}
      instrument="Inspirado no Trail Making Test"
      instruction={
        phase === "b" ? "Sequência: 1, A, 2, B, 3, C…" : "Sequência: 1, 2, 3, 4…"
      }
      progress={(step / seq.length) * 100}
    >
      <div className="relative aspect-square w-full rounded-3xl border border-border bg-secondary">
        {nodes.map((n) => {
          const done = seq.indexOf(n.label) < step;
          return (
            <button
              key={n.label}
              onClick={() => click(n.label)}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
              className={`absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-[13px] font-semibold transition-colors ${
                done ? "border-brand bg-brand/20 text-brand" : "border-border bg-background"
              }`}
            >
              {n.label}
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-center text-[12px] text-muted-foreground">
        Próximo: <span className="font-semibold text-foreground">{seq[step]}</span> · erros:{" "}
        {errors}
      </p>
    </TaskShell>
  );
}
