export default function ProgressBar({ filled, total }) {
  return (
    <div
      className="flex items-center gap-2"
      role="progressbar"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={filled}
      aria-label={`Paso ${filled} de ${total}`}
    >
      {Array.from({ length: total }).map((_, index) => (
        <span
          key={index}
          className={`h-[3px] flex-1 rounded-full transition-colors duration-300 ${
            index < filled ? "bg-flame" : "bg-ink/12"
          }`}
        />
      ))}
    </div>
  );
}