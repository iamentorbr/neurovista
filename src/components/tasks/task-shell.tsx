import type { ReactNode } from "react";

export function TaskShell({
  title,
  instrument,
  instruction,
  progress,
  children,
}: {
  title: string;
  instrument: string;
  instruction: string;
  progress?: number;
  children: ReactNode;
}) {
  return (
    <div>
      <span className="text-[11px] font-semibold tracking-[0.18em] text-brand uppercase">
        {instrument}
      </span>
      <h2 className="mt-2 text-2xl leading-tight">{title}</h2>
      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{instruction}</p>
      {progress !== undefined && (
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-brand transition-all duration-300"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>
      )}
      <div className="mt-6">{children}</div>
    </div>
  );
}

export const btn =
  "rounded-2xl bg-primary px-6 py-3 text-[14px] font-semibold text-primary-foreground disabled:opacity-50";
export const btnSoft =
  "rounded-2xl border border-border bg-secondary px-5 py-3 text-[14px] font-medium hover:bg-accent";
export const field =
  "w-full rounded-2xl border border-border bg-input px-4 py-3 text-[15px] outline-none focus:ring-2 focus:ring-ring";
