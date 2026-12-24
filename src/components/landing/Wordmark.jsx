export default function Wordmark() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-ink">
        <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 text-paper" aria-hidden="true">
          <path d="M5 4.8l7.2 5.2L5 15.2z" fill="currentColor" />
          <path
            d="M14.6 4.8v10.4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="font-display text-[23px] leading-none tracking-tight text-ink">cutly</span>
    </div>
  );
}