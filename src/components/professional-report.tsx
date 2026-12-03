import { ahItemsForScore, AH_TASK_IDS, asAhScore } from "@/lib/ah-screening";
import type { ReactNode } from "react";
import { CATEGORIES, DOMAINS, ITEMS, SCALE, itemText, type AgeGroup } from "@/lib/questions";
import { LEVEL_LABEL, asScore, type ScoreResult } from "@/lib/scoring";
import { TaskResults } from "@/components/task-results";
import { computeTaskSummary, type TaskMap } from "@/lib/tasks/summary";
import {
  computeValidity,
  suggestReferrals,
  taskStatuses,
  type IntakeData,
  type WarmupData,
} from "@/lib/intake";
import {
  AH_SCORE_NOTE,
  ahQuestionnaireSections,
  convergence,
  consentSections,
  criticalItems,
  effortIndex,
  intakeSections,
  warmupSummary,
  type KV,
} from "@/lib/report-sections";

export interface ReportData {
  respondent_email: string | null;
  age_group: string;
  scores: unknown;
  tasks: unknown;
  answers: unknown;
  intake?: unknown;
  warmup?: unknown;
  validity?: unknown;
}

const SCALE_LABEL: Record<number, string> = Object.fromEntries(
  SCALE.map((s) => [s.value, s.label]),
);
const label = "text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase";

function Part({
  n,
  title,
  note,
  children,
}: {
  n: number;
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-background/60 p-5">
      <div className="flex items-baseline gap-3">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand/15 text-[11px] font-semibold text-brand">
          {n}
        </span>
        <div>
          <h3 className="text-[16px] font-semibold">{title}</h3>
          <p className="mt-0.5 text-[12px] text-muted-foreground">{note}</p>
        </div>
      </div>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function Grid({ items }: { items: KV[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-2 text-[12px] sm:grid-cols-2">
      {items.map((i) => (
        <div key={i.label} className="border-b border-border/60 pb-1.5">
          <dt className="text-muted-foreground">{i.label}</dt>
          <dd className="mt-0.5 whitespace-pre-wrap">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Bar({
  name,
  value,
  right,
  max = 100,
}: {
  name: string;
  value: number;
  right: string;
  max?: number;
}) {
  return (
    <div>
      <div className="flex justify-between gap-2 text-[12px]">
        <span>{name}</span>
        <span className="text-muted-foreground">{right}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-brand"
          style={{ width: `${(value / max) * 100}%` }}
        />
      </div>
    </div>
  );
}

export function ProfessionalReport({ s }: { s: ReportData }) {
  const sc = asScore(s.scores);
  const ah = asAhScore(s.scores);
  const taskIds = ah ? AH_TASK_IDS : undefined;
  const tasks = (s.tasks ?? {}) as TaskMap;
  const answers = (s.answers ?? null) as Record<string, number> | null;
  const intake = (s.intake ?? null) as IntakeData | null;
  const warmup = (s.warmup ?? null) as WarmupData | null;
  const group: AgeGroup = s.age_group === "crianca" ? "crianca" : "adulto";
  const summary = computeTaskSummary(tasks, taskIds);
  const ahSections = ah ? ahQuestionnaireSections(ah, group, answers) : [];
  const sec = intakeSections(intake);
  const effort = effortIndex(intake);
  const critical = criticalItems(answers);
  const conv = convergence(sc, summary);
  const validity = !ah && Array.isArray(s.validity)
    ? (s.validity as string[])
    : computeValidity(intake, warmup, tasks, taskIds);
  const statuses = taskStatuses(tasks, taskIds);
  const wu = warmupSummary(warmup);

  return (
    <div className="space-y-4">
      {/* 1 — Contexto */}
      <Part
        n={1}
        title="Contexto e anamnese"
        note="Informações relatadas antes dos testes. Servem para interpretar, não corrigem nenhum resultado."
      >
        <div>
          <p className={label}>Registro do consentimento informado</p>
          <div className="mt-2">
            <Grid items={consentSections(s.intake)} />
          </div>
        </div>
        {sec ? (
          <>
            <Grid items={sec.consentimento} />
            <div>
              <p className={label}>Motivo da busca</p>
              <div className="mt-2">
                <Grid items={sec.motivo} />
              </div>
            </div>
            <div>
              <p className={label}>Contextos afetados</p>
              {sec.contextos.length ? (
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left text-[12px]">
                    <thead className="text-muted-foreground">
                      <tr>
                        <th className="py-1 pr-3 font-medium">Contexto</th>
                        <th className="py-1 pr-3 font-medium">Frequência</th>
                        <th className="py-1 pr-3 font-medium">Prejuízo</th>
                        <th className="py-1 pr-3 font-medium">Melhora com apoio/interesse</th>
                        <th className="py-1 font-medium">Estratégias</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sec.contextos.map((c) => (
                        <tr key={c.nome} className="border-t border-border/60 align-top">
                          <td className="py-1.5 pr-3 font-medium">{c.nome}</td>
                          <td className="py-1.5 pr-3">{c.frequencia}</td>
                          <td
                            className={`py-1.5 pr-3 ${c.prejuizoNivel >= 2 ? "font-semibold" : ""}`}
                          >
                            {c.prejuizo}
                          </td>
                          <td className="py-1.5 pr-3">{c.melhora}</td>
                          <td className="py-1.5">{c.estrategias}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="mt-2 text-[12px] text-muted-foreground">Nenhum contexto marcado.</p>
              )}
            </div>
            <div>
              <p className={label}>Linha do tempo do desenvolvimento</p>
              <div className="mt-2">
                <Grid items={sec.timeline} />
              </div>
            </div>
            <div>
              <p className={label}>Estado no momento da aplicação</p>
              <div className="mt-2">
                <Grid items={sec.estado} />
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {sec.escalas.map((e) => (
                  <Bar
                    key={e.label}
                    name={e.label}
                    value={e.value}
                    max={10}
                    right={`${e.value}/10`}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className={label}>
                Esforço e compensação{effort !== null ? ` · média ${effort}/10` : ""}
              </p>
              <div className="mt-3 space-y-3">
                {sec.esforco.map((e) => (
                  <Bar
                    key={e.label}
                    name={e.label}
                    value={e.value}
                    max={10}
                    right={`${e.value}/10`}
                  />
                ))}
              </div>
            </div>
          </>
        ) : (
          <p className="text-[12px] text-muted-foreground">
            Anamnese não disponível nesta avaliação (aplicada antes da etapa de entrevista).
          </p>
        )}
      </Part>

      {/* 2 — Autorrelato */}
      <Part
        n={2}
        title={
          ah ? "Rastreio de Altas Habilidades" : group === "crianca" ? "Indicadores relatados (responsável)" : "Indicadores autorrelatados"
        }
        note={ah ? AH_SCORE_NOTE : "Percepção de quem respondeu o questionário. Valores de 0 a 100 indicam intensidade dos indicadores relatados."}
      >
        {ah ? (
          <>
            <p className="text-[12px] text-muted-foreground">
              {ah.answered}/{ahItemsForScore(ah).length} perguntas respondidas
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {ahSections.map(({ id, name, value, label: level }) => (
                <Bar key={id} name={name} value={value} right={`${value}/100 · ${level}`} />
              ))}
            </div>
          </>
        ) : sc ? (
          <>
            <p className="text-[12px] text-muted-foreground">
              {sc.answered}/{sc.total} perguntas respondidas
              {s.respondent_email ? ` · Contato: ${s.respondent_email}` : ""}
            </p>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-3">
                <p className={label}>Por bateria</p>
                {CATEGORIES.map((c) => (
                  <Bar
                    key={c.id}
                    name={c.name}
                    value={sc.categories[c.id]}
                    right={`${sc.categories[c.id]} · ${LEVEL_LABEL[sc.level[c.id]]}`}
                  />
                ))}
              </div>
              <div className="space-y-3">
                <p className={label}>Por domínio</p>
                {DOMAINS.map((d) => (
                  <Bar
                    key={d.id}
                    name={d.name}
                    value={sc.domains[d.id] ?? 0}
                    right={String(sc.domains[d.id] ?? 0)}
                  />
                ))}
              </div>
            </div>
          </>
        ) : (
          <p className="text-[12px] text-muted-foreground">
            Questionário sem pontuação registrada.
          </p>
        )}

        {critical.length > 0 && (
          <div>
            <p className={label}>Itens marcados com frequência máxima ({critical.length})</p>
            <ul className="mt-2 space-y-1 text-[12px]">
              {critical.map((it) => (
                <li key={it.id}>
                  • {itemText(it, group)}{" "}
                  <span className="text-muted-foreground">
                    · {CATEGORIES.find((c) => c.id === it.category)?.short}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <details>
          <summary className="cursor-pointer text-[12px] font-semibold">
            Ver resposta de cada pergunta
          </summary>
          {ah && answers ? (
            <div className="mt-3 space-y-4">
              {ahSections.map(({ id, name, items }) => (
                <div key={id}>
                  <p className="text-[12px] font-semibold">{name}</p>
                  <Grid items={items.map(({ text, answer }) => ({
                    label: text,
                    value: answer === undefined ? "Sem resposta" : `${answer}/3 · ${SCALE_LABEL[answer] ?? ""}`,
                  }))} />
                </div>
              ))}
            </div>
          ) : answers && Object.keys(answers).length ? (
            <div className="mt-3 space-y-4">
              {CATEGORIES.map((c) => (
                <div key={c.id}>
                  <p className="text-[12px] font-semibold">{c.name}</p>
                  <ul className="mt-2 space-y-1">
                    {ITEMS.filter((i) => i.category === c.id).map((it, idx) => {
                      const v = answers[it.id];
                      const dom = DOMAINS.find((d) => d.id === it.domain)?.name ?? it.domain;
                      return (
                        <li
                          key={it.id}
                          className="flex flex-wrap items-baseline justify-between gap-x-3 border-b border-border/60 py-1 text-[12px]"
                        >
                          <span className="min-w-48 flex-1">
                            {idx + 1}. {itemText(it, group)}
                            <span className="ml-2 text-muted-foreground">· {dom}</span>
                          </span>
                          <span className="text-muted-foreground">
                            {v === undefined ? "sem resposta" : `${v}/3 · ${SCALE_LABEL[v] ?? ""}`}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-[12px] text-muted-foreground">
              Respostas item a item não disponíveis.
            </p>
          )}
        </details>
      </Part>

      {/* 3 — Tarefas exploratórias */}
      <Part
        n={3}
        title="Tarefas exploratórias de desempenho"
        note="Desempenho observado em tarefas inspiradas em domínios cognitivos. Não são instrumentos padronizados nem normatizados."
      >
        {wu.length > 0 && (
          <div>
            <p className={label}>Aquecimento (não pontua)</p>
            <div className="mt-2">
              <Grid items={wu} />
            </div>
          </div>
        )}
        <div>
          <p className={label}>Situação das tarefas</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {statuses.map((t) => (
              <span
                key={t.id}
                className={`rounded-full border px-3 py-1 text-[11px] ${
                  t.status === "concluida"
                    ? "border-brand/40 bg-brand/10"
                    : "border-border text-muted-foreground"
                }`}
              >
                {t.nome} ·{" "}
                {t.status === "concluida"
                  ? "concluída"
                  : t.status === "interrompida"
                    ? "pulada"
                    : "não iniciada"}
              </span>
            ))}
          </div>
        </div>
        <TaskResults tasks={tasks} taskIds={taskIds} />
      </Part>

      {/* 4 — Integração */}
      <Part
        n={4}
        title="Leitura integrada para a entrevista"
        note="Cruzamento descritivo entre relato e desempenho. Apoia a investigação; a interpretação final é da profissional."
      >
        {conv.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-[12px]">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="py-1 pr-3 font-medium">Domínio</th>
                  <th className="py-1 pr-3 font-medium">Relato</th>
                  <th className="py-1 pr-3 font-medium">Desempenho</th>
                  <th className="py-1 font-medium">Leitura</th>
                </tr>
              </thead>
              <tbody>
                {conv.map((c) => (
                  <tr key={c.domain} className="border-t border-border/60 align-top">
                    <td className="py-1.5 pr-3 font-medium">{c.domain}</td>
                    <td className="py-1.5 pr-3">{c.autorrelato}</td>
                    <td className="py-1.5 pr-3">{c.desempenho}</td>
                    <td className={`py-1.5 ${c.tipo === "divergente" ? "font-semibold" : ""}`}>
                      {c.leitura}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-[12px] text-muted-foreground">
            {ah
              ? "Explore na entrevista exemplos das áreas relatadas e considere o contexto de realização das tarefas."
              : "Cruzamento indisponível: é preciso questionário e ao menos uma tarefa concluída."}
          </p>
        )}
        {effort !== null && effort >= 7 && (
          <p className="text-[12px]">
            • Esforço/compensação autorrelatado alto ({effort}/10): resultados preservados podem
            ocultar custo elevado no dia a dia.
          </p>
        )}
      </Part>

      {/* 5 — Validade */}
      <Part
        n={5}
        title="Condições de validade da triagem"
        note="Fatores que podem ter influenciado as respostas e o desempenho nesta aplicação."
      >
        <ul className="space-y-1 text-[12px]">
          {validity.map((v) => (
            <li key={v}>• {v}</li>
          ))}
        </ul>
      </Part>

      {/* 6 — Encaminhamentos */}
      <Part
        n={6}
        title="Encaminhamentos sugeridos"
        note="Hipóteses de investigação, nunca diagnóstico. A decisão é sempre da profissional."
      >
        <ul className="space-y-1 text-[12px]">
          {suggestReferrals(sc, summary).map((v) => (
            <li key={v}>• {v}</li>
          ))}
        </ul>
      </Part>
    </div>
  );
}
