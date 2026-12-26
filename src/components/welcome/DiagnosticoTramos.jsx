function segundos(valor) {
  return `${String(valor ?? 0).replace(".", ",")} s`;
}

function db(valor) {
  if (typeof valor !== "number") return "— dB";
  return `${String(valor).replace(".", ",")} dB`;
}

// Solo con ?debug=1: una línea por tramo con el motivo técnico real del fallo.
export default function DiagnosticoTramos({ lineas = [] }) {
  if (!lineas.length) return null;

  return (
    <div className="mt-2 rounded-2xl border border-ink/12 bg-ink/[0.04] px-3.5 py-3">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
        Diagnóstico de la transcripción
      </p>
      <div className="mt-1.5 space-y-1 font-mono text-[11px] leading-snug text-ink-soft">
        {lineas.map((linea) => (
          <p key={linea.tramo} className="break-words">
            <span className="font-bold text-ink">Tramo {linea.tramo}</span>
            {" · "}
            {segundos(linea.segundos)}
            {" · "}
            {linea.kb} KB
            {" · "}
            pico {db(linea.pico)} · media {db(linea.media)}
            {" · "}
            {linea.ok
              ? linea.repartido
                ? "ok (repartido)"
                : "ok"
              : linea.vacio
                ? "sin voz"
                : `error ${linea.status ?? "sin código"}`}
            {!linea.ok && linea.detalle ? ` · «${linea.detalle}»` : ""}
          </p>
        ))}
      </div>
    </div>
  );
}