import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES, DOMAINS } from "@/lib/questions";
import { downloadSubmissionPdf } from "@/lib/report-pdf";
import { asScore, type ScoreResult } from "@/lib/scoring";

export const Route = createFileRoute("/painel")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Painel da profissional — NeuroVista" },
      {
        name: "description",
        content:
          "Área restrita da psicopedagoga: gere códigos de acesso e consulte os relatórios preliminares recebidos.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:title", content: "Painel da profissional — NeuroVista" },
      {
        property: "og:description",
        content: "Códigos de acesso e relatórios preliminares dos clientes.",
      },
    ],
  }),
  component: Painel,
});

interface Submission {
  id: string;
  respondent_name: string;
  respondent_email: string | null;
  patient_code?: string | null;
  respondent_age: number | null;
  age_group: string;
  scores: unknown;
  tasks?: unknown;
  answers?: unknown;
  created_at: string;
}

interface PatientCode {
  id: string;
  code: string;
  patient_name: string;
}

interface AccessCode {
  id: string;
  code: string;
  note: string | null;
  mode?: string;
  used: boolean;
  created_at: string;
}

function randomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return `NV-${out}`;
}

function Painel() {
  const [ready, setReady] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [codes, setCodes] = useState<AccessCode[]>([]);
  const [subs, setSubs] = useState<Submission[]>([]);
  const [note, setNote] = useState("");
  const [codeMode, setCodeMode] = useState<"completo" | "ah">("completo");
  const [patients, setPatients] = useState<PatientCode[]>([]);
  const [patientName, setPatientName] = useState("");
  const [open, setOpen] = useState<string | null>(null);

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
    void loadData();
  }, [userEmail]);

  async function loadData() {
    const [{ data: c }, { data: s }, { data: p }] = await Promise.all([
      supabase
        .from("access_codes")
        .select("id, code, note, used, mode, created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("submissions")
        .select(
          "id, respondent_name, respondent_email, respondent_age, age_group, scores, tasks, answers, patient_code, created_at",
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("patient_codes")
        .select("id, code, patient_name")
        .order("created_at", { ascending: false }),
    ]);
    setCodes((c as AccessCode[]) ?? []);
    setSubs((s as Submission[]) ?? []);
    setPatients((p as PatientCode[]) ?? []);
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    setBusy(false);
  }

  async function createCode() {
    setBusy(true);
    const { error } = await supabase
      .from("access_codes")
      .insert({ code: randomCode(), note: note.trim() || null, mode: codeMode });
    if (error) setMessage(error.message);
    setNote("");
    await loadData();
    setBusy(false);
  }

  async function createPatient() {
    setBusy(true);
    const { error } = await supabase
      .from("patient_codes")
      .insert({ code: randomCode().replace("NV-", "PAC-"), patient_name: patientName.trim() });
    if (error) setMessage(error.message);
    setPatientName("");
    await loadData();
    setBusy(false);
  }

  async function deletePatient(p: PatientCode) {
    if (!confirm(`Apagar o código de paciente ${p.code}? As avaliações não serão apagadas.`)) return;
    setBusy(true);
    const { error } = await supabase.from("patient_codes").delete().eq("id", p.id);
    if (error) setMessage(error.message);
    await loadData();
    setBusy(false);
  }

  async function deleteCode(c: AccessCode) {
    if (!confirm(`Apagar o código ${c.code}? Esta ação não pode ser desfeita.`)) return;
    setBusy(true);
    const { error } = await supabase.from("access_codes").delete().eq("id", c.id);
    if (error) setMessage(error.message);
    await loadData();
    setBusy(false);
  }

  async function deleteSubmission(s: Submission) {
    if (!confirm(`Apagar o teste de ${s.respondent_name}? Esta ação não pode ser desfeita.`))
      return;
    setBusy(true);
    const { error } = await supabase.from("submissions").delete().eq("id", s.id);
    if (error) setMessage(error.message);
    await loadData();
    setBusy(false);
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
        <section className="glass panel-shadow mx-auto max-w-md rounded-3xl border border-border p-8">
          <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
            Área restrita
          </span>
          <h1 className="mt-4 text-3xl leading-tight">Entrar no painel</h1>
          <form onSubmit={handleAuth} className="mt-6 space-y-3">
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="E-mail"
              className="w-full rounded-2xl border border-border bg-input px-4 py-3.5 text-[15px] outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Senha"
              className="w-full rounded-2xl border border-border bg-input px-4 py-3.5 text-[15px] outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              disabled={busy}
              className="w-full rounded-2xl bg-primary px-6 py-3.5 text-[14px] font-semibold text-primary-foreground disabled:opacity-50"
            >
              Entrar
            </button>
          </form>
          {message && <p className="mt-4 text-[13px] text-destructive">{message}</p>}
        </section>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <section className="space-y-4">
        <div className="glass panel-shadow flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border p-6">
          <div>
            <h1 className="text-2xl">Painel da profissional</h1>
            <p className="mt-1 text-[13px] text-muted-foreground">{userEmail}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/relatorios"
              className="rounded-full border border-border bg-secondary px-4 py-2 text-[12px] font-semibold"
            >
              Ver relatórios
            </Link>
            <Link
              to="/historico"
              className="rounded-full border border-border bg-secondary px-4 py-2 text-[12px] font-semibold"
            >
              Histórico por participante
            </Link>
            <button
              onClick={() => supabase.auth.signOut()}
              className="rounded-full border border-border bg-secondary px-4 py-2 text-[12px] font-semibold"
            >
              Sair
            </button>
          </div>
        </div>

        <div className="glass rounded-3xl border border-border p-6">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Códigos de acesso
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 text-[13px]">
            <p className="text-muted-foreground">Envie o endereço de acesso ao paciente junto com seu código individual.</p>
            <button
              type="button"
              onClick={() => void navigator.clipboard.writeText(`${window.location.origin}/paciente-acesso`).then(() => setMessage("Link do paciente copiado."), () => setMessage("Não foi possível copiar. Envie /paciente-acesso manualmente."))}
              className="font-semibold text-brand underline underline-offset-4"
            >
              Copiar link do paciente
            </button>
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Identificação do cliente (opcional)"
              className="flex-1 rounded-2xl border border-border bg-input px-4 py-3 text-[14px] outline-none focus:ring-2 focus:ring-ring"
            />
            <select
              value={codeMode}
              onChange={(e) => setCodeMode(e.target.value as "completo" | "ah")}
              aria-label="Tipo de avaliação liberada"
              className="rounded-2xl border border-border bg-input px-4 py-3 text-[14px] outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="completo">Triagem completa</option>
              <option value="ah">Somente rastreio de Altas Habilidades</option>
            </select>
            <button
              onClick={createCode}
              disabled={busy}
              className="rounded-2xl bg-primary px-5 py-3 text-[13px] font-semibold text-primary-foreground disabled:opacity-50"
            >
              Gerar código
            </button>
          </div>
          <div className="mt-4 space-y-2">
            {codes.length === 0 && (
              <p className="text-[13px] text-muted-foreground">Nenhum código gerado ainda.</p>
            )}
            {codes.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary px-4 py-3 text-[13px]"
              >
                <span className="font-semibold tracking-widest">{c.code}</span>
                <span className="text-muted-foreground">{c.note ?? "—"}</span>
                <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                  {c.mode === "ah" ? "Rastreio AH" : "Completa"}
                </span>
                <span className={c.used ? "text-muted-foreground" : "font-semibold text-brand"}>
                  {c.used ? "Utilizado" : "Disponível"}
                </span>
                <button
                  onClick={() => void deleteCode(c)}
                  disabled={busy}
                  className="rounded-full border border-destructive px-3 py-1 text-[11px] font-semibold text-destructive disabled:opacity-50"
                >
                  Apagar
                </button>
              </div>
            ))}
          </div>
          {message && <p className="mt-3 text-[13px] text-destructive">{message}</p>}
        </div>

        <div className="glass rounded-3xl border border-border p-6">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Códigos de paciente
          </p>
          <p className="mt-1 text-[12px] text-muted-foreground">
            Código permanente da pessoa. Ao voltar para uma nova avaliação (mesmo anos depois), ela
            informa este código e o histórico fica reunido.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Nome do paciente"
              className="flex-1 rounded-2xl border border-border bg-input px-4 py-3 text-[14px] outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              onClick={createPatient}
              disabled={busy || !patientName.trim()}
              className="rounded-2xl bg-primary px-5 py-3 text-[13px] font-semibold text-primary-foreground disabled:opacity-50"
            >
              Gerar código de paciente
            </button>
          </div>
          <div className="mt-4 space-y-2">
            {patients.length === 0 && (
              <p className="text-[13px] text-muted-foreground">Nenhum código de paciente ainda.</p>
            )}
            {patients.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary px-4 py-3 text-[13px]"
              >
                <span className="font-semibold tracking-widest">{p.code}</span>
                <span className="text-muted-foreground">{p.patient_name}</span>
                <span className="text-muted-foreground">
                  {subs.filter((s) => s.patient_code === p.code).length} avaliação(ões)
                </span>
                <button
                  onClick={() => void deletePatient(p)}
                  disabled={busy}
                  className="rounded-full border border-destructive px-3 py-1 text-[11px] font-semibold text-destructive disabled:opacity-50"
                >
                  Apagar
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-3xl border border-border p-6">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Relatórios recebidos
          </p>
          <div className="mt-4 space-y-2">
            {subs.length === 0 && (
              <p className="text-[13px] text-muted-foreground">Nenhum relatório recebido ainda.</p>
            )}
            {subs.map((s) => {
              const sc =asScore( s.scores);
              return (
                <div key={s.id} className="rounded-2xl border border-border bg-secondary p-4">
                  <button
                    onClick={() => setOpen(open === s.id ? null : s.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-2 text-left text-[13px]"
                  >
                    <span className="font-semibold">{s.respondent_name}</span>
                    <span className="text-muted-foreground">
                      {s.age_group === "crianca" ? "9–17 anos" : "Adulto"} · {s.respondent_age} anos
                    </span>
                    <span className="text-muted-foreground">
                      {new Date(s.created_at).toLocaleDateString("pt-BR")}
                    </span>
                  </button>

                  {open === s.id && sc && (
                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <div>
                        <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                          Baterias
                        </p>
                        {CATEGORIES.map((c) => (
                          <div key={c.id} className="mb-2">
                            <div className="flex justify-between text-[12px]">
                              <span>{c.short}</span>
                              <span className="text-muted-foreground">{sc.categories[c.id]}</span>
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
                      <div className="flex flex-wrap gap-2 md:col-span-2">
                        <button
                          onClick={() => void downloadSubmissionPdf(s)}
                          className="rounded-full bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground"
                        >
                          Gerar PDF do relatório
                        </button>
                        <button
                          onClick={() => void deleteSubmission(s)}
                          disabled={busy}
                          className="rounded-full border border-destructive px-4 py-2 text-[12px] font-semibold text-destructive disabled:opacity-50"
                        >
                          Apagar teste
                        </button>
                      </div>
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
