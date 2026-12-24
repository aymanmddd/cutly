import SilenceTimeline from "@/components/taste/SilenceTimeline";
import { cutList, formatClock, formatSpan } from "@/lib/videoAnalysis";

export default function StepCut({ result, onContinuar, onSkip }) {
  const segundos = Math.round(result.silenceTotal);
  const hayCortes = result.silences.length > 0;
  const finalClock = formatClock(result.duration - segundos);

  return (
    <div>
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">Paso 2 de 4</p>
      <h2 className="mt-2 font-display text-[1.75rem] leading-[1.1] sm:text-[2rem]">
        {result.audio ? (
          <>
            Esto es lo que <span className="italic text-flame">sobra</span>.
          </>
        ) : (
          <>
            Este vídeo no se deja <span className="italic text-flame">escuchar</span>.
          </>
        )}
      </h2>

      <div className="mt-4 rounded-3xl border border-ink/12 bg-white/60 p-5">
        {!result.audio ? (
          <>
            <p className="font-display text-[2rem] leading-none">Sin detectar silencios</p>
            <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">
              Tu navegador no puede leer el audio de este archivo, así que no cortamos por
              silencios. El vídeo se monta tal cual, con sus {formatClock(result.duration)} y el
              audio que ya trae.
            </p>
          </>
        ) : hayCortes ? (
          <>
            <p className="flex items-baseline gap-1.5">
              <span className="font-display text-[2.7rem] leading-none">{formatSpan(segundos)}</span>
              <span className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
                de silencio
              </span>
            </p>
            <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">
              {result.silences.length} {result.silences.length === 1 ? "corte" : "cortes"}. Tu vídeo
              pasa de {formatClock(result.duration)} a {finalClock}.
            </p>
            <div className="mt-4">
              <SilenceTimeline silences={result.silences} duration={result.duration} />
            </div>
            <p className="mt-3 rounded-xl bg-ink/[0.06] px-3 py-2 text-[11.5px] leading-relaxed text-ink-soft">
              {cutList(result.silences)}
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-[2rem] leading-none">Ya viene limpio</p>
            <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">
              No hay silencios que quitar en {formatClock(result.duration)}. Puedes montarlo igual y
              descargarlo.
            </p>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={onContinuar}
        className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-flame text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-[#c8431f] active:scale-[0.99]"
      >
        Continuar
      </button>
      <p className="mt-2 text-[11.5px] leading-snug text-ink-soft">
        Ahora eliges cómo quieres el vídeo y lo montamos.
      </p>

      <button
        type="button"
        onClick={onSkip}
        className="mt-4 text-[12.5px] font-bold text-ink-soft underline decoration-ink/20 underline-offset-4 transition hover:text-ink"
      >
        Saltar por ahora
      </button>
    </div>
  );
}