import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, FileText, ShieldCheck } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import consultorio from "@/assets/neurovista-consultorio.jpg";

const WHATSAPP = "https://wa.me/5518981191162?text=" + encodeURIComponent("Olá! Sou profissional e gostaria de conhecer o NeuroVista.");

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "NeuroVista — Triagem pré-atendimento para profissionais" },
      { name: "description", content: "NeuroVista ajuda psicólogas e psicopedagogas a chegar à consulta com uma visão preliminar estruturada do cliente. Conheça a solução e fale com a equipe." },
      { property: "og:title", content: "NeuroVista — Triagem pré-atendimento para profissionais" },
      { property: "og:description", content: "Mais contexto antes da primeira consulta. Questionário, tarefas exploratórias e relatório organizado para apoiar sua avaliação profissional." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <SiteShell>
      <main>
        <section className="relative isolate flex min-h-[490px] items-center overflow-hidden rounded-md bg-secondary px-6 py-12 sm:px-12 lg:min-h-[570px] lg:px-16">
          <img src={consultorio} alt="Profissional analisando informações em seu consultório" width={1600} height={1008} className="absolute inset-0 -z-20 h-full w-full object-cover object-[58%_center]" fetchPriority="high" />
          <div className="absolute inset-0 -z-10 bg-background/85 sm:bg-background/55 lg:bg-transparent" />
          <div className="relative max-w-xl">
            <p className="mb-5 inline-flex items-center gap-2 border-b border-foreground/30 pb-2 text-xs font-bold uppercase text-foreground">Para psicólogas e psicopedagogas <span className="size-1.5 rounded-full bg-accent2" /></p>
            <h1 className="font-display text-5xl leading-[1.08] text-foreground sm:text-6xl">NeuroVista.<br /><span className="text-foreground/75">Mais clareza antes da primeira conversa.</span></h1>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-foreground/85">Uma triagem pré-atendimento que reúne contexto, autorrelato e tarefas exploratórias para você conhecer melhor cada cliente antes da consulta.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild className="h-12 rounded-sm px-6"><Link to="/psi">Conheça a solução <ArrowRight aria-hidden="true" /></Link></Button>
              <Button size="lg" variant="outline" asChild className="h-12 rounded-sm border-foreground/20 bg-background/80 px-6"><a href={WHATSAPP} target="_blank" rel="noopener noreferrer">Falar com a equipe</a></Button>
            </div>
          </div>
          <p className="absolute bottom-5 right-6 hidden text-xs font-semibold uppercase text-foreground/75 lg:block">Uma nova perspectiva para o seu atendimento</p>
        </section>

        <section className="py-12 sm:py-16" aria-labelledby="fluxo-title">
          <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
            <div>
              <p className="text-xs font-bold uppercase text-brand">O que chega até você</p>
              <h2 id="fluxo-title" className="mt-3 text-3xl leading-tight sm:text-4xl">Uma visão mais completa. Uma conversa mais direcionada.</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                { icon: ClipboardList, title: "Contexto primeiro", text: "Motivo da busca, trajetória e fatores que podem influenciar o momento atual." },
                { icon: ShieldCheck, title: "Dados com cuidado", text: "Questionário e tarefas exploratórias acessados apenas com código enviado pela profissional." },
                { icon: FileText, title: "Relatório organizado", text: "Indicadores e respostas reunidos para apoiar a leitura clínica e o acompanhamento." },
              ].map(({ icon: Icon, title, text }) => <div key={title} className="border-t border-foreground/20 pt-5"><Icon className="size-6 text-brand" strokeWidth={1.5} aria-hidden="true" /><h3 className="mt-5 text-xl">{title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p></div>)}
            </div>
          </div>
        </section>

        <section className="border-t border-border py-12 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-2xl"><p className="text-xs font-bold uppercase text-brand">Feito para o seu consultório</p><h2 className="mt-3 text-3xl leading-tight sm:text-4xl">O cuidado começa antes do encontro.</h2><p className="mt-4 text-sm leading-relaxed text-muted-foreground">Para crianças e adolescentes de 9 a 17 anos e adultos a partir de 18. O NeuroVista oferece uma visão preliminar — nunca um diagnóstico — e deixa a decisão final com a profissional.</p></div>
            <Button asChild className="h-11 rounded-sm px-5"><Link to="/psi">PSI, USE NeuroVista <ArrowRight aria-hidden="true" /></Link></Button>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}