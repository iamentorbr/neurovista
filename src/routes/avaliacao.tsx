import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { SiteShell } from "@/components/site-shell";
import {
  CATEGORIES,
  DOMAINS,
  ITEMS,
  SCALE,
  itemText,
  type AgeGroup,
} from "@/lib/questions";
import { computeScores, LEVEL_LABEL } from "@/lib/scoring";
import { validateAccessCode, submitAssessment } from "@/lib/triagem.functions";

export const Route = createFileRoute("/avaliacao")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Responder a avaliação — NeuroVista" },
      {
        name: "description",
        content:
          "Informe seu código de acesso e responda às 40 perguntas da triagem preliminar de Altas Habilidades, TDAH e traços do espectro autista.",
      },
      { property: "og:title", content: "Responder a avaliação — NeuroVista" },
      {
        property: "og:description",
        content: "Questionário preliminar liberado por código de acesso.",
      },
    ],
  }),
  component: Avaliacao,
});

type Step = "codigo" | "perfil" | "questionario" | "resultado";

function Avaliacao() {
  const validate = useServerFn(validateAccessCode);
  const submit = useServerFn(submitAssessment);

  const [step, setStep] = useState<Step>("codigo");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [ageGroup, setAgeGroup] = useState<AgeGroup | null>(null);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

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

  function handlePerfil(e: React.FormEvent) {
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
    setError(null);
    setStep("questionario");
  }

  function answer(value: number) {
    if (!current) return;
    setAnswers((prev) => ({ ...prev, [current.id]: value }));
    if (index < ITEMS.length - 1) setIndex(index + 1);
  }

  async function finish() {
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

  return (
    <SiteShell>
      {step === "codigo" && (
        <section className="glass panel-shadow mx-auto max-w-xl rounded-3xl border border-border p-8">
          <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
            Etapa 1 · Acesso
          </span>
          <h1 className="mt-4 text-3xl leading-tight">Informe seu código de acesso</h1>
          <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
            O código é enviado pela psicopedagoga após a confirmação do pagamento de R$ 97. Cada
            código libera um questionário.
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
              Começar as {ITEMS.length} perguntas
            </button>
          </form>
          {error && <p className="mt-4 text-[13px] text-destructive">{error}</p>}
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
                onClick={finish}
                disabled={busy || Object.keys(answers).length < ITEMS.length}
                className="rounded-2xl bg-primary px-6 py-3 text-[14px] font-semibold text-primary-foreground disabled:opacity-50"
              >
                {busy ? "Enviando…" : "Finalizar e enviar"}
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
        </section>
      )}
    </SiteShell>
  );
}
