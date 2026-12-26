import { Link } from "@tanstack/react-router";
import Wordmark from "@/components/landing/Wordmark";
import ThemeToggle from "@/components/ThemeToggle";
import SiteFooter from "@/components/SiteFooter";

export function Seccion({ titulo, children }) {
  return (
    <section>
      <h2 className="font-display text-[1.3rem] leading-tight">{titulo}</h2>
      <div className="mt-2 space-y-2.5 text-[13.5px] leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export default function LegalLayout({ title, updated, intro, children }) {
  return (
    <main className="min-h-[100dvh] bg-paper text-ink">
      <div className="mx-auto w-full max-w-[680px] px-5 pb-16 pt-6 sm:px-8 md:pt-10">
        <header className="flex items-center justify-between">
          <Wordmark />
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-soft transition hover:text-ink"
            >
              Volver
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <h1 className="mt-8 font-display text-[1.9rem] leading-[1.08] tracking-[-0.01em] sm:text-[2.3rem]">
          {title}
        </h1>
        <p className="mt-2 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-ink-soft">
          Actualizado el {updated}
        </p>
        {intro && <p className="mt-4 text-[14px] leading-relaxed text-ink-soft">{intro}</p>}

        <div className="mt-7 space-y-7">{children}</div>

        <SiteFooter />
      </div>
    </main>
  );
}