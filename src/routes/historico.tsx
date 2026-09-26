import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site-shell";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES } from "@/lib/questions";
import { LEVEL_LABEL, type ScoreResult } from "@/lib/scoring";
import { computeTaskSummary, PERF_LEVEL, type TaskMap } from "@/lib/tasks/summary";
import { downloadSubmissionPdf } from "@/lib/report-pdf";

export const Route = createFileRoute("/historico")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Histórico por participante — NeuroVista" },
      {
        name: "description",
        content:
          "Área restrita: consulte avaliações anteriores de cada participante, compare a evolução e registre observações de acompanhamento.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:title", content: "Histórico por participante — NeuroVista" },
      {
        property: "og:description",
        content: "Evolução das avaliações e observações de acompanhamento por participante.",
      },
    ],
  }),
  component: Historico,
});

interface Submission {
  id: string;
  respondent_name: string;
  respondent_email: string | null;
  patient_code?: string | null;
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

interface Note {
  id: string;
  participant_key: string;
  participant_name: string;
  submission_id: string | null;
  note: string;
  created_at: string;
}

interface Participante {
  key: string;
  nome: string;
  email: string | null;
  avaliacoes: Submission[];
}

function keyOf(s: Submission) {
  if (s.patient_code) return `p:${s.patient_code}`;
  const email = s.respondent_email?.trim().toLowerCase();
  if (email) return `e:${email}`;
  return `n:${s.respondent_name.trim().toLowerCase()}`;
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });

function Delta({ atual, anterior }: { atual: number; anterior: number | undefined }) {
  if (anterior === undefined) return <span className="text-muted-foreground">—</span>;
  const d = atual - anterior;
  if (d === 0) return <span className="text-muted-foreground">estável</span>;
  return (
    <span className={d > 0 ? "text-destructive" : "text-brand"}>
      {d > 0 ? "+" : ""}
      {d}
    </span>
  );
}

const inputCls =
  "rounded-2xl border border-border bg-input px-4 py-2.5 text-[13px] outline-none focus:ring-2 focus:ring-ring";

function Historico() {
  const [ready, setReady] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [subs, setSubs] = useState<Submission[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [busca, setBusca] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [vinculo, setVinculo] = useState<string>("");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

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
        "id, respondent_name, respondent_email, respondent_age, age_group, scores, tasks, answers, intake, warmup, validity, patient_code, created_at",
      )
      .order("created_at", { ascending: true })
      .then(({ data }) => setSubs((data as Submission[]) ?? []));
    supabase
      .from("follow_up_notes")
      .select("id, participant_key, participant_name, submission_id, note, created_at")
      .order("created_at", { ascending: false })
      .then(({ data }) => setNotes((data as Note[]) ?? []));
  }, [userEmail]);

  const participantes = useMemo<Participante[]>(() => {
    const map = new Map<string, Participante>();
    for (const s of subs) {
      const k = keyOf(s);
      const p = map.get(k);
      if (p) {
        p.avaliacoes.push(s);
        p.nome = s.respondent_name;
        p.email = s.respondent_email ?? p.email;
      } else {
        map.set(k, {
          key: k,
          nome: s.respondent_name,
          email: s.respondent_email,
          avaliacoes: [s],
        });
      }
    }
    const termo = busca.trim().toLowerCase();
    return [...map.values()]
      .filter(
        (p) =>
          !termo ||
          p.nome.toLowerCase().includes(termo) ||
          (p.email ?? "").toLowerCase().includes(termo),
      )
      .sort((a, b) => {
        const la = a.avaliacoes[a.avaliacoes.length - 1]!.created_at;
        const lb = b.avaliacoes[b.avaliacoes.length - 1]!.created_at;
        return lb.localeCompare(la);
      });
  }, [subs, busca]);

  const atual = participantes.find((p) => p.key === sel) ?? null;
  const notasAtuais = atual ? notes.filter((n) => n.participant_key === atual.key) : [];

  async function addNote() {
    if (!atual || !texto.trim()) return;
    setSalvando(true);
    setErro(null);
    const { data: auth } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("follow_up_notes")
      .insert({
        participant_key: atual.key,
        participant_name: atual.nome,
        submission_id: vinculo || null,
        note: texto.trim(),
        author_id: auth.user?.id ?? null,
      })
      .select("id, participant_key, participant_name, submission_id, note, created_at")
      .single();
    setSalvando(false);
    if (error) {
      setErro(error.message);
      return;
    }
    setNotes((prev) => [data as Note, ...prev]);
    setTexto("");
    setVinculo("");
  }

  async function removeNote(id: string) {
    if (!confirm("Apagar esta observação?")) return;
    const { error } = await supabase.from("follow_up_notes").delete().eq("id", id);
    if (error) {
      setErro(error.message);
      return;
    }
    setNotes((prev) => prev.filter((n) => n.id !== id));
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
            Entre na área da profissional para consultar o histórico dos participantes.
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
            <h1 className="text-2xl">Histórico por participante</h1>
            <p className="mt-1 text-[13px] text-muted-foreground">
              {participantes.length} participante(s) · {subs.length} avaliações registradas
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/relatorios"
              className="rounded-full border border-border bg-secondary px-4 py-2 text-[12px] font-semibold"
            >
              Relatórios recebidos
            </Link>
            <Link
              to="/painel"
              className="rounded-full border border-border bg-secondary px-4 py-2 text-[12px] font-semibold"
            >
              Voltar ao painel
            </Link>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
          <div className="glass rounded-3xl border border-border p-5">
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar participante"
              className={`${inputCls} w-full`}
            />
            <ul className="mt-4 space-y-2">
              {participantes.map((p) => {
                const ultima = p.avaliacoes[p.avaliacoes.length - 1]!;
                const qtdNotas = notes.filter((n) => n.participant_key === p.key).length;
                return (
                  <li key={p.key}>
                    <button
                      onClick={() => setSel(p.key)}
                      className={`w-full rounded-2xl border p-3 text-left transition-colors ${
                        sel === p.key
                          ? "border-brand bg-brand/10"
                          : "border-border bg-secondary hover:bg-accent"
                      }`}
                    >
                      <p className="text-[13px] font-semibold">{p.nome}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {p.avaliacoes.length} avaliação(ões) · última em {fmt(ultima.created_at)}
                        {qtdNotas ? ` · ${qtdNotas} observação(ões)` : ""}
                      </p>
                    </button>
                  </li>
                );
              })}
              {participantes.length === 0 && (
                <li className="text-[12px] text-muted-foreground">
                  Nenhum participante encontrado.
                </li>
              )}
            </ul>
          </div>

          <div className="space-y-4">
            {!atual && (
              <div className="glass rounded-3xl border border-border p-8 text-center text-[13px] text-muted-foreground">
                Selecione um participante à esquerda para ver as avaliações anteriores, comparar a
                evolução e registrar observações.
              </div>
            )}

            {atual && (
              <>
                <div className="glass rounded-3xl border border-border p-6">
                  <h2 className="text-xl">{atual.nome}</h2>
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    {atual.email ?? "sem e-mail"} · {atual.avaliacoes.length} avaliação(ões)
                  </p>

                  <p className="mt-5 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    Comparativo ao longo do tempo
                  </p>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full min-w-[520px] text-[12px]">
                      <thead>
                        <tr className="text-muted-foreground">
                          <th className="py-2 text-left font-medium">Data</th>
                          {CATEGORIES.map((c) => (
                            <th key={c.id} className="py-2 text-left font-medium">
                              {c.short}
                            </th>
                          ))}
                          <th className="py-2 text-left font-medium">Tarefas</th>
                        </tr>
                      </thead>
                      <tbody>
                        {atual.avaliacoes.map((s, i) => {
                          const sc = s.scores as ScoreResult | null;
                          const ant = i > 0 ? (atual.avaliacoes[i - 1]!.scores as ScoreResult | null) : null;
                          const sum = computeTaskSummary((s.tasks ?? {}) as TaskMap);
                          return (
                            <tr key={s.id} className="border-t border-border/60">
                              <td className="py-2">{fmt(s.created_at)}</td>
                              {CATEGORIES.map((c) => (
                                <td key={c.id} className="py-2">
                                  {sc ? (
                                    <>
                                      {sc.categories[c.id]}{" "}
                                      <span className="text-[11px]">
                                        (
                                        <Delta
                                          atual={sc.categories[c.id] ?? 0}
                                          anterior={ant ? (ant.categories[c.id] ?? 0) : undefined}
                                        />
                                        )
                                      </span>
                                    </>
                                  ) : (
                                    "—"
                                  )}
                                </td>
                              ))}
                              <td className="py-2">
                                {sum.completed ? `${sum.overall} · ${PERF_LEVEL(sum.overall)}` : "—"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="glass rounded-3xl border border-border p-6">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    Avaliações anteriores
                  </p>
                  <ul className="mt-4 space-y-2">
                    {[...atual.avaliacoes].reverse().map((s) => {
                      const sc = s.scores as ScoreResult | null;
                      return (
                        <li
                          key={s.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-secondary p-4"
                        >
                          <div>
                            <p className="text-[13px] font-semibold">{fmt(s.created_at)}</p>
                            <p className="mt-1 text-[12px] text-muted-foreground">
                              {sc
                                ? CATEGORIES.map(
                                    (c) =>
                                      `${c.short} ${sc.categories[c.id]} (${LEVEL_LABEL[sc.level[c.id]]})`,
                                  ).join(" · ")
                                : "sem pontuação"}
                            </p>
                          </div>
                          <button
                            onClick={() => void downloadSubmissionPdf(s)}
                            className="rounded-full bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground"
                          >
                            Gerar PDF
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="glass rounded-3xl border border-border p-6">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                    Observações de acompanhamento
                  </p>
                  <div className="mt-4 space-y-2">
                    <textarea
                      value={texto}
                      onChange={(e) => setTexto(e.target.value)}
                      rows={3}
                      placeholder="Registre aqui a evolução, combinados e encaminhamentos deste participante."
                      className={`${inputCls} w-full resize-y`}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={vinculo}
                        onChange={(e) => setVinculo(e.target.value)}
                        className={inputCls}
                      >
                        <option value="">Observação geral</option>
                        {[...atual.avaliacoes].reverse().map((s) => (
                          <option key={s.id} value={s.id}>
                            Avaliação de {fmt(s.created_at)}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => void addNote()}
                        disabled={salvando || !texto.trim()}
                        className="rounded-full bg-primary px-5 py-2.5 text-[12px] font-semibold text-primary-foreground disabled:opacity-50"
                      >
                        {salvando ? "Salvando…" : "Salvar observação"}
                      </button>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2">
                    {notasAtuais.map((n) => {
                      const ref = n.submission_id
                        ? atual.avaliacoes.find((s) => s.id === n.submission_id)
                        : null;
                      return (
                        <li
                          key={n.id}
                          className="rounded-2xl border border-border bg-secondary p-4 text-[13px]"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="text-[11px] text-muted-foreground">
                              {new Date(n.created_at).toLocaleString("pt-BR")}
                              {ref ? ` · sobre a avaliação de ${fmt(ref.created_at)}` : ""}
                            </span>
                            <button
                              onClick={() => void removeNote(n.id)}
                              className="text-[11px] text-destructive underline"
                            >
                              Apagar
                            </button>
                          </div>
                          <p className="mt-2 whitespace-pre-wrap">{n.note}</p>
                        </li>
                      );
                    })}
                    {notasAtuais.length === 0 && (
                      <li className="text-[12px] text-muted-foreground">
                        Nenhuma observação registrada ainda.
                      </li>
                    )}
                  </ul>
                </div>
              </>
            )}

            {erro && <p className="text-[13px] text-destructive">{erro}</p>}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
