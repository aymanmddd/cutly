import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import Wordmark from "@/components/landing/Wordmark";
import SetupProgress from "@/components/welcome/SetupProgress";
import StepUpload from "@/components/welcome/StepUpload";
import StepCut from "@/components/welcome/StepCut";
import StepStyle from "@/components/welcome/StepStyle";
import StepFinish from "@/components/welcome/StepFinish";
import FreeCredit from "@/components/welcome/FreeCredit";
import SinCreditos from "@/components/welcome/SinCreditos";
import { guardarPasos, leerProgreso, marcarHecho, pasoInicial } from "@/lib/onboarding";
import {
  analyzeVideo,
  conExtremos,
  filtrarSilencios,
  formatSpan,
  leerMetadatos,
  LIMITE_BYTES,
  LIMITE_SEGUNDOS,
} from "@/lib/videoAnalysis";
import { interpretarPrompt } from "@/lib/prompt";
import { prepararAudio } from "@/lib/audioFallback";
import { montarVideo } from "@/lib/trimVideo";
import { guardarEstilo, leerEstilo } from "@/lib/styleStore";
import { cargarLogo, cargarMarca } from "@/lib/brandKit";
import { borrarTrabajo, guardarTrabajo, leerTrabajo } from "@/lib/jobStore";
import { deviceHash } from "@/lib/deviceFingerprint";
import { decodificar, descargarVoz } from "@/lib/dubAudio";
import { construirCues, construirTrozos, repartirTraduccion } from "@/lib/subtitles";
import { transcribirTrozos } from "@/lib/transcribe";
import { claimVideo, generarVoz, getEntitlement, traducirTexto } from "@/lib/server-fns";
import SiteFooter from "@/components/SiteFooter";
import { medir } from "@/lib/analytics";

export const Route = createFileRoute("/_authed/bienvenida")({
  // ?debug=1 enseña el diagnóstico de la transcripción tramo a tramo.
  validateSearch: (search) => (search.debug === "1" ? { debug: 1 } : {}),
  head: () => ({
    meta: [
      { title: "Tu primer vídeo — Cutly" },
      { name: "description", content: "Tu primer montaje, paso a paso, en menos de tres minutos." },
    ],
  }),
  component: Bienvenida,
});

function Bienvenida() {
  const { user } = Route.useRouteContext();
  const { debug } = Route.useSearch();
  const navigate = useNavigate();
  const leerCuenta = useServerFn(getEntitlement);
  const reclamarVideo = useServerFn(claimVideo);
  const inicial = leerProgreso(user);

  const [resueltos, setResueltos] = useState(inicial.pasos);
  const [hecho, setHecho] = useState(inicial.hecho);
  const [paso, setPaso] = useState(pasoInicial(inicial.pasos));
  const [archivo, setArchivo] = useState(null);
  const [result, setResult] = useState(null);
  const [adjuntos, setAdjuntos] = useState([]);
  const [analizando, setAnalizando] = useState(false);
  const [reintentando, setReintentando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [errorArchivo, setErrorArchivo] = useState(null);
  const [avisoDuracion, setAvisoDuracion] = useState("");
  const [estilo, setEstilo] = useState(() => leerEstilo(user));
  const [montando, setMontando] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [versiones, setVersiones] = useState([]);
  const [activa, setActiva] = useState(0);
  const [comparando, setComparando] = useState(false);
  const [cobrado, setCobrado] = useState(false);
  const [errorMontaje, setErrorMontaje] = useState("");
  const [cuenta, setCuenta] = useState(null);
  const [marca, setMarca] = useState(null);
  const [pendiente, setPendiente] = useState(null);
  const [bloqueo, setBloqueo] = useState(null);
  const [reclamando, setReclamando] = useState(false);
  const [doblaje, setDoblaje] = useState({ estado: "idle", idioma: null, voz: null, mensaje: "" });
  const [subtitulosPrep, setSubtitulosPrep] = useState({ estado: "idle", idioma: null, cues: [], mensaje: "" });

  useEffect(() => {
    leerCuenta()
      .then(setCuenta)
      .catch(() => {});
  }, []);

  // El logo del kit de marca se carga aquí: el montaje arranca con el toque del usuario
  // y no admite esperas por delante, así que la imagen tiene que estar ya en memoria.
  const logoRef = useRef(null);
  useEffect(() => {
    cargarMarca(user.id)
      .then(async (kit) => {
        setMarca(kit);
        logoRef.current = await cargarLogo(kit);
      })
      .catch(() => {});
  }, [user.id]);

  // Si se cerró o se recargó la pestaña a medias, el vídeo sigue guardado en el navegador.
  useEffect(() => {
    leerTrabajo().then((trabajo) => {
      if (trabajo?.file) setPendiente(trabajo);
    });
  }, []);

  // La transcripción se hace una vez por vídeo y sirve para doblar y para subtitular.
  // Va por tramos de voz para que cada línea caiga en su segundo exacto.
  const transcripcionRef = useRef(null);

  const asegurarTranscripcion = () => {
    if (!transcripcionRef.current) {
      transcripcionRef.current = (async () => {
        // El audio ya viene decodificado del análisis: no se vuelve a decodificar.
        const buffer = result.buffer || (await decodificar(archivo));
        const trozos = construirTrozos(result.silencesAll || [], result.duration);
        // Cada tramo se reintenta por su cuenta: un fallo suelto no cuesta el resto.
        const salida = await transcribirTrozos(buffer, trozos);
        if (!salida.trozos.length) throw new Error("No hemos podido transcribir la voz de este vídeo.");
        return salida;
      })().catch((error) => {
        transcripcionRef.current = null;
        throw error;
      });
    }
    return transcripcionRef.current;
  };

  const doblajeEnCurso = useRef(false);
  const doblajePendiente = useRef(null);
  const subtitulosEnCurso = useRef(false);
  const subtitulosPendiente = useRef(null);

  const intentarDoblaje = async (idioma) => {
    try {
      const { texto: original } = await asegurarTranscripcion();
      const traduccion = await traducirTexto({ data: { texto: original.slice(0, 5000), idioma } });
      if (!traduccion?.ok) {
        return { ok: false, mensaje: traduccion?.error || "No hemos podido traducir la voz." };
      }
      const salida = await generarVoz({ data: { texto: traduccion.texto.slice(0, 4500), idioma } });
      if (!salida?.ok) {
        return { ok: false, mensaje: salida?.error || "No hemos podido generar la voz doblada." };
      }
      return { ok: true, voz: await descargarVoz(salida.url) };
    } catch (error) {
      return {
        ok: false,
        mensaje:
          error?.message || "No hemos podido doblar este vídeo. Prueba con otra opción de audio.",
      };
    }
  };

  // Un fallo puntual no cuesta la voz: se reintenta una vez antes de rendirse.
  const hacerDoblaje = async (idioma) => {
    setDoblaje({ estado: "preparando", idioma, voz: null, mensaje: "" });
    let salida = await intentarDoblaje(idioma);
    if (!salida.ok) salida = await intentarDoblaje(idioma);
    setDoblaje(
      salida.ok
        ? { estado: "listo", idioma, voz: salida.voz, mensaje: "" }
        : { estado: "error", idioma, voz: null, mensaje: salida.mensaje },
    );
  };

  const intentarSubtitulos = async (idioma) => {
    try {
      const { trozos, texto, sinTexto, totalTrozos, diagnostico } = await asegurarTranscripcion();
      let conTexto = trozos;
      if (idioma !== "video") {
        const traduccion = await traducirTexto({ data: { texto: texto.slice(0, 5000), idioma } });
        if (!traduccion?.ok) {
          return { ok: false, mensaje: traduccion?.error || "No hemos podido traducir los subtítulos." };
        }
        conTexto = repartirTraduccion(trozos, traduccion.texto);
      }
      const cues = construirCues(conTexto);
      if (!cues.length) {
        return { ok: false, mensaje: "No hemos podido repartir los subtítulos por el vídeo." };
      }
      return { ok: true, cues, sinTexto: sinTexto || 0, totalTrozos: totalTrozos || 0, diagnostico: diagnostico || [] };
    } catch (error) {
      return { ok: false, mensaje: error?.message || "No hemos podido preparar los subtítulos." };
    }
  };

  // Igual con los subtítulos: dos intentos y, si no, el motivo real en pantalla.
  const hacerSubtitulos = async (idioma) => {
    setSubtitulosPrep({ estado: "preparando", idioma, cues: [], mensaje: "" });
    let salida = await intentarSubtitulos(idioma);
    if (!salida.ok) salida = await intentarSubtitulos(idioma);
    setSubtitulosPrep(
      salida.ok
        ? {
            estado: "listo",
            idioma,
            cues: salida.cues,
            mensaje: "",
            sinTexto: salida.sinTexto || 0,
            totalTrozos: salida.totalTrozos || 0,
            diagnostico: salida.diagnostico || [],
          }
        : { estado: "error", idioma, cues: [], mensaje: salida.mensaje },
    );
  };

  // Si cambia el idioma mientras se prepara, el nuevo se hace al terminar el anterior.
  const prepararDoblaje = async (idioma) => {
    if (!archivo || !result?.audio) return;
    if (doblajeEnCurso.current) {
      doblajePendiente.current = idioma;
      return;
    }
    if (doblaje.estado === "listo" && doblaje.idioma === idioma) return;

    doblajeEnCurso.current = true;
    let objetivo = idioma;
    try {
      while (objetivo) {
        doblajePendiente.current = null;
        await hacerDoblaje(objetivo);
        objetivo = doblajePendiente.current;
      }
    } finally {
      doblajeEnCurso.current = false;
    }
  };

  const prepararSubtitulos = async (idioma) => {
    if (!archivo || !result?.audio) return;
    if (subtitulosEnCurso.current) {
      subtitulosPendiente.current = idioma;
      return;
    }
    if (subtitulosPrep.estado === "listo" && subtitulosPrep.idioma === idioma) return;

    subtitulosEnCurso.current = true;
    let objetivo = idioma;
    try {
      while (objetivo) {
        subtitulosPendiente.current = null;
        await hacerSubtitulos(objetivo);
        objetivo = subtitulosPendiente.current;
      }
    } finally {
      subtitulosEnCurso.current = false;
    }
  };

  const montaje = versiones[activa] || null;
  // Con cualquier plan de pago el vídeo sale limpio; el gratis lleva la marca de Cutly.
  const dePago = cuenta?.status === "active" && cuenta?.plan !== "free";
  const nombre = (user?.full_name || "").trim().split(" ")[0];
  const recienLlegado = resueltos.length === 0 && !hecho;

  const resolver = async (id) => {
    if (resueltos.includes(id)) return;
    const siguiente = [...resueltos, id];
    setResueltos(siguiente);
    await guardarPasos(siguiente).catch(() => {});
  };

  const handleFile = async (file, opciones = {}) => {
    setAdjuntos([]);
    // Dentro del toque: en iOS el audio solo arranca si el contexto nace aquí.
    prepararAudio();
    setErrorArchivo(null);
    setAvisoDuracion("");
    setAnalizando(true);
    setMensaje("Leyendo el vídeo");
    try {
      if (file.size > LIMITE_BYTES) {
        setAnalizando(false);
        setErrorArchivo({
          titulo: "Este vídeo es demasiado grande",
          mensaje: `Pesa ${Math.round(file.size / (1024 * 1024))} MB y Cutly trabaja con archivos de hasta 300 MB: recórtalo o expórtalo con menos calidad y vuelve a subirlo.`,
        });
        return;
      }

      // El límite se comprueba antes de montar nada, solo con los metadatos.
      // No se cierra la puerta: se dice la duración y se deja elegir otro archivo.
      const meta = await leerMetadatos(file);
      if (meta.duration > LIMITE_SEGUNDOS) {
        setAnalizando(false);
        setAvisoDuracion(
          `Tu vídeo dura ${formatSpan(meta.duration)} y Cutly monta piezas de hasta 5 minutos. Recorta el tramo que quieras (o pásalo a 5 minutos) y lo montamos en cuanto lo subas.`,
        );
        return;
      }

      const analisis = await analyzeVideo(file, setMensaje, meta);
      setArchivo(file);
      setResult(analisis);
      setVersiones([]);
      setActiva(0);
      setComparando(false);
      setCobrado(false);
      setDoblaje({ estado: "idle", idioma: null, voz: null, mensaje: "" });
      setSubtitulosPrep({ estado: "idle", idioma: null, cues: [], mensaje: "" });
      transcripcionRef.current = null;
      setAnalizando(false);

      // El vídeo gratis se comprueba aquí, al subirlo: así el montaje arranca sin esperas
      // y el navegador no bloquea la reproducción por perder el toque del usuario.
      try {
        if (opciones.yaReclamado) {
          // Retomar no vuelve a gastar el vídeo gratis: ya se reclamó al subirlo la primera vez.
          setCobrado(true);
        } else {
          const permiso = await reclamarVideo({ data: { deviceHash: await deviceHash() } });
          setCuenta(permiso);
          if (!permiso.allowed) {
            setBloqueo(permiso.reason);
            return;
          }
          setCobrado(true);
        }
      } catch {
        setErrorArchivo({
          titulo: "No hemos podido comprobar tu vídeo gratis",
          mensaje: "Elige el archivo otra vez.",
        });
        return;
      }

      // El archivo queda guardado en el navegador: si se cierra la pestaña, se puede retomar.
      guardarTrabajo({ file, fecha: Date.now() });
      setPendiente(null);

      await resolver("subir");
      setPaso(2);
    } catch (error) {
      setAnalizando(false);
      setErrorArchivo({
        titulo: "No hemos podido abrir este vídeo",
        mensaje: error?.message || "Expórtalo en MP4 y vuelve a intentarlo.",
      });
    }
  };

  const continuar = async () => {
    await resolver("corte");
    setPaso(3);
  };

  // La opción de audio manda desde el paso 2 y desde el paso 3.
  const elegirAudio = (id) => {
    const nuevo = { ...estilo, audio: id };
    setEstilo(nuevo);
    guardarEstilo(nuevo).catch(() => {});
  };

  // El kit ya está guardado en la cuenta: aquí solo se refresca el logo que se dibuja.
  const actualizarMarca = async (kit) => {
    setMarca(kit);
    logoRef.current = await cargarLogo(kit);
  };

  // Reintento con el otro método de lectura: un toque de verdad despierta el audio del navegador.
  const reintentarAudio = async () => {
    if (!archivo || !result || reintentando) return;
    prepararAudio();
    setReintentando(true);
    try {
      const meta = { duration: result.duration, width: result.width, height: result.height };
      const nuevo = await analyzeVideo(archivo, () => {}, meta);
      setResult(nuevo);
      if (nuevo.audio) {
        transcripcionRef.current = null;
        setDoblaje({ estado: "idle", idioma: null, voz: null, mensaje: "" });
        setSubtitulosPrep({ estado: "idle", idioma: null, cues: [], mensaje: "" });
      }
    } catch {
      /* se queda como estaba: el montaje no se bloquea */
    } finally {
      setReintentando(false);
    }
  };

  // Sin ningún await antes de montarVideo: el navegador exige el toque del usuario
  // para arrancar la reproducción y cualquier espera lo pierde.
  const montar = (nuevoEstilo) => {
    if (!archivo || !result || !cobrado || montando) return;

    setEstilo(nuevoEstilo);
    guardarEstilo(nuevoEstilo).catch(() => {});
    // El plan sabe si el audio se puede leer: así el audio elegido nunca se cambia por sorpresa.
    const plan = interpretarPrompt(nuevoEstilo, { audioLegible: Boolean(result.audio), marca });
    // Sin voz legible no hay nada que doblar: se cae a las otras opciones de audio.
    const quiereDoblaje = plan.doblaje.activo && Boolean(result.audio);
    const doblajeListo = doblaje.estado === "listo" && doblaje.idioma === plan.doblaje.idioma;
    // La voz doblada no para el montaje: si no está lista, sale con el audio elegido.
    const conDoblaje = quiereDoblaje && doblajeListo;

    // Sin audio legible y con la voz pedida, se entrega el archivo original sin recomprimir.
    if (!result.audio && !conDoblaje && plan.audio === "original" && !adjuntos.length) {
      const original = {
        url: URL.createObjectURL(archivo),
        estilo: nuevoEstilo,
        doblaje: null,
        subtitulos: 0,
        tipo: archivo.type || "video/mp4",
        extension: (archivo.name.split(".").pop() || "mp4").toLowerCase(),
        duracion: result.duration,
        musica: null,
        cortes: 0,
        resumen: [
          "Tu vídeo tal cual lo subiste, con su audio original",
          "Sin cortes ni subtítulos: no hemos podido leer su audio",
        ],
        aplicado: [],
        avisos: [
          "Este archivo no se deja procesar aquí: te lo damos sin tocar.",
          ...(dePago ? [] : ["Como no se puede reprocesar, este sale sin la marca de agua de Cutly."]),
        ],
      };
      setPaso(4);
      setMontando(false);
      setErrorMontaje("");
      setVersiones([...versiones, original]);
      setActiva(versiones.length);
      setComparando(false);
      resolver("estilo").catch(() => {});
      return;
    }

    // Cortar por voz en vez de por silencio: aguanta el ruido de fondo.
    const todos =
      result.audio && plan.corteVoz === "voz"
        ? result.silencesVozAll || []
        : result.silencesAll || result.silences || [];
    const corte = plan.sinCortes
      ? { silences: [], silenceTotal: 0 }
      : filtrarSilencios(todos, plan.minSilencio);
    // Con voz doblada no cortamos silencios: la voz nueva lleva su propio ritmo.
    const cortes = conDoblaje
      ? []
      : plan.recortarExtremos
        ? conExtremos(corte.silences, todos, result.duration)
        : corte.silences;
    // Manda la opción elegida, en su orden: voz, voz con música, solo música o sin audio.
    // Si el doblaje no está listo, entra la voz original con la música que pidió.
    const audioElegido = nuevoEstilo.audio && nuevoEstilo.audio !== "decide" ? nuevoEstilo.audio : "original";
    const modoAudio = conDoblaje ? "doblaje" : plan.audio === "doblaje" ? audioElegido : plan.audio;
    const total = Math.max(
      0,
      result.duration -
        (conDoblaje ? 0 : cortes.reduce((suma, tramo) => suma + (tramo.end - tramo.start), 0)),
    );
    const avisos = [...plan.avisos];
    if (quiereDoblaje && !conDoblaje) {
      avisos.push("La voz doblada no está lista: esta versión sale con el audio que elegiste.");
    }
    // El resumen dice lo que de verdad lleva esta versión, no lo que se esperaba.
    const resumenFinal = [...plan.resumen];
    if (quiereDoblaje && !conDoblaje) {
      const posicion = resumenFinal.findIndex((linea) => /^voz doblada/i.test(linea));
      if (posicion >= 0) {
        resumenFinal[posicion] =
          modoAudio === "mezcla"
            ? "Tu voz con música de fondo por debajo"
            : modoAudio === "musica"
              ? "Solo música, sin tu voz"
              : modoAudio === "quitar"
                ? "Sin audio"
                : "Tu voz original, sin doblar";
      }
    }
    if (!result.audio && plan.subtitulos.activo) {
      avisos.push("Este vídeo sale sin subtítulos: no hemos podido leer su voz.");
    }
    const cuesSub =
      plan.subtitulos.activo &&
      subtitulosPrep.estado === "listo" &&
      subtitulosPrep.idioma === plan.subtitulos.idioma
        ? subtitulosPrep.cues
        : [];
    if (result.audio && plan.subtitulos.activo && !cuesSub.length) {
      avisos.push(
        subtitulosPrep.mensaje || "No hemos podido preparar los subtítulos: esta versión sale sin ellos.",
      );
    }
    if (cuesSub.length && subtitulosPrep.sinTexto) {
      const conTexto = subtitulosPrep.totalTrozos - subtitulosPrep.sinTexto;
      avisos.push(
        `Subtítulos en ${conTexto} de ${subtitulosPrep.totalTrozos} tramos del vídeo: el resto no se pudo transcribir.`,
      );
    }
    if (plan.objetivo && total > plan.objetivo + 1) {
      avisos.push(
        `Tu objetivo son ${plan.objetivo} s y este montaje dura ${Math.round(total)} s: aquí solo quitamos silencios, así que tendrás que grabar más corto para llegar.`,
      );
    }

    setPaso(4);
    setMontando(true);
    setProgreso(0);
    setErrorMontaje("");

    montarVideo(
      archivo,
      cortes,
      result.duration,
      {
        audio: modoAudio,
        vozOriginal: result.buffer || null,
        vozDoblada: conDoblaje ? doblaje.voz : null,
        subtitulos: cuesSub,
        estiloSub: {
          plantilla: plan.subtitulos.plantilla,
          modo: plan.subtitulos.estilo,
          posicion: plan.subtitulos.posicion,
          color: plan.subtitulos.color,
          fondo: plan.subtitulos.fondo,
          colorMarca: marca?.color || "",
          fuente: marca?.fuente || "manrope",
        },
        // El logo del kit de marca ya está cargado: se dibuja en cada fotograma.
        logo: logoRef.current,
        logoPosicion: marca?.logo_posicion,
        // La marca de agua de Cutly solo va en el vídeo gratis.
        marcaAgua: !dePago,
        fotos: adjuntos.filter((x) => x.tipo === "foto"),
        videos: adjuntos.filter((x) => x.tipo === "video"),
        formato: plan.formato,
        limpiarRuido: plan.limpiarRuido,
        zoom: plan.zoom,
        transiciones: plan.transiciones,
        musica: plan.musica?.estilo,
        bpm: plan.musica?.bpm,
        patron: plan.musica?.patron,
      },
      setProgreso,
    )
      .then((salida) => {
        const version = {
          url: URL.createObjectURL(salida.blob),
          estilo: nuevoEstilo,
          doblaje: conDoblaje ? plan.doblaje.idioma : null,
          subtitulos: cuesSub.length,
          tipo: salida.tipo,
          duracion: salida.duration,
          musica: salida.musica,
          cortes: cortes.length,
          resumen: resumenFinal,
          aplicado: plan.aplicado,
          avisos,
          diagnostico: subtitulosPrep.diagnostico || [],
        };
        setVersiones([...versiones, version]);
        setActiva(versiones.length);
        setComparando(false);
        setMontando(false);
        resolver("estilo").catch(() => {});
      })
      .catch((error) => {
        setMontando(false);
        setErrorMontaje(error?.message || "El navegador ha cortado el montaje a medias.");
      });
  };

  // Retomar un montaje: se vuelve a leer el mismo archivo y se monta otra vez con su estilo.
  const retomar = async () => {
    const trabajo = pendiente;
    setPendiente(null);
    if (!trabajo?.file) return;
    await handleFile(trabajo.file, { yaReclamado: true });
  };

  const descartarTrabajo = () => {
    borrarTrabajo();
    setPendiente(null);
  };

  const saltar = async (id) => {
    await resolver(id);
    setPaso((actual) => Math.min(4, actual + 1));
  };

  const terminar = async () => {
    borrarTrabajo();
    setPendiente(null);
    await resolver("descargar");
    setHecho(true);
    medir("primer_montaje_terminado");
    await marcarHecho().catch(() => {});
  };

  const empezarOtro = () => {
    if (cuenta && cuenta.plan === "free" && cuenta.freeLeft === 0) {
      navigate({ to: "/precio" });
      return;
    }
    borrarTrabajo();
    setPendiente(null);
    setArchivo(null);
    setResult(null);
    setVersiones([]);
    setActiva(0);
    setComparando(false);
    setCobrado(false);
    setDoblaje({ estado: "idle", idioma: null, voz: null, mensaje: "" });
    setSubtitulosPrep({ estado: "idle", idioma: null, cues: [], mensaje: "" });
    transcripcionRef.current = null;
    setErrorMontaje("");
    setProgreso(0);
    setPaso(1);
  };

  return (
    <main className="min-h-[100dvh] bg-paper text-ink">
      <div className="mx-auto w-full max-w-[560px] px-5 pb-16 pt-6 sm:px-8 md:pt-10">
        <header className="flex items-center justify-between gap-3">
          <Wordmark />
          <FreeCredit cuenta={cuenta} />
        </header>

        {recienLlegado && (
          <div className="mt-8">
            <h1 className="font-display text-[1.95rem] font-normal leading-[1.06] tracking-[-0.01em] sm:text-[2.4rem]">
              Ya estás dentro{nombre ? `, ${nombre}` : ""}.
            </h1>
            <p className="mt-2.5 text-[14px] leading-snug text-ink-soft">
              Vamos a por tu primer vídeo. Cuatro pasos y menos de tres minutos: primero le quitamos
              lo que sobra, luego lo descargas.
            </p>
          </div>
        )}

        {!hecho && (
          <div className={recienLlegado ? "mt-6" : "mt-8"}>
            <SetupProgress actual={paso} resueltos={resueltos} onIr={setPaso} />
          </div>
        )}

        {!hecho && bloqueo && (
          <div className="mt-6">
            <SinCreditos motivo={bloqueo} />
          </div>
        )}

        <div className="mt-6">
          {hecho && (
            <div>
              <h1 className="font-display text-[1.95rem] font-normal leading-[1.06] tracking-[-0.01em] sm:text-[2.4rem]">
                Tu primer montaje está <span className="italic text-flame">hecho</span>.
              </h1>
              <p className="mt-2.5 text-[14px] leading-snug text-ink-soft">
                {montaje
                  ? "Descárgalo si aún no lo has hecho y vuelve cuando tengas el siguiente vídeo."
                  : "Vuelve cuando tengas el siguiente vídeo y lo montamos igual de rápido."}
              </p>

              {montaje && (
                <div className="mt-5 overflow-hidden rounded-3xl border border-ink/12 bg-black">
                  <video
                    src={montaje.url}
                    controls
                    playsInline
                    className="block max-h-[55vh] w-full bg-black object-contain"
                  />
                </div>
              )}

              <div className="mt-4 flex flex-col gap-2.5">
                {montaje && (
                  <a
                    href={montaje.url}
                    download={`cutly-primer-montaje.${(montaje.tipo || "").includes("mp4") ? "mp4" : "webm"}`}
                    className="flex h-12 w-full items-center justify-center rounded-full bg-flame text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-[#c8431f] active:scale-[0.99]"
                  >
                    Descargar el vídeo
                  </a>
                )}
                <button
                  type="button"
                  onClick={empezarOtro}
                  className="h-11 w-full rounded-full border border-ink/15 text-[13px] font-extrabold text-ink transition hover:border-ink/35 hover:bg-surface"
                >
                  Montar otro vídeo
                </button>
              </div>
            </div>
          )}

          {!hecho && !bloqueo && paso === 1 && (
            <div>
              {pendiente && !archivo && (
                <div className="mb-4 rounded-2xl border border-flame/25 bg-flame/[0.06] px-4 py-3">
                  <p className="text-[12.5px] font-extrabold text-ink">
                    Tienes un montaje sin terminar
                  </p>
                  <p className="mt-1 text-[12px] leading-snug text-ink-soft">
                    Cerraste o recargaste con el vídeo a medias. Sigue guardado en este navegador: lo
                    montamos otra vez con el mismo archivo y el mismo estilo, sin gastar tu vídeo
                    gratis.
                  </p>
                  <div className="mt-2.5 flex gap-2">
                    <button
                      type="button"
                      onClick={retomar}
                      className="h-9 rounded-full bg-flame px-4 text-[12px] font-extrabold text-paper transition hover:bg-[#c8431f]"
                    >
                      Retomar
                    </button>
                    <button
                      type="button"
                      onClick={descartarTrabajo}
                      className="h-9 rounded-full border border-ink/15 px-4 text-[12px] font-extrabold text-ink transition hover:border-ink/35"
                    >
                      Empezar de nuevo
                    </button>
                  </div>
                </div>
              )}
              <StepUpload
                onFile={handleFile}
                onSkip={() => saltar("subir")}
                trabajando={analizando}
                mensaje={mensaje}
              />
              {avisoDuracion && (
                <div className="mt-3 rounded-2xl border border-flame/25 bg-flame/10 px-4 py-3">
                  <p className="text-[12.5px] leading-snug text-ink">{avisoDuracion}</p>
                </div>
              )}
              {errorArchivo && (
                <div className="mt-3 rounded-2xl border border-ink/12 bg-surface/60 px-4 py-3">
                  <p className="text-[13px] font-extrabold">{errorArchivo.titulo}</p>
                  <p className="mt-1 text-[12.5px] leading-snug text-ink-soft">
                    {errorArchivo.mensaje}
                  </p>
                </div>
              )}
            </div>
          )}

          {!hecho && !bloqueo && paso === 2 &&
            (result ? (
              <StepCut
                result={result}
                audio={estilo.audio}
                onElegirAudio={elegirAudio}
                onReintentar={reintentarAudio}
                reintentando={reintentando}
                onContinuar={continuar}
                onSkip={() => saltar("corte")}
              />
            ) : (
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
                  Paso 2 de 3
                </p>
                <h2 className="mt-2 font-display text-[1.75rem] leading-[1.1] sm:text-[2rem]">
                  Falta tu vídeo.
                </h2>
                <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">
                  Sin el archivo no hay nada que cortar. Vuelve al paso 1 y elígelo: son unos
                  segundos.
                </p>
                <button
                  type="button"
                  onClick={() => setPaso(1)}
                  className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-ink text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-ink/90 active:scale-[0.99]"
                >
                  Volver al paso 1
                </button>
              </div>
            ))}

          {!hecho && !bloqueo && paso === 3 && (
            <StepStyle
              inicial={estilo}
              trabajando={montando}
              puedeDoblar={Boolean(result?.audio)}
              doblaje={doblaje}
              onDoblar={prepararDoblaje}
              subtitulosPrep={subtitulosPrep}
              onSubtitulos={prepararSubtitulos}
              onReintentar={reintentarAudio}
              reintentando={reintentando}
              onListo={montar}
              onVolver={() => setPaso(2)}
              marca={marca}
              adjuntos={adjuntos}
              onAdjuntos={setAdjuntos}
              duracionVideo={result?.duration || 0}
              userId={user.id}
              onGuardarMarca={actualizarMarca}
            />
          )}

          {!hecho && !bloqueo && paso === 4 && (
            <StepFinish
              montando={montando}
              progreso={progreso}
              montaje={montaje}
              error={errorMontaje}
              versiones={versiones}
              activa={activa}
              comparando={comparando}
              debug={Boolean(debug)}
              gratis={cuenta?.plan === "free"}
              onCambiar={setActiva}
              onComparar={() => setComparando((valor) => !valor)}
              onRetocar={() => setPaso(3)}
              onMontar={() => montar(estilo)}
              onTerminar={terminar}
              onVolver={() => setPaso(3)}
            />
          )}
        </div>

        <SiteFooter />
      </div>
    </main>
  );
}