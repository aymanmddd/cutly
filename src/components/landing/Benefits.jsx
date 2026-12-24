const ITEMS = [
  { n: "01", title: "Cortes automáticos", text: "Fuera silencios, dudas y tomas fallidas." },
  { n: "02", title: "Subtítulos automáticos", text: "Aparecen solos, en el estilo que elijas." },
  { n: "03", title: "Música y descarga", text: "Pon la banda sonora y baja el vídeo listo." },
];

export default function Benefits({ className = "" }) {
  return (
    <ul className={`border-t border-ink/10 ${className}`}>
      {ITEMS.map((item) => (
        <li key={item.n} className="flex items-start gap-3 border-b border-ink/10 py-3">
          <span className="mt-0.5 w-6 shrink-0 text-[11px] font-extrabold tracking-[0.1em] text-flame">
            {item.n}
          </span>
          <div className="min-w-0">
            <p className="text-[15px] font-extrabold leading-tight tracking-tight">{item.title}</p>
            <p className="mt-0.5 text-[13.5px] leading-snug text-ink-soft">{item.text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}