import type { TaskId } from "@/lib/tasks/types";
import { DOMAINS } from "@/lib/questions";
import { computeTaskSummary, METRIC_LABEL, PERF_LEVEL, TASK_META, type TaskMap } from "@/lib/tasks/summary";

export function TaskResults({ tasks, compact, taskIds }: { tasks: TaskMap; compact?: boolean; taskIds?: readonly TaskId[] | undefined }) {
  const summary = computeTaskSummary(tasks, taskIds);
  if (!summary.completed) {
    return (
      <p className="text-[12px] text-muted-foreground">
        As tarefas de desempenho não foram realizadas nesta avaliação.
      </p>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[13px]">
          Índice geral de desempenho:{" "}
          <span className="font-semibold">{summary.overall}</span> ·{" "}
          {PERF_LEVEL(summary.overall)}
        </p>
        <p className="text-[12px] text-muted-foreground">
          {summary.completed} de {summary.total} tarefas concluídas
        </p>
      </div>

      <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {DOMAINS.filter((d) => summary.domains[d.id] !== undefined).map((d) => (
          <div key={d.id}>
            <div className="flex justify-between text-[12px]">
              <span>{d.name}</span>
              <span className="text-muted-foreground">{summary.domains[d.id]}</span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-background">
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${summary.domains[d.id]}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {summary.flags.length > 0 && (
        <div className="rounded-2xl border border-border bg-background p-4">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Observações de desempenho
          </p>
          <ul className="mt-2 space-y-1 text-[12px] leading-relaxed">
            {summary.flags.map((f) => (
              <li key={f}>• {f}</li>
            ))}
          </ul>
        </div>
      )}

      {!compact && (
        <div className="space-y-2">
          {TASK_META.map((meta) => {
            const r = tasks[meta.id];
            if (!r || r.skipped || (taskIds && !taskIds.includes(meta.id))) return null;
            return (
              <div key={meta.id} className="rounded-2xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[13px] font-semibold">{meta.name}</span>
                  <span className="text-[12px] text-muted-foreground">
                    {r.score} · {PERF_LEVEL(r.score)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">{meta.instrument}</p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-muted-foreground">
                  {Object.entries(r.metrics).map(([k, v]) => (
                    <span key={k}>
                      {METRIC_LABEL[k] ?? k}: <span className="text-foreground">{v}</span>
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
