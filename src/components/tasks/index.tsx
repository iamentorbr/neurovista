import type { AgeGroup } from "@/lib/questions";
import type { TaskId, TaskProps } from "@/lib/tasks/types";
import { StroopTask } from "./stroop";
import { TrilhasTask } from "./trilhas";
import { AtencaoTask } from "./atencao";
import { SpanTask } from "./span";
import { ListaTask } from "./lista";
import { MatrizesTask } from "./matrizes";
import { AritmeticaTask } from "./aritmetica";
import { FluenciaTask } from "./fluencia";
import { ClassificacaoTask } from "./classificacao";

export function TaskRenderer({
  id,
  ageGroup,
  onDone,
}: { id: TaskId; ageGroup: AgeGroup } & TaskProps) {
  switch (id) {
    case "stroop":
      return <StroopTask onDone={onDone} />;
    case "trilhas":
      return <TrilhasTask onDone={onDone} />;
    case "atencao":
      return <AtencaoTask onDone={onDone} />;
    case "span":
      return <SpanTask onDone={onDone} />;
    case "lista":
      return <ListaTask onDone={onDone} />;
    case "matrizes":
      return <MatrizesTask onDone={onDone} />;
    case "aritmetica":
      return <AritmeticaTask onDone={onDone} ageGroup={ageGroup} />;
    case "fluencia":
      return <FluenciaTask onDone={onDone} />;
    case "classificacao":
      return <ClassificacaoTask onDone={onDone} />;
  }
}
