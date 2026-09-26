import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/avaliacao")({
  staticData: { sitemap: false },
  beforeLoad: () => {
    throw redirect({ to: "/paciente-acesso", replace: true, statusCode: 301 });
  },
  head: () => ({
    meta: [
      { title: "Acesso do paciente — NeuroVista" },
      { name: "description", content: "Acesso à triagem pré-atendimento por convite profissional." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Acesso do paciente — NeuroVista" },
      { property: "og:description", content: "Acesso à triagem pré-atendimento por convite profissional." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});