import { useEffect, useState } from "react";
import { TaskShell, btn, field } from "./task-shell";
import { pct, scale, shuffle, type TaskProps } from "@/lib/tasks/types";

const TARGETS = [
  "banana", "cadeira", "martelo", "camisa", "uva", "mesa",
  "alicate", "meia", "pera", "sofá", "chave", "calça",
];
const DISTRACTORS = [
  "laranja", "poltrona", "serrote", "casaco", "abacaxi", "estante",
  "parafuso", "sapato", "manga", "armário", "prego", "saia",
];

const STUDY_SECONDS = 30;

function normalize(s: string) {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function ListaTask({ onDone }: TaskProps) {
  const [phase, setPhase] = useState<"intro" | "estudo" | "distrator" | "evocacao" | "reconhecimento">("intro");
  const [left, setLeft] = useState(STUDY_SECONDS);
  const [recall, setRecall] = useState("");
  const [recalled, setRecalled] = useState(0);
  const [options] = useState(() => shuffle([...TARGETS, ...DISTRACTORS]));
  const [picked, setPicked] = useState<string[]>([]);
  const [mathIdx, setMathIdx] = useState(0);
  const [mathValue, setMathValue] = useState("");

  const mathItems = [
    { q: "17 + 26", a: 43 },
    { q: "62 − 28", a: 34 },
    { q: "8 × 7", a: 56 },
  ];

  useEffect(() => {
    if (phase !== "estudo") return;
    if (left <= 0) {
      setPhase("distrator");
      return;
    }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left]);

  function finishRecall() {
    const typed = new Set(
      recall
        .split(/[\s,;\n]+/)
        .map(normalize)
        .filter(Boolean),
    );
    const hits = TARGETS.filter((w) => typed.has(normalize(w))).length;
    setRecalled(hits);
    setPhase("reconhecimento");
  }

  function finishRecognition() {
    const hits = picked.filter((w) => TARGETS.includes(w)).length;
    const falsePositives = picked.length - hits;
    onDone({
      score: pct(
        scale(recalled, 11, 2) * 0.5 +
          scale(hits, 12, 4) * 0.35 +
          scale(falsePositives, 0, 6) * 0.15,
      ),
      metrics: {
        evocacaoLivre: recalled,
        reconhecimentoCorreto: hits,
        falsosPositivos: falsePositives,
        totalPalavras: TARGETS.length,
      },
    });
  }

  if (phase === "intro") {
    return (
      <TaskShell
        title="Aprendizagem e memória verbal"
        instrument="Inspirado no CVLT-3"
        instruction="Você verá 12 palavras por 30 segundos. Memorize o máximo que conseguir. Depois faremos uma pequena distração e você vai escrever as palavras que lembrar."
      >
        <button className={btn} onClick={() => setPhase("estudo")}>
          Começar
        </button>
      </TaskShell>
    );
  }

  if (phase === "estudo") {
    return (
      <TaskShell
        title="Memorize as palavras"
        instrument="Inspirado no CVLT-3"
        instruction={`Restam ${left} segundos.`}
        progress={((STUDY_SECONDS - left) / STUDY_SECONDS) * 100}
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {TARGETS.map((w) => (
            <div
              key={w}
              className="rounded-2xl border border-border bg-secondary px-3 py-3 text-center text-[14px] font-medium"
            >
              {w}
            </div>
          ))}
        </div>
      </TaskShell>
    );
  }

  if (phase === "distrator") {
    const item = mathItems[mathIdx]!;
    return (
      <TaskShell
        title="Pequena pausa de cálculo"
        instrument="Intervalo de interferência"
        instruction="Resolva estas três contas antes de lembrar as palavras."
        progress={(mathIdx / mathItems.length) * 100}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (mathIdx === mathItems.length - 1) setPhase("evocacao");
            else setMathIdx(mathIdx + 1);
            setMathValue("");
          }}
          className="space-y-3"
        >
          <p className="font-display text-3xl">{item.q} = ?</p>
          <input
            autoFocus
            value={mathValue}
            inputMode="numeric"
            onChange={(e) => setMathValue(e.target.value.replace(/[^\d-]/g, ""))}
            className={field}
            placeholder="Resposta"
          />
          <button className={btn}>Continuar</button>
        </form>
      </TaskShell>
    );
  }

  if (phase === "evocacao") {
    return (
      <TaskShell
        title="Quais palavras você lembra?"
        instrument="Inspirado no CVLT-3 · evocação livre"
        instruction="Escreva todas as palavras que lembrar, separadas por vírgula. A ordem não importa."
      >
        <textarea
          autoFocus
          value={recall}
          onChange={(e) => setRecall(e.target.value)}
          rows={4}
          className={field}
          placeholder="ex.: banana, mesa, chave…"
        />
        <button className={`${btn} mt-3`} onClick={finishRecall}>
          Confirmar
        </button>
      </TaskShell>
    );
  }

  return (
    <TaskShell
      title="Reconhecimento"
      instrument="Inspirado no CVLT-3 · reconhecimento"
      instruction="Marque apenas as palavras que estavam na lista original."
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((w) => {
          const on = picked.includes(w);
          return (
            <button
              key={w}
              onClick={() => setPicked(on ? picked.filter((p) => p !== w) : [...picked, w])}
              className={`rounded-2xl border px-3 py-3 text-[13px] transition-colors ${
                on ? "border-brand bg-brand/10 font-semibold" : "border-border bg-secondary"
              }`}
            >
              {w}
            </button>
          );
        })}
      </div>
      <button className={`${btn} mt-4`} onClick={finishRecognition}>
        Finalizar tarefa
      </button>
    </TaskShell>
  );
}
