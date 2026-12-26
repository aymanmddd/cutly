import { formatClock } from "@/lib/videoAnalysis";

export default function VersionBar({ versiones, activa, comparando, onCambiar, onComparar }) {
  if (versiones.length < 2) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {versiones.map((version, indice) => (
        <button
          key={version.url}
          type="button"
          aria-pressed={indice === activa}
          onClick={() => onCambiar(indice)}
          className={`rounded-full border px-3 py-1.5 text-[11.5px] font-extrabold transition ${
            indice === activa
              ? "border-ink bg-ink text-paper"
              : "border-ink/15 bg-surface/60 text-ink hover:border-ink/35 hover:bg-surface"
          }`}
        >
          v{indice + 1} · {formatClock(version.duracion)}
        </button>
      ))}
      <button
        type="button"
        onClick={onComparar}
        className="rounded-full border border-ink/15 px-3 py-1.5 text-[11.5px] font-extrabold text-ink-soft transition hover:border-ink/35 hover:text-ink"
      >
        {comparando ? "Ocultar la anterior" : "Comparar"}
      </button>
    </div>
  );
}