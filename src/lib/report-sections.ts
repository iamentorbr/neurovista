import { AH_DIMENSIONS, ahItemsForScore, ahItemText, type AhScore } from "@/lib/ah-screening";
import { LEVEL_LABEL } from "@/lib/scoring";
import type { AgeGroup } from "@/lib/questions";
import { DOMAINS, ITEMS, type Domain } from "@/lib/questions";
import type { ScoreResult } from "@/lib/scoring";
import type { TaskSummary } from "@/lib/tasks/summary";
import {
  ADAPTACOES,
  CONTEXTOS,
  ESCALAS_ESTADO,
  ESFORCO_ITENS,
  FREQ_OPCOES,
  MELHORA_OPCOES,
  MOTIVO_CAMPOS,
  PREJUIZO_OPCOES,
  SENSORIAL,
  SUBSTANCIAS,
  TIMELINE_PERIODOS,
  type IntakeData,
  type WarmupData,
} from "@/lib/intake";

const lbl = (list: { id?: string; value?: string | number; label: string }[], v: unknown) =>
  list.find((o) => (o.id ?? o.value) === v)?.label ?? String(v ?? "");

const ESTADO_LABEL: Record<string, Record<string, string>> = {
  sonoQualidade: { boa: "Boa", regular: "Regular", ruim: "Ruim" },
  fome: { nao: "Não", sim: "Sim" },
  ambiente: {
    silencioso: "Silencioso e sem interrupções",
    ruido: "Com ruído",
    interrupcoes: "Com interrupções frequentes",
  },
  dispositivo: { computador: "Computador", tablet: "Tablet", celular: "Celular" },
  familiaridadeDigital: { alta: "Alta", media: "Média", baixa: "Baixa" },
  idioma: { portugues: "Português", outro: "Outro idioma" },
};

export interface KV {
  label: string;
  value: string;
}

/** Registro salvo do aceite; não presume identidade ou consentimento ausentes. */
export function consentSections(intake: unknown): KV[] {
  const data = intake && typeof intake === "object"
    ? (intake as Record<string, unknown>)["consentimentoDados"]
    : null;
  if (!data || typeof data !== "object") {
    return [{ label: "Consentimento informado (LGPD)", value: "Sem registro nesta avaliação" }];
  }
  const record = data as Record<string, unknown>;
  const date = (raw: unknown) => {
    if (typeof raw !== "string" || !raw.trim()) return "Não registrado";
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return "Data inválida no registro original";
    return `${new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
    }).format(parsed)} (horário de Brasília) · ${raw}`;
  };
  return [
    { label: "Confirmação do consentimento", value: record["accepted"] === true ? "Aceite confirmado" : record["accepted"] === false ? "Não aceito" : "Confirmação não registrada" },
    { label: "Responsável pelo aceite", value: record["respondent"] === "responsavel" ? "Responsável legal pelo avaliado" : record["respondent"] === "proprio" ? "Próprio avaliado" : "Não registrado" },
    { label: "Nome de quem autorizou", value: typeof record["name"] === "string" && record["name"].trim() ? record["name"].trim() : "Não coletado neste registro; o nome do avaliado não comprova a identidade de quem autorizou" },
    { label: "Data e hora do aceite", value: date(record["at"]) },
    { label: "Data e hora do registro no sistema", value: date(record["registradoEm"]) },
    { label: "Versão do consentimento", value: typeof record["version"] === "string" && record["version"].trim() ? record["version"] : "Não registrada" },
  ];
}

/** Anamnese estruturada em blocos legíveis para a profissional. */
export function intakeSections(intake: IntakeData | null) {
  if (!intake) return null;
  const e = intake.estado;
  const v = (k: keyof typeof ESTADO_LABEL, raw: string) =>
    raw ? (ESTADO_LABEL[k]?.[raw] ?? raw) : "—";

  return {
    consentimento: [
      {
        label: "Respondente",
        value:
          intake.consentimento?.respondente === "responsavel"
            ? "Responsável legal (heterorrelato)"
            : "Próprio avaliado (autorrelato)",
      },
      {
        label: "Adaptações solicitadas",
        value: intake.adaptacoes.length
          ? intake.adaptacoes.map((a) => lbl(ADAPTACOES, a)).join(", ")
          : "Nenhuma informada",
      },
    ] as KV[],
    motivo: MOTIVO_CAMPOS.map((m) => ({
      label: m.label,
      value: intake.motivo[m.id]?.trim() || "—",
    })),
    contextos: intake.contextos.map((c) => ({
      nome: lbl(CONTEXTOS, c.id),
      frequencia: lbl(FREQ_OPCOES, c.frequencia),
      prejuizo: lbl(PREJUIZO_OPCOES, c.prejuizo),
      prejuizoNivel: c.prejuizo,
      estrategias: c.estrategias?.trim() || "—",
      melhora: c.melhora ? lbl(MELHORA_OPCOES, c.melhora) : "—",
    })),
    timeline: TIMELINE_PERIODOS.map((p) => {
      const raw = intake.timeline[p.id];
      return {
        label: p.label,
        value: !raw ? "Não respondido" : raw === "nao_sei" ? "Não sabe informar" : raw,
      };
    }),
    estado: [
      { label: "Sono na noite anterior", value: e.sonoHoras ? `${e.sonoHoras}h` : "—" },
      { label: "Qualidade do sono", value: v("sonoQualidade", e.sonoQualidade) },
      { label: "Medicação em uso", value: e.medicacao?.trim() || "Nenhuma informada" },
      {
        label: "Substâncias recentes",
        value: e.substancias.length
          ? e.substancias.map((s) => lbl(SUBSTANCIAS, s)).join(", ")
          : "—",
      },
      { label: "Fome", value: v("fome", e.fome) },
      { label: "Ambiente", value: v("ambiente", e.ambiente) },
      { label: "Dispositivo", value: v("dispositivo", e.dispositivo) },
      { label: "Familiaridade digital", value: v("familiaridadeDigital", e.familiaridadeDigital) },
      {
        label: "Dificuldades sensoriais/motoras",
        value: e.sensorial.length ? e.sensorial.map((s) => lbl(SENSORIAL, s)).join(", ") : "—",
      },
      { label: "Idioma de maior domínio", value: v("idioma", e.idioma) },
      { label: "Escolaridade / formação", value: e.escolaridade?.trim() || "—" },
    ] as KV[],
    escalas: ESCALAS_ESTADO.map((s) => ({ label: s.label, value: e.escalas[s.id] ?? 0 })),
    esforco: ESFORCO_ITENS.map((i) => ({ label: i.label, value: intake.esforco[i.id] ?? 0 })),
  };
}

/** Média do autorrelato de esforço/compensação (0–10), ou null. */
export function effortIndex(intake: IntakeData | null) {
  if (!intake) return null;
  const vals = ESFORCO_ITENS.map((i) => intake.esforco[i.id]).filter(
    (n): n is number => typeof n === "number",
  );
  if (!vals.length) return null;
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
}

/** Itens do questionário marcados com frequência máxima (3). */
export function criticalItems(answers: Record<string, number> | null) {
  if (!answers) return [];
  return ITEMS.filter((i) => answers[i.id] === 3);
}

export interface Convergence {
  domain: string;
  autorrelato: number;
  desempenho: number;
  leitura: string;
  tipo: "convergente" | "divergente" | "neutro";
}

/**
 * Cruza autorrelato (0–100, maior = mais queixa; em "cognição elevada", maior = mais
 * indicadores) com desempenho nas tarefas (0–100, maior = melhor). Apenas leitura
 * descritiva para orientar a entrevista; não é conclusão clínica.
 */
export function convergence(
  scores: ScoreResult | null,
  summary: TaskSummary | null,
): Convergence[] {
  if (!scores || !summary || !summary.completed) return [];
  const out: Convergence[] = [];
  const ids: Domain[] = ["atencao", "executivas", "memoria", "cognicao"];
  for (const id of ids) {
    const a = scores.domains[id];
    const d = summary.domains[id];
    if (a === undefined || d === undefined) continue;
    const name = DOMAINS.find((x) => x.id === id)?.name ?? id;
    let leitura = "Sem discrepância relevante entre relato e desempenho.";
    let tipo: Convergence["tipo"] = "neutro";
    if (id === "cognicao") {
      if (a >= 50 && d >= 70) {
        leitura = "Relato de indicadores elevados acompanhado de bom desempenho.";
        tipo = "convergente";
      } else if (a >= 50 && d < 45) {
        leitura = "Relato de indicadores elevados sem correspondência no desempenho.";
        tipo = "divergente";
      } else if (a < 40 && d >= 75) {
        leitura = "Desempenho destacado não percebido no relato.";
        tipo = "divergente";
      }
    } else {
      if (a >= 50 && d < 45) {
        leitura = "Queixa relatada acompanhada de desempenho reduzido.";
        tipo = "convergente";
      } else if (a >= 50 && d >= 70) {
        leitura =
          "Queixa relatada com desempenho preservado — considerar esforço compensatório, contexto ou ansiedade.";
        tipo = "divergente";
      } else if (a < 40 && d < 45) {
        leitura = "Desempenho reduzido sem queixa correspondente no relato.";
        tipo = "divergente";
      }
    }
    out.push({ domain: name, autorrelato: a, desempenho: d, leitura, tipo });
  }
  return out;
}

export function warmupSummary(w: WarmupData | null): KV[] {
  if (!w) return [];
  const f = w.familiarizacao;
  const s = w.velocidade;
  const yes = (b: boolean) => (b ? "Sim" : "Não");
  const out: KV[] = [
    { label: "Concluiu a familiarização", value: yes(f.concluiu) },
    { label: "Repetiu a instrução", value: yes(f.repetiuInstrucao) },
    { label: "Pediu esclarecimento", value: yes(f.pediuEsclarecimento) },
    { label: "Dificuldade técnica", value: yes(f.dificuldadeTecnica) },
  ];
  if (s.tentativas) {
    out.push(
      { label: "Tempo de reação mediano", value: `${s.latenciaMediana} ms` },
      { label: "Variabilidade", value: `${s.variabilidade} ms` },
      { label: "Respostas antecipadas", value: String(s.antecipadas) },
      { label: "Omissões", value: String(s.omissoes) },
      { label: "Falsos alarmes", value: String(s.falsosAlarmes) },
    );
  } else {
    out.push({ label: "Exercício de velocidade", value: "Não realizado" });
  }
  if (w.explicacao?.trim())
    out.push({ label: "Explicação com as próprias palavras", value: w.explicacao.trim() });
  return out;
}

export function ahQuestionnaireSections(
  score: AhScore,
  group: AgeGroup,
  answers: Record<string, number> | null,
) {
  return AH_DIMENSIONS.map(({ id, name }) => ({
    id,
    name,
    value: score.dimensions[id],
    label: LEVEL_LABEL[score.level[id]],
    items: ahItemsForScore(score).filter((item) => item.dimension === id).map((item) => ({
      id: item.id,
      text: ahItemText(item, group),
      answer: answers?.[item.id],
    })),
  }));
}

export const AH_SCORE_NOTE =
  "Pontuações descritivas de 0 a 100, calculadas a partir das respostas. Uso em triagem preliminar.";
