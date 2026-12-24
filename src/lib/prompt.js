import { MIN_POR_DEFECTO } from "@/lib/videoAnalysis";
import { elegirMusica } from "@/lib/music";
import { IDIOMA_POR_ID, idiomaEnTexto } from "@/lib/languages";

const MINIMOS = { rapido: 0.3, normal: MIN_POR_DEFECTO, tranquilo: 0.8 };

// Traduce el cuestionario (y lo que escribe la persona) en órdenes concretas para el montaje.
// El texto manda sobre las respuestas, y lo que no se puede hacer sale en `avisos`.
export function interpretarPrompt(estilo = {}) {
  const {
    texto = "",
    audio = "decide",
    ruido = "decide",
    audioIlegible = "decide",
    doblaje = "decide",
    idiomaDoblaje = "decide",
    subtitulos = "decide",
    idioma = "decide",
    estiloSub = "decide",
    posicionSub = "decide",
    colorSub = "decide",
    fondoSub = "decide",
    formato = "decide",
    duracion = "decide",
    energia = "decide",
    ritmo = "normal",
    tono = "cercano",
  } = estilo;

  const t = (texto || "").toLowerCase();
  const aplicado = [];
  const avisos = [];

  // El ritmo decide cuánto silencio hace falta para cortar.
  let ritmoFinal = ritmo;
  let minSilencio = MINIMOS[ritmo] ?? MIN_POR_DEFECTO;
  if (/(corta m[aá]s|m[aá]s r[aá]pido|m[aá]s cortes|sin pausas|agresiv|recorta)/.test(t)) {
    ritmoFinal = "rapido";
    minSilencio = 0.25;
    aplicado.push("cortes más agresivos");
  } else if (/(deja respirar|menos cortes|m[aá]s lento|tranquil|despacio|sin prisa|m[aá]s aire)/.test(t)) {
    ritmoFinal = "tranquilo";
    minSilencio = 0.85;
    aplicado.push("más aire entre frases");
  }

  // Duración: fuera todo el silencio posible o un objetivo concreto.
  let objetivo = null;
  if (duracion === "todo") {
    minSilencio = Math.min(minSilencio, 0.22);
    aplicado.push("todo el silencio fuera");
  } else if (duracion !== "decide" && Number(duracion) > 0) {
    objetivo = Number(duracion);
  }

  // Audio: la voz, solo música, la voz con música por debajo o silencio.
  let audioFinal = audio === "decide" ? "original" : audio;
  if (/(sin m[uú]sica|quita la m[uú]sica|nada de m[uú]sica)/.test(t) && (audioFinal === "musica" || audioFinal === "mezcla")) {
    audioFinal = "original";
    aplicado.push("sin música");
  }
  if (/(sin audio|quita el audio|mudo|muda|sin sonido|sin voz)/.test(t)) {
    audioFinal = "quitar";
    aplicado.push("sin el audio original");
  } else if (/(voz y m[uú]sica|m[uú]sica de fondo|mezcla)/.test(t)) {
    audioFinal = "mezcla";
    aplicado.push("voz con música de fondo");
  } else if (/(pon m[uú]sica|con m[uú]sica|a[ñn]ade m[uú]sica|solo m[uú]sica)/.test(t)) {
    audioFinal = "musica";
    aplicado.push("solo música");
  }

  const quiereMusica =
    audioFinal === "musica" ||
    audioFinal === "mezcla" ||
    /(pon m[uú]sica|con m[uú]sica|a[ñn]ade m[uú]sica|solo m[uú]sica|m[uú]sica de fondo)/.test(t);

  // Ruido de fondo.
  let limpiarRuido = ruido === "decide" ? true : ruido === "limpiar";
  if (/(limpia|quita el ruido|ruido de fondo|sin ruido)/.test(t)) limpiarRuido = true;
  if (/(deja el ruido|no toques el audio|tal cual)/.test(t)) limpiarRuido = false;

  // Doblaje: se sustituye la voz por una traducción sintética.
  const idiomaEscrito = idiomaEnTexto(texto);
  const pideTraducir = /(traduce|traducir|traducci|doblaje|dobla)/.test(t);
  const doblajeActivo = doblaje === "si" || (pideTraducir && Boolean(idiomaEscrito));
  let idiomaDoblar = idiomaDoblaje === "decide" ? "es" : idiomaDoblaje;
  if (doblajeActivo && idiomaEscrito) idiomaDoblar = idiomaEscrito.id;
  if (doblajeActivo) {
    // Con voz nueva el audio original no entra y el filtro de ruido no pinta nada.
    audioFinal = "doblaje";
    limpiarRuido = false;
    const limpio = aplicado.filter((linea) => !/audio|música/i.test(linea));
    aplicado.length = 0;
    aplicado.push(...limpio, `voz doblada al ${(IDIOMA_POR_ID[idiomaDoblar]?.label || idiomaDoblar).toLowerCase()}`);
    if (quiereMusica) aplicado.push("música por debajo de la voz");
  } else if (limpiarRuido) {
    aplicado.push("audio más limpio");
  }

  // Subtítulos: se queman en el vídeo. Con doblaje van en el idioma de la voz nueva.
  let subs = subtitulos === "si";
  if (/sin subt[ií]tulos/.test(t)) subs = false;
  else if (/subt[ií]tul/.test(t)) subs = true;
  // Idioma de los subtítulos: independiente del doblaje. «video» = el del propio vídeo.
  let idiomaFinal = idioma === "decide" ? "video" : idioma;
  if (doblajeActivo) idiomaFinal = idiomaDoblar;
  else if (subs && idiomaEscrito) idiomaFinal = idiomaEscrito.id;
  const estiloSubFinal = estiloSub === "decide" ? "grandes" : estiloSub;
  const posicionFinal = posicionSub === "decide" ? "abajo" : posicionSub;
  const colorFinal = colorSub === "decide" ? "blanco" : colorSub;
  const fondoFinal = fondoSub === "decide" ? "si" : fondoSub;

  // Formato de salida.
  let formatoFinal = formato === "decide" ? "original" : formato;
  if (/(vertical|tiktok|reels|stories|9:16)/.test(t)) formatoFinal = "vertical";
  else if (/(horizontal|youtube|16:9)/.test(t)) formatoFinal = "horizontal";
  if (formatoFinal === "vertical") aplicado.push("encuadre vertical 9:16");
  if (formatoFinal === "horizontal") aplicado.push("encuadre horizontal 16:9");

  // Qué hacer cuando el navegador no puede leer el audio del archivo.
  const audioIlegibleFinal = audioIlegible === "decide" ? "silencio" : audioIlegible;

  // Música y energía.
  const conMusica = doblajeActivo ? quiereMusica : audioFinal === "musica" || audioFinal === "mezcla";
  const musica = conMusica ? elegirMusica({ texto, tono, ritmo: ritmoFinal, energia }) : null;
  if (musica) aplicado.push(`música ${musica.estilo.toLowerCase()}`);

  if (/(zoom|transici|efecto|filtro|sticker|emoji|animaci)/.test(t)) {
    avisos.push("Los zooms, transiciones y efectos no están disponibles en el montaje automático.");
  }
  if (/(voz en off|narraci|locuci)/.test(t)) {
    avisos.push("La voz en off no se genera: el audio es el de tu vídeo.");
  }
  if (/(corta el principio|corta el final|quita el principio|quita el final)/.test(t)) {
    avisos.push("El corte del principio y del final todavía se hace a mano: aquí solo quitamos silencios.");
  }
  if (doblajeActivo) {
    avisos.push("La voz doblada es sintética, no la tuya, y la boca no queda sincronizada.");
  }

  return {
    audio: audioFinal,
    ritmo: ritmoFinal,
    tono,
    minSilencio,
    objetivo,
    limpiarRuido,
    formato: formatoFinal,
    doblaje: { activo: doblajeActivo, idioma: idiomaDoblar },
    subtitulos: {
      activo: subs,
      idioma: idiomaFinal,
      estilo: estiloSubFinal,
      posicion: posicionFinal,
      color: colorFinal,
      fondo: fondoFinal,
    },
    audioIlegible: audioIlegibleFinal,
    musica,
    aplicado,
    avisos,
  };
}