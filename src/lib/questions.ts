export type Category = "ah" | "tdah" | "tea" | "emo";
export type AgeGroup = "crianca" | "adulto";

export const SCALE = [
  { value: 0, label: "Quase nunca" },
  { value: 1, label: "Às vezes" },
  { value: 2, label: "Frequentemente" },
  { value: 3, label: "Quase sempre" },
] as const;

export const CATEGORIES: { id: Category; name: string; short: string; description: string }[] = [
  {
    id: "ah",
    name: "Altas Habilidades / Superdotação",
    short: "Altas Habilidades",
    description: "Ritmo de aprendizagem, raciocínio abstrato, curiosidade e profundidade de interesses.",
  },
  {
    id: "tdah",
    name: "TDAH / Atenção e funções executivas",
    short: "TDAH",
    description: "Atenção sustentada, controle inibitório, organização, memória de trabalho e agitação.",
  },
  {
    id: "tea",
    name: "Traços do espectro autista",
    short: "Espectro autista",
    description: "Comunicação social, rotinas, sensibilidade sensorial e interesses restritos.",
  },
  {
    id: "emo",
    name: "Aspectos emocionais e autorregulação",
    short: "Emocional",
    description: "Ansiedade, tolerância à frustração, humor e impacto no funcionamento diário.",
  },
];

export type Domain = "atencao" | "executivas" | "memoria" | "cognicao" | "social" | "emocional";

export const DOMAINS: { id: Domain; name: string }[] = [
  { id: "atencao", name: "Atenção" },
  { id: "executivas", name: "Funções executivas" },
  { id: "memoria", name: "Memória e aprendizagem" },
  { id: "cognicao", name: "Cognição elevada" },
  { id: "social", name: "Socialização e comunicação" },
  { id: "emocional", name: "Aspectos emocionais" },
];

export interface Item {
  id: string;
  category: Category;
  domain: Domain;
  adulto: string;
  crianca: string;
}

export const ITEMS: Item[] = [
  // ---------------- Altas Habilidades / Superdotação ----------------
  {
    id: "ah1",
    category: "ah",
    domain: "cognicao",
    adulto: "Você aprende assuntos novos com muito menos repetição do que as pessoas ao seu redor?",
    crianca: "Ele(a) aprende coisas novas com muito menos repetição do que os colegas da mesma idade?",
  },
  {
    id: "ah2",
    category: "ah",
    domain: "cognicao",
    adulto: "Você usa um vocabulário mais amplo e preciso do que o habitual no seu meio?",
    crianca: "Ele(a) usa palavras mais avançadas do que o esperado para a idade?",
  },
  {
    id: "ah3",
    category: "ah",
    domain: "cognicao",
    adulto: "Você percebe padrões, conexões e soluções antes das outras pessoas da conversa?",
    crianca: "Ele(a) percebe padrões e soluções antes dos outros da mesma turma?",
  },
  {
    id: "ah4",
    category: "ah",
    domain: "memoria",
    adulto: "Você retém detalhes de assuntos que lhe interessam por muito tempo, sem esforço de estudo?",
    crianca: "Ele(a) guarda detalhes dos assuntos que gosta por muito tempo, sem precisar estudar?",
  },
  {
    id: "ah5",
    category: "ah",
    domain: "cognicao",
    adulto: "Você se aprofunda sozinho(a) em um tema até dominá-lo, além do que era exigido?",
    crianca: "Ele(a) se aprofunda sozinho(a) num tema muito além do que a escola pediu?",
  },
  {
    id: "ah6",
    category: "ah",
    domain: "cognicao",
    adulto: "Você faz perguntas que costumam surpreender ou desconcertar quem está explicando?",
    crianca: "Ele(a) faz perguntas que surpreendem adultos e professores?",
  },
  {
    id: "ah7",
    category: "ah",
    domain: "executivas",
    adulto: "Você propõe soluções criativas e incomuns para problemas do dia a dia?",
    crianca: "Ele(a) inventa soluções criativas e incomuns para problemas do dia a dia?",
  },
  {
    id: "ah8",
    category: "ah",
    domain: "emocional",
    adulto: "Você se incomoda intensamente com injustiças, mesmo quando não é diretamente afetado(a)?",
    crianca: "Ele(a) se incomoda muito com injustiças, mesmo quando não é com ele(a)?",
  },
  {
    id: "ah9",
    category: "ah",
    domain: "emocional",
    adulto: "Você se cobra um padrão de acerto tão alto que evita começar tarefas que possa não fazer bem?",
    crianca: "Ele(a) se cobra tanto que evita começar tarefas nas quais possa errar?",
  },
  {
    id: "ah10",
    category: "ah",
    domain: "cognicao",
    adulto: "Você sente tédio ou desinteresse quando o conteúdo é repetitivo ou fácil demais?",
    crianca: "Ele(a) demonstra tédio quando a aula é repetitiva ou fácil demais?",
  },

  // ---------------- TDAH ----------------
  {
    id: "td1",
    category: "tdah",
    domain: "atencao",
    adulto: "Com que frequência você perde o foco ao conversar com alguém?",
    crianca: "Com que frequência ele(a) perde o foco no meio de uma conversa?",
  },
  {
    id: "td2",
    category: "tdah",
    domain: "atencao",
    adulto: "Você se distrai rapidamente com estímulos novos ao redor (som, movimento, notificação)?",
    crianca: "Ele(a) se distrai rapidamente com barulhos ou movimentos ao redor?",
  },
  {
    id: "td3",
    category: "tdah",
    domain: "executivas",
    adulto: "Você começa várias tarefas e tem dificuldade de concluir as que já iniciou?",
    crianca: "Ele(a) começa várias tarefas e deixa a maioria pela metade?",
  },
  {
    id: "td4",
    category: "tdah",
    domain: "executivas",
    adulto: "Você adia tarefas importantes até que o prazo esteja estourando?",
    crianca: "Ele(a) deixa os deveres para a última hora, mesmo sabendo do prazo?",
  },
  {
    id: "td5",
    category: "tdah",
    domain: "memoria",
    adulto: "Você esquece compromissos, recados ou onde guardou objetos do dia a dia?",
    crianca: "Ele(a) esquece recados, materiais escolares ou onde guardou as coisas?",
  },
  {
    id: "td6",
    category: "tdah",
    domain: "memoria",
    adulto: "Você perde o fio do raciocínio no meio de uma explicação ou leitura?",
    crianca: "Ele(a) perde o fio do raciocínio no meio de uma explicação ou leitura?",
  },
  {
    id: "td7",
    category: "tdah",
    domain: "executivas",
    adulto: "Você subestima quanto tempo uma tarefa vai levar?",
    crianca: "Ele(a) tem dificuldade de perceber quanto tempo uma tarefa vai levar?",
  },
  {
    id: "td8",
    category: "tdah",
    domain: "atencao",
    adulto: "Você sente inquietação física, como precisar se mexer, levantar ou mexer nas mãos?",
    crianca: "Ele(a) fica inquieto(a), mexendo o corpo ou levantando do lugar com frequência?",
  },
  {
    id: "td9",
    category: "tdah",
    domain: "social",
    adulto: "Você interrompe as pessoas ou responde antes de a pergunta terminar?",
    crianca: "Ele(a) interrompe os outros ou responde antes de a pergunta acabar?",
  },
  {
    id: "td10",
    category: "tdah",
    domain: "executivas",
    adulto: "Você se desorganiza com rotinas, papéis, contas ou etapas de um projeto?",
    crianca: "Ele(a) se desorganiza com a rotina, o material e as etapas das tarefas?",
  },

  // ---------------- Traços do espectro autista ----------------
  {
    id: "te1",
    category: "tea",
    domain: "social",
    adulto: "Você tem dificuldade de perceber quando alguém está incomodado sem que diga claramente?",
    crianca: "Ele(a) tem dificuldade de perceber quando alguém está incomodado sem que digam?",
  },
  {
    id: "te2",
    category: "tea",
    domain: "social",
    adulto: "Conversas sociais de rotina (pequenos assuntos, cumprimentos) lhe parecem cansativas ou sem sentido?",
    crianca: "Ele(a) evita conversas sociais comuns, como cumprimentar ou puxar assunto?",
  },
  {
    id: "te3",
    category: "tea",
    domain: "social",
    adulto: "Você se sente desconfortável em manter contato visual durante a conversa?",
    crianca: "Ele(a) evita manter contato visual durante a conversa?",
  },
  {
    id: "te4",
    category: "tea",
    domain: "social",
    adulto: "Você entende frases de modo literal e demora para captar ironia ou duplo sentido?",
    crianca: "Ele(a) entende as frases ao pé da letra e demora para captar ironia ou brincadeira?",
  },
  {
    id: "te5",
    category: "tea",
    domain: "emocional",
    adulto: "Mudanças inesperadas na rotina causam desconforto forte em você?",
    crianca: "Mudanças inesperadas na rotina deixam ele(a) muito desconfortável?",
  },
  {
    id: "te6",
    category: "tea",
    domain: "emocional",
    adulto: "Você é muito sensível a barulhos, luzes, cheiros, texturas de roupa ou de alimentos?",
    crianca: "Ele(a) é muito sensível a barulhos, luzes, cheiros, roupas ou texturas de alimentos?",
  },
  {
    id: "te7",
    category: "tea",
    domain: "cognicao",
    adulto: "Você tem interesses muito específicos que ocupam grande parte do seu tempo e atenção?",
    crianca: "Ele(a) tem interesses muito específicos que ocupam quase todo o tempo livre?",
  },
  {
    id: "te8",
    category: "tea",
    domain: "emocional",
    adulto: "Você repete movimentos ou gestos (balançar, girar objetos, andar de um lado a outro) para se acalmar?",
    crianca: "Ele(a) repete movimentos ou gestos para se acalmar (balançar, girar objetos, andar)?",
  },
  {
    id: "te9",
    category: "tea",
    domain: "social",
    adulto: "Ambientes com muitas pessoas ao mesmo tempo lhe causam sobrecarga e vontade de sair?",
    crianca: "Ambientes com muita gente causam sobrecarga nele(a) e vontade de sair?",
  },
  {
    id: "te10",
    category: "tea",
    domain: "executivas",
    adulto: "Você funciona muito melhor quando as regras e o passo a passo estão explícitos?",
    crianca: "Ele(a) funciona muito melhor quando as regras e o passo a passo estão bem explicados?",
  },

  // ---------------- Aspectos emocionais ----------------
  {
    id: "em1",
    category: "emo",
    domain: "emocional",
    adulto: "Você sente ansiedade antecipatória diante de tarefas ou compromissos comuns?",
    crianca: "Ele(a) fica ansioso(a) antes de tarefas ou compromissos comuns?",
  },
  {
    id: "em2",
    category: "emo",
    domain: "emocional",
    adulto: "Pequenas frustrações provocam em você uma reação emocional intensa?",
    crianca: "Pequenas frustrações provocam nele(a) uma reação emocional intensa?",
  },
  {
    id: "em3",
    category: "emo",
    domain: "emocional",
    adulto: "Seu humor oscila bastante ao longo de um mesmo dia?",
    crianca: "O humor dele(a) oscila bastante ao longo de um mesmo dia?",
  },
  {
    id: "em4",
    category: "emo",
    domain: "emocional",
    adulto: "Você tem dificuldade para dormir por causa de pensamentos acelerados?",
    crianca: "Ele(a) tem dificuldade para dormir por causa de pensamentos acelerados?",
  },
  {
    id: "em5",
    category: "emo",
    domain: "emocional",
    adulto: "Você sente sintomas físicos (dor de cabeça, estômago, tensão) em dias de mais cobrança?",
    crianca: "Ele(a) sente dores de cabeça ou de barriga em dias de mais cobrança?",
  },
  {
    id: "em6",
    category: "emo",
    domain: "social",
    adulto: "Você evita situações sociais ou avaliativas por medo de julgamento?",
    crianca: "Ele(a) evita situações sociais ou de avaliação por medo de julgamento?",
  },
  {
    id: "em7",
    category: "emo",
    domain: "emocional",
    adulto: "Você se descreve como alguém muito autocrítico(a)?",
    crianca: "Ele(a) fala de si mesmo(a) de forma muito crítica ou negativa?",
  },
  {
    id: "em8",
    category: "emo",
    domain: "executivas",
    adulto: "O cansaço mental atrapalha sua produtividade no trabalho ou nos estudos?",
    crianca: "O cansaço mental atrapalha o desempenho dele(a) na escola?",
  },
  {
    id: "em9",
    category: "emo",
    domain: "emocional",
    adulto: "Você sente sobrecarga ao lidar com várias demandas ao mesmo tempo?",
    crianca: "Ele(a) fica sobrecarregado(a) quando precisa lidar com várias coisas ao mesmo tempo?",
  },
  {
    id: "em10",
    category: "emo",
    domain: "social",
    adulto: "Você sente que precisa disfarçar dificuldades para parecer bem diante dos outros?",
    crianca: "Ele(a) tenta disfarçar as dificuldades para parecer bem diante dos outros?",
  },
];

export function itemText(item: Item, group: AgeGroup) {
  return group === "adulto" ? item.adulto : item.crianca;
}

export function itemsByCategory(category: Category) {
  return ITEMS.filter((i) => i.category === category);
}
