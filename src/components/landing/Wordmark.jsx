import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import CutlyMark from "@/components/landing/CutlyMark";

const LETRAS = ["u", "t", "l", "y"];
const GESTO = 200; // la C se pulsa y el anillo se apaga antes de que salga la palabra
const PASO = 90;
const ENTRADA = 140;
const CLAVE = "cutly-logo-abierto";

export default function Wordmark() {
  const [abierto, setAbierto] = useState(false);
  const [golpe, setGolpe] = useState(0);
  const [reducido, setReducido] = useState(false);
  const [anchoPalabra, setAnchoPalabra] = useState(46);
  const palabraRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
    const aplicar = () => setReducido(consulta.matches);
    aplicar();
    consulta.addEventListener("change", aplicar);
    return () => consulta.removeEventListener("change", aplicar);
  }, []);

  useEffect(() => {
    if (palabraRef.current) setAnchoPalabra(Math.ceil(palabraRef.current.getBoundingClientRect().width));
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
    abierto ? GESTO + (LETRAS.length - 1 - indice) * PASO : GESTO + indice * PASO;

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={alternar}
        aria-label="Cutly"
        className="relative flex h-8 w-8 shrink-0 items-center justify-center sm:h-14 sm:w-14"
      >
        {!reducido && golpe > 0 && (
          <span
            key={`anillo-${golpe}`}
            aria-hidden="true"
            className="animate-c-ring pointer-events-none absolute left-[85%] top-1/2 h-2.5 w-2.5 rounded-full border-2 border-[#FF6B3D]"
          />
        )}
        <span
          key={`c-${golpe}`}
          className={`flex h-full w-full ${golpe > 0 && !reducido ? "animate-c-press" : ""}`}
        >
          <CutlyMark className="h-full w-full" />
        </span>
      </button>

      <span className="ml-2.5 flex justify-end" style={{ width: `${anchoPalabra}px` }}>
        <span
          ref={palabraRef}
          className="flex shrink-0 whitespace-nowrap font-body text-[24px] font-bold leading-none tracking-[-0.03em] text-ink"
        >
          {LETRAS.map((letra, indice) => (
            <span
              key={`${letra}-${indice}`}
              className="inline-block"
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
    </span>
  );
}