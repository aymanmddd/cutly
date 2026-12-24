import { dailyPrice, formatPrice } from "@/lib/planStore";

export default function PlanPicker({ plans, selected, onSelect }) {
  return (
    <div className="space-y-2.5">
      {plans.map((plan) => {
        const active = plan.id === selected;
        const daily = dailyPrice(plan);
        return (
          <button
            key={plan.id}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(plan.id)}
            className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-left transition active:scale-[0.995] ${
              active
                ? "border-flame bg-white ring-1 ring-flame"
                : "border-ink/12 bg-white/50 hover:border-ink/25 hover:bg-white"
            }`}
          >
            <span className="min-w-0">
              {plan.recommended && (
                <span className="mb-1 inline-block rounded-full bg-flame/12 px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-flame">
                  Recomendado
                </span>
              )}
              <span className="block text-[14.5px] font-extrabold leading-tight">{plan.name}</span>
              <span className="mt-0.5 block text-[12px] leading-snug text-ink-soft">
                {plan.videos}
              </span>
            </span>
            <span className="shrink-0 text-right">
              <span className="block text-[15px] font-extrabold leading-none">
                {formatPrice(plan.price)} €
                <span className="text-[11px] font-bold text-ink-soft">{plan.suffix}</span>
              </span>
              <span className="mt-1 block text-[11px] font-bold text-ink-soft">
                {daily ? `${daily} € al día` : "Pago único"}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}