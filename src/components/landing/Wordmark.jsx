import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";
import CutlyMark from "@/components/landing/CutlyMark";

const LETRAS = ["u", "t", "l", "y"];
const DURACION = 380;
const RETRASO_LETRA = 30;
const CLAVE = "cutly-logo-abierto";

export default function Wordmark() {
  const [abierto, setAbierto] = useState(false);
  const [pulsando, setPulsando] = useState(false);
  const [reducido, setReducido] = useState(false);
  const [anchoTexto, setAnchoTexto] = useState(56);
  const textoRef = useRef(null);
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
    if (textoRef.current) setAnchoTexto(Math.ceil(textoRef.current.getBoundingClientRect().width) + 2);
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
    setPulsando(true);
    window.setTimeout(() => setPulsando(false), 140);
    setAbierto((valor) => !valor);
    if (pathname !== "/") navigate({ to: "/" });
  };

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={alternar}
        aria-label="Cutly"
        className={`flex h-8 w-8 shrink-0 items-center justify-center transition-transform duration-150 ease-out sm:h-14 sm:w-14 ${
          pulsando ? "scale-[0.92]" : "scale-100"
        }`}
      >
        <CutlyMark className="h-full w-full" />
      </button>

      <span
        className="overflow-hidden"
        style={{
          maxWidth: abierto ? `${anchoTexto}px` : "0px",
          transition: reducido ? "none" : "max-width 470ms ease-out",
        }}
      >
        <span
          ref={textoRef}
          className="whitespace-nowrap pl-1.5 font-display text-[23px] leading-none tracking-tight text-ink"
        >
          {LETRAS.map((letra, indice) => (
            <span
              key={`${letra}-${indice}`}
              className="inline-block"
              style={{
                clipPath: abierto ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
                transition: reducido
                  ? "none"
                  : `clip-path ${DURACION}ms ease-out ${indice * RETRASO_LETRA}ms`,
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