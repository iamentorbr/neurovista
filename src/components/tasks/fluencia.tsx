import { useEffect, useState } from "react";
import { TaskShell, btn, field } from "./task-shell";
import { pct, scale, type TaskProps } from "@/lib/tasks/types";

const ROUND_SECONDS = 60;

function normalize(s: string) {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function FluenciaTask({ onDone }: TaskProps) {
  const [phase, setPhase] = useState<"intro" | "letra" | "ponte" | "semantica">("intro");
  const [left, setLeft] = useState(ROUND_SECONDS);
  const [value, setValue] = useState("");
  const [words, setWords] = useState<string[]>([]);
  const [letterScore, setLetterScore] = useState(0);

  const running = phase === "letra" || phase === "semantica";

  useEffect(() => {
    if (!running) return;
    if (left <= 0) {
      const valid =
        phase === "letra"
          ? words.filter((w) => normalize(w).startsWith("f")).length
          : words.length;
      if (phase === "letra") {
        setLetterScore(valid);
        setWords([]);
        setValue("");
        setLeft(ROUND_SECONDS);
        setPhase("ponte");
      } else {
        onDone({
          score: pct(scale(letterScore, 18, 4) * 0.5 + scale(valid, 22, 6) * 0.5),
          metrics: {
            fluenciaFonemica: letterScore,
            fluenciaSemantica: valid,
            total: letterScore + valid,
          },
        });
      }
      return;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [running, left, phase, words, letterScore, onDone]);

  function add(e: React.FormEvent) {
    e.preventDefault();
    const w = value.trim();
    if (!w) return;
    if (!words.some((x) => normalize(x) === normalize(w))) setWords([w, ...words]);
    setValue("");
  }

  if (phase === "intro" || phase === "ponte") {
    const sem = phase === "ponte";
    return (
      <TaskShell
        title={sem ? "Fluência verbal — categoria" : "Fluência verbal — letra F"}
        instrument="Inspirado no COWAT / ANT"
        instruction={
          sem
            ? "Agora, em 60 segundos, escreva o máximo de ANIMAIS que conseguir lembrar."
            : "Em 60 segundos, escreva o máximo de palavras que começarem com a letra F. Vale uma palavra por vez, tecle Enter para registrar. Não valem nomes próprios."
        }
      >
        <button
          className={btn}
          onClick={() => {
            setLeft(ROUND_SECONDS);
            setPhase(sem ? "semantica" : "letra");
          }}
        >
          Começar os 60 segundos
        </button>
      </TaskShell>
    );
  }

  return (
    <TaskShell
      title={phase === "letra" ? "Palavras com F" : "Nomes de animais"}
      instrument="Inspirado no COWAT / ANT"
      instruction={`Restam ${left} segundos · ${words.length} registradas`}
      progress={((ROUND_SECONDS - left) / ROUND_SECONDS) * 100}
    >
      <form onSubmit={add}>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={phase === "letra" ? "Palavra com F…" : "Animal…"}
          className={field}
        />
      </form>
      <div className="mt-4 flex flex-wrap gap-2">
        {words.map((w) => (
          <span
            key={w}
            className="rounded-full border border-border bg-secondary px-3 py-1 text-[12px]"
          >
            {w}
          </span>
        ))}
      </div>
    </TaskShell>
  );
}
