import VideoPicker from "@/components/taste/VideoPicker";

export default function StepUpload({ onFile, onSkip, trabajando, mensaje }) {
  return (
    <div>
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">Paso 1 de 4</p>
      <h2 className="mt-2 font-display text-[1.75rem] leading-[1.1] sm:text-[2rem]">
        Sube el vídeo que quieras <span className="italic text-flame">arreglar</span>.
      </h2>
      <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">
        El que tengas a mano. Con uno de menos de un minuto vas sobrado para la primera prueba.
      </p>

      <p className="mt-4 text-[12.5px] font-extrabold leading-snug text-ink">
        Hasta 10 minutos y 300 MB por vídeo. Lo ideal siguen siendo piezas cortas, pero si tu
        grabación es larga también entra.
      </p>
      <p className="mt-1.5 text-[12px] leading-snug text-ink-soft">
        El montaje va a la velocidad del vídeo: uno de 10 minutos tarda unos 10 minutos. No cierres
        la pestaña; si la cierras, puedes retomarlo al volver.
      </p>

      <div className="mt-3">
        <VideoPicker onFile={onFile} disabled={trabajando} />
      </div>

      {trabajando && (
        <div className="mt-3 rounded-2xl border border-ink/12 bg-surface/60 px-4 py-3">
          <p className="text-[13px] font-extrabold">{mensaje}…</p>
          <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-ink/10">
            <div className="h-full w-1/3 animate-rise rounded-full bg-flame" />
          </div>
        </div>
      )}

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