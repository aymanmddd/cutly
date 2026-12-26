import { ArrowLeft, Check } from "lucide-react";

export default function QuestionStep({ question, selected, locked, showBack, onSelect, onBack }) {
  return (
    <div>
      {showBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-5 inline-flex items-center gap-1.5 text-[12.5px] font-bold text-ink-soft transition hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.5} />
          Atrás
        </button>
      )}

      <h1 className="font-display text-[1.9rem] font-normal leading-[1.08] tracking-[-0.01em] sm:text-[2.3rem]">
        {question.title}
      </h1>
      <p className="mt-2.5 text-[14px] leading-snug text-ink-soft">{question.hint}</p>

      <div className="mt-7 space-y-2.5">
        {question.options.map((option) => {
          const active = selected === option.value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={locked}
              aria-pressed={active}
              onClick={() => onSelect(question.id, option.value)}
              className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-4 text-left text-[15px] font-bold leading-tight transition active:scale-[0.995] disabled:opacity-70 ${
                active
                  ? "border-flame bg-surface ring-1 ring-flame"
                  : "border-ink/12 bg-surface/60 hover:border-ink/25 hover:bg-surface"
              }`}
            >
              <span>{option.label}</span>
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                  active ? "border-flame bg-flame text-paper" : "border-ink/20"
                }`}
              >
                {active && <Check className="h-3 w-3" strokeWidth={3.5} />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}