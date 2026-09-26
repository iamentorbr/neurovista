import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { CATEGORIES, ITEMS } from "@/lib/questions";
import { TASK_META } from "@/lib/tasks/summary";

const WHATSAPP =
  "https://wa.me/5518981191162?text=" +
  encodeURIComponent(
    "Olá! Sou profissional e quero usar o NeuroVista com meus clientes.",
  );

export const Route = createFileRoute("/psi")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "PSI, USE NeuroVista — Triagem para psicólogas e psicopedagogas" },
      {
        name: "description",
        content:
          "Use o NeuroVista no seu consultório: questionário de 40 perguntas + 9 tarefas práticas de atenção, memória e raciocínio. Relatório preliminar completo no seu painel, com PDF pronto para o cliente. Fale conosco no WhatsApp.",
      },
      {
        property: "og:title",
        content: "PSI, USE NeuroVista — Ferramenta de triagem para profissionais",
      },
      {
        property: "og:description",
        content:
          "Ofereça triagem pré-atendimento de Altas Habilidades, TDAH e TEA com questionário e tarefas de desempenho. Relatório no seu painel, PDF para o cliente, código de acesso por avaliação.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PsiPage,
});

function PsiPage() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="glass panel-shadow rounded-3xl border border-border p-8 lg:col-span-8">
          <span className="inline-block rounded-full bg-accent2/10 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-accent2 uppercase">
            Para psicólogas e psicopedagogas
          </span>
          <h1 className="font-display mt-5 text-4xl leading-[1.05] font-medium sm:text-5xl">
            PSI, USE <span className="text-brand">NeuroVista</span> no seu
            consultório.
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            Receba o cliente com uma visão preliminar já organizada: {ITEMS.length}{" "}
            perguntas por escala de frequência e {TASK_META.length} tarefas práticas de
            atenção, funções executivas, memória, fluência verbal e raciocínio. O
            relatório chega pronto ao seu painel — você começa o processo clínico
            economizando horas de anamnese e aplicação manual.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-primary px-6 py-3.5 text-center text-[14px] font-semibold text-primary-foreground shadow-lg"
            >
              Falar no WhatsApp
            </a>
            <Link
              to="/"
              className="glass rounded-2xl border border-border px-6 py-3.5 text-center text-[14px] font-semibold"
            >
              Ver a experiência do cliente
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {[
              "Relatório em PDF pronto para enviar",
              "Crianças 9–17 e adultos 18+",
              "Código de acesso por avaliação",
              "Base em instrumentos reconhecidos",
            ].map((b) => (
              <span
                key={b}
                className="rounded-full border border-border bg-secondary px-3 py-1.5 text-[12px] font-medium"
              >
                {b}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-4">
          <div className="glass rounded-3xl border border-border p-5 shadow-sm">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              O que o cliente responde
            </p>
            <div className="mt-3 space-y-2">
              {CATEGORIES.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2.5 text-[13px]"
                >
                  <span className="font-medium">{c.name}</span>
                  <span className="font-medium text-muted-foreground">10 itens</span>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2.5 text-[13px]">
                <span className="font-medium">Tarefas de desempenho</span>
                <span className="font-medium text-muted-foreground">
                  {TASK_META.length}
                </span>
              </div>
            </div>
          </div>
          <div className="glass rounded-3xl border border-border p-5 shadow-sm">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
              Seu investimento
            </p>
            <p className="mt-3 font-display text-2xl leading-snug font-semibold">
              Planos criados especialmente para sua demanda
            </p>
            <p className="mt-2 text-[13px] font-semibold text-brand">
              A partir de 30 testes
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">
              Montamos um plano sob medida para o volume e a rotina do seu
              consultório. Fale com a nossa equipe e receba uma proposta
              personalizada.
            </p>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 block rounded-xl bg-primary px-4 py-2.5 text-center text-[13px] font-semibold text-primary-foreground"
            >
              Quero começar
            </a>
          </div>
        </div>
      </section>

      {/* Benefícios */}
      <section className="glass mt-6 rounded-3xl border border-border p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Por que usar com seus clientes</h2>
          <span className="rounded-full bg-brand/10 px-3 py-1 text-[12px] font-semibold text-brand">
            Vantagens
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              t: "Economia de tempo clínico",
              d: "Questionário e tarefas aplicados de forma autônoma pelo cliente, com correção automática. Você recebe tudo pronto antes da primeira sessão.",
            },
            {
              t: "Visão preliminar estruturada",
              d: "Escores por bateria (Altas Habilidades, TDAH, TEA e aspectos emocionais), domínios cognitivos, pontuação item a item e observações das tarefas de desempenho.",
            },
            {
              t: "Base instrumental reconhecida",
              d: "Inspirado em BRIEF-A, CAARS-2, D-KEFS, IVA-2, Trail Making, WCST, WAIS-IV, CVLT-3, COWAT, WMS-IV, PAI e BTA — para orientar triagem e encaminhamento.",
            },
            {
              t: "Relatório profissional em PDF",
              d: "Exporte o relatório completo (perguntas + tarefas, item por item) ou o consolidado por período, pronto para arquivar e encaminhar.",
            },
            {
              t: "Adaptado por faixa etária",
              d: "Textos e tarefas se ajustam a crianças e adolescentes (9–17) ou adultos (18+), respondidos pelo próprio cliente ou responsável.",
            },
            {
              t: "Controle total de acesso",
              d: "Cada avaliação é liberada por um código único gerado no seu painel. Você define quando e para quem — cada código funciona uma só vez.",
            },
          ].map((b) => (
            <div key={b.t} className="rounded-2xl border border-border bg-secondary p-4">
              <p className="mb-2 text-[13px] font-semibold">{b.t}</p>
              <p className="text-[13px] leading-relaxed text-muted-foreground">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Como funciona para a profissional */}
      <section className="glass mt-6 rounded-3xl border border-border p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Como funciona no seu dia a dia</h2>
          <span className="rounded-full bg-accent2/10 px-3 py-1 text-[12px] font-semibold text-accent2">
            4 passos
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            {
              t: "1 · Cliente paga, você libera",
              d: "Combinado o plano com o cliente, você gera um código de acesso único no painel e envia ao cliente por WhatsApp ou e-mail.",
            },
            {
              t: "2 · Cliente responde em casa",
              d: "Em qualquer computador ou celular, o cliente informa o código e completa o questionário e as tarefas em cerca de 30–40 minutos, no próprio ritmo.",
            },
            {
              t: "3 · Relatório chega no seu painel",
              d: "Escores por bateria, índice geral, desempenho por domínio, métricas de cada tarefa e as respostas item a item — tudo organizado, com PDF para download.",
            },
            {
              t: "4 · Você conduz o processo",
              d: "Use a visão preliminar para planejar a anamnese, escolher instrumentos formais e encaminhar quando for o caso. O diagnóstico permanece sempre clínico.",
            },
          ].map((s) => (
            <div key={s.t} className="rounded-2xl border border-border bg-secondary p-4">
              <p className="mb-2 text-[13px] font-semibold">{s.t}</p>
              <p className="text-[13px] leading-relaxed text-muted-foreground">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="glass panel-shadow mt-6 rounded-3xl border border-border p-8 text-center shadow-sm">
        <h2 className="font-display text-2xl font-medium sm:text-3xl">
          Pronta para oferecer o NeuroVista aos seus clientes?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-[14px] leading-relaxed text-muted-foreground">
          Fale com a nossa equipe pelo WhatsApp: liberamos seu acesso ao painel,
          explicamos o fluxo de códigos e acompanhamos suas primeiras avaliações.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl bg-primary px-8 py-3.5 text-[14px] font-semibold text-primary-foreground shadow-lg"
          >
            Chamar no WhatsApp · (18) 98119-1162
          </a>
          <Link
            to="/"
            className="glass rounded-2xl border border-border px-8 py-3.5 text-[14px] font-semibold"
          >
            Conhecer a avaliação
          </Link>
        </div>
        <p className="mt-6 text-[12px] leading-relaxed text-muted-foreground">
          Aviso importante: o NeuroVista é uma ferramenta de triagem preliminar e
          educativa. Não constitui diagnóstico — a confirmação de qualquer condição
          depende de avaliação conduzida por profissional habilitado.
        </p>
      </section>
    </SiteShell>
  );
}
