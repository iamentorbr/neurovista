import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { SiteShell } from "@/components/site-shell";
import { downloadSubmissionPdf } from "@/lib/report-pdf";
import {
  CATEGORIES,
  DOMAINS,
  ITEMS,
  SCALE,
  itemText,
  type AgeGroup,
} from "@/lib/questions";
import { computeScores, LEVEL_LABEL } from "@/lib/scoring";
import { validateAccessCode, submitAssessment, validatePatientCode } from "@/lib/triagem.functions";
import { TaskRenderer } from "@/components/tasks";
import { TaskResults } from "@/components/task-results";
import { computeTaskSummary, TASK_META, type TaskMap } from "@/lib/tasks/summary";
import type { TaskResult } from "@/lib/tasks/types";
import { IntakeFlow } from "@/components/intake";
import { Warmup } from "@/components/warmup";
import { computeValidity, suggestReferrals, type IntakeData, type WarmupData } from "@/lib/intake";

export const Route = createFileRoute("/paciente-acesso")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Acesso do paciente — NeuroVista" },
      {
        name: "description",
        content:
          "Acesso por convite da profissional à triagem pré-atendimento NeuroVista.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:title", content: "Acesso do paciente — NeuroVista" },
      {
        property: "og:description",
        content: "Acesse sua triagem pré-atendimento com o código enviado pela profissional.",
      },
    ],
  }),
  component: Avaliacao,
});

type Step =
  | "codigo"
  | "perfil"
  | "consentimento"
  | "anamnese"
  | "aquecimento"
  | "questionario"
  | "tarefas"
  | "resultado";

function Avaliacao() {
  const validate = useServerFn(validateAccessCode);
  const submit = useServerFn(submitAssessment);

  const [step, setStep] = useState<Step>("codigo");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [patientCode, setPatientCode] = useState("");
  const checkPatient = useServerFn(validatePatientCode);
  const [age, setAge] = useState("");
  const [ageGroup, setAgeGroup] = useState<AgeGroup | null>(null);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [tasks, setTasks] = useState<TaskMap>({});
  const [intake, setIntake] = useState<IntakeData | null>(null);
  const [warmup, setWarmup] = useState<WarmupData | null>(null);
  const [taskIdx, setTaskIdx] = useState(-1);
  const [dataConsent, setDataConsent] = useState(false);
  const [consentAt, setConsentAt] = useState("");

  const scores = useMemo(() => computeScores(answers), [answers]);
  const current = ITEMS[index];

  async function handleCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await validate({ data: { code } });
      if (!res.ok) setError(res.reason);
      else setStep("perfil");
    } catch {
      setError("Não foi possível validar o código agora. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  async function handlePerfil(e: React.FormEvent) {
    e.preventDefault();
    const parsedAge = Number(age);
    if (!name.trim() || !parsedAge || !ageGroup) {
      setError("Preencha nome, idade e faixa etária.");
      return;
    }
    if (ageGroup === "crianca" && (parsedAge < 9 || parsedAge > 17)) {
      setError("Para o perfil criança/adolescente, a idade deve estar entre 9 e 17 anos.");
      return;
    }
    if (ageGroup === "adulto" && parsedAge < 18) {
      setError("Para o perfil adulto, a idade deve ser 18 anos ou mais.");
      return;
    }
    if (patientCode.trim()) {
      try {
        const r = await checkPatient({ data: { code: patientCode.trim() } });
        if (!r.ok) {
          setError("Código de paciente não encontrado. Confira com sua terapeuta ou deixe em branco.");
          return;
        }
      } catch {
        setError("Não foi possível validar o código de paciente agora.");
        return;
      }
    }
    setError(null);
    setStep("consentimento");
  }

  function answer(value: number) {
    if (!current) return;
    setAnswers((prev) => ({ ...prev, [current.id]: value }));
    if (index < ITEMS.length - 1) setIndex(index + 1);
  }

  async function finish(finalTasks: TaskMap = tasks) {
    setBusy(true);
    setError(null);
    try {
      const res = await submit({
        data: {
          code,
          name: name.trim(),
          email: email.trim(),
          age: Number(age),
          ageGroup: ageGroup!,
          answers,
          scores: computeScores(answers) as unknown as Record<string, unknown>,
          tasks: finalTasks as unknown as Record<string, unknown>,
          taskSummary: computeTaskSummary(finalTasks) as unknown as Record<string, unknown>,
          intake: (intake ?? undefined) as unknown as Record<string, unknown> | undefined,
          warmup: (warmup ?? undefined) as unknown as Record<string, unknown> | undefined,
          validity: computeValidity(intake, warmup, finalTasks),
          patientCode: patientCode.trim(),
          dataConsent: {
            accepted: true,
            at: consentAt || new Date().toISOString(),
            respondent: ageGroup === "crianca" ? "responsavel" : "proprio",
            version: "2026-10",
          },
        },
      });
      if (!res.ok) setError(res.reason);
      else setStep("resultado");
    } catch {
      setError("Não foi possível enviar o relatório. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  function completeTask(result: TaskResult) {
    const next = { ...tasks, [result.id]: result };
    setTasks(next);
    if (taskIdx >= TASK_META.length - 1) {
      setTaskIdx(TASK_META.length);
      void finish(next);
    } else {
      setTaskIdx(taskIdx + 1);
    }
  }

  return (
    <SiteShell>
      {step === "codigo" && (
        <section className="glass panel-shadow mx-auto max-w-xl rounded-3xl border border-border p-8">
          <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
            Etapa 1 · Acesso
          </span>
          <h1 className="mt-4 text-3xl leading-tight">Informe seu código de acesso</h1>
          <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
            Fale com a sua terapeuta e solicite um código, ou entre em contato e solicite acesso
            individual. Cada código libera um questionário.
          </p>
          <form onSubmit={handleCode} className="mt-6 space-y-3">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="EX: NV-2K4A9F"
              className="w-full rounded-2xl border border-border bg-input px-4 py-3.5 text-[15px] tracking-widest outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              disabled={busy || code.trim().length < 4}
              className="w-full rounded-2xl bg-primary px-6 py-3.5 text-[14px] font-semibold text-primary-foreground disabled:opacity-50"
            >
              {busy ? "Validando…" : "Liberar questionário"}
            </button>
          </form>
          {error && <p className="mt-4 text-[13px] text-destructive">{error}</p>}
        </section>
      )}

      {step === "perfil" && (
        <section className="glass panel-shadow mx-auto max-w-xl rounded-3xl border border-border p-8">
          <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
            Etapa 2 · Perfil
          </span>
          <h1 className="mt-4 text-3xl leading-tight">Sobre quem é esta avaliação?</h1>
          <form onSubmit={handlePerfil} className="mt-6 space-y-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome completo do avaliado"
              className="w-full rounded-2xl border border-border bg-input px-4 py-3.5 text-[15px] outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail para contato (opcional)"
              className="w-full rounded-2xl border border-border bg-input px-4 py-3.5 text-[15px] outline-none focus:ring-2 focus:ring-ring"
            />
            <div>
              <label className="mb-1 block text-[12px] text-muted-foreground">
                Possui código de paciente? Insira (opcional — usado para ligar esta avaliação às anteriores)
              </label>
              <input
                value={patientCode}
                onChange={(e) => setPatientCode(e.target.value.toUpperCase())}
                placeholder="Ex.: PAC-AB12CD"
                className="w-full rounded-2xl border border-border bg-input px-4 py-3.5 text-[15px] tracking-widest outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <input
              value={age}
              onChange={(e) => setAge(e.target.value.replace(/\D/g, ""))}
              placeholder="Idade"
              inputMode="numeric"
              className="w-full rounded-2xl border border-border bg-input px-4 py-3.5 text-[15px] outline-none focus:ring-2 focus:ring-ring"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  {
                    id: "crianca" as const,
                    t: "Criança ou adolescente",
                    d: "9 a 17 anos · respondido pelo responsável",
                  },
                  { id: "adulto" as const, t: "Adulto", d: "18 anos ou mais · autorrelato" },
                ]
              ).map((o) => (
                <button
                  type="button"
                  key={o.id}
                  onClick={() => setAgeGroup(o.id)}
                  className={`rounded-2xl border p-4 text-left transition-colors ${
                    ageGroup === o.id
                      ? "border-brand bg-brand/10"
                      : "border-border bg-secondary hover:bg-accent"
                  }`}
                >
                  <p className="text-[14px] font-semibold">{o.t}</p>
                  <p className="mt-1 text-[12px] text-muted-foreground">{o.d}</p>
                </button>
              ))}
            </div>
            <button className="w-full rounded-2xl bg-primary px-6 py-3.5 text-[14px] font-semibold text-primary-foreground">
              Começar a entrevista inicial
            </button>
          </form>
          {error && <p className="mt-4 text-[13px] text-destructive">{error}</p>}
        </section>
      )}

      {step === "consentimento" && (
        <section className="glass panel-shadow mx-auto max-w-2xl rounded-3xl border border-border p-8">
          <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
            Etapa 3 · Consentimento informado
          </span>
          <h1 className="mt-4 text-3xl leading-tight">Como seus dados serão usados</h1>
          <ul className="mt-5 space-y-3 text-[14px] leading-relaxed text-muted-foreground">
            <li>
              <strong className="text-foreground">O que coletamos:</strong> nome, idade, e-mail
              (opcional), respostas da entrevista, do questionário e desempenho nas tarefas.
            </li>
            <li>
              <strong className="text-foreground">Para que:</strong> gerar um relatório de triagem
              pré-atendimento enviado exclusivamente à profissional que indicou este acesso. Não é
              diagnóstico.
            </li>
            <li>
              <strong className="text-foreground">Quem acessa:</strong> apenas a profissional
              responsável. Os dados não são vendidos nem compartilhados com terceiros.
            </li>
            <li>
              <strong className="text-foreground">Seus direitos (LGPD):</strong> você pode pedir
              acesso, correção ou exclusão dos seus dados à profissional a qualquer momento, e pode
              interromper a avaliação quando quiser.
            </li>
          </ul>
          <label className="mt-6 flex items-start gap-3 rounded-2xl border border-border bg-secondary p-4 text-[14px]">
            <input
              type="checkbox"
              checked={dataConsent}
              onChange={(e) => setDataConsent(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[var(--color-brand)]"
            />
            <span>
              {ageGroup === "crianca"
                ? "Sou o(a) responsável legal pelo avaliado, li as informações acima e autorizo a coleta e o uso dos dados para esta triagem."
                : "Li as informações acima e autorizo a coleta e o uso dos meus dados para esta triagem."}
            </span>
          </label>
          <div className="mt-6 flex gap-3">
            <button
              onClick={() => setStep("perfil")}
              className="rounded-2xl border border-border bg-secondary px-5 py-3 text-[14px] font-medium hover:bg-accent"
            >
              Voltar
            </button>
            <button
              disabled={!dataConsent}
              onClick={() => {
                setConsentAt(new Date().toISOString());
                setStep("anamnese");
              }}
              className="flex-1 rounded-2xl bg-primary px-6 py-3 text-[14px] font-semibold text-primary-foreground disabled:opacity-50"
            >
              Concordo e quero continuar
            </button>
          </div>
        </section>
      )}

      {step === "anamnese" && ageGroup && (
        <section className="glass panel-shadow mx-auto max-w-2xl rounded-3xl border border-border p-8">
          <IntakeFlow
            ageGroup={ageGroup}
            onDone={(d) => {
              setIntake(d);
              setStep("aquecimento");
            }}
          />
        </section>
      )}

      {step === "aquecimento" && (
        <section className="glass panel-shadow mx-auto max-w-2xl rounded-3xl border border-border p-8">
          <Warmup
            onDone={(d) => {
              setWarmup(d);
              setStep("questionario");
            }}
          />
        </section>
      )}

      {step === "questionario" && current && ageGroup && (
        <section className="glass panel-shadow mx-auto max-w-2xl rounded-3xl border border-border p-8">
          <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            <span>{CATEGORIES.find((c) => c.id === current.category)?.short}</span>
            <span>
              {index + 1} / {ITEMS.length}
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-brand transition-all duration-500"
              style={{ width: `${((index + 1) / ITEMS.length) * 100}%` }}
            />
          </div>

          <p className="mt-8 text-[20px] leading-snug font-medium">
            {itemText(current, ageGroup)}
          </p>

          <div className="mt-6 space-y-2">
            {SCALE.map((s) => {
              const selected = answers[current.id] === s.value;
              return (
                <button
                  key={s.value}
                  onClick={() => answer(s.value)}
                  className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-[14px] transition-colors ${
                    selected
                      ? "border-brand bg-brand/10 font-semibold"
                      : "border-border bg-secondary hover:bg-accent"
                  }`}
                >
                  <span
                    className={`size-4 rounded-full border-2 ${
                      selected ? "border-brand bg-brand" : "border-brand/40"
                    }`}
                  />
                  {s.label}
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex items-center justify-between">
            <button
              onClick={() => setIndex(Math.max(0, index - 1))}
              disabled={index === 0}
              className="text-[13px] text-muted-foreground disabled:opacity-40"
            >
              Voltar
            </button>
            {index === ITEMS.length - 1 ? (
              <button
                onClick={() => setStep("tarefas")}
                disabled={Object.keys(answers).length < ITEMS.length}
                className="rounded-2xl bg-primary px-6 py-3 text-[14px] font-semibold text-primary-foreground disabled:opacity-50"
              >
                Ir para as tarefas
              </button>
            ) : (
              <button
                onClick={() => setIndex(index + 1)}
                disabled={answers[current.id] === undefined}
                className="rounded-2xl bg-primary px-6 py-3 text-[14px] font-semibold text-primary-foreground disabled:opacity-50"
              >
                Próxima
              </button>
            )}
          </div>
          {error && <p className="mt-4 text-[13px] text-destructive">{error}</p>}
        </section>
      )}

      {step === "tarefas" && ageGroup && (
        <section className="glass panel-shadow mx-auto max-w-2xl rounded-3xl border border-border p-8">
          {taskIdx === -1 && (
            <div>
              <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
                Etapa 4 · Tarefas de desempenho
              </span>
              <h1 className="mt-4 text-3xl leading-tight">Agora as tarefas práticas</h1>
              <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
                São {TASK_META.length} tarefas curtas — visuais, gráficas, de memória e de
                raciocínio matemático — que medem o desempenho real, e não apenas a percepção.
                Leva cerca de 30 minutos no total. Faça em lugar silencioso, sem interrupções e
                sem calculadora.
              </p>
              <ul className="mt-5 space-y-2">
                {TASK_META.map((t, i) => (
                  <li
                    key={t.id}
                    className="rounded-2xl border border-border bg-secondary p-4 text-[13px]"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold">
                        {i + 1}. {t.name}
                      </span>
                      <span className="text-[12px] text-muted-foreground">~{t.minutes} min</span>
                    </div>
                    <p className="mt-1 text-[12px] text-muted-foreground">
                      {t.instrument} · {t.goal}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setTaskIdx(0)}
                  className="rounded-2xl bg-primary px-6 py-3 text-[14px] font-semibold text-primary-foreground"
                >
                  Começar as tarefas
                </button>
                <button
                  onClick={() => void finish()}
                  disabled={busy}
                  className="text-[13px] text-muted-foreground underline disabled:opacity-50"
                >
                  {busy ? "Enviando…" : "Pular e enviar só o questionário"}
                </button>
              </div>
              {error && <p className="mt-4 text-[13px] text-destructive">{error}</p>}
            </div>
          )}

          {taskIdx >= 0 && taskIdx < TASK_META.length && (
            <div>
              <div className="mb-5 flex items-center justify-between text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                <span>
                  Tarefa {taskIdx + 1} de {TASK_META.length}
                </span>
                <button
                  onClick={() => {
                    const meta = TASK_META[taskIdx]!;
                    completeTask({ id: meta.id, score: 0, metrics: {}, skipped: true });
                  }}
                  className="text-[11px] font-medium tracking-normal normal-case underline"
                >
                  Pular esta tarefa
                </button>
              </div>
              <TaskRenderer
                key={TASK_META[taskIdx]!.id}
                id={TASK_META[taskIdx]!.id}
                ageGroup={ageGroup}
                onDone={(r) =>
                  completeTask({ id: TASK_META[taskIdx]!.id, score: r.score, metrics: r.metrics })
                }
              />
            </div>
          )}

          {taskIdx >= TASK_META.length && (
            <p className="text-center text-[14px] text-muted-foreground">
              {error ?? "Enviando seu relatório completo…"}
            </p>
          )}
        </section>
      )}


      {step === "resultado" && (
        <section className="space-y-4">
          <div className="glass panel-shadow rounded-3xl border border-border p-8">
            <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
              Relatório preliminar enviado
            </span>
            <h1 className="mt-4 text-3xl leading-tight">Perfil preliminar de {name}</h1>
            <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
              A psicopedagoga já recebeu este relatório no painel dela. Os valores abaixo indicam a
              intensidade dos indicadores relatados, de 0 a 100 — não são diagnóstico.
            </p>
            <button
              onClick={() =>
                void downloadSubmissionPdf({
                  id: "local",
                  respondent_name: name,
                  respondent_email: email || null,
                  respondent_age: Number(age) || null,
                  age_group: ageGroup ?? "adulto",
                  scores,
                  tasks,
                  answers,
                  created_at: new Date().toISOString(),
                })
              }
              className="mt-6 rounded-2xl bg-primary px-6 py-3 text-[13px] font-semibold text-primary-foreground"
            >
              Baixar PDF do resultado
            </button>
          </div>

          <div className="glass rounded-3xl border border-border p-6">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Por bateria
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {CATEGORIES.map((c) => (
                <div key={c.id} className="rounded-2xl border border-border bg-secondary p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[14px] font-semibold">{c.name}</span>
                    <span className="text-[14px] text-muted-foreground">
                      {scores.categories[c.id]}
                    </span>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-background">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${scores.categories[c.id]}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[12px] text-muted-foreground">
                    {LEVEL_LABEL[scores.level[c.id]]} · {c.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-3xl border border-border p-6">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Por domínio
            </p>
            <div className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {DOMAINS.map((d) => (
                <div key={d.id}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[13px] font-medium">{d.name}</span>
                    <span className="text-[13px] text-muted-foreground">{scores.domains[d.id]}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${scores.domains[d.id]}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-3xl border border-border p-6">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Condições de validade da triagem
            </p>
            <ul className="mt-3 space-y-1.5 text-[13px] text-muted-foreground">
              {computeValidity(intake, warmup, tasks).map((v) => (
                <li key={v}>• {v}</li>
              ))}
            </ul>
            <p className="mt-5 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Encaminhamentos sugeridos
            </p>
            <ul className="mt-3 space-y-1.5 text-[13px] text-muted-foreground">
              {suggestReferrals(scores, computeTaskSummary(tasks)).map((v) => (
                <li key={v}>• {v}</li>
              ))}
            </ul>
          </div>

          <div className="glass rounded-3xl border border-border p-6">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Tarefas de desempenho
            </p>
            <div className="mt-4">
              <TaskResults tasks={tasks} />
            </div>
          </div>
        </section>
      )}
    </SiteShell>
  );
}
