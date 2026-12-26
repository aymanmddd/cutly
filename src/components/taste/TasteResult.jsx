import { useState } from "react";
import { Check, Copy } from "lucide-react";
import SilenceTimeline from "@/components/taste/SilenceTimeline";
import { cutList, formatClock, formatSpan } from "@/lib/videoAnalysis";

export default function TasteResult({ result, fileName }) {
  const [copyState, setCopyState] = useState("idle");
  const hasSilence = result.silences.length > 0;
  const silenceSeconds = Math.round(result.silenceTotal);
  const finalClock = formatClock(result.duration - silenceSeconds);

  const copyCuts = async () => {
    try {
      await navigator.clipboard.writeText(cutList(result.silences));
      setCopyState("done");
      window.setTimeout(() => setCopyState("idle"), 2200);
    } catch {
      setCopyState("failed");
    }
  };

  return (
    <div className="rounded-3xl border border-ink/12 bg-surface/60 p-5">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
        {hasSilence ? "Gratis, ya calculado" : "Gratis, ya revisado"}
      </p>

      {hasSilence ? (
        <>
          <p className="mt-2 flex items-baseline gap-1.5">
            <span className="font-display text-[2.7rem] leading-none">
              {formatSpan(silenceSeconds)}
            </span>
            <span className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
              de silencio
            </span>
          </p>
          <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">
            {result.silences.length} {result.silences.length === 1 ? "silencio" : "silencios"} en{" "}
            {formatClock(result.duration)}. Tu vídeo se queda en {finalClock}.
          </p>
        </>
      ) : (
        <>
          <p className="mt-2 font-display text-[2rem] leading-none">Sin silencios</p>
          <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">
            Tu vídeo ya viene limpio: no hay nada que cortar en {formatClock(result.duration)}.
          </p>
        </>
      )}

      <div className="mt-5">
        <SilenceTimeline silences={result.silences} duration={result.duration} />
        <div className="mt-2 flex justify-between text-[10.5px] font-bold uppercase tracking-[0.12em] text-ink-soft">
          <span>0:00</span>
          <span>{formatClock(result.duration)}</span>
        </div>
      </div>

      {hasSilence && (
        <>
          <p className="mt-4 rounded-xl bg-ink/[0.06] px-3 py-2 text-[11.5px] leading-relaxed text-ink-soft">
            {cutList(result.silences)}
          </p>
          <button
            type="button"
            onClick={copyCuts}
            className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-3.5 py-2 text-[12px] font-extrabold text-ink transition hover:border-ink/35 hover:bg-surface"
          >
            {copyState === "done" ? (
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={2.4} />
            )}
            {copyState === "done"
              ? "Cortes copiados"
              : copyState === "failed"
                ? "No se pudo copiar: selecciona el texto"
                : "Copiar los cortes"}
          </button>
        </>
      )}

      <p className="mt-4 truncate border-t border-ink/10 pt-3 text-[11.5px] text-ink-soft">
        Calculado sobre tu archivo: {fileName}
      </p>
    </div>
  );
}