import { useState } from "react";
import {
  ADAPTACOES,
  CONTEXTOS,
  ESCALAS_ESTADO,
  ESFORCO_ITENS,
  FREQ_OPCOES,
  MELHORA_OPCOES,
  MOTIVO_CAMPOS,
  PREJUIZO_OPCOES,
  SENSORIAL,
  SUBSTANCIAS,
  TIMELINE_PERIODOS,
  emptyIntake,
  type ContextoResposta,
  type IntakeData,
} from "@/lib/intake";
import type { AgeGroup } from "@/lib/questions";

const field =
  "w-full rounded-2xl border border-border bg-input px-4 py-3 text-[14px] outline-none focus:ring-2 focus:ring-ring";
const btn =
  "rounded-2xl bg-primary px-6 py-3 text-[14px] font-semibold text-primary-foreground disabled:opacity-50";
const soft = "text-[13px] text-muted-foreground underline";

function Step({
  etapa,
  titulo,
  descricao,
  children,
}: {
  etapa: string;
  titulo: string;
  descricao?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
        {etapa}
      </span>
      <h1 className="mt-3 text-2xl leading-tight sm:text-3xl">{titulo}</h1>
      {descricao && (
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">{descricao}</p>
      )}
      <div className="mt-6 space-y-5">{children}</div>
    </div>
  );
}

function Chips({
  options,
  values,
  onToggle,
}: {
  options: { id: string; label: string }[];
  values: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = values.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onToggle(o.id)}
            className={`rounded-full border px-3.5 py-2 text-[13px] transition-colors ${
              on ? "border-brand bg-brand/10 font-semibold" : "border-border bg-secondary"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Slider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between text-[13px]">
        <span>{label}</span>
        <span className="text-muted-foreground">{value} / 10</span>
      </div>
      <input
        type="range"
        min={0}
        max={10}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-[var(--brand)]"
      />
    </label>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block">
      <span className="text-[13px]">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${field} mt-2`}
      >
        <option value="">Selecione…</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function IntakeFlow({
  ageGroup,
  skipWarmup = false,
  onDone,
}: {
  ageGroup: AgeGroup;
  skipWarmup?: boolean;
  onDone: (data: IntakeData) => void;
}) {
  const [fase, setFase] = useState(0);
  const [data, setData] = useState<IntakeData>(emptyIntake());
  const [contextos, setContextos] = useState<string[]>([]);

  const set = (patch: Partial<IntakeData>) => setData((d) => ({ ...d, ...patch }));
  const setEstado = (patch: Partial<IntakeData["estado"]>) =>
    setData((d) => ({ ...d, estado: { ...d.estado, ...patch } }));

  const toggle = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  function detalhe(id: string): ContextoResposta {
    return (
      data.contextos.find((c) => c.id === id) ?? {
        id,
        frequencia: 1,
        prejuizo: 1,
        estrategias: "",
        melhora: "",
      }
    );
  }

  function setDetalhe(id: string, patch: Partial<ContextoResposta>) {
    setData((d) => {
      const atual = d.contextos.find((c) => c.id === id) ?? detalhe(id);
      const novo = { ...atual, ...patch };
      return { ...d, contextos: [...d.contextos.filter((c) => c.id !== id), novo] };
    });
  }

  const proximo = () => setFase(fase + 1);
  const voltar = () => setFase(Math.max(0, fase - 1));

  /* 0 — consentimento */
  if (fase === 0) {
    return (
      <Step
        etapa="Etapa 0 · Consentimento e orientação"
        titulo="Antes de começar"
        descricao="Este material é uma triagem pré-atendimento. Ele não realiza diagnóstico e não substitui a avaliação de um profissional habilitado."
      >
        <ul className="space-y-2 text-[13px] leading-relaxed text-muted-foreground">
          <li>• As respostas ficam disponíveis apenas para a profissional que liberou seu código.</li>
          <li>• O preenchimento completo leva cerca de 50 a 60 minutos, incluindo as tarefas.</li>
          <li>• Você pode fazer pausas, pular tarefas ou interromper a qualquer momento.</li>
          <li>• Tarefas não realizadas são registradas como “não realizadas”, nunca como baixo desempenho.</li>
          <li>• Os dados são usados apenas para preparar o seu atendimento.</li>
        </ul>

        <div>
          <p className="text-[13px] font-medium">Quem está respondendo?</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {(
              [
                { id: "proprio" as const, label: "A própria pessoa avaliada" },
                { id: "responsavel" as const, label: "Responsável pela criança/adolescente" },
              ]
            ).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() =>
                  set({ consentimento: { ...data.consentimento, respondente: o.id } })
                }
                className={`rounded-2xl border p-4 text-left text-[13px] ${
                  data.consentimento.respondente === o.id
                    ? "border-brand bg-brand/10 font-semibold"
                    : "border-border bg-secondary"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
          {ageGroup === "crianca" && (
            <p className="mt-2 text-[12px] text-muted-foreground">
              Para crianças e adolescentes, o responsável responde a entrevista; o adolescente pode
              complementar as respostas com suas próprias palavras.
            </p>
          )}
        </div>

        <div>
          <p className="text-[13px] font-medium">Precisa de alguma adaptação?</p>
          <div className="mt-2">
            <Chips
              options={ADAPTACOES}
              values={data.adaptacoes}
              onToggle={(id) => set({ adaptacoes: toggle(data.adaptacoes, id) })}
            />
          </div>
        </div>

        <label className="flex items-start gap-3 rounded-2xl border border-border bg-secondary p-4 text-[13px]">
          <input
            type="checkbox"
            checked={data.consentimento.aceito}
            onChange={(e) =>
              set({
                consentimento: {
                  ...data.consentimento,
                  aceito: e.target.checked,
                  em: new Date().toISOString(),
                },
              })
            }
            className="mt-0.5 size-4"
          />
          <span>
            Li as informações acima e autorizo o uso das minhas respostas pela profissional
            responsável para preparar o meu atendimento.
          </span>
        </label>

        <button disabled={!data.consentimento.aceito} onClick={proximo} className={btn}>
          Concordo e quero continuar
        </button>
      </Step>
    );
  }

  /* 1 — motivo da busca */
  if (fase === 1) {
    return (
      <Step
        etapa="Etapa 1 · Motivo da busca"
        titulo="O que trouxe você até aqui?"
        descricao="Responda com suas palavras. Não há resposta certa — o objetivo é a profissional entender o seu contexto."
      >
        {MOTIVO_CAMPOS.map((c) => (
          <label key={c.id} className="block">
            <span className="text-[13px]">{c.label}</span>
            <textarea
              rows={2}
              value={data.motivo[c.id] ?? ""}
              onChange={(e) => set({ motivo: { ...data.motivo, [c.id]: e.target.value } })}
              className={`${field} mt-2 resize-y`}
            />
          </label>
        ))}
        <div className="flex items-center gap-4">
          <button onClick={proximo} className={btn}>
            Continuar
          </button>
          <button onClick={voltar} className={soft}>
            Voltar
          </button>
        </div>
      </Step>
    );
  }

  /* 2 — contextos afetados */
  if (fase === 2) {
    return (
      <Step
        etapa="Etapa 2 · Impacto funcional"
        titulo="Em quais contextos a dificuldade aparece?"
        descricao="Marque todos os contextos afetados e detalhe cada um."
      >
        <Chips
          options={CONTEXTOS}
          values={contextos}
          onToggle={(id) => {
            const novo = toggle(contextos, id);
            setContextos(novo);
            setData((d) => ({ ...d, contextos: d.contextos.filter((c) => novo.includes(c.id)) }));
          }}
        />

        {contextos.map((id) => {
          const c = detalhe(id);
          const nome = CONTEXTOS.find((x) => x.id === id)?.label ?? id;
          return (
            <div key={id} className="rounded-2xl border border-border bg-secondary p-4">
              <p className="text-[13px] font-semibold">{nome}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Select
                  label="Com que frequência acontece?"
                  value={String(c.frequencia)}
                  onChange={(v) => setDetalhe(id, { frequencia: Number(v) })}
                  options={FREQ_OPCOES.map((o) => ({ value: String(o.value), label: o.label }))}
                />
                <Select
                  label="Quanto prejuízo causa?"
                  value={String(c.prejuizo)}
                  onChange={(v) => setDetalhe(id, { prejuizo: Number(v) })}
                  options={PREJUIZO_OPCOES.map((o) => ({ value: String(o.value), label: o.label }))}
                />
              </div>
              <label className="mt-3 block">
                <span className="text-[13px]">Que estratégias você já usa nesse contexto?</span>
                <textarea
                  rows={2}
                  value={c.estrategias}
                  onChange={(e) => setDetalhe(id, { estrategias: e.target.value })}
                  className={`${field} mt-2 resize-y`}
                />
              </label>
              <div className="mt-3">
                <Select
                  label="Melhora quando há interesse, urgência ou supervisão?"
                  value={c.melhora}
                  onChange={(v) => setDetalhe(id, { melhora: v })}
                  options={MELHORA_OPCOES}
                />
              </div>
            </div>
          );
        })}

        <div className="flex items-center gap-4">
          <button onClick={proximo} className={btn}>
            Continuar
          </button>
          <button onClick={voltar} className={soft}>
            Voltar
          </button>
        </div>
      </Step>
    );
  }

  /* 3 — linha do tempo */
  if (fase === 3) {
    return (
      <Step
        etapa="Etapa 3 · Linha do tempo do desenvolvimento"
        titulo="Como foi ao longo da vida"
        descricao="Se não lembrar ou não souber informar, marque “não sei informar”. Não é preciso adivinhar."
      >
        {TIMELINE_PERIODOS.map((p) => {
          const valor = data.timeline[p.id] ?? "";
          const naoSei = valor === "nao_sei";
          return (
            <div key={p.id} className="rounded-2xl border border-border bg-secondary p-4">
              <p className="text-[13px] font-semibold">{p.label}</p>
              <p className="mt-1 text-[12px] text-muted-foreground">{p.pergunta}</p>
              <textarea
                rows={2}
                disabled={naoSei}
                value={naoSei ? "" : valor}
                onChange={(e) => set({ timeline: { ...data.timeline, [p.id]: e.target.value } })}
                className={`${field} mt-3 resize-y disabled:opacity-50`}
              />
              <label className="mt-2 flex items-center gap-2 text-[12px] text-muted-foreground">
                <input
                  type="checkbox"
                  checked={naoSei}
                  onChange={(e) =>
                    set({
                      timeline: { ...data.timeline, [p.id]: e.target.checked ? "nao_sei" : "" },
                    })
                  }
                  className="size-4"
                />
                Não sei informar
              </label>
            </div>
          );
        })}
        <div className="flex items-center gap-4">
          <button onClick={proximo} className={btn}>
            Continuar
          </button>
          <button onClick={voltar} className={soft}>
            Voltar
          </button>
        </div>
      </Step>
    );
  }

  /* 4 — estado atual */
  if (fase === 4) {
    const e = data.estado;
    return (
      <Step
        etapa="Etapa 4 · Estado atual"
        titulo="Como você está hoje?"
        descricao="Estas informações não alteram os resultados: elas aparecem no relatório como fatores de interpretação."
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[13px]">Horas de sono na noite anterior</span>
            <input
              value={e.sonoHoras}
              inputMode="numeric"
              onChange={(ev) => setEstado({ sonoHoras: ev.target.value.replace(/\D/g, "") })}
              className={`${field} mt-2`}
              placeholder="Ex: 7"
            />
          </label>
          <Select
            label="Qualidade do sono"
            value={e.sonoQualidade}
            onChange={(v) => setEstado({ sonoQualidade: v })}
            options={[
              { value: "boa", label: "Boa" },
              { value: "regular", label: "Regular" },
              { value: "ruim", label: "Ruim" },
            ]}
          />
          <label className="block sm:col-span-2">
            <span className="text-[13px]">Medicamentos em uso (deixe em branco se nenhum)</span>
            <input
              value={e.medicacao}
              onChange={(ev) => setEstado({ medicacao: ev.target.value })}
              className={`${field} mt-2`}
            />
          </label>
          <Select
            label="Está com fome agora?"
            value={e.fome}
            onChange={(v) => setEstado({ fome: v })}
            options={[
              { value: "nao", label: "Não" },
              { value: "sim", label: "Sim" },
            ]}
          />
          <Select
            label="Ambiente onde está respondendo"
            value={e.ambiente}
            onChange={(v) => setEstado({ ambiente: v })}
            options={[
              { value: "silencioso", label: "Silencioso e sem interrupções" },
              { value: "ruido", label: "Com ruído" },
              { value: "interrupcoes", label: "Com interrupções frequentes" },
            ]}
          />
          <Select
            label="Dispositivo usado"
            value={e.dispositivo}
            onChange={(v) => setEstado({ dispositivo: v })}
            options={[
              { value: "computador", label: "Computador" },
              { value: "tablet", label: "Tablet" },
              { value: "celular", label: "Celular" },
            ]}
          />
          <Select
            label="Familiaridade com computador ou celular"
            value={e.familiaridadeDigital}
            onChange={(v) => setEstado({ familiaridadeDigital: v })}
            options={[
              { value: "alta", label: "Alta" },
              { value: "media", label: "Média" },
              { value: "baixa", label: "Baixa" },
            ]}
          />
          <Select
            label="Idioma de maior domínio"
            value={e.idioma}
            onChange={(v) => setEstado({ idioma: v })}
            options={[
              { value: "portugues", label: "Português" },
              { value: "outro", label: "Outro idioma" },
            ]}
          />
          <label className="block sm:col-span-2">
            <span className="text-[13px]">Escolaridade e área de formação</span>
            <input
              value={e.escolaridade}
              onChange={(ev) => setEstado({ escolaridade: ev.target.value })}
              className={`${field} mt-2`}
              placeholder="Ex: ensino médio completo / graduação em administração"
            />
          </label>
        </div>

        <div>
          <p className="text-[13px] font-medium">Substâncias nas últimas horas</p>
          <div className="mt-2">
            <Chips
              options={SUBSTANCIAS}
              values={e.substancias}
              onToggle={(id) => setEstado({ substancias: toggle(e.substancias, id) })}
            />
          </div>
        </div>

        <div>
          <p className="text-[13px] font-medium">Dificuldade visual, auditiva, motora ou de leitura</p>
          <div className="mt-2">
            <Chips
              options={SENSORIAL}
              values={e.sensorial}
              onToggle={(id) => setEstado({ sensorial: toggle(e.sensorial, id) })}
            />
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-border bg-secondary p-4">
          <p className="text-[13px] font-medium">Como você está agora (0 a 10)</p>
          {ESCALAS_ESTADO.map((s) => (
            <Slider
              key={s.id}
              label={s.label}
              value={e.escalas[s.id] ?? 0}
              onChange={(v) => setEstado({ escalas: { ...e.escalas, [s.id]: v } })}
            />
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button onClick={proximo} className={btn}>
            Continuar
          </button>
          <button onClick={voltar} className={soft}>
            Voltar
          </button>
        </div>
      </Step>
    );
  }

  /* 5 — esforço e compensação */
  return (
    <Step
      etapa="Etapa 5 · Esforço e compensação"
      titulo="Quanto custa manter o desempenho?"
      descricao="Responda de 0 (nada) a 10 (muitíssimo). Esta parte ajuda a profissional a perceber esforço de compensação."
    >
      <div className="space-y-4 rounded-2xl border border-border bg-secondary p-4">
        {ESFORCO_ITENS.map((i) => (
          <Slider
            key={i.id}
            label={i.label}
            value={data.esforco[i.id] ?? 0}
            onChange={(v) => set({ esforco: { ...data.esforco, [i.id]: v } })}
          />
        ))}
      </div>
      <div className="flex items-center gap-4">
        <button onClick={() => onDone(data)} className={btn}>
          {skipWarmup ? "Ir para o questionário" : "Ir para o aquecimento"}
        </button>
        <button onClick={voltar} className={soft}>
          Voltar
        </button>
      </div>
    </Step>
  );
}
