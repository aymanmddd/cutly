// Qué cambia esta versión respecto a la anterior, línea por línea.
export default function CambiosVersion({ actual = [], anterior = null }) {
  if (!actual.length) return null;

  if (!anterior) {
    return (
      <div className="mt-3 rounded-2xl bg-ink/[0.06] px-3.5 py-3">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
          Lo que tiene este montaje
        </p>
        <ul className="mt-1.5 space-y-1">
          {actual.map((linea) => (
            <li key={linea} className="text-[12px] leading-snug text-ink">
              {linea}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const antes = new Set(anterior);
  const despues = new Set(actual);
  const nuevos = actual.filter((linea) => !antes.has(linea));
  const quitados = anterior.filter((linea) => !despues.has(linea));

  return (
    <div className="mt-3 rounded-2xl bg-ink/[0.06] px-3.5 py-3">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
        Qué cambió respecto a la versión anterior
      </p>
      {nuevos.length === 0 && quitados.length === 0 ? (
        <p className="mt-1.5 text-[12px] leading-snug text-ink">
          Nada: esta versión hace lo mismo que la anterior.
        </p>
      ) : (
        <ul className="mt-1.5 space-y-1">
          {nuevos.map((linea) => (
            <li key={`mas-${linea}`} className="text-[12px] leading-snug text-ink">
              <span className="font-extrabold text-flame">Ahora sí: </span>
              {linea}
            </li>
          ))}
          {quitados.map((linea) => (
            <li key={`menos-${linea}`} className="text-[12px] leading-snug text-ink-soft">
              <span className="font-extrabold">Ya no: </span>
              <span className="line-through decoration-ink/30">{linea}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}