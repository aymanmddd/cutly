import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { aplicarTema, temaActual } from "@/lib/theme";

export default function ThemeToggle({ className = "" }) {
  const [tema, setTema] = useState("oscuro");

  // El tema real se lee al montar: en el servidor no hay navegador que mirar.
  useEffect(() => setTema(temaActual()), []);

  const alternar = () => setTema(aplicarTema(tema === "oscuro" ? "claro" : "oscuro"));
  const Icono = tema === "oscuro" ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={tema === "oscuro" ? "Cambiar al tema claro" : "Cambiar al tema oscuro"}
      title={tema === "oscuro" ? "Tema claro" : "Tema oscuro"}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink-soft transition hover:border-ink/35 hover:text-ink active:scale-95 ${className}`}
    >
      <Icono className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
    </button>
  );
}