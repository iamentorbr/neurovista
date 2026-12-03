import type { TaskId } from "@/lib/tasks/types";
import type { ScoreResult } from "@/lib/scoring";
import type { TaskSummary, TaskMap } from "@/lib/tasks/summary";
import { TASK_META } from "@/lib/tasks/summary";

/* ------------------------------------------------------------------ */
/* Definições da anamnese estruturada (etapa 0 a 4)                    */
/* ------------------------------------------------------------------ */

export const ADAPTACOES = [
  { id: "fonte", label: "Fonte maior / texto ampliado" },
  { id: "tempo", label: "Mais tempo para responder" },
  { id: "estimulos", label: "Redução de estímulos e pausas mais frequentes" },
  { id: "leitura", label: "Preciso de ajuda com a leitura" },
  { id: "apoio", label: "Vou responder com apoio de outra pessoa" },
  { id: "nenhuma", label: "Não preciso de adaptação" },
];

export const CONTEXTOS = [
  { id: "trabalho", label: "Trabalho" },
  { id: "estudos", label: "Estudos" },
  { id: "domestica", label: "Organização doméstica" },
  { id: "relacionamentos", label: "Relacionamentos" },
  { id: "comunicacao", label: "Comunicação social" },
  { id: "rotina", label: "Rotina e autocuidado" },
  { id: "emocional", label: "Controle emocional" },
  { id: "sono", label: "Sono" },
  { id: "academico", label: "Desempenho acadêmico" },
  { id: "sensorial", label: "Sobrecarga sensorial" },
];

export const FREQ_OPCOES = [
  { value: 0, label: "Raramente" },
  { value: 1, label: "Algumas vezes por mês" },
  { value: 2, label: "Várias vezes por semana" },
  { value: 3, label: "Quase todos os dias" },
];

export const PREJUIZO_OPCOES = [
  { value: 0, label: "Sem prejuízo" },
  { value: 1, label: "Prejuízo leve" },
  { value: 2, label: "Prejuízo moderado" },
  { value: 3, label: "Prejuízo importante" },
];

export const MELHORA_OPCOES = [
  { value: "sim", label: "Sim, melhora muito" },
  { value: "as_vezes", label: "Às vezes melhora" },
  { value: "nao", label: "Não muda" },
  { value: "nao_sei", label: "Não sei informar" },
];

export const MOTIVO_CAMPOS = [
  { id: "gatilho", label: "O que motivou a busca pela avaliação neste momento?" },
  { id: "dificuldade", label: "Qual é a principal dificuldade percebida?" },
  { id: "situacoes", label: "Em quais situações ela aparece mais?" },
  { id: "inicio", label: "Quando essa dificuldade começou?" },
  { id: "expectativa", label: "O que você espera compreender com a avaliação?" },
];

export const TIMELINE_PERIODOS = [
  {
    id: "primeira_infancia",
    label: "Primeira infância",
    pergunta: "Como eram atenção, linguagem, brincadeiras, sensibilidade e interação?",
  },
  {
    id: "fundamental",
    label: "Ensino fundamental",
    pergunta:
      "Havia facilidade acima da média, distração, esquecimento ou necessidade de supervisão?",
  },
  {
    id: "adolescencia",
    label: "Adolescência",
    pergunta:
      "Surgiram isolamento, sobrecarga, procrastinação, ansiedade ou compensação por esforço?",
  },
  {
    id: "vida_adulta",
    label: "Vida adulta",
    pergunta:
      "Quando os prejuízos começaram a interferir no trabalho, nos estudos ou nos relacionamentos?",
  },
  {
    id: "atual",
    label: "Momento atual",
    pergunta: "Quais dificuldades são mais frequentes e incapacitantes hoje?",
  },
];

export const ESCALAS_ESTADO = [
  { id: "ansiedade", label: "Ansiedade agora" },
  { id: "cansaco", label: "Cansaço agora" },
  { id: "dor", label: "Dor ou desconforto" },
  { id: "motivacao", label: "Motivação para responder" },
  { id: "distracao", label: "Distração no ambiente" },
];

export const ESFORCO_ITENS = [
  {
    id: "esforco_geral",
    label:
      "Quanto esforço você normalmente precisa fazer para realizar tarefas que outras pessoas consideram simples?",
  },
  { id: "parecer_organizado", label: "Quanto esforço você faz para parecer organizado(a)?" },
  { id: "ultimo_momento", label: "Com que frequência termina tarefas no último momento?" },
  {
    id: "custo_desempenho",
    label: "Você tem bom desempenho, mas sente que precisa se esforçar muito mais que os outros?",
  },
  {
    id: "esgotamento",
    label: "Depois de períodos de concentração intensa, o quanto você fica esgotado(a)?",
  },
  {
    id: "urgencia",
    label: "Você precisa de urgência, interesse ou pressão externa para começar?",
  },
];

export const SUBSTANCIAS = [
  { id: "cafeina", label: "Cafeína hoje" },
  { id: "alcool", label: "Álcool nas últimas 24h" },
  { id: "nicotina", label: "Nicotina" },
  { id: "outras", label: "Outras substâncias" },
  { id: "nenhuma", label: "Nenhuma" },
];

export const SENSORIAL = [
  { id: "visual", label: "Dificuldade visual" },
  { id: "auditiva", label: "Dificuldade auditiva" },
  { id: "motora", label: "Dificuldade motora" },
  { id: "leitura", label: "Dificuldade de leitura" },
  { id: "nenhuma", label: "Nenhuma" },
];

/* ------------------------------------------------------------------ */
/* Tipos                                                               */
/* ------------------------------------------------------------------ */

export interface ContextoResposta {
  id: string;
  frequencia: number;
  prejuizo: number;
  estrategias: string;
  melhora: string;
}

export interface IntakeData {
  consentimento: { aceito: boolean; em: string; respondente: "proprio" | "responsavel" };
  adaptacoes: string[];
  motivo: Record<string, string>;
  contextos: ContextoResposta[];
  timeline: Record<string, string>;
  estado: {
    sonoHoras: string;
    sonoQualidade: string;
    medicacao: string;
    substancias: string[];
    fome: string;
    ambiente: string;
    dispositivo: string;
    familiaridadeDigital: string;
    sensorial: string[];
    idioma: string;
    escolaridade: string;
    escalas: Record<string, number>;
  };
  esforco: Record<string, number>;
}

export interface WarmupData {
  familiarizacao: {
    repetiuInstrucao: boolean;
    pediuEsclarecimento: boolean;
    dificuldadeTecnica: boolean;
    concluiu: boolean;
  };
  velocidade: {
    tentativas: number;
    latenciaMediana: number;
    variabilidade: number;
    antecipadas: number;
    omissoes: number;
    falsosAlarmes: number;
  };
  explicacao: string;
}

export const emptyIntake = (): IntakeData => ({
  consentimento: { aceito: false, em: "", respondente: "proprio" },
  adaptacoes: [],
  motivo: {},
  contextos: [],
  timeline: {},
  estado: {
    sonoHoras: "",
    sonoQualidade: "",
    medicacao: "",
    substancias: [],
    fome: "",
    ambiente: "",
    dispositivo: "",
    familiaridadeDigital: "",
    sensorial: [],
    idioma: "",
    escolaridade: "",
    escalas: {},
  },
  esforco: {},
});

/* ------------------------------------------------------------------ */
/* Condições de validade da triagem                                    */
/* ------------------------------------------------------------------ */

export interface TaskStatusEntry {
  id: string;
  nome: string;
  status: "concluida" | "nao_iniciada" | "interrompida";
}

export function taskStatuses(tasks: TaskMap, taskIds?: readonly TaskId[]): TaskStatusEntry[] {
  const metaForMode = taskIds ? TASK_META.filter(({ id }) => taskIds.includes(id)) : TASK_META;
  return metaForMode.map((m) => {
    const r = tasks[m.id];
    return {
      id: m.id,
      nome: m.name,
      status: !r ? "nao_iniciada" : r.skipped ? "interrompida" : "concluida",
    } as TaskStatusEntry;
  });
}

export function computeValidity(
  intake: IntakeData | null,
  warmup: WarmupData | null,
  tasks: TaskMap,
  taskIds?: readonly TaskId[],
): string[] {
  const out: string[] = [];
  const e = intake?.estado;

  if (e) {
    const horas = Number(e.sonoHoras);
    if (horas && horas < 6) out.push(`Sono insuficiente na noite anterior (${horas}h relatadas).`);
    if (e.sonoQualidade === "ruim") out.push("Qualidade de sono relatada como ruim.");
    if ((e.escalas["ansiedade"] ?? 0) >= 7) out.push("Ansiedade elevada no momento da aplicação.");
    if ((e.escalas["cansaco"] ?? 0) >= 7) out.push("Cansaço elevado no momento da aplicação.");
    if ((e.escalas["dor"] ?? 0) >= 5) out.push("Dor ou desconforto físico durante a aplicação.");
    if ((e.escalas["motivacao"] ?? 10) <= 4) out.push("Baixa motivação relatada para responder.");
    if ((e.escalas["distracao"] ?? 0) >= 6)
      out.push("Ambiente com ruído ou interrupções durante a aplicação.");
    if (e.ambiente === "interrupcoes") out.push("Interrupções relatadas durante a aplicação.");
    if (e.medicacao.trim()) out.push(`Uso de medicação relatado: ${e.medicacao.trim()}.`);
    if (e.substancias.some((s) => s !== "nenhuma"))
      out.push("Uso recente de cafeína, álcool ou outras substâncias.");
    if (e.fome === "sim") out.push("Fome relatada no momento da aplicação.");
    if (e.dispositivo === "celular") out.push("Aplicação realizada em celular (tela pequena).");
    if (e.familiaridadeDigital === "baixa")
      out.push("Baixa familiaridade com computador ou celular.");
    if (e.sensorial.some((s) => s !== "nenhuma"))
      out.push("Dificuldade visual, auditiva, motora ou de leitura relatada.");
    if (e.idioma && e.idioma !== "portugues")
      out.push("Português não é o idioma de maior domínio do respondente.");
  }

  if (intake && intake.adaptacoes.some((a) => a !== "nenhuma"))
    out.push("Foram solicitadas adaptações de aplicação.");

  const semHistorico = intake
    ? TIMELINE_PERIODOS.filter((p) => !intake.timeline[p.id] || intake.timeline[p.id] === "nao_sei")
        .length
    : 0;
  if (semHistorico >= 2) out.push("Histórico de desenvolvimento incompleto ou não recordado.");

  if (warmup) {
    const f = warmup.familiarizacao;
    if (f.repetiuInstrucao) out.push("Precisou repetir a instrução na familiarização.");
    if (f.pediuEsclarecimento) out.push("Pediu esclarecimento sobre a instrução.");
    if (f.dificuldadeTecnica) out.push("Relatou dificuldade técnica com o dispositivo.");
    if (warmup.velocidade.tentativas && warmup.velocidade.omissoes >= 5)
      out.push("Muitas respostas perdidas no exercício de velocidade (possível fator técnico).");
  }

  const st = taskStatuses(tasks, taskIds);
  const interrompidas = st.filter((s) => s.status === "interrompida").length;
  const naoIniciadas = st.filter((s) => s.status === "nao_iniciada").length;
  if (interrompidas) out.push(`${interrompidas} tarefa(s) interrompida(s) pelo respondente.`);
  if (naoIniciadas) out.push(`${naoIniciadas} tarefa(s) não iniciada(s).`);

  if (!out.length) out.push("Nenhuma condição relevante de interferência foi registrada.");
  return out;
}

/* ------------------------------------------------------------------ */
/* Encaminhamentos sugeridos (nunca diagnóstico)                       */
/* ------------------------------------------------------------------ */

export function suggestReferrals(
  scores: ScoreResult | null,
  summary: TaskSummary | null,
): string[] {
  const out: string[] = [];
  const cat = scores?.categories;
  const dom = summary?.domains ?? {};

  if ((cat?.tdah ?? 0) >= 40 || (dom.atencao ?? 100) < 45 || (dom.executivas ?? 100) < 45)
    out.push("Investigar atenção e funções executivas com entrevista clínica e instrumentos padronizados.");
  if ((cat?.tea ?? 0) >= 40)
    out.push("Investigar desenvolvimento social, comunicação e perfil sensorial.");
  if ((cat?.ah ?? 0) >= 50 || (dom.cognicao ?? 0) >= 75)
    out.push("Investigar altas habilidades com avaliação cognitiva padronizada.");
  if ((cat?.emo ?? 0) >= 40) out.push("Avaliar ansiedade, humor e qualidade do sono.");
  if ((dom.memoria ?? 100) < 45)
    out.push("Investigar aprendizagem e memória com instrumentos formais.");

  out.push("Entrevista clínica complementar é necessária antes de qualquer conclusão.");
  return out;
}
