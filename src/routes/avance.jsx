import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import Wordmark from "@/components/landing/Wordmark";
import ThemeToggle from "@/components/ThemeToggle";
import VideoPicker from "@/components/taste/VideoPicker";
import TasteResult from "@/components/taste/TasteResult";
import LockedBlock from "@/components/taste/LockedBlock";
import { analyzeVideo, grabFrame } from "@/lib/videoAnalysis";
import { saveTaste } from "@/lib/planStore";
import SiteFooter from "@/components/SiteFooter";
import { metaFor } from "@/lib/site";
import { medir } from "@/lib/analytics";

export const Route = createFileRoute("/avance")({
  head: () => ({
    meta: metaFor({
      title: "Tu primer corte, gratis — Cutly",
      description:
        "Sube tu vídeo y te decimos cuántos segundos sobran de verdad. Gratis y sin cuenta.",
      path: "/avance",
    }),
  }),
  component: Avance,
});

function Avance() {
  const [status, setStatus] = useState("idle");
  const [step, setStep] = useState("");
  const [result, setResult] = useState(null);
  const [frame, setFrame] = useState(null);
  const [fileName, setFileName] = useState("");

  const handleFile = async (file) => {
    setFileName(file.name);
    setStatus("working");
    setStep("Leyendo el audio");

    try {
      const [analysis, still] = await Promise.all([
        analyzeVideo(file, setStep),
        grabFrame(file).catch(() => null),
      ]);
      setResult(analysis);
      setFrame(still);
      medir("analisis_completado", { silencios: analysis.silences.length });
      saveTaste({
        silences: analysis.silences.length,
        silenceTotal: analysis.silenceTotal,
        duration: analysis.duration,
      });
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  return (
    <main className="min-h-[100dvh] bg-paper text-ink">
      <div className="mx-auto w-full max-w-[560px] px-5 pb-16 pt-6 sm:px-8 md:pt-10">
        <header className="flex items-center justify-between">
          <Wordmark />
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-ink-soft transition hover:text-ink"
            >
              Cutly
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <div className="mt-9">
          <h1 className="font-display text-[1.95rem] font-normal leading-[1.06] tracking-[-0.01em] sm:text-[2.4rem]">
            Mira lo que <span className="italic text-flame">sobra</span> en tu vídeo.
          </h1>
          <p className="mt-2.5 text-[14px] leading-snug text-ink-soft">
            Lo calculamos sobre tu archivo, de verdad. Sin cuenta y sin tarjeta.
          </p>
        </div>

        <div className="mt-6">
          {status === "idle" && <VideoPicker onFile={handleFile} />}

          {status === "working" && (
            <div className="rounded-2xl border border-ink/12 bg-surface/60 p-5">
              <p className="text-[14px] font-extrabold">{step}…</p>
              <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-ink/10">
                <div className="h-full w-1/3 animate-rise rounded-full bg-flame" />
              </div>
              <p className="mt-3 text-[12px] leading-snug text-ink-soft">
                Se queda en tu móvil: aquí solo leemos el audio para medirlo.
              </p>
            </div>
          )}

          {status === "error" && (
            <div className="rounded-2xl border border-ink/12 bg-surface/60 p-5">
              <p className="text-[14px] font-extrabold">No hemos podido leer el audio</p>
              <p className="mt-1.5 text-[12.5px] leading-snug text-ink-soft">
                Este archivo no se deja leer desde el navegador. Prueba con otro vídeo o expórtalo
                en MP4.
              </p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="mt-4 inline-flex h-10 items-center rounded-full bg-ink px-4 text-[12.5px] font-extrabold text-paper"
              >
                Probar con otro vídeo
              </button>
            </div>
          )}

          {status === "done" && result && (
            <>
              <TasteResult result={result} fileName={fileName} />
              <LockedBlock frame={frame} showCta />
              <button
                type="button"
                onClick={() => {
                  setStatus("idle");
                  setResult(null);
                  setFrame(null);
                }}
                className="mt-5 text-[12.5px] font-bold text-ink-soft underline decoration-ink/20 underline-offset-4 transition hover:text-ink"
              >
                Probar con otro vídeo
              </button>
            </>
          )}

          {status === "idle" && <LockedBlock />}
        </div>

        <SiteFooter />
      </div>
    </main>
  );
}