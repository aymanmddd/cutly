import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { computeRecap, formatHours } from "@/lib/quiz";

function Label({ children, dark = false }) {
  return (
    <p
      className={`text-[10px] font-extrabold uppercase tracking-[0.18em] ${
        dark ? "text-paper/50" : "text-ink-soft"
      }`}
    >
      {children}
    </p>
  );
}

function Source({ children, dark = false }) {
  return (
    <p
      className={`mt-1.5 text-[11.5px] leading-relaxed ${dark ? "text-paper/45" : "text-ink-soft"}`}
    >
      {children}
    </p>
  );
}

export default function RecapScreen({ answers, onRestart }) {
  const recap = computeRecap(answers);
  const unit = recap.noVideos ? "por vídeo" : "al mes";

  return (
    <div>
      <h1 className="font-display text-[1.95rem] font-normal leading-[1.06] tracking-[-0.01em] sm:text-[2.4rem]">
        Esto es lo que <span className="italic text-flame">te cuesta hoy</span>.
      </h1>

      <div className="mt-7 rounded-3xl border border-ink/12 bg-surface/60 p-5">
        <Label>
          {recap.noVideos
            ? "Tu primer vídeo"
            : recap.neverEdited
              ? "Si lo montaras tú"
              : "Hoy, con tu ritmo"}
        </Label>
        <p className="mt-2 flex items-baseline gap-1.5">
          <span className="font-display text-[3rem] leading-none">{formatHours(recap.hoursToday)}</span>
          <span className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
            {unit}
          </span>
        </p>
        {recap.euros > 0 && (
          <p className="mt-1.5 text-[14px] font-extrabold text-flame">+ {recap.euros} € al mes</p>
        )}

        <p className="mt-4 border-t border-ink/10 pt-3 text-[12.5px] font-bold text-ink">
          {recap.calcToday}
        </p>
        <Source>{recap.sourceToday}</Source>
        <Source>{recap.eurosLine}</Source>
      </div>

      <div className="mt-3 rounded-3xl bg-ink p-5 text-paper">
        <Label dark>Con Cutly</Label>
        <p className="mt-2 flex items-baseline gap-1.5">
          <span className="font-display text-[3rem] leading-none text-flame">
            {formatHours(recap.hoursBack)}
          </span>
          <span className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-paper/50">
            {unit}
          </span>
        </p>
        {recap.euros > 0 && (
          <p className="mt-1.5 text-[14px] font-extrabold text-paper/80">
            y los {recap.euros} € que hoy se van en montaje
          </p>
        )}

        <p className="mt-4 border-t border-paper/15 pt-3 text-[12.5px] font-bold text-paper">
          {recap.calcAfter}
        </p>
        <Source dark>{recap.sourceAfter}</Source>
      </div>

      <p className="mt-8 font-display text-[1.4rem] leading-[1.25]">
        {recap.noVideos ? (
          <>
            Un vídeo. {formatHours(recap.hoursToday)} de montaje.{" "}
            <span className="italic text-flame">
              Todavía no grabas: prueba con uno corto y verás lo que ahorra.
            </span>
          </>
        ) : (
          <>
            {recap.videosMonth} vídeos al mes. {recap.neverEdited ? "Sin montar, son " : ""}
            {formatHours(recap.hoursToday)}
            {recap.neverEdited ? " de trabajo si empiezas de cero." : " de montaje."}{" "}
            <span className="italic text-flame">
              {recap.isBeginner
                ? "Aún grabas poco: el freno no es la cámara, es lo que viene después."
                : "Eso es lo que hoy se interpone entre lo que grabas y lo que publicas."}
            </span>
          </>
        )}
      </p>

      <div className="mt-7">
        <Link
          to="/avance"
          className="group inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-flame px-7 text-[16px] font-extrabold tracking-tight text-paper shadow-[0_16px_34px_-14px_rgba(223,75,38,0.7)] transition hover:bg-[#c8431f] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        >
          Ver mi primer corte
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2.6}
          />
        </Link>
        <p className="mt-3 text-[12.5px] leading-snug text-ink-soft">
          Gratis y sin tarjeta. Sin cuenta.
        </p>
      </div>

      <button
        type="button"
        onClick={onRestart}
        className="mt-5 text-[12.5px] font-bold text-ink-soft underline decoration-ink/20 underline-offset-4 transition hover:text-ink"
      >
        Cambiar mis respuestas
      </button>
    </div>
  );
}