import { Link } from "@tanstack/react-router";

const ENLACES = [
  { to: "/ajustes", label: "Ajustes" },
  { to: "/aviso-legal", label: "Aviso legal" },
  { to: "/terminos", label: "Condiciones de venta" },
  { to: "/privacidad", label: "Privacidad" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-ink/12 pt-5">
      <nav className="flex flex-wrap gap-x-5 gap-y-2">
        {ENLACES.map((enlace) => (
          <Link
            key={enlace.to}
            to={enlace.to}
            className="text-[11.5px] font-bold text-ink-soft underline decoration-ink/15 underline-offset-4 transition hover:text-ink"
          >
            {enlace.label}
          </Link>
        ))}
      </nav>
      <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">
        Cutly. Menos silencio, más vídeo.
      </p>
    </footer>
  );
}