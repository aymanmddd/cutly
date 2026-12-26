import { Check, Pencil } from "lucide-react";

// Lo que Cutly va a hacer, en palabras claras, justo antes de montar.
export default function ResumenMontaje({ plan, trabajando, preparando, onMontar, onCorregir }) {
  return (
    <div>
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
        Paso 3 de 4 · último repaso
      </p>
      <h2 className="mt-2 font-display text-[1.75rem] leading-[1.1] sm:text-[2rem]">
        Esto es lo que haré con tu <span className="italic text-flame">vídeo</span>.
      </h2>
      <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">
        Ni un corte más de los que ves aquí. Si algo no te cuadra, se corrige antes de empezar.
      </p>

      <ul className="mt-4 space-y-2 rounded-3xl border border-ink/12 bg-surface/60 p-5">
        {plan.resumen.map((linea) => (
          <li key={linea} className="flex items-start gap-2">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-flame" strokeWidth={3} />
            <span className="text-[13px] leading-snug text-ink">{linea}</span>
          </li>
        ))}
      </ul>

      {plan.aplicado.length > 0 && (
        <div className="mt-3 rounded-2xl border border-flame/30 bg-flame/[0.06] px-3.5 py-3">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-flame">De tu texto</p>
          <p className="mt-1 text-[12.5px] leading-snug text-ink">{plan.aplicado.join(" · ")}</p>
        </div>
      )}

      {plan.avisos.length > 0 && (
        <div className="mt-3 rounded-2xl bg-flame/10 px-3.5 py-3">
          {plan.avisos.map((aviso) => (
            <p key={aviso} className="mt-1 text-[11.5px] leading-snug text-ink first:mt-0">
              {aviso}
            </p>
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={trabajando || Boolean(preparando)}
        onClick={onMontar}
        className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-flame text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-[#c8431f] active:scale-[0.99] disabled:opacity-70"
      >
        {preparando || (trabajando ? "Comprobando…" : "Montar mi vídeo")}
      </button>

      <button
        type="button"
        onClick={onCorregir}
        className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-ink/15 text-[13px] font-extrabold text-ink transition hover:border-ink/35 hover:bg-surface"
      >
        <Pencil className="h-3.5 w-3.5" strokeWidth={2.6} />
        Corregir algo
      </button>
    </div>
  );
}