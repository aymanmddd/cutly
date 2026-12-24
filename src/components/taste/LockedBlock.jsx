import { Link } from "@tanstack/react-router";
import { ArrowRight, Lock, Music, Scissors, Type, Download } from "lucide-react";

const ROWS = [
  { icon: Scissors, label: "El vídeo ya cortado" },
  { icon: Type, label: "Subtítulos en tu estilo" },
  { icon: Music, label: "Música de fondo" },
  { icon: Download, label: "Descarga lista para publicar" },
];

export default function LockedBlock({ frame, showCta = false }) {
  return (
    <div className="relative mt-3 overflow-hidden rounded-3xl bg-ink text-paper">
      {frame && (
        <img
          src={frame}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-md"
        />
      )}
      <div className="relative p-5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-paper/12">
            <Lock className="h-3.5 w-3.5" strokeWidth={2.4} />
          </span>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-paper/55">
            Lo que viene después
          </p>
        </div>

        <ul className="mt-4 space-y-3">
          {ROWS.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3">
              <Icon className="h-4 w-4 shrink-0 text-paper/40" strokeWidth={2.2} />
              <span className="text-[13.5px] font-bold text-paper/85">{label}</span>
              <span className="ml-auto h-2 w-16 shrink-0 rounded-full bg-paper/25 blur-[3px]" />
            </li>
          ))}
        </ul>

        {showCta && (
          <Link
            to="/precio"
            className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-flame text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-[#c8431f] active:scale-[0.99]"
          >
            Desbloquear mi vídeo
            <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
          </Link>
        )}

        <p className="mt-3 border-t border-paper/12 pt-3 text-[11.5px] leading-snug text-paper/45">
          Lo que ves borroso es lo que te llevas. Aquí solo mostramos la forma.
        </p>
      </div>
    </div>
  );
}