import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";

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
    // Una sola familia y un solo peso para la C y para la palabra, apoyadas en la misma línea.
    <span className="inline-flex items-baseline overflow-visible font-display text-[38px] font-normal leading-none text-ink sm:text-[66px]">
      <button
        type="button"
        onClick={alternar}
        aria-label="Cutly"
        className="relative shrink-0 overflow-visible font-display font-normal leading-none text-ink"
      >
        <span
          key={`c-${golpe}`}
          className={`relative inline-block ${golpe > 0 && !reducido ? "animate-c-press" : ""}`}
        >
          C
          {/* La cuña: el único naranja, dentro del hueco de la C y sin tocar el trazo. */}
          <span
            aria-hidden="true"
            className="absolute left-[50%] top-1/2 h-0 w-0 -translate-y-1/2 border-y-[0.18em] border-y-transparent border-l-[0.2em] border-l-[#FF6B3D]"
          />
        </span>
      </button>

      {/* La C redonda baja un pelo por debajo de la línea: las letras la siguen para quedar a ras. */}
      <span className="ml-[3px] inline-flex shrink-0 translate-y-0 items-baseline gap-[0.02em] overflow-visible whitespace-nowrap text-[0.5em] leading-none tracking-[-0.02em] sm:translate-y-[1.5px]">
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