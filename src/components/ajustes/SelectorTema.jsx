import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { aplicarTema, temaPreferido } from "@/lib/theme";

const OPCIONES = [
  {
    id: "dispositivo",
    label: "El de mi dispositivo",
    nota: "(predeterminado)",
    detalle: "Cambia solo cuando cambia tu móvil u ordenador.",
    icono: Monitor,
  },
  { id: "claro", label: "Claro", detalle: "Fondo crema y texto oscuro.", icono: Sun },
  { id: "oscuro", label: "Oscuro", detalle: "Fondo carbón y texto claro.", icono: Moon },
];

export default function SelectorTema() {
  const [preferido, setPreferido] = useState("dispositivo");

  // La preferencia real se lee al montar: en el servidor no hay navegador que mirar.
  useEffect(() => setPreferido(temaPreferido()), []);

  return (
    <div className="space-y-2">
      {OPCIONES.map(({ id, label, nota, detalle, icono: Icono }) => {
        const activo = preferido === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => setPreferido(aplicarTema(id))}
            aria-pressed={activo}
            className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
              activo ? "border-flame bg-flame/[0.07]" : "border-ink/12 bg-surface/60 hover:border-ink/25"
            }`}
          >
            <Icono
              className={`h-4 w-4 shrink-0 ${activo ? "text-flame" : "text-ink-soft"}`}
              strokeWidth={2.2}
              aria-hidden="true"
            />
            <span className="flex-1">
              <span className="block text-[13px] font-extrabold text-ink">
                {label}
                {nota && <span className="ml-1 font-bold text-ink-soft">{nota}</span>}
              </span>
              <span className="mt-0.5 block text-[11.5px] leading-snug text-ink-soft">{detalle}</span>
            </span>
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${activo ? "bg-flame" : "bg-ink/15"}`}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );
}