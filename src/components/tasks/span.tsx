import { useEffect, useRef, useState } from "react";
import { TaskShell, btn, field } from "./task-shell";
import { pct, scale, type TaskProps } from "@/lib/tasks/types";

type Mode = "direto" | "inverso";

function makeSeq(len: number) {
  return Array.from({ length: len }, () => Math.floor(Math.random() * 10));
}

export function SpanTask({ onDone }: TaskProps) {
  const [phase, setPhase] = useState<"intro" | "show" | "input" | "bridge">("intro");
  const [mode, setMode] = useState<Mode>("direto");
  const [len, setLen] = useState(3);
  const [fails, setFails] = useState(0);
  const [seq, setSeq] = useState<number[]>([]);
  const [shown, setShown] = useState(-1);
  const [value, setValue] = useState("");
  const best = useRef({ direto: 0, inverso: 0 });

  useEffect(() => {
    if (phase !== "show") return;
    if (shown >= seq.length) {
      const t = setTimeout(() => setPhase("input"), 250);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setShown((s) => s + 1), 850);
    return () => clearTimeout(t);
  }, [phase, shown, seq.length]);

  function startTrial(length: number) {
    setSeq(makeSeq(length));
    setShown(-1);
    setValue("");
    setPhase("show");
  }

  function check() {
    const expected = mode === "direto" ? seq : [...seq].reverse();
    const typed = value.replace(/\D/g, "").split("").map(Number);
    const ok =
      typed.length === expected.length && expected.every((d, idx) => typed[idx] === d);

    if (ok) {
      best.current[mode] = Math.max(best.current[mode], len);
      setFails(0);
      setLen(len + 1);
      startTrial(len + 1);
      return;
    }
    if (fails === 0) {
      setFails(1);
      startTrial(len);
      return;
    }
    if (mode === "direto") {
      setMode("inverso");
      setLen(3);
      setFails(0);
      setPhase("bridge");
      return;
    }
    const d = best.current.direto;
    const inv = best.current.inverso;
    onDone({
      score: pct(scale(d, 9, 2) * 0.45 + scale(inv, 7, 1) * 0.55),
      metrics: { spanDireto: d, spanInverso: inv, spanTotal: d + inv },
    });
  }

  if (phase === "intro" || phase === "bridge") {
    const inv = phase === "bridge";
    return (
      <TaskShell
        title={inv ? "Memória de trabalho — ordem inversa" : "Memória de trabalho — dígitos"}
        instrument="Inspirado no WMS-IV / WAIS-IV · Dígitos"
        instruction={
          inv
            ? "Agora os números aparecem um a um e você deve digitá-los de TRÁS PARA FRENTE."
            : "Os números vão aparecer um a um. Depois, digite-os na MESMA ordem em que apareceram. A sequência fica cada vez maior."
        }
      >
        <button
          className={btn}
          onClick={() => {
            setMode(inv ? "inverso" : "direto");
            setLen(3);
            setFails(0);
            startTrial(3);
          }}
        >
          Começar
        </button>
      </TaskShell>
    );
  }

  return (
    <TaskShell
      title={mode === "direto" ? "Memória de trabalho — ordem direta" : "Memória de trabalho — ordem inversa"}
      instrument="Inspirado no WMS-IV / WAIS-IV · Dígitos"
      instruction={
        mode === "direto"
          ? "Memorize e digite na mesma ordem."
          : "Memorize e digite de trás para frente."
      }
    >
      {phase === "show" ? (
        <div className="grid h-48 place-items-center rounded-3xl border border-border bg-secondary">
          <span className="font-display text-6xl font-bold">
            {shown >= 0 && shown < seq.length ? seq[shown] : ""}
          </span>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            check();
          }}
          className="space-y-3"
        >
          <input
            autoFocus
            value={value}
            inputMode="numeric"
            onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
            placeholder={`Digite os ${seq.length} números`}
            className={`${field} tracking-[0.4em]`}
          />
          <button className={btn}>Confirmar</button>
        </form>
      )}
      <p className="mt-3 text-center text-[12px] text-muted-foreground">
        Sequência de {len} números
      </p>
    </TaskShell>
  );
}
