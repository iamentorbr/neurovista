import { useEffect, useRef, useState } from "react";
import { TaskShell, btn, field } from "./task-shell";
import { pct, scale, type TaskProps } from "@/lib/tasks/types";

const ROUND_SECONDS = 60;
const SEPARATORS = /[,;\n\r\t]/;

function normalize(s: string) {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/** Divide o texto bruto: tudo antes do último separador vira palavra registrada. */
function splitRaw(raw: string) {
  const parts = raw.split(SEPARATORS);
  const pending = parts[parts.length - 1] ?? "";
  const committed = parts.slice(0, -1).map((p) => p.trim()).filter(Boolean);
  return { committed, pending };
}

/** Todas as palavras válidas, sem repetições, incluindo a que está sendo digitada. */
function allWords(raw: string) {
  const { committed, pending } = splitRaw(raw);
  const list = [...committed, ...(pending.trim() ? [pending.trim()] : [])];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const w of list) {
    const k = normalize(w);
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(w);
  }
  return out;
}

export function FluenciaTask({ onDone }: TaskProps) {
  const [phase, setPhase] = useState<"intro" | "letra" | "ponte" | "semantica">("intro");
  const [left, setLeft] = useState(ROUND_SECONDS);
  const [raw, setRaw] = useState("");
  const [letterScore, setLetterScore] = useState(0);
  const rawRef = useRef("");
  rawRef.current = raw;

  const running = phase === "letra" || phase === "semantica";
  const { committed, pending } = splitRaw(raw);
  const liveCount = allWords(raw).length;

  useEffect(() => {
    if (!running) return;
    if (left <= 0) {
      const words = allWords(rawRef.current);
      const valid =
        phase === "letra" ? words.filter((w) => normalize(w).startsWith("f")).length : words.length;
      if (phase === "letra") {
        setLetterScore(valid);
        setRaw("");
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
  }, [running, left, phase, letterScore, onDone]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pending.trim()) setRaw(raw + ", ");
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === " " && pending.trim()) {
      e.preventDefault();
      setRaw(raw + ", ");
    }
  }

  if (phase === "intro" || phase === "ponte") {
    const sem = phase === "ponte";
    return (
      <TaskShell
        title={sem ? "Fluência verbal — categoria" : "Fluência verbal — letra F"}
        instrument="Inspirado no COWAT / ANT"
        instruction={
          sem
            ? "Agora, em 60 segundos, escreva o máximo de ANIMAIS que conseguir lembrar. Separe por vírgula, espaço ou Enter — cada palavra é contada automaticamente."
            : "Em 60 segundos, escreva o máximo de palavras que começarem com a letra F. Separe por vírgula, espaço ou Enter — cada palavra é contada automaticamente. Apagando a vírgula, a palavra volta para a digitação. Não valem nomes próprios."
        }
      >
        <button
          className={btn}
          onClick={() => {
            setLeft(ROUND_SECONDS);
            setRaw("");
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
      instruction={`Restam ${left} segundos · ${liveCount} registradas`}
      progress={((ROUND_SECONDS - left) / ROUND_SECONDS) * 100}
    >
      <form onSubmit={onSubmit}>
        <input
          autoFocus
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={
            phase === "letra" ? "faca, flor, futebol…" : "gato, cavalo, tucano…"
          }
          className={field}
        />
      </form>
      <p className="mt-2 text-[11px] text-muted-foreground">
        Escreva separando por vírgula. Palavras repetidas são contadas uma única vez.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {committed.map((w, i) => (
          <span
            key={`${w}-${i}`}
            className="rounded-full border border-border bg-secondary px-3 py-1 text-[12px]"
          >
            {w}
          </span>
        ))}
        {pending.trim() && (
          <span className="rounded-full border border-dashed border-border px-3 py-1 text-[12px] text-muted-foreground">
            {pending.trim()}
          </span>
        )}
      </div>
    </TaskShell>
  );
}
