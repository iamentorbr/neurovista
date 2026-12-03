import type { AgeGroup } from "./questions";
import type { TaskId } from "./tasks/types";

/**
 * Rastreio exclusivo de Altas Habilidades / Superdotação.
 * Itens originais, organizados em quatro dimensões inspiradas no modelo dos três anéis
 * (capacidade acima da média, criatividade, envolvimento com a tarefa) + aspectos socioemocionais.
 * Não reproduz itens de instrumentos comerciais. É triagem, não identificação formal.
 */
export type AhDimension = "capacidade" | "criatividade" | "envolvimento" | "socioemocional";

export const AH_DIMENSIONS: { id: AhDimension; name: string; description: string }[] = [
  { id: "capacidade", name: "Capacidade acima da média", description: "Ritmo de aprendizagem, raciocínio abstrato, memória e vocabulário." },
  { id: "criatividade", name: "Criatividade", description: "Originalidade, flexibilidade de ideias, humor e imaginação." },
  { id: "envolvimento", name: "Envolvimento com a tarefa", description: "Motivação intrínseca, persistência e profundidade de interesses." },
  { id: "socioemocional", name: "Aspectos socioemocionais", description: "Intensidade, senso de justiça, perfeccionismo e assincronia." },
];

export interface AhItem {
  id: string;
  dimension: AhDimension;
  adulto: string;
  crianca: string;
}

export const AH_ITEMS: AhItem[] = [
  { id: "ahs1", dimension: "capacidade", adulto: "Você compreende conceitos novos e complexos rapidamente, muitas vezes na primeira explicação?", crianca: "Ele(a) entende ideias novas e difíceis já na primeira explicação?" },
  { id: "ahs2", dimension: "capacidade", adulto: "Você aprendeu a ler, calcular ou dominar habilidades antes do que era comum para a sua idade?", crianca: "Ele(a) aprendeu a ler, contar ou fazer contas antes das outras crianças?" },
  { id: "ahs3", dimension: "capacidade", adulto: "Você gosta de raciocínios abstratos, como hipóteses, lógica ou relações entre ideias distantes?", crianca: "Ele(a) gosta de pensar em 'e se...?', em lógica ou em relações entre coisas diferentes?" },
  { id: "ahs4", dimension: "capacidade", adulto: "Você se lembra com facilidade de informações detalhadas, mesmo muito tempo depois?", crianca: "Ele(a) lembra de detalhes e informações por muito tempo, com facilidade?" },
  { id: "ahs5", dimension: "capacidade", adulto: "Você se expressa com vocabulário rico e preciso, às vezes acima do que o ambiente espera?", crianca: "Ele(a) usa palavras e frases mais elaboradas do que o esperado para a idade?" },
  { id: "ahs6", dimension: "capacidade", adulto: "Você resolve problemas por caminhos próprios, pulando etapas que outras pessoas precisam seguir?", crianca: "Ele(a) chega à resposta por caminhos próprios, pulando etapas que os colegas precisam?" },
  { id: "ahs7", dimension: "criatividade", adulto: "Você costuma ter várias ideias diferentes para um mesmo problema?", crianca: "Ele(a) costuma ter muitas ideias diferentes para resolver a mesma coisa?" },
  { id: "ahs8", dimension: "criatividade", adulto: "Suas ideias ou soluções costumam ser vistas como originais ou inesperadas?", crianca: "As ideias dele(a) costumam surpreender por serem originais ou inesperadas?" },
  { id: "ahs9", dimension: "criatividade", adulto: "Você tem um senso de humor sutil, com trocadilhos, ironias ou associações rápidas?", crianca: "Ele(a) faz piadas espertas, trocadilhos ou brincadeiras com palavras?" },
  { id: "ahs10", dimension: "criatividade", adulto: "Você questiona regras ou formas tradicionais de fazer as coisas e propõe alternativas?", crianca: "Ele(a) questiona regras e o jeito 'de sempre' de fazer as coisas, propondo outro jeito?" },
  { id: "ahs11", dimension: "criatividade", adulto: "Você cria projetos, histórias, invenções ou mundos imaginários com riqueza de detalhes?", crianca: "Ele(a) inventa histórias, jogos, objetos ou mundos imaginários cheios de detalhes?" },
  { id: "ahs12", dimension: "criatividade", adulto: "Você combina conhecimentos de áreas diferentes para criar algo novo?", crianca: "Ele(a) junta coisas de assuntos diferentes para criar algo novo?" },
  { id: "ahs13", dimension: "envolvimento", adulto: "Quando um tema lhe interessa, você se dedica por horas sem perceber o tempo passar?", crianca: "Quando gosta de um assunto, ele(a) fica horas envolvido(a) sem perceber o tempo?" },
  { id: "ahs14", dimension: "envolvimento", adulto: "Você busca aprender por conta própria, sem precisar de cobrança externa?", crianca: "Ele(a) busca aprender sozinho(a), sem ninguém pedir?" },
  { id: "ahs15", dimension: "envolvimento", adulto: "Você persiste em desafios difíceis que lhe interessam, mesmo após várias tentativas sem sucesso?", crianca: "Ele(a) insiste em desafios difíceis de que gosta, mesmo depois de errar várias vezes?" },
  { id: "ahs16", dimension: "envolvimento", adulto: "Você estabelece metas altas para os seus próprios projetos?", crianca: "Ele(a) coloca metas altas para as próprias criações e projetos?" },
  { id: "ahs17", dimension: "envolvimento", adulto: "Você acumula conhecimento aprofundado sobre temas específicos, quase como um especialista?", crianca: "Ele(a) sabe muito sobre alguns assuntos, quase como um especialista?" },
  { id: "ahs18", dimension: "envolvimento", adulto: "Você perde o interesse quando a atividade é mecânica, repetitiva ou abaixo do seu nível?", crianca: "Ele(a) perde o interesse quando a atividade é repetitiva ou fácil demais?" },
  { id: "ahs19", dimension: "socioemocional", adulto: "Você vive emoções de forma intensa e profunda?", crianca: "Ele(a) sente as emoções de forma muito intensa?" },
  { id: "ahs20", dimension: "socioemocional", adulto: "Você se preocupa com questões éticas, sociais ou existenciais mais do que as pessoas ao redor?", crianca: "Ele(a) se preocupa com temas como justiça, morte, natureza ou o futuro do mundo?" },
  { id: "ahs21", dimension: "socioemocional", adulto: "Você prefere conversar com pessoas mais velhas ou com interesses parecidos aos seus, mesmo que sejam poucas?", crianca: "Ele(a) prefere conversar com adultos ou crianças mais velhas?" },
  { id: "ahs22", dimension: "socioemocional", adulto: "Você se sente diferente das pessoas da sua idade na forma de pensar ou nos interesses?", crianca: "Ele(a) parece pensar ou se interessar por coisas diferentes das crianças da mesma idade?" },
  { id: "ahs23", dimension: "socioemocional", adulto: "Você se frustra fortemente quando o resultado não fica tão bom quanto imaginou?", crianca: "Ele(a) se frustra muito quando o resultado não sai tão bom quanto imaginou?" },
  { id: "ahs24", dimension: "socioemocional", adulto: "Seu desenvolvimento parece desigual — muito avançado em algumas áreas e comum ou com dificuldade em outras?", crianca: "Ele(a) é muito avançado(a) em algumas coisas e com dificuldade em outras (ex.: raciocina muito bem, mas tem letra difícil)?" },
];

/** Tarefas de desempenho aplicadas no rastreio de AH (raciocínio, abstração, cálculo, fluência). */
export const AH_TASK_IDS: TaskId[] = ["matrizes", "classificacao", "aritmetica", "fluencia", "span"];

export type AhLevel = "baixo" | "moderado" | "elevado";

export interface AhScore {
  mode: "ah";
  dimensions: Record<AhDimension, number>;
  level: Record<AhDimension, AhLevel>;
  total: number;
  totalLevel: AhLevel;
  answered: number;
}

export function ahLevel(pct: number): AhLevel {
  if (pct >= 65) return "elevado";
  if (pct >= 40) return "moderado";
  return "baixo";
}

export function computeAhScore(answers: Record<string, number>): AhScore {
  const dimensions = {} as Record<AhDimension, number>;
  const level = {} as Record<AhDimension, AhLevel>;
  for (const d of AH_DIMENSIONS) {
    const items = AH_ITEMS.filter((i) => i.dimension === d.id);
    const sum = items.reduce((a, i) => a + (answers[i.id] ?? 0), 0);
    dimensions[d.id] = Math.round((sum / (items.length * 3)) * 100);
    level[d.id] = ahLevel(dimensions[d.id]);
  }
  const all = AH_ITEMS.reduce((a, i) => a + (answers[i.id] ?? 0), 0);
  const total = Math.round((all / (AH_ITEMS.length * 3)) * 100);
  return {
    mode: "ah",
    dimensions,
    level,
    total,
    totalLevel: ahLevel(total),
    answered: AH_ITEMS.filter((i) => answers[i.id] !== undefined).length,
  };
}

export function ahItemText(item: AhItem, group: AgeGroup) {
  return group === "adulto" ? item.adulto : item.crianca;
}

export function asAhScore(x: unknown): AhScore | null {
  return x && typeof x === "object" && (x as { mode?: string }).mode === "ah" ? (x as AhScore) : null;
}

/** Leitura descritiva para a profissional — nunca conclusiva. */
export function ahReading(s: AhScore): string {
  const highs = AH_DIMENSIONS.filter((d) => s.level[d.id] === "elevado").map((d) => d.name.toLowerCase());
  if (highs.length >= 3)
    return `Indicadores expressivos em ${highs.join(", ")}. Convergência de várias dimensões sugere aprofundar a investigação de Altas Habilidades com instrumentos padronizados e observação.`;
  if (highs.length)
    return `Indicadores expressivos em ${highs.join(", ")}. Vale explorar essas áreas na entrevista e considerar investigação complementar.`;
  if (s.totalLevel === "moderado")
    return "Indicadores moderados no conjunto. A leitura depende do contexto, da história escolar e da observação profissional.";
  return "Poucos indicadores autorrelatados nesta triagem. Isso não exclui potencial em áreas específicas.";
}
