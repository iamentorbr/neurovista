import type { Domain } from "@/lib/questions";
import type { TaskId, TaskMeta, TaskResult } from "./types";
import { pct } from "./types";

export const TASK_META: TaskMeta[] = [
  {
    id: "atencao",
    name: "Atenção sustentada e controle inibitório",
    instrument: "Inspirado no BTA / IVA-2 (go–no-go)",
    goal: "Mede omissões, respostas impulsivas, velocidade e variabilidade de resposta.",
    domains: ["atencao", "executivas"],
    minutes: 2,
  },
  {
    id: "stroop",
    name: "Interferência cor–palavra",
    instrument: "Inspirado no D-KEFS · Stroop",
    goal: "Mede controle inibitório e o custo de ignorar informação automática.",
    domains: ["executivas", "atencao"],
    minutes: 2,
  },
  {
    id: "trilhas",
    name: "Trilhas A e B",
    instrument: "Inspirado no Trail Making Test",
    goal: "Mede rastreio visual, velocidade de processamento e alternância de foco.",
    domains: ["executivas", "atencao"],
    minutes: 3,
  },
  {
    id: "classificacao",
    name: "Flexibilidade cognitiva",
    instrument: "Inspirado no WCST",
    goal: "Mede formação de conceitos, mudança de estratégia e erros perseverativos.",
    domains: ["executivas"],
    minutes: 4,
  },
  {
    id: "span",
    name: "Memória de trabalho (dígitos)",
    instrument: "Inspirado no WMS-IV / WAIS-IV",
    goal: "Mede amplitude de retenção imediata e manipulação mental da informação.",
    domains: ["memoria", "executivas"],
    minutes: 3,
  },
  {
    id: "lista",
    name: "Aprendizagem e memória verbal",
    instrument: "Inspirado no CVLT-3",
    goal: "Mede evocação livre, reconhecimento e falsos positivos.",
    domains: ["memoria"],
    minutes: 3,
  },
  {
    id: "fluencia",
    name: "Fluência verbal",
    instrument: "Inspirado no COWAT / ANT",
    goal: "Mede acesso lexical fonêmico e semântico sob tempo.",
    domains: ["memoria", "executivas"],
    minutes: 3,
  },
  {
    id: "matrizes",
    name: "Raciocínio visual por padrões",
    instrument: "Inspirado no WAIS-IV · Raciocínio Matricial",
    goal: "Mede raciocínio abstrato não verbal e detecção de regras.",
    domains: ["cognicao"],
    minutes: 5,
  },
  {
    id: "aritmetica",
    name: "Raciocínio matemático",
    instrument: "Inspirado no WAIS-IV · Aritmética",
    goal: "Mede raciocínio quantitativo e cálculo mental sob carga de memória.",
    domains: ["cognicao", "memoria"],
    minutes: 5,
  },
];

export const METRIC_LABEL: Record<string, string> = {
  acertos: "Acertos",
  itens: "Itens",
  precisao: "Precisão (%)",
  tempoSegundos: "Tempo (s)",
  tempoCongruente: "Tempo congruente (ms)",
  tempoIncongruente: "Tempo incongruente (ms)",
  interferencia: "Custo de interferência (ms)",
  tempoParteA: "Parte A (s)",
  tempoParteB: "Parte B (s)",
  errosParteA: "Erros parte A",
  errosParteB: "Erros parte B",
  custoAlternancia: "Custo de alternância (s)",
  omissoes: "Omissões",
  impulsividade: "Respostas impulsivas",
  tempoMedio: "Tempo médio (ms)",
  variabilidade: "Variabilidade (ms)",
  spanDireto: "Span direto",
  spanInverso: "Span inverso",
  spanTotal: "Span total",
  evocacaoLivre: "Evocação livre",
  reconhecimentoCorreto: "Reconhecimento correto",
  falsosPositivos: "Falsos positivos",
  totalPalavras: "Palavras da lista",
  fluenciaFonemica: "Fluência com F",
  fluenciaSemantica: "Fluência de animais",
  total: "Total",
  categorias: "Categorias completas",
  errosTotais: "Erros totais",
  errosPerseverativos: "Erros perseverativos",
  tentativas: "Tentativas",
};


export type TaskMap = Partial<Record<TaskId, TaskResult>>;

export interface TaskSummary {
  domains: Partial<Record<Domain, number>>;
  overall: number;
  completed: number;
  total: number;
  flags: string[];
}

function flagsFor(r: TaskResult): string[] {
  const m = r.metrics;
  const g = (k: string, fallback = 0) => m[k] ?? fallback;
  const out: string[] = [];
  switch (r.id) {
    case "atencao":
      if (g("omissoes", 0) >= 6) out.push("Muitas omissões na atenção sustentada (desatenção).");
      if (g("impulsividade", 0) >= 4) out.push("Respostas impulsivas frequentes (falha de inibição).");
      if (g("variabilidade", 0) >= 170) out.push("Alta variabilidade de tempo de resposta — padrão comum no TDAH.");
      break;
    case "stroop":
      if (g("interferencia", 0) >= 350) out.push("Custo de interferência elevado no Stroop.");
      if (g("acertos", 100) < 80) out.push("Precisão reduzida sob conflito cor–palavra.");
      break;
    case "trilhas":
      if (g("custoAlternancia", 0) >= 45) out.push("Custo alto ao alternar entre números e letras (flexibilidade).");
      if (g("errosParteB", 0) >= 3) out.push("Erros repetidos na parte B das trilhas.");
      break;
    case "classificacao":
      if (g("errosPerseverativos", 0) >= 6) out.push("Erros perseverativos: dificuldade de abandonar a regra antiga.");
      if (g("categorias", 0) <= 2) out.push("Poucas categorias completas na tarefa de flexibilidade.");
      break;
    case "span":
      if (g("spanInverso", 0) <= 3) out.push("Memória de trabalho reduzida na ordem inversa.");
      if (g("spanDireto", 0) >= 8) out.push("Amplitude de memória imediata acima do esperado.");
      break;
    case "lista":
      if (g("evocacaoLivre", 0) <= 5) out.push("Evocação livre abaixo do esperado.");
      if (g("falsosPositivos", 0) >= 4) out.push("Falsos positivos no reconhecimento (monitoramento da memória).");
      break;
    case "fluencia":
      if (g("fluenciaFonemica", 0) <= 7) out.push("Fluência fonêmica reduzida.");
      if (g("fluenciaSemantica", 0) >= 20) out.push("Fluência semântica acima da média.");
      break;
    case "matrizes":
      if (g("precisao", 0) >= 85) out.push("Raciocínio abstrato não verbal destacado.");
      if (g("precisao", 0) <= 40) out.push("Dificuldade na detecção de regras visuais.");
      break;
    case "aritmetica":
      if (g("precisao", 0) >= 85) out.push("Raciocínio quantitativo destacado.");
      if (g("precisao", 0) <= 40) out.push("Dificuldade no cálculo mental sob carga de memória.");
      break;
  }
  return out;
}

export function computeTaskSummary(map: TaskMap, taskIds?: readonly TaskId[]): TaskSummary {
  const byDomain: Partial<Record<Domain, number[]>> = {};
  const flags: string[] = [];
  let sum = 0;
  let completed = 0;

  const metaForMode = taskIds ? TASK_META.filter(({ id }) => taskIds.includes(id)) : TASK_META;
  for (const meta of metaForMode) {
    const r = map[meta.id];
    if (!r || r.skipped) continue;
    completed += 1;
    sum += r.score;
    flags.push(...flagsFor(r));
    for (const d of meta.domains) {
      byDomain[d] = [...(byDomain[d] ?? []), r.score];
    }
  }

  const domains: Partial<Record<Domain, number>> = {};
  for (const [d, list] of Object.entries(byDomain)) {
    const values = list as number[];
    domains[d as Domain] = pct(values.reduce((a, b) => a + b, 0) / values.length);
  }

  return {
    domains,
    overall: completed ? pct(sum / completed) : 0,
    completed,
    total: metaForMode.length,
    flags,
  };
}

export const PERF_LEVEL = (score: number) =>
  score >= 70 ? "Desempenho preservado" : score >= 45 ? "Desempenho intermediário" : "Desempenho abaixo do esperado";
