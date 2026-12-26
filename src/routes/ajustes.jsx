import { createFileRoute, Link } from "@tanstack/react-router";
import Wordmark from "@/components/landing/Wordmark";
import SelectorTema from "@/components/ajustes/SelectorTema";
import SiteFooter from "@/components/SiteFooter";
import { metaFor } from "@/lib/site";

export const Route = createFileRoute("/ajustes")({
  head: () => ({
    meta: metaFor({
      title: "Ajustes — Cutly",
      description: "Elige cómo se ve Cutly: con el tema de tu dispositivo, claro u oscuro.",
      path: "/ajustes",
    }),
  }),
  component: Ajustes,
});

function Ajustes() {
  return (
    <main className="min-h-[100dvh] bg-paper text-ink">
      <div className="mx-auto w-full max-w-[560px] px-5 pb-16 pt-6 sm:px-8 md:pt-10">
        <header className="flex items-center justify-between">
          <Wordmark />
          <Link
            to="/"
            className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-soft transition hover:text-ink"
          >
            Volver
          </Link>
        </header>

        <h1 className="mt-8 font-display text-[1.95rem] font-normal leading-[1.06] tracking-[-0.01em] sm:text-[2.4rem]">
          Ajustes
        </h1>

        <section className="mt-7">
          <h2 className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-ink-soft">
            Apariencia
          </h2>
          <p className="mt-1.5 text-[13px] leading-snug text-ink-soft">
            Cutly usa el tema de tu dispositivo. Si prefieres otro, elígelo aquí: se guarda en este
            navegador y se aplica en cuanto entras.
          </p>
          <div className="mt-3">
            <SelectorTema />
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}