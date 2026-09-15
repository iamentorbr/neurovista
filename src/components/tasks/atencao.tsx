import { useEffect, useRef, useState } from "react";
import { TaskShell, btn } from "./task-shell";
import { mean, pct, scale, sd, type TaskProps } from "@/lib/tasks/types";

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "J", "K", "L", "M"];
const TOTAL = 60;
const NOGO_RATE = 0.25;
const STIM_MS = 900;

function buildSeq() {
  return Array.from({ length: TOTAL }, () =>
    Math.random() < NOGO_RATE ? "X" : LETTERS[Math.floor(Math.random() * LETTERS.length)]!,
  );
}

export function AtencaoTask({ onDone }: TaskProps) {
  const [started, setStarted] = useState(false);
  const [seq] = useState(buildSeq);
  const [i, setI] = useState(-1);
  const [visible, setVisible] = useState(false);
  const responded = useRef(false);
  const shownAt = useRef(0);
  const data = useRef({ hits: 0, omissions: 0, commissions: 0, rts: [] as number[] });

  useEffect(() => {
    if (!started || i < 0 || i >= TOTAL) return;
    responded.current = false;
    shownAt.current = Date.now();
    setVisible(true);
    const hide = setTimeout(() => setVisible(false), STIM_MS - 250);
    const next = setTimeout(() => {
      const letter = seq[i];
      if (!responded.current && letter !== "X") data.current.omissions += 1;
      if (i === TOTAL - 1) {
        const d = data.current;
        const acc = ((d.hits + (TOTAL - d.hits - d.omissions - d.commissions)) / TOTAL) * 100;
        const variability = Math.round(sd(d.rts));
        onDone({
          score: pct(
            scale(d.omissions, 0, 14) * 0.35 +
              scale(d.commissions, 0, 10) * 0.3 +
              scale(Math.round(mean(d.rts)), 330, 800) * 0.2 +
              scale(variability, 60, 260) * 0.15,
          ),
          metrics: {
            acertos: d.hits,
            omissoes: d.omissions,
            impulsividade: d.commissions,
            tempoMedio: Math.round(mean(d.rts)),
            variabilidade: variability,
            precisao: Math.round(acc),
          },
        });
        setI(TOTAL);
        return;
      }
      setI(i + 1);
    }, STIM_MS);
    return () => {
      clearTimeout(hide);
      clearTimeout(next);
    };
  }, [started, i, seq, onDone]);

  function press() {
    if (i < 0 || i >= TOTAL || responded.current) return;
    responded.current = true;
    const letter = seq[i];
    if (letter === "X") data.current.commissions += 1;
    else {
      data.current.hits += 1;
      data.current.rts.push(Date.now() - shownAt.current);
    }
  }

  if (!started) {
    return (
      <TaskShell
        title="Atenção sustentada e controle inibitório"
        instrument="Inspirado no BTA / IVA-2 · go–no-go"
        instruction="Letras vão piscar rapidamente na tela. Toque no botão grande sempre que aparecer uma letra — MENOS quando for a letra X. Dura cerca de 1 minuto sem pausas."
      >
        <button
          className={btn}
          onClick={() => {
            setStarted(true);
            setI(0);
          }}
        >
          Começar
        </button>
      </TaskShell>
    );
  }

  return (
    <TaskShell
      title="Atenção sustentada e controle inibitório"
      instrument="Inspirado no BTA / IVA-2 · go–no-go"
      instruction="Toque para todas as letras, menos para o X."
      progress={(Math.max(0, i) / TOTAL) * 100}
    >
      <button
        onMouseDown={press}
        onTouchStart={press}
        className="grid h-56 w-full place-items-center rounded-3xl border border-border bg-secondary active:bg-accent"
      >
        <span className="font-display text-6xl font-bold">
          {visible ? seq[i] : ""}
        </span>
      </button>
      <p className="mt-3 text-center text-[12px] text-muted-foreground">
        {Math.min(i + 1, TOTAL)} de {TOTAL}
      </p>
    </TaskShell>
  );
}
