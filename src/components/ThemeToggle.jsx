import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { aplicarTema, temaPreferido } from "@/lib/theme";

const SIGUIENTE = { dispositivo: "claro", claro: "oscuro", oscuro: "dispositivo" };
const ETIQUETA = {
  dispositivo: "Tema del dispositivo. Pulsa para el tema claro",
  claro: "Tema claro. Pulsa para el tema oscuro",
  oscuro: "Tema oscuro. Pulsa para el tema del dispositivo",
};
const ICONO = { dispositivo: Monitor, claro: Sun, oscuro: Moon };

export default function ThemeToggle({ className = "" }) {
  const [preferido, setPreferido] = useState("dispositivo");

  // La preferencia real se lee al montar: en el servidor no hay navegador que mirar.
  useEffect(() => setPreferido(temaPreferido()), []);

  const Icono = ICONO[preferido];
  const alternar = () => setPreferido(aplicarTema(SIGUIENTE[preferido]));

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={ETIQUETA[preferido]}
      title={ETIQUETA[preferido]}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink-soft transition hover:border-ink/35 hover:text-ink active:scale-95 ${className}`}
    >
      <Icono className="h-3.5 w-3.5" strokeWidth={2.4} aria-hidden="true" />
    </button>
  );
}