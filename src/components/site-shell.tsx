import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="glow-surface min-h-screen text-foreground">
      <div className="mx-auto max-w-6xl px-5 py-6">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-5">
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
          <nav aria-label="Menu principal" className="flex flex-wrap items-center gap-1 sm:gap-2">
            <Button variant="ghost" size="sm" asChild><Link to="/quem-somos">Quem Somos</Link></Button>
            <Button size="sm" asChild><Link to="/psi">PSI, USE NeuroVista</Link></Button>
            <Button variant="ghost" size="sm" asChild><Link to="/contato">Contato</Link></Button>
          </nav>
        </header>

        {children}

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border py-6 text-[11px] text-muted-foreground">
          <span>NeuroVista · Triagem preliminar — não substitui avaliação clínica.</span>
          <Link to="/painel" className="underline underline-offset-4">Área da profissional</Link>
        </footer>
      </div>
    </div>
  );
}
