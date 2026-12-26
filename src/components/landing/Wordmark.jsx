import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import CutlyMark from "@/components/landing/CutlyMark";

const LETRAS = ["u", "t", "l", "y"];
const GESTO = 120; // la C se aplasta y vuelve antes de que salga la palabra
const PASO = 60;
const ENTRADA = 120;
const CLAVE = "cutly-logo-abierto";

export default function Wordmark() {
  const [abierto, setAbierto] = useState(false);
  const [golpe, setGolpe] = useState(0);
  const [reducido, setReducido] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
    const aplicar = () => setReducido(consulta.matches);
    aplicar();
    consulta.addEventListener("change", aplicar);
    return () => consulta.removeEventListener("change", aplicar);
  }, []);

  // En la primera visita se abre solo una vez, a los 700 ms, y se queda abierto.
  useEffect(() => {
    let yaVisto = true;
    try {
      yaVisto = window.localStorage.getItem(CLAVE) === "1";
    } catch {
      yaVisto = false;
    }
    if (yaVisto) return;
    const temporizador = window.setTimeout(() => {
      setAbierto(true);
      try {
        window.localStorage.setItem(CLAVE, "1");
      } catch {
        /* sin almacenamiento: se abre igual */
      }
    }, 700);
    return () => window.clearTimeout(temporizador);
  }, []);

  const alternar = () => {
    setGolpe((valor) => valor + 1);
    setAbierto((valor) => !valor);
    if (pathname !== "/") navigate({ to: "/" });
  };

  // Al desplegar entra primero la «y» (la de la derecha); al recoger se va primero la «u».
  const retraso = (indice) =>
    GESTO + (abierto ? LETRAS.length - 1 - indice : indice) * PASO;

  return (
    <span className="inline-flex items-center overflow-visible">
      <button
        type="button"
        onClick={alternar}
        aria-label="Cutly"
        className="flex h-8 w-8 shrink-0 items-center justify-center overflow-visible sm:h-14 sm:w-14"
      >
        <span
          key={`c-${golpe}`}
          className={`flex h-full w-full ${golpe > 0 && !reducido ? "animate-c-press" : ""}`}
        >
          <CutlyMark className="h-full w-full" />
        </span>
      </button>

      {/* Sin alto fijo, sin recortes: la caja crece con la t y la l, y la y baja libremente. */}
      <span className="ml-3 inline-flex shrink-0 items-center gap-[1px] overflow-visible whitespace-nowrap py-[2px] font-body text-[19px] font-bold leading-[1.25] tracking-[-0.02em] text-ink">
        {LETRAS.map((letra, indice) => (
          <span
            key={`${letra}-${indice}`}
            className="inline-block overflow-visible py-[4px]"
            style={{
              opacity: abierto ? 1 : 0,
              transform: abierto ? "translateX(0)" : "translateX(8px)",
              transition: reducido
                ? "none"
                : `opacity ${ENTRADA}ms ease-out ${retraso(indice)}ms, transform ${ENTRADA}ms ease-out ${retraso(indice)}ms`,
            }}
          >
            {letra}
          </span>
        ))}
      </span>
    </span>
  );
}