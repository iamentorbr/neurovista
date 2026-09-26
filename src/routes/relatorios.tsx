import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES, DOMAINS, ITEMS, SCALE, itemText, type AgeGroup } from "@/lib/questions";
import { LEVEL_LABEL } from "@/lib/scoring";
import { TaskResults } from "@/components/task-results";
import { computeTaskSummary, PERF_LEVEL, type TaskMap } from "@/lib/tasks/summary";
import {
  computeValidity,
  suggestReferrals,
  type IntakeData,
  type WarmupData,
} from "@/lib/intake";
import { downloadOverviewPdf, downloadSubmissionPdf } from "@/lib/report-pdf";
import type { ScoreResult } from "@/lib/scoring";

export const Route = createFileRoute("/relatorios")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Relatórios recebidos — NeuroVista" },
      {
        name: "description",
        content:
          "Área restrita da psicopedagoga: consulte e filtre os relatórios preliminares enviados pelos clientes.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:title", content: "Relatórios recebidos — NeuroVista" },
      {
        property: "og:description",
        content: "Relatórios preliminares dos clientes, com filtro por cliente e data.",
      },
    ],
  }),
  component: Relatorios,
});

interface Submission {
  id: string;
  respondent_name: string;
  respondent_email: string | null;
  respondent_age: number | null;
  age_group: string;
  scores: unknown;
  tasks: unknown;
  answers: unknown;
  intake?: unknown;
  warmup?: unknown;
  validity?: unknown;
  created_at: string;
}

const SCALE_LABEL: Record<number, string> = Object.fromEntries(
  SCALE.map((s) => [s.value, s.label]),
);

function ItemAnswers({
  answers,
  group,
}: {
  answers: Record<string, number>;
  group: AgeGroup;
}) {
  return (
    <div className="space-y-4">
      {CATEGORIES.map((c) => {
        const items = ITEMS.filter((i) => i.category === c.id);
        return (
          <div key={c.id}>
            <p className="text-[12px] font-semibold">{c.name}</p>
            <ul className="mt-2 space-y-1">
              {items.map((it, idx) => {
                const v = answers[it.id];
                const dom = DOMAINS.find((d) => d.id === it.domain)?.name ?? it.domain;
                return (
                  <li
                    key={it.id}
                    className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-border/60 py-1 text-[12px]"
                  >
                    <span className="flex-1 min-w-48">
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
        );
      })}
    </div>
  );
}

const inputCls =
  "rounded-2xl border border-border bg-input px-4 py-2.5 text-[13px] outline-none focus:ring-2 focus:ring-ring";

function Relatorios() {
  const [ready, setReady] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [subs, setSubs] = useState<Submission[]>([]);
  const [open, setOpen] = useState<string | null>(null);

  const [erro, setErro] = useState<string | null>(null);
  const [cliente, setCliente] = useState("");
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUserEmail(session?.user.email ?? null);
      setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user.email ?? null);
      setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userEmail) return;
    supabase
      .from("submissions")
      .select(
        "id, respondent_name, respondent_email, respondent_age, age_group, scores, tasks, answers, intake, warmup, validity, created_at",
      )
      .order("created_at", { ascending: false })
      .then(({ data }) => setSubs((data as Submission[]) ?? []));
  }, [userEmail]);

  const filtrados = useMemo(() => {
    const nome = cliente.trim().toLowerCase();
    const deTs = de ? new Date(`${de}T00:00:00`).getTime() : null;
    const ateTs = ate ? new Date(`${ate}T23:59:59`).getTime() : null;
    return subs.filter((s) => {
      if (nome && !s.respondent_name.toLowerCase().includes(nome)) return false;
      const ts = new Date(s.created_at).getTime();
      if (deTs !== null && ts < deTs) return false;
      if (ateTs !== null && ts > ateTs) return false;
      return true;
    });
  }, [subs, cliente, de, ate]);

  const resumo = useMemo(() => {
    const scores = filtrados
      .map((s) => s.scores as ScoreResult | null)
      .filter((s): s is ScoreResult => !!s);
    const perfs = filtrados
      .map((s) => computeTaskSummary((s.tasks ?? {}) as TaskMap))
      .filter((t) => t.completed > 0);
    const media = (list: number[]) =>
      list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : 0;
    return {
      total: filtrados.length,
      comTarefas: perfs.length,
      indiceGeral: media(perfs.map((p) => p.overall)),
      categorias: CATEGORIES.map((c) => ({
        ...c,
        media: media(scores.map((s) => s.categories[c.id] ?? 0)),
        elevados: scores.filter((s) => s.level[c.id] === "elevado").length,
      })),
    };
  }, [filtrados]);

  const filtroDescricao = [
    cliente.trim() ? `Cliente: ${cliente.trim()}` : null,
    de ? `De ${new Date(`${de}T00:00:00`).toLocaleDateString("pt-BR")}` : null,
    ate ? `Até ${new Date(`${ate}T00:00:00`).toLocaleDateString("pt-BR")}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  async function deleteSubmission(s: Submission) {
    if (!confirm(`Apagar o teste de ${s.respondent_name}? Esta ação não pode ser desfeita.`))
      return;
    const { error } = await supabase.from("submissions").delete().eq("id", s.id);
    if (error) {
      setErro(error.message);
      return;
    }
    setErro(null);
    setOpen(null);
    setSubs((prev) => prev.filter((x) => x.id !== s.id));
  }

  if (!ready) {
    return (
      <SiteShell>
        <p className="text-center text-[13px] text-muted-foreground">Carregando…</p>
      </SiteShell>
    );
  }

  if (!userEmail) {
    return (
      <SiteShell>
        <section className="glass panel-shadow mx-auto max-w-md rounded-3xl border border-border p-8 text-center">
          <h1 className="text-2xl leading-tight">Área restrita</h1>
          <p className="mt-3 text-[13px] text-muted-foreground">
            Entre na área da profissional para consultar os relatórios recebidos.
          </p>
          <Link
            to="/painel"
            className="mt-6 inline-block rounded-2xl bg-primary px-6 py-3 text-[13px] font-semibold text-primary-foreground"
          >
            Ir para o painel
          </Link>
        </section>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <section className="space-y-4">
        <div className="glass panel-shadow flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border p-6">
          <div>
            <h1 className="text-2xl">Relatórios recebidos</h1>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {filtrados.length} de {subs.length} relatórios
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => void downloadOverviewPdf(filtrados, filtroDescricao || undefined)}
              disabled={filtrados.length === 0}
              className="rounded-full bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground disabled:opacity-50"
            >
              Gerar PDF consolidado
            </button>
            <Link
              to="/historico"
              className="rounded-full border border-border bg-secondary px-4 py-2 text-[12px] font-semibold"
            >
              Histórico por participante
            </Link>
            <Link
              to="/painel"
              className="rounded-full border border-border bg-secondary px-4 py-2 text-[12px] font-semibold"
            >
              Voltar ao painel
            </Link>
          </div>
        </div>

        <div className="glass rounded-3xl border border-border p-6">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Panorama dos resultados
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-secondary p-4">
              <p className="text-2xl">{resumo.total}</p>
              <p className="text-[12px] text-muted-foreground">avaliações no filtro</p>
            </div>
            <div className="rounded-2xl bg-secondary p-4">
              <p className="text-2xl">{resumo.comTarefas}</p>
              <p className="text-[12px] text-muted-foreground">com tarefas de desempenho</p>
            </div>
            <div className="rounded-2xl bg-secondary p-4">
              <p className="text-2xl">{resumo.comTarefas ? resumo.indiceGeral : "—"}</p>
              <p className="text-[12px] text-muted-foreground">
                {resumo.comTarefas ? PERF_LEVEL(resumo.indiceGeral) : "índice geral médio"}
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {resumo.categorias.map((c) => (
              <div key={c.id}>
                <div className="flex justify-between gap-2 text-[12px]">
                  <span>{c.short}</span>
                  <span className="text-muted-foreground">
                    média {c.media} · {c.elevados} com indicadores expressivos
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${c.media}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>


        <div className="glass rounded-3xl border border-border p-6">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Filtros
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <input
              value={cliente}
              onChange={(e) => setCliente(e.target.value)}
              placeholder="Buscar por cliente"
              className={`${inputCls} flex-1 sm:min-w-56`}
            />
            <label className="flex items-center gap-2 text-[12px] text-muted-foreground">
              De
              <input
                type="date"
                value={de}
                onChange={(e) => setDe(e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="flex items-center gap-2 text-[12px] text-muted-foreground">
              Até
              <input
                type="date"
                value={ate}
                onChange={(e) => setAte(e.target.value)}
                className={inputCls}
              />
            </label>
            {(cliente || de || ate) && (
              <button
                onClick={() => {
                  setCliente("");
                  setDe("");
                  setAte("");
                }}
                className="rounded-full border border-border bg-secondary px-4 py-2 text-[12px] font-semibold"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </div>

        <div className="glass rounded-3xl border border-border p-6">
          <div className="space-y-2">
            {filtrados.length === 0 && (
              <p className="text-[13px] text-muted-foreground">
                {subs.length === 0
                  ? "Nenhum relatório recebido ainda."
                  : "Nenhum relatório encontrado com esses filtros."}
              </p>
            )}
            {filtrados.map((s) => {
              const sc = s.scores as ScoreResult | null;
              return (
                <div key={s.id} className="rounded-2xl border border-border bg-secondary p-4">
                  <button
                    onClick={() => setOpen(open === s.id ? null : s.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-2 text-left text-[13px]"
                  >
                    <span className="font-semibold">{s.respondent_name}</span>
                    <span className="text-muted-foreground">
                      {s.age_group === "crianca" ? "9–17 anos" : "Adulto"} · {s.respondent_age}{" "}
                      anos
                    </span>
                    <span className="text-muted-foreground">
                      {new Date(s.created_at).toLocaleDateString("pt-BR")}
                    </span>
                  </button>

                  {open === s.id && sc && (
                    <div className="mt-4 space-y-4">
                      <p className="text-[12px] text-muted-foreground">
                        {sc.answered}/{sc.total} perguntas respondidas
                      </p>
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                            Baterias
                          </p>
                          {CATEGORIES.map((c) => (
                            <div key={c.id} className="mb-2">
                              <div className="flex justify-between gap-2 text-[12px]">
                                <span>{c.short}</span>
                                <span className="text-muted-foreground">
                                  {sc.categories[c.id]} · {LEVEL_LABEL[sc.level[c.id]]}
                                </span>
                              </div>
                              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background">
                                <div
                                  className="h-full rounded-full bg-brand"
                                  style={{ width: `${sc.categories[c.id]}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                        <div>
                          <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                            Domínios
                          </p>
                          {DOMAINS.map((d) => (
                            <div key={d.id} className="mb-2">
                              <div className="flex justify-between text-[12px]">
                                <span>{d.name}</span>
                                <span className="text-muted-foreground">{sc.domains[d.id]}</span>
                              </div>
                              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background">
                                <div
                                  className="h-full rounded-full bg-brand"
                                  style={{ width: `${sc.domains[d.id]}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                        {s.respondent_email && (
                          <p className="text-[12px] text-muted-foreground md:col-span-2">
                            Contato: {s.respondent_email}
                          </p>
                        )}
                      </div>
                      <div className="rounded-2xl border border-border bg-secondary p-4">
                        <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                          Condições de validade da triagem
                        </p>
                        <ul className="space-y-1 text-[12px] text-muted-foreground">
                          {(Array.isArray(s.validity)
                            ? (s.validity as string[])
                            : computeValidity(
                                (s.intake ?? null) as IntakeData | null,
                                (s.warmup ?? null) as WarmupData | null,
                                (s.tasks ?? {}) as TaskMap,
                              )
                          ).map((v) => (
                            <li key={v}>• {v}</li>
                          ))}
                        </ul>
                        <p className="mt-4 mb-2 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                          Encaminhamentos sugeridos
                        </p>
                        <ul className="space-y-1 text-[12px] text-muted-foreground">
                          {suggestReferrals(
                            sc,
                            computeTaskSummary((s.tasks ?? {}) as TaskMap),
                          ).map((v) => (
                            <li key={v}>• {v}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-2xl border border-border bg-secondary p-4">
                        <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                          Tarefas de desempenho — pontuação por tarefa
                        </p>
                        <TaskResults tasks={(s.tasks ?? {}) as TaskMap} />
                      </div>
                      <div className="rounded-2xl border border-border bg-secondary p-4">
                        <p className="mb-3 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                          Questionário — pontuação por item
                        </p>
                        {s.answers && Object.keys(s.answers as object).length ? (
                          <ItemAnswers
                            answers={s.answers as Record<string, number>}
                            group={s.age_group === "crianca" ? "crianca" : "adulto"}
                          />
                        ) : (
                          <p className="text-[12px] text-muted-foreground">
                            Respostas item a item não disponíveis nesta avaliação.
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => void downloadSubmissionPdf(s)}
                          className="rounded-full bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground"
                        >
                          Gerar PDF completo (perguntas + tarefas)
                        </button>
                        <button
                          onClick={() => void deleteSubmission(s)}
                          className="rounded-full border border-destructive px-4 py-2 text-[12px] font-semibold text-destructive"
                        >
                          Apagar teste
                        </button>
                      </div>
                      {erro && <p className="text-[12px] text-destructive">{erro}</p>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
