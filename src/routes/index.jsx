import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import Wordmark from "@/components/landing/Wordmark";
import ThemeToggle from "@/components/ThemeToggle";
import Benefits from "@/components/landing/Benefits";
import TrimPreview from "@/components/landing/TrimPreview";
import SiteFooter from "@/components/SiteFooter";
import { metaFor } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: metaFor({
      title: "Cutly — Tu vídeo en bruto, listo para publicar",
      description:
        "Sube tu vídeo en bruto y recíbelo cortado, subtitulado y con música. Sin editar nada.",
      path: "/",
    }),
  }),
  component: Landing,
});

function Landing() {
  return (
    <main className="min-h-[100dvh] bg-paper text-ink">
      <div className="mx-auto w-full max-w-[1060px] px-5 pb-16 pt-6 sm:px-8 md:pt-10">
        <header className="animate-rise flex items-center justify-between gap-3">
          <Wordmark />
          <ThemeToggle />
        </header>

        <div className="mt-9 grid items-center gap-11 md:mt-16 md:grid-cols-[1.04fr_0.96fr] md:gap-16">
          <section>
            <h1
              className="animate-rise font-display text-[2.2rem] font-normal leading-[1.02] tracking-[-0.015em] sm:text-[2.8rem] md:text-[3.5rem]"
              style={{ animationDelay: "60ms" }}
            >
              Sube tu vídeo en bruto.{" "}
              <span className="block italic text-flame">Sale cortado, subtitulado y con música.</span>
            </h1>

            <p
              className="animate-rise mt-5 max-w-[42ch] text-[16.5px] leading-relaxed text-ink-soft"
              style={{ animationDelay: "140ms" }}
            >
              Montar un vídeo son dos o tres horas: cortar silencios, escribir subtítulos, poner
              música. Por eso casi nadie publica todo lo que graba.
            </p>

            <div className="animate-rise mt-7" style={{ animationDelay: "220ms" }}>
              <Link
                to="/empezar"
                className="group inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-flame px-7 text-[16px] font-extrabold tracking-tight text-paper shadow-[0_16px_34px_-14px_rgba(223,75,38,0.7)] transition hover:bg-[#c8431f] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-paper sm:w-auto sm:min-w-[250px]"
              >
                Primer vídeo gratis
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                  strokeWidth={2.6}
                />
              </Link>
              <p className="mt-3 text-[12.5px] leading-snug text-ink-soft">
                El primero no se paga y no hace falta tarjeta. Desde el móvil o el ordenador.
              </p>
              <p className="mt-2 text-[12.5px] font-bold leading-snug text-ink">
                Hasta 10 minutos y 300 MB por vídeo: piezas cortas para shorts, reels y TikTok, o
                grabaciones largas sin recortar antes.
              </p>
            </div>

            <Benefits className="mt-9 animate-rise" />
          </section>

          <div className="animate-rise" style={{ animationDelay: "300ms" }}>
            <TrimPreview />
          </div>
        </div>

        <SiteFooter />
      </div>
    </main>
  );
}