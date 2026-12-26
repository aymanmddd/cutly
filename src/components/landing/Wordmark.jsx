import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";

const LETRAS = ["U", "T", "L", "Y"];
const GESTO = 120; // la C se aplasta y vuelve antes de que salga la palabra
const PASO = 60;
const ENTRADA = 120;
const CLAVE = "cutly-logo-abierto";

// La C de la animación, con su cuña naranja y el fondo transparente.
const C_OSCURA =
  "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/bc0217b2326eca0ec2de90af367d549f_c_play_oscura.png";
const C_CLARA =
  "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/3204257efaa7940d52f1655899d0b763_c_play_clara.png";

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
    // La C y la palabra se apoyan en la misma línea: la base de la imagen y la de las letras.
    <span className="inline-flex items-baseline overflow-visible font-display text-[38px] font-normal leading-none text-ink sm:text-[66px]">
      <button
        type="button"
        onClick={alternar}
        aria-label="Cutly"
        className="relative shrink-0 overflow-visible leading-none"
      >
        <span
          key={`c-${golpe}`}
          className={`relative inline-block overflow-visible ${golpe > 0 && !reducido ? "animate-c-press" : ""}`}
        >
          {/* La oscura en tema claro y la clara en tema oscuro: lo decide el CSS. */}
          <img
            src={C_OSCURA}
            alt=""
            aria-hidden="true"
            className="logo-c-claro h-[32px] w-auto sm:h-[57px]"
          />
          <img
            src={C_CLARA}
            alt=""
            aria-hidden="true"
            className="logo-c-oscuro h-[32px] w-auto sm:h-[57px]"
          />
        </span>
      </button>

      <span className="ml-[3px] inline-flex shrink-0 items-baseline gap-[0.02em] overflow-visible whitespace-nowrap text-[0.5em] leading-none tracking-[-0.02em]">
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