import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { Button } from "@/components/ui/button";

const WHATSAPP = "https://wa.me/5518981191162?text=" + encodeURIComponent("Olá! Sou profissional e gostaria de saber mais sobre o NeuroVista.");

export const Route = createFileRoute("/contato")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Contato — NeuroVista" },
    { name: "description", content: "Entre em contato com a equipe NeuroVista para conhecer os planos para psicólogas e psicopedagogas." },
    { property: "og:title", content: "Contato — NeuroVista" },
    { property: "og:description", content: "Converse com a equipe NeuroVista pelo WhatsApp e saiba como oferecer a triagem pré-atendimento no consultório." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: Contato,
});

function Contato() {
  return <SiteShell><main className="py-8 sm:py-16">
    <p className="text-xs font-bold uppercase text-brand">Contato</p>
    <h1 className="mt-4 max-w-3xl text-5xl leading-tight sm:text-6xl">Vamos conversar sobre o seu consultório?</h1>
    <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">Se você é psicóloga ou psicopedagoga e quer conhecer o NeuroVista, fale com a nossa equipe. Vamos entender sua demanda e apresentar um plano para o seu volume de avaliações.</p>
    <div className="mt-12 grid gap-8 border-t border-foreground/20 pt-8 sm:grid-cols-2">
      <div><MessageCircle className="size-7 text-brand" strokeWidth={1.5} aria-hidden="true" /><h2 className="mt-4 text-2xl">WhatsApp</h2><p className="mt-2 text-sm text-muted-foreground">Converse diretamente com a equipe.</p><Button asChild className="mt-6 h-11 rounded-sm px-5"><a href={WHATSAPP} target="_blank" rel="noopener noreferrer">(18) 98119-1162 <ArrowUpRight aria-hidden="true" /></a></Button></div>
      <div><Mail className="size-7 text-accent2" strokeWidth={1.5} aria-hidden="true" /><h2 className="mt-4 text-2xl">E-mail</h2><p className="mt-2 text-sm text-muted-foreground">Prefere escrever? Envie sua mensagem.</p><Button asChild variant="outline" className="mt-6 h-11 rounded-sm px-5"><a href="mailto:caravanadaluz.sp@gmail.com?subject=NeuroVista%20-%20Contato%20profissional">Enviar e-mail <ArrowUpRight aria-hidden="true" /></a></Button></div>
    </div>
    <div className="mt-16 border-t border-border pt-8 text-sm text-muted-foreground">Já conhece a solução? <Link to="/psi" className="font-semibold text-foreground underline underline-offset-4">Veja o NeuroVista para profissionais</Link>.</div>
  </main></SiteShell>;
}