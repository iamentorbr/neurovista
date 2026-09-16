import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="glow-surface min-h-screen text-foreground">
      <div className="mx-auto max-w-6xl px-5 py-6">
        <header className="mb-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="glass grid size-11 place-items-center rounded-2xl border border-border shadow-sm">
              <span className="font-display text-lg font-semibold">N</span>
            </div>
            <div>
              <p className="font-display text-[15px] font-bold leading-none">NeuroVista</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Baterias de avaliação psicotécnica
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/avaliacao"
              className="hidden rounded-full bg-primary px-4 py-2 text-[12px] font-semibold text-primary-foreground sm:inline"
            >
              Iniciar avaliação · R$ 97
            </Link>
            <Link to="/psi" className="text-[12px] font-medium text-muted-foreground">
              PSI, USE NeuroVista
            </Link>
            <Link to="/painel" className="text-[12px] font-medium text-muted-foreground">
              Área da profissional
            </Link>
          </div>
        </header>

        {children}

        <footer className="mt-6 text-center text-[11px] text-muted-foreground">
          NeuroVista · Ferramenta de triagem educativa — não substitui avaliação clínica.
        </footer>
      </div>
    </div>
  );
}
