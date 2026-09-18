import { useEffect, useRef, useState } from "react";
import type { WarmupData } from "@/lib/intake";

const btn =
  "rounded-2xl bg-primary px-6 py-3 text-[14px] font-semibold text-primary-foreground disabled:opacity-50";
const soft = "rounded-2xl border border-border bg-secondary px-5 py-3 text-[14px] font-medium";
const field =
  "w-full rounded-2xl border border-border bg-input px-4 py-3 text-[14px] outline-none focus:ring-2 focus:ring-ring";

type Fase = "intro" | "demo" | "prontidao" | "velocidade" | "explicacao";
type Forma = "circulo" | "quadrado";

const TENTATIVAS = 24;

function median(v: number[]) {
  if (!v.length) return 0;
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return Math.round(s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2);
}

function sd(v: number[]) {
  if (v.length < 2) return 0;
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  return Math.round(Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length));
}

export function Warmup({ onDone }: { onDone: (d: WarmupData) => void }) {
  const [fase, setFase] = useState<Fase>("intro");
  const [flags, setFlags] = useState({
    repetiuInstrucao: false,
    pediuEsclarecimento: false,
    dificuldadeTecnica: false,
    concluiu: false,
  });
  const [explicacao, setExplicacao] = useState("");

  // exercício de velocidade
  const [trial, setTrial] = useState(0);
  const [forma, setForma] = useState<Forma | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const shownAt = useRef(0);
  const respondido = useRef(false);
  const timers = useRef<number[]>([]);
  const stats = useRef({
    latencias: [] as number[],
    antecipadas: 0,
    omissoes: 0,
    falsosAlarmes: 0,
  });

  function limpar() {
    timers.current.forEach((t) => clearTimeout(t));
    timers.current = [];
  }

  useEffect(() => () => limpar(), []);

  useEffect(() => {
    if (fase !== "velocidade") return;
    if (trial >= TENTATIVAS) {
      const s = stats.current;
      setFlags((f) => ({ ...f, concluiu: true }));
      setFase("explicacao");
      return;
    }
    respondido.current = false;
    setForma(null);
    const alvo: Forma = Math.random() < 0.7 ? "circulo" : "quadrado";
    const espera = 600 + Math.random() * 900;
    const t1 = window.setTimeout(() => {
      shownAt.current = performance.now();
      setForma(alvo);
      const t2 = window.setTimeout(() => {
        if (!respondido.current) {
          if (alvo === "circulo") stats.current.omissoes += 1;
          setFeedback(alvo === "circulo" ? "Sem resposta" : "Certo — não era para clicar");
          setTrial((n) => n + 1);
        }
      }, 1400);
      timers.current.push(t2);
    }, espera);
    timers.current.push(t1);
    return () => limpar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fase, trial]);

  function clique() {
    if (fase !== "velocidade") return;
    if (!forma) {
      stats.current.antecipadas += 1;
      setFeedback("Resposta antecipada");
      return;
    }
    if (respondido.current) return;
    respondido.current = true;
    if (forma === "circulo") {
      stats.current.latencias.push(Math.round(performance.now() - shownAt.current));
      setFeedback("Ok");
    } else {
      stats.current.falsosAlarmes += 1;
      setFeedback("Era um quadrado — não clique");
    }
    setTrial((n) => n + 1);
  }

  function finalizar() {
    const s = stats.current;
    onDone({
      familiarizacao: flags,
      velocidade: {
        tentativas: TENTATIVAS,
        latenciaMediana: median(s.latencias),
        variabilidade: sd(s.latencias),
        antecipadas: s.antecipadas,
        omissoes: s.omissoes,
        falsosAlarmes: s.falsosAlarmes,
      },
      explicacao: explicacao.trim(),
    });
  }

  function pular() {
    onDone({
      familiarizacao: { ...flags, concluiu: false },
      velocidade: {
        tentativas: 0,
        latenciaMediana: 0,
        variabilidade: 0,
        antecipadas: 0,
        omissoes: 0,
        falsosAlarmes: 0,
      },
      explicacao: explicacao.trim(),
    });
  }

  if (fase === "intro") {
    return (
      <div>
        <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
          Etapa 6 · Familiarização
        </span>
        <h1 className="mt-3 text-2xl leading-tight sm:text-3xl">Vamos praticar antes de começar</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Este aquecimento é exploratório e não gera pontuação nem interpretação cognitiva. Ele
          serve só para você se acostumar com a tela e para registrar se houve alguma dificuldade
          técnica ou de compreensão.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={() => setFase("demo")} className={btn}>
            Começar a demonstração
          </button>
          <button onClick={pular} className={soft}>
            Pular o aquecimento
          </button>
        </div>
      </div>
    );
  }

  if (fase === "demo") {
    return (
      <div>
        <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
          Demonstração
        </span>
        <h1 className="mt-3 text-2xl leading-tight">Leia e toque no botão indicado</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          Na próxima tela aparecerão figuras. Toque quando surgir um <strong>círculo</strong> e não
          toque quando surgir um <strong>quadrado</strong>. Pratique agora: clique no círculo
          abaixo.
        </p>
        <div className="mt-6 flex items-center gap-4">
          <button
            onClick={() => setFase("prontidao")}
            aria-label="Praticar clicando no círculo"
            className="size-20 rounded-full bg-brand"
          />
          <span className="size-20 rounded-xl bg-secondary" aria-hidden />
        </div>
        <div className="mt-6 space-y-2 text-[13px]">
          {(
            [
              ["repetiuInstrucao", "Precisei ler a instrução mais de uma vez"],
              ["pediuEsclarecimento", "Fiquei com dúvida sobre o que fazer"],
              ["dificuldadeTecnica", "Tive dificuldade com o mouse, o teclado ou a tela"],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="flex items-center gap-2 text-muted-foreground">
              <input
                type="checkbox"
                checked={flags[k]}
                onChange={(e) => setFlags((f) => ({ ...f, [k]: e.target.checked }))}
                className="size-4"
              />
              {label}
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (fase === "prontidao") {
    return (
      <div>
        <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
          Exercício exploratório · velocidade de resposta
        </span>
        <h1 className="mt-3 text-2xl leading-tight">Clique só nos círculos</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
          São {TENTATIVAS} figuras, cerca de um minuto. Este exercício sofre influência do
          equipamento, da internet e da coordenação motora — por isso gera apenas indicadores
          técnicos, e não uma medida de atenção.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={() => {
              stats.current = { latencias: [], antecipadas: 0, omissoes: 0, falsosAlarmes: 0 };
              setTrial(0);
              setFeedback(null);
              setFase("velocidade");
            }}
            className={btn}
          >
            Começar
          </button>
          <button onClick={pular} className={soft}>
            Pular o exercício
          </button>
        </div>
      </div>
    );
  }

  if (fase === "velocidade") {
    return (
      <div>
        <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
          <span>Exercício exploratório</span>
          <span>
            {Math.min(trial + 1, TENTATIVAS)} / {TENTATIVAS}
          </span>
        </div>
        <button
          onClick={clique}
          className="mt-4 flex h-64 w-full items-center justify-center rounded-3xl border border-border bg-secondary"
        >
          {forma === "circulo" && <span className="size-24 rounded-full bg-brand" />}
          {forma === "quadrado" && <span className="size-24 rounded-xl bg-accent2" />}
          {!forma && <span className="text-[13px] text-muted-foreground">aguarde…</span>}
        </button>
        <p className="mt-3 text-center text-[12px] text-muted-foreground">{feedback ?? " "}</p>
      </div>
    );
  }

  return (
    <div>
      <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
        Comunicação de instruções
      </span>
      <h1 className="mt-3 text-2xl leading-tight">Explique com suas palavras</h1>
      <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground">
        Como você entendeu a tarefa que acabou de realizar? Escreva do seu jeito — não existe
        resposta certa; a profissional lerá a sua explicação.
      </p>
      <textarea
        rows={4}
        value={explicacao}
        onChange={(e) => setExplicacao(e.target.value)}
        className={`${field} mt-4 resize-y`}
      />
      <div className="mt-6">
        <button onClick={finalizar} className={btn}>
          Ir para o questionário
        </button>
      </div>
    </div>
  );
}
