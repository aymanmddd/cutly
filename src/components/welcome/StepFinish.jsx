import { Download, SlidersHorizontal } from "lucide-react";
import VersionBar from "@/components/welcome/VersionBar";
import CambiosVersion from "@/components/welcome/CambiosVersion";
import DiagnosticoTramos from "@/components/welcome/DiagnosticoTramos";
import { formatClock } from "@/lib/videoAnalysis";

function extension(tipo) {
  return (tipo || "").includes("mp4") ? "mp4" : "webm";
}

export default function StepFinish({
  montando,
  progreso,
  montaje,
  error,
  versiones = [],
  activa = 0,
  comparando = false,
  debug = false,
  gratis = false,
  onCambiar,
  onComparar,
  onRetocar,
  onMontar,
  onTerminar,
  onVolver,
}) {
  if (montando) {
    return (
      <div>
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
          Paso 4 de 4
        </p>
        <h2 className="mt-2 font-display text-[1.75rem] leading-[1.1] sm:text-[2rem]">
          Montando tu vídeo.
        </h2>
        <div className="mt-4 rounded-3xl border border-ink/12 bg-surface/60 p-5">
          <p className="flex items-baseline gap-1.5">
            <span className="font-display text-[2.4rem] leading-none">{Math.round(progreso * 100)}</span>
            <span className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-ink-soft">
              por ciento
            </span>
          </p>
          <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-ink/10">
            <div
              className="h-full rounded-full bg-flame transition-all duration-300"
              style={{ width: `${Math.max(4, Math.round(progreso * 100))}%` }}
            />
          </div>
          <p className="mt-3 text-[12px] leading-snug text-ink-soft">
            No cierres esta pestaña. Va a la velocidad de tu vídeo, no hay atajos.
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
          Paso 4 de 4
        </p>
        <h2 className="mt-2 font-display text-[1.75rem] leading-[1.1] sm:text-[2rem]">
          No hemos podido montarlo.
        </h2>
        <div className="mt-4 rounded-3xl border border-ink/12 bg-surface/60 p-5">
          <p className="text-[13.5px] leading-snug text-ink-soft">{error}</p>
          <p className="mt-2 text-[12.5px] leading-snug text-ink-soft">
            Prueba otra vez, o cámbiate a Chrome o Safari actualizado si sigue igual.
          </p>
        </div>
        <button
          type="button"
          onClick={onMontar}
          className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-flame text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-[#c8431f] active:scale-[0.99]"
        >
          Reintentar
        </button>
        <button
          type="button"
          onClick={onVolver}
          className="mt-4 text-[12.5px] font-bold text-ink-soft underline decoration-ink/20 underline-offset-4 transition hover:text-ink"
        >
          Volver a las preguntas
        </button>
      </div>
    );
  }

  if (!montaje) {
    return (
      <div>
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
          Paso 4 de 4
        </p>
        <h2 className="mt-2 font-display text-[1.75rem] leading-[1.1] sm:text-[2rem]">
          Aquí sale tu vídeo.
        </h2>
        <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">
          Todavía no hay nada montado. Se hace con el vídeo que subiste y lo que nos cuentes.
        </p>
        <button
          type="button"
          onClick={onVolver}
          className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-ink text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-ink/90 active:scale-[0.99]"
        >
          Volver a las preguntas
        </button>
      </div>
    );
  }

  const anterior = comparando && activa > 0 ? versiones[activa - 1] : null;

  return (
    <div>
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
        Paso 4 de 4
      </p>
      <h2 className="mt-2 font-display text-[1.75rem] leading-[1.1] sm:text-[2rem]">
        Tu vídeo, <span className="italic text-flame">montado</span>.
      </h2>

      <div className="mt-4 overflow-hidden rounded-3xl border border-ink/12 bg-black">
        <video
          src={montaje.url}
          controls
          playsInline
          className="block max-h-[60vh] w-full bg-black object-contain"
        />
      </div>

      <CambiosVersion
        actual={montaje.resumen || []}
        anterior={versiones[activa - 1]?.resumen || null}
      />

      {montaje.aplicado?.length > 0 && (
        <p className="mt-2 rounded-2xl border border-flame/25 bg-flame/[0.06] px-3.5 py-3 text-[12px] leading-snug text-ink-soft">
          <span className="font-extrabold text-flame">De tu texto: </span>
          {montaje.aplicado.join(" · ")}
        </p>
      )}

      {gratis && (
        <p className="mt-2 rounded-2xl border border-ink/12 bg-surface/60 px-3.5 py-3 text-[12px] leading-snug text-ink-soft">
          <span className="font-extrabold text-ink">Tu vídeo gratis: </span>
          completo y con todas las funciones, con una marca de agua pequeña de Cutly abajo. Con
          cualquier plan el vídeo sale limpio. El vídeo gratis no caduca.
        </p>
      )}

      {montaje.avisos?.map((aviso) => (
        <p
          key={aviso}
          className="mt-2 rounded-2xl bg-flame/10 px-3.5 py-3 text-[12px] leading-snug text-ink-soft"
        >
          <span className="font-extrabold text-flame">No puedo hacerlo: </span>
          {aviso}
        </p>
      ))}

      {debug && <DiagnosticoTramos lineas={montaje.diagnostico || []} />}

      <VersionBar
        versiones={versiones}
        activa={activa}
        comparando={comparando}
        onCambiar={onCambiar}
        onComparar={onComparar}
      />

      <div className="mt-4 flex gap-2.5">
        <a
          href={montaje.url}
          download={`cutly-video.${montaje.extension || extension(montaje.tipo)}`}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-flame text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-[#c8431f] active:scale-[0.99]"
        >
          <Download className="h-4 w-4" strokeWidth={2.6} />
          Descargar
        </a>
        <button
          type="button"
          onClick={onRetocar}
          className="flex h-12 items-center justify-center gap-1.5 rounded-full border border-ink/15 px-4 text-[13px] font-extrabold text-ink transition hover:border-ink/35 hover:bg-surface"
        >
          <SlidersHorizontal className="h-4 w-4" strokeWidth={2.6} />
          Retocar
        </button>
      </div>

      {anterior && (
        <div className="mt-5 border-t border-ink/10 pt-4">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
            Versión {activa} · {formatClock(anterior.duracion)}
          </p>
          <div className="mt-2 overflow-hidden rounded-3xl border border-ink/12 bg-black">
            <video
              src={anterior.url}
              controls
              playsInline
              className="block max-h-[45vh] w-full bg-black object-contain"
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onTerminar}
        className="mt-3 h-11 w-full rounded-full border border-ink/15 text-[13px] font-extrabold text-ink transition hover:border-ink/35 hover:bg-surface"
      >
        Ya lo tengo, terminar
      </button>
    </div>
  );
}