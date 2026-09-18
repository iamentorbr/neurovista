import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { CATEGORIES, ITEMS } from "@/lib/questions";
import { TASK_META } from "@/lib/tasks/summary";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "NeuroVista — Triagem de Altas Habilidades, TDAH e autismo" },
      {
        name: "description",
        content:
          "Triagem preliminar com questionário de 40 perguntas e 9 tarefas práticas sobre atenção, funções executivas, memória, raciocínio e aspectos emocionais. Adaptado para 9–17 anos e adultos. Relatório enviado à psicopedagoga.",
      },
      { property: "og:title", content: "NeuroVista — Triagem cognitiva preliminar" },
      {
        property: "og:description",
        content:
          "Visão preliminar de Altas Habilidades, TDAH e traços do espectro autista para crianças, adolescentes e adultos, com questionário e tarefas de desempenho.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <SiteShell>
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="glass panel-shadow rounded-3xl border border-border p-8 lg:col-span-7">
          <span className="inline-block rounded-full bg-brand/10 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
            Triagem pré-atendimento · questionário + tarefas
          </span>
          <h1 className="mt-5 text-4xl leading-[1.05] font-medium sm:text-5xl">
            Descubra seus traços cognitivos, antes da consulta.
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            Uma triagem preliminar com {ITEMS.length} perguntas e {TASK_META.length} tarefas
            práticas que sinaliza possíveis Altas Habilidades, TDAH ou traços do espectro autista
            — adaptada para crianças (9–17) e adultos (18+). O relatório é enviado à
            psicopedagoga como visão prévia do cliente.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="rounded-full border border-border bg-secondary px-3 py-1.5 text-[12px] font-medium">
              Crianças 9–17
            </span>
            <span className="rounded-full border border-border bg-secondary px-3 py-1.5 text-[12px] font-medium">
              Adultos 18+
            </span>
            <span className="rounded-full border border-border bg-secondary px-3 py-1.5 text-[12px] font-medium">
              {ITEMS.length} perguntas
            </span>
            <span className="rounded-full border border-border bg-secondary px-3 py-1.5 text-[12px] font-medium">
              {TASK_META.length} tarefas práticas
            </span>
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/avaliacao"
              className="rounded-2xl bg-primary px-6 py-3.5 text-center text-[14px] font-semibold text-primary-foreground shadow-lg"
            >
              Tenho um código de acesso
            </Link>
            <a
              href="https://wa.me/5518981191162?text=Ol%C3%A1!%20Quero%20realizar%20o%20pr%C3%A9-diagn%C3%B3stico."
              target="_blank"
              rel="noopener noreferrer"
              className="glass rounded-2xl border border-border px-6 py-3.5 text-center text-[14px] font-semibold"
            >
              Quero realizar a triagem pré-atendimento
            </a>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="glass rounded-3xl border border-border p-5 shadow-sm">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Categorias avaliadas
            </p>
            <div className="mt-3 space-y-2">
              {CATEGORIES.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2.5 text-[13px]"
                >
                  <span className="font-medium">{c.name}</span>
                  <span className="font-medium text-muted-foreground">10</span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass rounded-3xl border border-border p-5 shadow-sm">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Base instrumental
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              Inspirado em BRIEF-A, CAARS-2, D-KEFS, IVA-2, WCST, WAIS-IV, CVLT-3, COWAT, WMS-IV,
              PAI e BTA — para triagem e encaminhamento ao diagnóstico.
            </p>
          </div>
        </div>
      </section>

      <section id="como-funciona" className="glass mt-6 rounded-3xl border border-border p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Como funciona</h2>
          <span className="rounded-full bg-brand/10 px-3 py-1 text-[12px] font-semibold text-brand">
            4 etapas
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            {
              t: "1 · Solicite seu acesso",
              d: "Fale com a sua terapeuta e solicite um código, ou entre em contato e solicite acesso individual.",
            },
            {
              t: "2 · Perfil e faixa etária",
              d: "As perguntas mudam conforme o respondente: responsável de criança/adolescente (9–17) ou adulto (18+).",
            },
            {
              t: `3 · ${ITEMS.length} perguntas + ${TASK_META.length} tarefas`,
              d: "Questionário por escala de frequência seguido de tarefas visuais, de atenção, memória, fluência e raciocínio. Você pode pular tarefas, se preferir.",
            },
            {
              t: "4 · Relatório preliminar",
              d: "Escores por domínio ficam disponíveis na tela e o relatório chega ao painel da profissional.",
            },
          ].map((s) => (
            <div key={s.t} className="rounded-2xl border border-border bg-secondary p-4">
              <p className="mb-2 text-[13px] font-semibold">{s.t}</p>
              <p className="text-[13px] leading-relaxed text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-[12px] leading-relaxed text-muted-foreground">
          Aviso importante: este material oferece apenas uma visão preliminar e não constitui
          diagnóstico. A confirmação de qualquer condição depende de avaliação com profissional
          habilitado.
        </p>
      </section>

      <section className="glass mt-6 rounded-3xl border border-border p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Bateria de tarefas de desempenho</h2>
          <span className="rounded-full bg-accent2/10 px-3 py-1 text-[12px] font-semibold text-accent2">
            {TASK_META.length} tarefas
          </span>
        </div>
        <p className="mb-5 max-w-3xl text-[14px] leading-relaxed text-muted-foreground">
          Além do questionário, o respondente pode realizar tarefas interativas inspiradas nos
          instrumentos clínicos que você já conhece. Cada uma gera métricas objetivas para a
          psicopedagoga analisar junto com as respostas.
        </p>
        <div className="grid gap-3 md:grid-cols-2">
          {TASK_META.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-border bg-secondary p-4 transition-colors hover:bg-secondary/80"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] font-semibold">{t.name}</p>
                <span className="shrink-0 rounded-full bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                  {t.minutes} min
                </span>
              </div>
              <p className="mt-1 text-[12px] text-muted-foreground">{t.instrument}</p>
              <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground/80">{t.goal}</p>
            </div>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
