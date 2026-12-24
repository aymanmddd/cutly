import { useRef, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export default function StartButton({ label = "Empezar gratis", hint = "Gratis y sin tarjeta." }) {
  const inputRef = useRef(null);
  const [clip, setClip] = useState(null);

  const handleFile = (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const base = { name: file.name, duration: null };
    setClip(base);

    const url = URL.createObjectURL(file);
    const probe = document.createElement("video");
    probe.preload = "metadata";
    probe.onloadedmetadata = () => {
      setClip({ ...base, duration: formatDuration(probe.duration) });
      URL.revokeObjectURL(url);
    };
    probe.onerror = () => URL.revokeObjectURL(url);
    probe.src = url;
  };

  const reset = () => {
    setClip(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        onChange={handleFile}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      {clip ? (
        <div className="flex items-center gap-3 rounded-2xl border border-ink/12 bg-white/70 p-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-flame text-paper">
            <Check className="h-5 w-5" strokeWidth={3} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14.5px] font-extrabold leading-tight">{clip.name}</p>
            <p className="mt-0.5 text-[12.5px] text-ink-soft">
              {clip.duration ? `${clip.duration} · listo para montar` : "Listo para montar"}
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            aria-label="Cambiar vídeo"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-soft transition hover:bg-ink/5 hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={2.5} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current && inputRef.current.click()}
          className="group inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-flame px-7 text-[16px] font-extrabold tracking-tight text-paper shadow-[0_16px_34px_-14px_rgba(223,75,38,0.7)] transition hover:bg-[#c8431f] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 focus-visible:ring-offset-2 focus-visible:ring-offset-paper sm:w-auto sm:min-w-[250px]"
        >
          {label}
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            strokeWidth={2.6}
          />
        </button>
      )}

      <p className="mt-3 text-[12.5px] leading-snug text-ink-soft">
        {clip ? "Puedes cambiar el vídeo cuando quieras." : hint}
      </p>
    </div>
  );
}