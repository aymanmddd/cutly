import { ShieldCheck } from "lucide-react";

export default function Guarantee() {
  return (
    <div className="rounded-3xl border border-flame/30 bg-flame/[0.06] p-5">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-flame" strokeWidth={2.4} />
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-flame">
          30 días de garantía
        </p>
      </div>
      <p className="mt-2 text-[13.5px] font-bold leading-snug text-ink">
        Si en 30 días no te sirve, respondes al email de tu recibo y te devolvemos el importe
        completo.
      </p>
      <p className="mt-1.5 text-[12.5px] leading-snug text-ink-soft">
        Sin preguntas y sin formularios. El dinero vuelve a tu tarjeta en 5 días laborables.
      </p>
    </div>
  );
}