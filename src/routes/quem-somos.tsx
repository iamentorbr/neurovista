import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";
import consultorio from "@/assets/neurovista-consultorio.jpg";

export const Route = createFileRoute("/quem-somos")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Quem Somos — NeuroVista" },
    { name: "description", content: "Conheça o propósito do NeuroVista: apoiar psicólogas e psicopedagogas com uma triagem pré-atendimento estruturada e responsável." },
    { property: "og:title", content: "Quem Somos — NeuroVista" },
    { property: "og:description", content: "Uma ferramenta de triagem preliminar para ampliar o contexto disponível à profissional antes da consulta." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: QuemSomos,
});

function QuemSomos() {
  return <SiteShell><main>
    <section className="relative isolate flex min-h-[400px] items-center overflow-hidden rounded-md bg-secondary px-6 py-12 sm:px-12 lg:min-h-[480px] lg:px-16">
      <img src={consultorio} width={1600} height={1008} alt="Profissional em seu consultório" className="absolute inset-0 -z-20 h-full w-full object-cover object-[58%_center]" fetchPriority="high" />
      <div className="absolute inset-0 -z-10 bg-background/85 sm:bg-background/55 lg:bg-transparent" />
      <div className="max-w-xl"><p className="text-xs font-bold uppercase text-brand">Quem Somos</p><h1 className="mt-4 text-5xl leading-tight sm:text-6xl">NeuroVista</h1><p className="mt-5 text-base leading-relaxed text-foreground/85">Uma ferramenta pensada para ampliar a escuta profissional com informações organizadas antes do primeiro atendimento.</p></div>
    </section>
    <section className="grid gap-10 border-b border-border py-14 md:grid-cols-2 md:gap-20"><h2 className="text-3xl">Tecnologia a serviço de uma avaliação cuidadosa.</h2><div className="space-y-5 text-sm leading-7 text-muted-foreground"><p>O NeuroVista reúne entrevista inicial, questionário e tarefas exploratórias em um relatório preliminar para psicólogas e psicopedagogas que acompanham crianças, adolescentes e adultos.</p><p>A proposta é oferecer contexto para a conversa clínica: história, condições do momento, indicadores autorrelatados e desempenho observado ficam separados e organizados para a profissional interpretar.</p><p>Não substitui entrevistas clínicas, testes padronizados ou diagnóstico. A análise e os encaminhamentos permanecem sempre sob responsabilidade da profissional habilitada.</p></div></section>
    <section className="flex flex-wrap items-center justify-between gap-6 py-12"><p className="text-2xl font-display">Conheça como o NeuroVista pode apoiar seu trabalho.</p><Button asChild className="h-11 rounded-sm px-5"><Link to="/psi">Para profissionais <ArrowRight aria-hidden="true" /></Link></Button></section>
  </main></SiteShell>;
}