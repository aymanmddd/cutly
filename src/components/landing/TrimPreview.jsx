const SEGMENTS = [
  { w: 26, kept: true },
  { w: 9, kept: false },
  { w: 18, kept: true },
  { w: 7, kept: false },
  { w: 24, kept: true },
  { w: 5, kept: false },
  { w: 16, kept: true },
];

export default function TrimPreview() {
  return (
    <div className="rounded-[26px] border border-ink/10 bg-ink p-3 shadow-[0_28px_70px_-34px_rgba(20,18,16,0.6)]">
      <div className="relative overflow-hidden rounded-[18px] bg-[radial-gradient(125%_120%_at_18%_0%,#3d332c_0%,#17130f_58%,#0b0a09_100%)]">
        <div className="flex aspect-[5/4] flex-col justify-end p-4 sm:aspect-[16/11]">
          <span className="mb-2.5 self-start rounded-full bg-paper/10 px-2 py-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-paper/60">
            Resultado
          </span>
          <p
            className="max-w-[20ch] text-[16px] font-extrabold uppercase leading-[1.15] tracking-tight text-paper sm:text-[18px]"
            style={{ textShadow: "0 2px 12px rgba(0,0,0,0.55)" }}
          >
            Hoy te enseño <span className="text-flame">cómo lo hago</span>
          </p>
        </div>
      </div>

      <div className="px-1 pb-1 pt-4">
        <div className="flex items-baseline justify-between text-[9.5px] font-bold uppercase tracking-[0.16em]">
          <span className="text-paper/45">En bruto · 2:34</span>
          <span className="text-flame">Listo · 0:58</span>
        </div>
        <div className="mt-2 flex h-2.5 items-stretch gap-[3px]">
          {SEGMENTS.map((segment, index) => (
            <span
              key={index}
              style={{ flexGrow: segment.w, flexBasis: 0 }}
              className={`rounded-[3px] ${segment.kept ? "bg-flame" : "bg-paper/12"}`}
            />
          ))}
        </div>
        <p className="mt-3 text-[12px] leading-snug text-paper/50">
          Los silencios y las tomas fallidas ya están fuera.
        </p>
      </div>
    </div>
  );
}