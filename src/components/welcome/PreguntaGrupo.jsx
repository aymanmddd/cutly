export default function PreguntaGrupo({ titulo, ayuda, opciones, valor, onElegir, multiple = false }) {
  const activos = multiple ? (Array.isArray(valor) ? valor : []) : [];

  return (
    <div>
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">{titulo}</p>
      {ayuda && <p className="mt-1 text-[11.5px] leading-snug text-ink-soft">{ayuda}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {opciones.map((opcion) => {
          const activo = multiple ? activos.includes(opcion.id) : valor === opcion.id;
          return (
            <button
              key={opcion.id}
              type="button"
              aria-pressed={activo}
              onClick={() => onElegir(opcion.id)}
              className={`rounded-full border px-3.5 py-2 text-[12.5px] font-extrabold transition active:scale-[0.98] ${
                activo
                  ? "border-flame bg-flame text-paper"
                  : "border-ink/15 bg-surface/60 text-ink hover:border-ink/35 hover:bg-surface"
              }`}
            >
              {opcion.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}