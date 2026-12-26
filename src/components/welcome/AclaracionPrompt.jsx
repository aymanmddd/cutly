import { HelpCircle } from "lucide-react";

// Cuando el texto libre no deja claro qué hacer, Cutly pregunta en vez de improvisar.
export default function AclaracionPrompt({ aclaracion, onResponder }) {
  if (!aclaracion) return null;

  return (
    <div className="rounded-2xl border border-flame/35 bg-flame/[0.07] px-3.5 py-3">
      <p className="flex items-start gap-1.5 text-[12.5px] font-extrabold leading-snug text-flame">
        <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2.8} />
        Antes de tocar nada, una duda
      </p>
      <p className="mt-1.5 text-[13px] leading-snug text-ink">{aclaracion.pregunta}</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {aclaracion.opciones.map((opcion) => (
          <button
            key={opcion.id}
            type="button"
            onClick={() => onResponder(opcion.id)}
            className="rounded-full border border-flame/40 bg-surface px-3.5 py-2 text-[12.5px] font-extrabold text-ink transition hover:border-flame active:scale-[0.98]"
          >
            {opcion.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11.5px] leading-snug text-ink-soft">
        O reescribe el cuadro de arriba con lo que quieres y lo vuelvo a leer.
      </p>
    </div>
  );
}