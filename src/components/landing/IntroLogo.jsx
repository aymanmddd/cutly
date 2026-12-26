import { useEffect, useRef, useState } from "react";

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
const TOPE = 8000;

export default function IntroLogo() {
  const [fuente, setFuente] = useState(null);
  const [visible, setVisible] = useState(false);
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
    try {
      window.sessionStorage.setItem(CLAVE, "1");
    } catch {
      /* sin almacenamiento: se ve en cada visita */
    }
  }, []);

  // El navegador puede bloquear el arranque: se insiste sin sonido y hay un tope de tiempo.
  useEffect(() => {
    const elemento = video.current;
    if (!elemento) return;
    elemento.muted = true;
    const intento = elemento.play?.();
    if (intento?.catch) intento.catch(() => {});
    const tope = window.setTimeout(() => setVisible(false), TOPE);
    return () => window.clearTimeout(tope);
  }, [fuente]);

  if (!visible || !fuente) return null;

  return (
    <div
      role="presentation"
      onClick={() => setVisible(false)}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-paper"
    >
      <video
        ref={video}
        src={fuente}
        autoPlay
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        onEnded={() => setVisible(false)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}