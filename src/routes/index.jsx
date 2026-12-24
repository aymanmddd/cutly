import { createFileRoute } from "@tanstack/react-router";
import Wordmark from "@/components/landing/Wordmark";
import Benefits from "@/components/landing/Benefits";
import TrimPreview from "@/components/landing/TrimPreview";
import StartButton from "@/components/landing/StartButton";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cutly — Tu vídeo en bruto, listo para publicar" },
      {
        name: "description",
        content:
          "Sube tu vídeo en bruto y recíbelo cortado, subtitulado y con música. Sin editar nada.",
      },
      { property: "og:title", content: "Cutly — Tu vídeo en bruto, listo para publicar" },
      {
        property: "og:description",
        content: "Cortes, subtítulos y música automáticos. Publica cada semana sin perder la tarde.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <main className="min-h-[100dvh] bg-paper text-ink">
      <div className="mx-auto w-full max-w-[1060px] px-5 pb-16 pt-6 sm:px-8 md:pt-10">
        <header className="animate-rise">
          <Wordmark />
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
              <StartButton />
            </div>

            <Benefits className="mt-9 animate-rise" />
          </section>

          <div className="animate-rise" style={{ animationDelay: "300ms" }}>
            <TrimPreview />
          </div>
        </div>
      </div>
    </main>
  );
}