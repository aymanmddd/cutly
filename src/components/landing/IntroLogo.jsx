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

export default function IntroLogo() {
  const [fuente, setFuente] = useState(null);
  const [visible, setVisible] = useState(false);
  const video = useRef(null);

  // Al entrar: vertical en el móvil, horizontal en el ordenador, y con el tema del dispositivo.
  useEffect(() => {
    const formato = window.innerWidth >= 768 ? "horizontal" : "vertical";
    const tema = document.documentElement.getAttribute("data-theme") === "claro" ? "claro" : "oscuro";
    setFuente(VIDEOS[formato][tema]);
    setVisible(true);
  }, []);

  // Sale sola, con sonido y a velocidad original, de principio a fin.
  useEffect(() => {
    const elemento = video.current;
    if (!elemento) return;
    elemento.volume = 1;
    elemento.playbackRate = 1;
    elemento.muted = false;
    const intento = elemento.play();
    if (intento?.catch) {
      intento.catch(() => {
        // Sin un toque previo el navegador bloquea el sonido: la animación sigue igual, en silencio.
        elemento.muted = true;
        elemento.play().catch(() => {});
      });
    }
    const tope = window.setTimeout(() => setVisible(false), 12000);
    return () => window.clearTimeout(tope);
  }, [fuente]);

  // Cualquier toque o clic enciende el sonido al momento, sin reiniciar la animación.
  useEffect(() => {
    if (!fuente) return;
    const activar = () => {
      const elemento = video.current;
      if (!elemento) return;
      elemento.muted = false;
      elemento.volume = 1;
      // Si al quitar el silencio el navegador lo pausa, sigue desde donde iba: no vuelve a empezar.
      if (elemento.paused) {
        const intento = elemento.play();
        if (intento?.catch) intento.catch(() => {});
      }
    };
    const eventos = ["pointerdown", "touchstart", "keydown", "click"];
    eventos.forEach((evento) => window.addEventListener(evento, activar, { passive: true }));
    return () => eventos.forEach((evento) => window.removeEventListener(evento, activar));
  }, [fuente]);

  if (!visible || !fuente) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-paper">
      <video
        ref={video}
        src={fuente}
        autoPlay
        playsInline
        preload="auto"
        aria-hidden="true"
        onEnded={() => setVisible(false)}
        onError={() => setVisible(false)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}