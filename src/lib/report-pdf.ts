import { ahItemsForScore, AH_TASK_IDS, asAhScore } from "@/lib/ah-screening";
import { CATEGORIES, DOMAINS, ITEMS, SCALE, itemText, type AgeGroup } from "@/lib/questions";
import { LEVEL_LABEL, asScore, type ScoreResult } from "@/lib/scoring";
import { suggestReferrals, type IntakeData, type WarmupData } from "@/lib/intake";
import { computeValidity } from "@/lib/intake";
import {
  AH_SCORE_NOTE,
  ahQuestionnaireSections,
  convergence,
  consentSections,
  criticalItems,
  effortIndex,
  intakeSections,
  warmupSummary,
} from "@/lib/report-sections";
import {
  computeTaskSummary,
  METRIC_LABEL,
  PERF_LEVEL,
  TASK_META,
  type TaskMap,
} from "@/lib/tasks/summary";

export interface ReportSubmission {
  id: string;
  respondent_name: string;
  respondent_email: string | null;
  respondent_age: number | null;
  age_group: string;
  scores: unknown;
  tasks?: unknown;
  answers?: unknown;
  intake?: unknown;
  warmup?: unknown;
  validity?: unknown;
  created_at: string;
}

export const SCALE_LABEL: Record<number, string> = Object.fromEntries(
  SCALE.map((s) => [s.value, s.label]),
);

const M = 44;
const W = 595.28; // A4 portrait pt
const H = 841.89;
const BRAND: [number, number, number] = [92, 110, 200];
const MUTED: [number, number, number] = [110, 116, 132];

type Doc = import("jspdf").jsPDF;

function slug(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

class Layout {
  y = M;
  constructor(readonly doc: Doc) {}

  space(n: number) {
    this.y += n;
    this.check(0);
  }

  check(need: number) {
    if (this.y + need > H - M - 24) {
      this.doc.addPage();
      this.y = M;
    }
  }

  title(text: string) {
    this.check(30);
    this.doc.setFont("helvetica", "bold").setFontSize(16).setTextColor(20, 22, 30);
    this.doc.text(text, M, this.y);
    this.y += 22;
  }

  section(text: string, need = 0) {
    this.check(34 + need);
    this.y += 8;
    this.doc
      .setFont("helvetica", "bold")
      .setFontSize(10)
      .setTextColor(...BRAND);
    this.doc.text(text.toUpperCase(), M, this.y);
    this.y += 6;
    this.doc.setDrawColor(224, 227, 238).line(M, this.y, W - M, this.y);
    this.y += 14;
  }

  text(text: string, opts: { muted?: boolean; size?: number; bold?: boolean } = {}) {
    const size = opts.size ?? 10;
    this.doc
      .setFont("helvetica", opts.bold ? "bold" : "normal")
      .setFontSize(size)
      .setTextColor(...(opts.muted ? MUTED : ([30, 33, 44] as [number, number, number])));
    const lines = this.doc.splitTextToSize(text, W - M * 2) as string[];
    for (const line of lines) {
      this.check(size + 4);
      this.doc.text(line, M, this.y);
      this.y += size + 4;
    }
  }

  bar(label: string, value: number, right: string) {
    this.check(30);
    this.doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(30, 33, 44);
    this.doc.text(label, M, this.y);
    this.doc.setTextColor(...MUTED);
    this.doc.text(right, W - M, this.y, { align: "right" });
    this.y += 6;
    const width = W - M * 2;
    this.doc.setFillColor(232, 235, 245).roundedRect(M, this.y, width, 5, 2.5, 2.5, "F");
    const filled = Math.max(0, Math.min(100, value)) / 100;
    if (filled > 0) {
      this.doc
        .setFillColor(...BRAND)
        .roundedRect(M, this.y, Math.max(width * filled, 3), 5, 2.5, 2.5, "F");
    }
    this.y += 18;
  }

  footer(note: string) {
    const pages = this.doc.getNumberOfPages();
    for (let p = 1; p <= pages; p++) {
      this.doc.setPage(p);
      this.doc
        .setFont("helvetica", "normal")
        .setFontSize(8)
        .setTextColor(...MUTED);
      this.doc.text(note, M, H - 28);
      this.doc.text(`${p}/${pages}`, W - M, H - 28, { align: "right" });
    }
  }
}

async function newDoc() {
  const { jsPDF } = await import("jspdf");
  return new jsPDF({ unit: "pt", format: "a4" }) as Doc;
}

const DISCLAIMER =
  "Este material é uma triagem preliminar de indicadores e não constitui diagnóstico. A interpretação deve ser feita por profissional habilitado, considerando história de vida, observação clínica e instrumentos padronizados.";

/** PDF completo de um relatório individual (questionário + tarefas). */
export async function downloadSubmissionPdf(sub: ReportSubmission) {
  const doc = await newDoc();
  const L = new Layout(doc);
  const sc = asScore(sub.scores);
  const ah = asAhScore(sub.scores);
  const taskIds = ah ? AH_TASK_IDS : undefined;
  const answers = (sub.answers ?? null) as Record<string, number> | null;
  const group: AgeGroup = sub.age_group === "crianca" ? "crianca" : "adulto";
  const tasks = (sub.tasks ?? {}) as TaskMap;
  const summary = computeTaskSummary(tasks, taskIds);

  L.title("NeuroVista — Relatório preliminar");
  L.text(
    `${sub.respondent_name} · ${sub.age_group === "crianca" ? "9 a 17 anos" : "Adulto"}${
      sub.respondent_age ? ` · ${sub.respondent_age} anos` : ""
    }`,
    { muted: true },
  );
  L.text(
    `Aplicação em ${fmtDate(sub.created_at)}${sub.respondent_email ? ` · ${sub.respondent_email}` : ""}`,
    { muted: true },
  );

  const sec = intakeSections((sub.intake ?? null) as IntakeData | null);
  const effort = effortIndex((sub.intake ?? null) as IntakeData | null);
  L.section("1. Contexto e anamnese");
  L.text("Registro do consentimento informado", { bold: true, size: 10 });
  for (const entry of consentSections(sub.intake)) {
    L.text(entry.label, { size: 9, muted: true });
    L.text(entry.value, { size: 9 });
  }
  L.space(4);
  if (!sec) {
    L.text("Anamnese não disponível nesta avaliação.", { muted: true, size: 9 });
  } else {
    const kv = (items: { label: string; value: string }[]) => {
      for (const i of items) {
        L.text(i.label, { size: 9, muted: true });
        L.text(i.value, { size: 9 });
      }
    };
    kv(sec.consentimento);
    L.space(4);
    L.text("Motivo da busca", { bold: true, size: 10 });
    kv(sec.motivo);
    L.space(4);
    L.text("Contextos afetados", { bold: true, size: 10 });
    if (!sec.contextos.length) L.text("Nenhum contexto marcado.", { size: 9, muted: true });
    for (const c of sec.contextos)
      L.text(
        `• ${c.nome}: ${c.frequencia}; ${c.prejuizo}; melhora com apoio/interesse: ${c.melhora}. Estratégias: ${c.estrategias}`,
        { size: 9 },
      );
    L.space(4);
    L.text("Linha do tempo do desenvolvimento", { bold: true, size: 10 });
    kv(sec.timeline);
    L.space(4);
    L.text("Estado no momento da aplicação", { bold: true, size: 10 });
    kv(sec.estado);
    L.text(sec.escalas.map((e) => `${e.label}: ${e.value}/10`).join("  ·  "), { size: 9 });
    L.space(4);
    L.text(`Esforço e compensação${effort !== null ? ` — média ${effort}/10` : ""}`, {
      bold: true,
      size: 10,
    });
    for (const e of sec.esforco) L.text(`• ${e.label} — ${e.value}/10`, { size: 9 });
  }

  if (ah) {
    L.section("2. Rastreio de Altas Habilidades");
    L.text(AH_SCORE_NOTE, { muted: true, size: 9 });
    L.text(`${ah.answered} de ${ahItemsForScore(ah).length} perguntas respondidas.`, { muted: true, size: 9 });
    L.space(6);
    const sections = ahQuestionnaireSections(ah, group, answers);
    for (const { name, value, label } of sections) {
      L.bar(name, value, `${value}/100 · ${label}`);
    }
    if (answers) {
      L.section("Questionário de Altas Habilidades: pontuação por item");
      for (const { name, items } of sections) {
        L.check(40);
        L.text(name, { bold: true, size: 10 });
        for (const { text, answer } of items) {
          L.text(text, { size: 9 });
          L.text(answer === undefined ? "Sem resposta" : `${answer}/3 · ${SCALE_LABEL[answer] ?? ""}`, {
            size: 9,
            muted: true,
          });
        }
        L.space(4);
      }
    }
  } else if (sc) {
    L.section("2. Indicadores autorrelatados — por bateria");
    L.text(`${sc.answered} de ${sc.total} perguntas respondidas.`, { muted: true, size: 9 });
    L.space(6);
    for (const c of CATEGORIES) {
      L.bar(c.name, sc.categories[c.id], `${sc.categories[c.id]} · ${LEVEL_LABEL[sc.level[c.id]]}`);
    }

    L.section("2. Indicadores autorrelatados — por domínio");
    for (const d of DOMAINS) {
      L.bar(d.name, sc.domains[d.id] ?? 0, String(sc.domains[d.id] ?? 0));
    }
  }

  const crit = criticalItems(answers);
  if (crit.length) {
    const g: AgeGroup = sub.age_group === "crianca" ? "crianca" : "adulto";
    L.section("Itens marcados com frequência máxima");
    for (const it of crit) L.text(`• ${itemText(it, g)}`, { size: 9 });
  }
  if (!ah && answers && Object.keys(answers).length) {
    const group: AgeGroup = sub.age_group === "crianca" ? "crianca" : "adulto";
    L.section("Questionário — pontuação por item");
    L.text("Cada item vale de 0 a 3 pontos, conforme a frequência relatada.", {
      muted: true,
      size: 9,
    });
    L.space(4);
    for (const c of CATEGORIES) {
      const items = ITEMS.filter((i) => i.category === c.id);
      L.check(40);
      L.space(4);
      L.text(c.name, { bold: true, size: 10 });
      let n = 0;
      for (const it of items) {
        n += 1;
        const v = answers[it.id];
        const dom = DOMAINS.find((d) => d.id === it.domain)?.name ?? it.domain;
        L.text(`${n}. ${itemText(it, group)}`, { size: 9 });
        L.text(
          v === undefined
            ? `   Sem resposta · ${dom}`
            : `   ${v}/3 — ${SCALE_LABEL[v] ?? ""} · ${dom}`,
          { size: 9, muted: true },
        );
      }
      L.space(4);
    }
  }

  L.section("3. Tarefas exploratórias de desempenho");
  L.text("Tarefas inspiradas em domínios cognitivos; não são instrumentos padronizados.", {
    muted: true,
    size: 9,
  });
  const wu = warmupSummary((sub.warmup ?? null) as WarmupData | null);
  if (wu.length) {
    L.text("Aquecimento (não pontua)", { bold: true, size: 10 });
    for (const w of wu) L.text(`${w.label}: ${w.value}`, { size: 9 });
    L.space(4);
  }
  if (!summary.completed) {
    L.text("As tarefas de desempenho não foram realizadas nesta avaliação.", { muted: true });
  } else {
    L.text(
      `Índice geral: ${summary.overall} · ${PERF_LEVEL(summary.overall)} — ${summary.completed} de ${summary.total} tarefas concluídas.`,
    );
    L.space(6);
    for (const d of DOMAINS) {
      const v = summary.domains[d.id];
      if (v === undefined) continue;
      L.bar(d.name, v, `${v} · ${PERF_LEVEL(v)}`);
    }

    if (summary.flags.length) {
      L.section("Observações de desempenho");
      for (const f of summary.flags) L.text(`• ${f}`);
    }

    L.section("Detalhe por tarefa");
    for (const meta of TASK_META) {
      const r = tasks[meta.id];
      if (!r || r.skipped || (taskIds && !taskIds.includes(meta.id))) continue;
      L.check(46);
      L.text(`${meta.name} — ${r.score} · ${PERF_LEVEL(r.score)}`, { bold: true });
      L.text(meta.instrument, { muted: true, size: 9 });
      const metrics = Object.entries(r.metrics)
        .map(([k, v]) => `${METRIC_LABEL[k] ?? k}: ${v}`)
        .join("   ·   ");
      if (metrics) L.text(metrics, { size: 9 });
      L.space(4);
    }
  }

  const validity =
    (!ah && Array.isArray(sub.validity) ? (sub.validity as string[]) : null) ??
    computeValidity(
      (sub.intake ?? null) as IntakeData | null,
      (sub.warmup ?? null) as WarmupData | null,
      tasks,
      taskIds,
    );
  const conv = convergence(sc, summary);
  L.section("4. Leitura integrada para a entrevista");
  if (!conv.length)
    L.text(
      ah
        ? "Explore na entrevista exemplos das áreas relatadas e considere o contexto de realização das tarefas."
        : "Cruzamento indisponível (requer questionário e tarefas).",
      { muted: true, size: 9 },
    );
  for (const c of conv)
    L.text(`• ${c.domain} — relato ${c.autorrelato} · desempenho ${c.desempenho}: ${c.leitura}`, {
      size: 9,
    });
  if (effort !== null && effort >= 7)
    L.text(`• Esforço/compensação autorrelatado alto (${effort}/10).`, { size: 9 });

  L.section("5. Condições de validade da triagem");
  for (const v of validity) L.text(`• ${v}`, { size: 9 });

  L.section("6. Encaminhamentos sugeridos");
  for (const r of suggestReferrals(sc, summary)) L.text(`• ${r}`, { size: 9 });

  L.section("Aviso", 60);
  L.text(DISCLAIMER, { muted: true, size: 9 });
  L.footer("NeuroVista · Relatório preliminar — uso profissional");

  doc.save(`relatorio-${slug(sub.respondent_name)}-${sub.created_at.slice(0, 10)}.pdf`);
}

/** PDF consolidado com todos os relatórios da lista filtrada. */
export async function downloadOverviewPdf(subs: ReportSubmission[], filtroDescricao?: string) {
  const doc = await newDoc();
  const L = new Layout(doc);

  L.title("NeuroVista — Relatório consolidado");
  L.text(`${subs.length} avaliação(ões) · gerado em ${fmtDate(new Date().toISOString())}`, {
    muted: true,
  });
  if (filtroDescricao) L.text(filtroDescricao, { muted: true, size: 9 });

  const withScores = subs
    .map((s) => asScore(s.scores))
    .filter((s): s is ScoreResult => !!s);

  if (withScores.length) {
    L.section("Médias por bateria");
    for (const c of CATEGORIES) {
      const avg = Math.round(
        withScores.reduce((a, s) => a + (s.categories[c.id] ?? 0), 0) / withScores.length,
      );
      const elevados = withScores.filter((s) => s.level[c.id] === "elevado").length;
      L.bar(c.name, avg, `média ${avg} · ${elevados} com indicadores expressivos`);
    }
  }

  const perf = subs
    .map((s) => computeTaskSummary((s.tasks ?? {}) as TaskMap))
    .filter((t) => t.completed > 0);
  if (perf.length) {
    L.section("Tarefas de desempenho — média do grupo");
    const overall = Math.round(perf.reduce((a, t) => a + t.overall, 0) / perf.length);
    L.text(
      `Índice geral médio: ${overall} · ${PERF_LEVEL(overall)} (${perf.length} avaliações com tarefas).`,
    );
    L.space(6);
    for (const d of DOMAINS) {
      const vals = perf.map((t) => t.domains[d.id]).filter((v): v is number => v !== undefined);
      if (!vals.length) continue;
      const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      L.bar(d.name, avg, String(avg));
    }
  }

  L.section("Avaliações");
  for (const s of subs) {
    const sc = asScore(s.scores);
    const ah = asAhScore(s.scores);
    const t = computeTaskSummary((s.tasks ?? {}) as TaskMap, ah ? AH_TASK_IDS : undefined);
    L.check(40);
    L.text(
      `${s.respondent_name} — ${fmtDate(s.created_at)} · ${
        s.age_group === "crianca" ? "9 a 17 anos" : "Adulto"
      }${s.respondent_age ? ` · ${s.respondent_age} anos` : ""}`,
      { bold: true },
    );
    if (ah) {
      L.text("Rastreio de Altas Habilidades", { size: 9 });
      const group = s.age_group === "crianca" ? "crianca" : "adulto";
      for (const { name, value, label } of ahQuestionnaireSections(ah, group, null)) {
        L.text(`${name} · ${value}/100 (${label})`, { size: 9 });
      }
    } else if (sc) {
      L.text(
        CATEGORIES.map(
          (c) => `${c.short}: ${sc.categories[c.id]} (${LEVEL_LABEL[sc.level[c.id]]})`,
        ).join("   ·   "),
        { size: 9 },
      );
    }
    L.text(
      t.completed
        ? `Tarefas: índice ${t.overall} · ${t.completed}/${t.total} concluídas`
        : "Tarefas: não realizadas",
      { size: 9, muted: true },
    );
    L.space(6);
  }

  L.section("Aviso", 60);
  L.text(DISCLAIMER, { muted: true, size: 9 });
  L.footer("NeuroVista · Relatório consolidado — uso profissional");

  doc.save(`relatorios-neurovista-${new Date().toISOString().slice(0, 10)}.pdf`);
}
