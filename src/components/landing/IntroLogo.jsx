import { useEffect, useRef, useState } from "react";

// La animación del logo, en las cuatro versiones: móvil y ordenador, claro y oscuro.
const VIDEOS = {
  vertical: {
    claro:
      "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/111368ad4d19246a7667fbff43fabe00_intro-vertical-claro.mp4",
    oscuro:
      "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/74e7180d562a9df683dd892ab2d8fe2c_intro-vertical-oscuro.mp4",
  },
  horizontal: {
    claro:
      "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/20bf8c0f0a8039ad218d45edfa33bcbd_intro-horizontal-claro.mp4",
    oscuro:
      "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/3e3244dd62e077286646b808b7829f71_intro-horizontal-oscuro.mp4",
  },
};

// El mismo color que el fondo de cada vídeo: al entrar no se ve ninguna junta.
const FONDOS = { claro: "#F3EDE3", oscuro: "#000000" };

// Gestos que cuentan como toque real: con ellos el navegador ya deja sonar.
const GESTOS = ["pointerdown", "pointerup", "touchend", "click", "keydown"];

// Marca de que este navegador ya dejó sonar la intro: en cada refresco se vuelve a intentar.
const MARCA_SONIDO = "cutly_sonido_ok";
const REINTENTOS = [0, 150, 600];

function sonidoRecordado() {
  try {
    return window.localStorage.getItem(MARCA_SONIDO) === "1";
  } catch {
    return false;
  }
}

function recordarSonido() {
  try {
    window.localStorage.setItem(MARCA_SONIDO, "1");
  } catch {
    /* sin almacenamiento: se sigue intentando igual */
  }
}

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

    let vivo = true;
    let suena = false;
    const temporizadores = [];

    // Un intento con sonido: si el navegador lo permite, la marca queda guardada.
    const conSonido = () => {
      elemento.muted = false;
      elemento.volume = 1;
      const intento = elemento.play();
      if (!intento?.then) return Promise.resolve(false);
      return intento.then(
        () => {
          if (elemento.muted) return false;
          suena = true;
          recordarSonido();
          return true;
        },
        () => false,
      );
    };

    const arrancar = async () => {
      elemento.playbackRate = 1;
      if (await conSonido()) return;
      if (!vivo) return;
      // El navegador no deja sonar todavía: la animación sigue, en silencio.
      elemento.muted = true;
      elemento.play().catch(() => {});
      // Si ya tocó la web antes, puede permitirlo un instante después de cargar.
      if (!sonidoRecordado()) return;
      REINTENTOS.forEach((ms) => {
        temporizadores.push(
          window.setTimeout(() => {
            if (vivo && !suena) conSonido();
          }, ms),
        );
      });
    };

    arrancar();
    const tope = window.setTimeout(() => setVisible(false), 12000);
    return () => {
      vivo = false;
      window.clearTimeout(tope);
      temporizadores.forEach((t) => window.clearTimeout(t));
    };
  }, [fuente]);

  // Un gesto de verdad: si estaba en silencio, vuelve a empezar con sonido.
  useEffect(() => {
    if (!fuente) return;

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
      if (intento?.then) {
        intento.then(
          () => {
            if (!elemento.muted) recordarSonido();
          },
          () => {
            // El navegador sigue sin dejar sonar: la animación continúa, en silencio.
            elemento.muted = true;
            elemento.play().catch(() => {});
          },
        );
      }
    };

    const opciones = { passive: true };
    GESTOS.forEach((evento) => window.addEventListener(evento, conGesto, opciones));
    return () => GESTOS.forEach((evento) => window.removeEventListener(evento, conGesto, opciones));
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