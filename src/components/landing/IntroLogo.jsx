import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";

// La animación del logo, en las cuatro versiones: móvil y ordenador, claro y oscuro.
const VIDEOS = {
  vertical: {
    claro:
      "https://base44.app/api/apps/6b2c66b128c235d2c090941f/files/mp/public/6b2c66b128c235d2c090941f/0ce68b6eb5f3cff711a8be3f9c40ba88_cutly-intro-vertical-claro.mp4",
    oscuro:
      "https://base44.app/api/apps/6b2c66b128c235d2c090941f/files/mp/public/6b2c66b128c235d2c090941f/d85085a419ef304ccad50d73843288fa_cutly-intro-vertical-oscuro.mp4",
  },
  horizontal: {
    claro:
      "https://base44.app/api/apps/6b2c66b128c235d2c090941f/files/mp/public/6b2c66b128c235d2c090941f/a1a7d2ee895daa5e46300b08992f9489_cutly-intro-horizontal-claro.mp4",
    oscuro:
      "https://base44.app/api/apps/6b2c66b128c235d2c090941f/files/mp/public/6b2c66b128c235d2c090941f/5bab59787d359622c517f2b78b516abe_cutly-intro-horizontal-oscuro.mp4",
  },
};

const CLAVE = "cutly-intro";
const TOPE = 20000;

export default function IntroLogo() {
  const [fuente, setFuente] = useState(null);
  const [visible, setVisible] = useState(false);
  const [arrancado, setArrancado] = useState(false);
  const video = useRef(null);

  // Una vez por sesión: la primera vez que se abre la web en esta pestaña.
  useEffect(() => {
    let vista = false;
    try {
      vista = window.sessionStorage.getItem(CLAVE) === "1";
    } catch {
      vista = false;
    }
    if (vista) return;

    // Va con el tema del dispositivo y con la pantalla: vertical en el móvil, horizontal en el ordenador.
    const formato = window.innerWidth >= 768 ? "horizontal" : "vertical";
    const tema = document.documentElement.getAttribute("data-theme") === "claro" ? "claro" : "oscuro";
    setFuente(VIDEOS[formato][tema]);
    setVisible(true);
  }, []);

  // El clic inicial y el golpe final van dentro del vídeo: arranca con sonido en el mismo toque,
  // a velocidad original, sin recortar nada.
  const entrar = () => {
    const elemento = video.current;
    if (!elemento) return;
    elemento.muted = false;
    elemento.volume = 1;
    elemento.playbackRate = 1;
    try {
      // Desde el primer fotograma: así el clic inicial se oye entero.
      elemento.currentTime = 0;
    } catch {
      /* si aún no se puede colocar, arranca igual desde el principio */
    }
    const marcar = () => {
      try {
        window.sessionStorage.setItem(CLAVE, "1");
      } catch {
        /* sin almacenamiento: se ve en cada visita */
      }
    };
    const intento = elemento.play();
    setArrancado(true);
    if (intento?.then) intento.then(marcar).catch(() => setArrancado(false));
    else marcar();
  };

  // Si el vídeo no arranca o se queda a medias, la web no se queda bloqueada.
  useEffect(() => {
    if (!arrancado) return;
    const tope = window.setTimeout(() => setVisible(false), TOPE);
    return () => window.clearTimeout(tope);
  }, [arrancado]);

  if (!visible || !fuente) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-paper">
      <video
        ref={video}
        src={fuente}
        playsInline
        preload="auto"
        aria-hidden="true"
        onEnded={() => setVisible(false)}
        onError={() => setVisible(false)}
        className="h-full w-full object-contain"
      />

      {!arrancado && (
        <button
          type="button"
          onClick={entrar}
          aria-label="Entrar en Cutly con sonido"
          className="absolute inset-0 flex flex-col items-center justify-end gap-2 pb-[14vh]"
        >
          <span className="flex h-12 items-center justify-center gap-2 rounded-full bg-flame px-6 text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-[#c8431f] active:scale-[0.98]">
            <Play className="h-4 w-4" strokeWidth={2.6} fill="currentColor" />
            Entrar
          </span>
          <span className="text-[11.5px] font-bold text-ink-soft">Con sonido</span>
        </button>
      )}
    </div>
  );
}