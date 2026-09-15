import { useState } from "react";
import { TaskShell, btn, field } from "./task-shell";
import { pct, scale, type TaskProps } from "@/lib/tasks/types";
import type { AgeGroup } from "@/lib/questions";

interface Problem {
  q: string;
  a: number;
}

const CRIANCA: Problem[] = [
  { q: "Ana tinha 15 figurinhas e ganhou 9. Com quantas ficou?", a: 24 },
  { q: "Um caderno custa R$ 12. Quanto custam 4 cadernos?", a: 48 },
  { q: "Havia 30 alunos e 7 saíram. Quantos ficaram?", a: 23 },
  { q: "Uma caixa tem 6 fileiras de 7 doces. Quantos doces há?", a: 42 },
  { q: "Pedro gastou R$ 35 e ficou com R$ 18. Quanto tinha antes?", a: 53 },
  { q: "72 balas divididas igualmente entre 8 crianças. Quantas para cada uma?", a: 9 },
  { q: "Um filme começa às 14h e dura 95 minutos. Quantos minutos faltam para as 16h depois que ele acaba?", a: 25 },
  { q: "Metade de 84 mais 13 é igual a quanto?", a: 55 },
];

const ADULTO: Problem[] = [
  { q: "Um produto de R$ 240 recebe 15% de desconto. Qual o valor final em reais?", a: 204 },
  { q: "Em 3 horas percorre-se 210 km. Em quantos km se avança em 40 minutos?", a: 46.67 },
  { q: "Se 7 pessoas fazem um trabalho em 12 dias, quantos dias levam 4 pessoas no mesmo ritmo?", a: 21 },
  { q: "Qual o próximo número da sequência 3, 6, 12, 24, 48, …?", a: 96 },
  { q: "Um valor de R$ 1.200 rende 5% ao mês. Qual o total após 1 mês, em reais?", a: 1260 },
  { q: "A média de 4 notas é 7,5. Qual a soma das notas?", a: 30 },
  { q: "Uma tarefa foi 40% concluída e faltam 90 itens. Quantos itens há no total?", a: 150 },
  { q: "Três quintos de 155 é igual a quanto?", a: 93 },
];

export function AritmeticaTask({ onDone, ageGroup }: TaskProps & { ageGroup: AgeGroup }) {
  const problems = ageGroup === "crianca" ? CRIANCA : ADULTO;
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [hits, setHits] = useState(0);
  const [value, setValue] = useState("");
  const [t0, setT0] = useState(0);

  const p = problems[i]!;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const given = Number(value.replace(",", "."));
    const correct = Number.isFinite(given) && Math.abs(given - p.a) <= Math.max(0.5, p.a * 0.01);
    const total = correct ? hits + 1 : hits;
    if (correct) setHits(total);
    setValue("");
    if (i === problems.length - 1) {
      const secs = Math.round((Date.now() - t0) / 1000);
      const acc = (total / problems.length) * 100;
      onDone({
        score: pct(acc * 0.85 + scale(secs, 120, 600) * 0.15),
        metrics: {
          acertos: total,
          itens: problems.length,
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
        title="Raciocínio matemático"
        instrument="Inspirado no WAIS-IV · Aritmética"
        instruction="São 8 problemas de cálculo mental. Resolva de cabeça, sem calculadora, e escreva apenas o número da resposta."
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
      title="Raciocínio matemático"
      instrument="Inspirado no WAIS-IV · Aritmética"
      instruction="Responda apenas com o número."
      progress={(i / problems.length) * 100}
    >
      <form onSubmit={submit} className="space-y-3">
        <p className="rounded-3xl border border-border bg-secondary p-5 text-[17px] leading-relaxed">
          {p.q}
        </p>
        <input
          autoFocus
          value={value}
          inputMode="decimal"
          onChange={(e) => setValue(e.target.value.replace(/[^\d.,-]/g, ""))}
          placeholder="Resposta"
          className={field}
        />
        <button className={btn}>
          {i === problems.length - 1 ? "Finalizar tarefa" : "Próxima"}
        </button>
      </form>
      <p className="mt-3 text-center text-[12px] text-muted-foreground">
        {i + 1} de {problems.length}
      </p>
    </TaskShell>
  );
}
