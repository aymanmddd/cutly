import { useEffect, useRef, useState } from "react";

// La animación del logo, en las cuatro versiones: móvil y ordenador, claro y oscuro.
const VIDEOS = {
  vertical: {
    claro:
      "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/a591e047f0923e2ed066f062476dbb70_cutly-intro-vertical-claro-crema.mp4",
    oscuro:
      "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/cc47073e0ce062a4b527e9df8e7d0771_cutly-intro-vertical-oscuro-negro.mp4",
  },
  horizontal: {
    claro:
      "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/d336b05f26c537c4171241c9a9a639ac_cutly-intro-horizontal-claro-crema.mp4",
    oscuro:
      "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/3876e84cb5fe129af7b6766315221623_cutly-intro-horizontal-oscuro-negro.mp4",
  },
};

// El mismo color que el fondo de cada vídeo: al entrar no se ve ninguna junta.
const FONDOS = { claro: "#F6F0E9", oscuro: "#13110D" };

// Gestos que cuentan como toque real: con ellos el navegador ya deja sonar.
const GESTOS = ["pointerdown", "touchstart", "click", "keydown", "wheel", "scroll"];
const REINTENTOS = ["pointermove", "touchmove", "visibilitychange"];

export default function IntroLogo() {
  const [fuente, setFuente] = useState(null);
  const [fondo, setFondo] = useState(FONDOS.oscuro);
  const [visible, setVisible] = useState(false);
  const video = useRef(null);
  const terminada = useRef(false);

  // Al entrar: vertical en el móvil, horizontal en el ordenador, y con el tema del dispositivo.
  useEffect(() => {
    const formato = window.innerWidth >= 768 ? "horizontal" : "vertical";
    const tema = document.documentElement.getAttribute("data-theme") === "claro" ? "claro" : "oscuro";
    setFuente(VIDEOS[formato][tema]);
    setFondo(FONDOS[tema]);
    setVisible(true);
  }, []);

  // Sale sola, a velocidad original y con sonido desde el primer fotograma.
  useEffect(() => {
    const elemento = video.current;
    if (!elemento) return;
    elemento.volume = 1;
    elemento.playbackRate = 1;
    elemento.muted = false;
    const intento = elemento.play();
    if (intento?.catch) {
      intento.catch(() => {
        // El navegador no deja sonar sin un toque: la animación sigue en silencio
        // y el primer gesto la vuelve a empezar con sonido.
        elemento.muted = true;
        elemento.play().catch(() => {});
      });
    }
    const tope = window.setTimeout(() => setVisible(false), 12000);
    return () => window.clearTimeout(tope);
  }, [fuente]);

  useEffect(() => {
    if (!fuente) return;

    // Primer gesto: la animación vuelve a empezar desde el principio y se oye entera.
    const conGesto = () => {
      const elemento = video.current;
      if (!elemento || terminada.current || !elemento.muted) return;
      elemento.muted = false;
      elemento.volume = 1;
      try {
        elemento.currentTime = 0;
      } catch {
        /* si aún no se puede colocar, arranca igual */
      }
      const intento = elemento.play();
      if (intento?.catch) intento.catch(() => {});
    };

    // Movimiento o vuelta a la pestaña: se insiste en encender el sonido sin reiniciar.
    const insistir = () => {
      const elemento = video.current;
      if (!elemento || terminada.current || !elemento.muted) return;
      elemento.muted = false;
      elemento.volume = 1;
      const intento = elemento.play();
      if (intento?.catch) intento.catch(() => {});
    };

    const opciones = { passive: true };
    GESTOS.forEach((evento) => window.addEventListener(evento, conGesto, opciones));
    REINTENTOS.forEach((evento) => window.addEventListener(evento, insistir, opciones));
    return () => {
      GESTOS.forEach((evento) => window.removeEventListener(evento, conGesto, opciones));
      REINTENTOS.forEach((evento) => window.removeEventListener(evento, insistir, opciones));
    };
  }, [fuente]);

  const terminar = () => {
    terminada.current = true;
    setVisible(false);
  };

  if (!visible || !fuente) return null;

  return (
    <div
      style={{ backgroundColor: fondo }}
      className="fixed inset-0 z-[100] flex items-center justify-center"
    >
      <video
        ref={video}
        src={fuente}
        autoPlay
        playsInline
        preload="auto"
        aria-hidden="true"
        onEnded={terminar}
        onError={terminar}
        className="h-full w-full object-contain"
      />
    </div>
  );
}