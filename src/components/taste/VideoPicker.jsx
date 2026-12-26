import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";

export default function VideoPicker({ onFile, disabled }) {
  const inputRef = useRef(null);

  const handleChange = (event) => {
    const file = event.target.files && event.target.files[0];
    if (file) onFile(file);
    event.target.value = "";
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        onChange={handleChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current && inputRef.current.click()}
        className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-dashed border-ink/25 bg-surface/60 px-5 py-6 text-left transition hover:border-flame hover:bg-surface active:scale-[0.995] disabled:opacity-60"
      >
        <span>
          <span className="block text-[15.5px] font-extrabold leading-tight">Elegir mi vídeo</span>
          <span className="mt-1 block text-[12.5px] leading-snug text-ink-soft">
            Del móvil o del ordenador. No se publica nada.
          </span>
        </span>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-flame text-paper transition group-hover:scale-105">
          <ArrowUpRight className="h-5 w-5" strokeWidth={2.6} />
        </span>
      </button>
    </div>
  );
}