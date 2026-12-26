import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import CutlyMark from "@/components/landing/CutlyMark";

const LETRAS = ["U", "T", "L", "Y"];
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

  // Al desplegar entra primero la «Y» (la de la derecha); al recoger se va primero la «U».
  const retraso = (indice) =>
    GESTO + (abierto ? LETRAS.length - 1 - indice : indice) * PASO;

  return (
    <span className="inline-flex items-end overflow-visible">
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

      {/* Apoyada en la base de la C, pegada a la cuña, sin alto fijo ni recortes. */}
      <span className="ml-1 inline-flex shrink-0 translate-y-[1.65px] items-end gap-[1px] overflow-visible whitespace-nowrap font-body text-[21px] font-bold leading-[1.2] tracking-[-0.02em] text-ink sm:translate-y-[2.95px] sm:text-[36px]">
        {LETRAS.map((letra, indice) => (
          <span
            key={`${letra}-${indice}`}
            className="inline-block overflow-visible"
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