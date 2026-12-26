import { Check } from "lucide-react";
import { PASOS } from "@/lib/onboarding";

export default function SetupProgress({ actual, resueltos, onIr }) {
  return (
    <div className="rounded-2xl border border-ink/12 bg-surface/60 px-4 py-3.5">
      <div className="flex items-baseline justify-between">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
          Tu puesta en marcha
        </p>
        <p className="text-[10.5px] font-extrabold text-ink-soft">
          {resueltos.length} de {PASOS.length}
        </p>
      </div>

      <ol className="mt-3 flex gap-1.5">
        {PASOS.map((paso, indice) => {
          const numero = indice + 1;
          const listo = resueltos.includes(paso.id);
          const esActual = numero === actual;
          return (
            <li key={paso.id} className="flex-1">
              <button
                type="button"
                disabled={!listo && !esActual}
                onClick={() => onIr(numero)}
                aria-current={esActual ? "step" : undefined}
                className="w-full text-left disabled:cursor-default"
              >
                <span
                  className={`block h-1 rounded-full ${
                    listo ? "bg-flame" : esActual ? "bg-ink" : "bg-ink/15"
                  }`}
                />
                <span
                  className={`mt-1.5 flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-[0.1em] ${
                    esActual ? "text-ink" : "text-ink-soft"
                  }`}
                >
                  {listo && <Check className="h-3 w-3 shrink-0" strokeWidth={3.2} />}
                  {paso.corto}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}