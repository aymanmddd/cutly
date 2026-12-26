import { MIN_POR_DEFECTO } from "@/lib/videoAnalysis";
import { elegirMusica } from "@/lib/music";
import { esPlantilla } from "@/lib/subtitles";
import { IDIOMA_POR_ID, idiomaEnTexto } from "@/lib/languages";

const MINIMOS = { rapido: 0.3, normal: MIN_POR_DEFECTO, tranquilo: 0.8 };

const CORTAR_MAS =
  /(corta(r)? m[aá]s|m[aá]s r[aá]pido|m[aá]s cortes|sin pausas|agresiv|recorta(r)? m[aá]s|tik ?tok)/;
const CORTAR_MENOS =
  /(deja(r)? respirar|menos cortes|m[aá]s lento|tranquil|despacio|sin prisa|m[aá]s aire)/;
const VAGO =
  /^(que (quede|salga) (bien|bonito|chulo|guay)|hazlo (bien|bonito|chulo|guay)|mej[oó]ralo|arr[eé]glalo|como quieras|lo que sea|no s[eé]|no tengo claro|no me convence|dale un toque)([.,! ]*)$/;

const ETIQUETA_SUB = { grandes: "grandes", discretos: "discretos", palabra: "palabra a palabra" };
const ETIQUETA_POS = { abajo: "abajo", centro: "en el centro", arriba: "arriba" };
const ETIQUETA_COLOR = {
  blanco: "en blanco",
  amarillo: "en amarillo",
  negro: "en negro",
  marca: "en el color de tu marca",
};
const ETIQUETA_PLANTILLA = {
  karaoke: "karaoke palabra a palabra",
  caja: "caja sólida",
  minimal: "minimalista",
  viral: "viral con borde",
};

const lista = (valor) => (Array.isArray(valor) ? valor : []);
const seg = (valor) => `${String(valor).replace(".", ",")} s`;

// Traduce el cuestionario (y lo que escribe la persona) en órdenes concretas para el montaje.
// El texto manda sobre las respuestas, y lo que no se puede hacer sale en `avisos`.
// Si el texto es ambiguo, `aclaracion` trae la pregunta exacta que hay que hacer antes de montar.
export function interpretarPrompt(estilo = {}, opciones = {}) {
  // El audio elegido no depende de la transcripción: solo un audio ilegible cambia el plan.
  const audioLegible = opciones.audioLegible !== false;
  // El kit de marca (logo, color y fuente) se aplica solo, sin preguntar cada vez.
  const marca = opciones.marca || null;
  const {
    texto = "",
    audio = "decide",
    ruido = "decide",
    corteVoz = "decide",
    doblaje = "decide",
    idiomaDoblaje = "decide",
    subtitulos = "decide",
    idioma = "decide",
    plantillaSub = "libre",
    estiloSub = "decide",
    posicionSub = "decide",
    colorSub = "decide",
    fondoSub = "decide",
    formato = "decide",
    duracion = "decide",
    energia = "decide",
    ritmo = "normal",
    tono = "cercano",
    arreglos = [],
    cuantoCortar = "decide",
    estiloVisual = "decide",
    extras = [],
    aclaracion = "",
  } = estilo;

  const t = (texto || "").toLowerCase().trim();
  const tieneArreglo = (id) => lista(arreglos).includes(id);
  const tieneExtra = (id) => lista(extras).includes(id);

  const aplicado = [];
  const avisos = [];

  // ---- Qué se corta ----
  let sinCortes = false;
  let recortarExtremos = tieneArreglo("extremos");
  let ritmoFinal = ritmo;
  let minSilencio = MINIMOS[ritmo] ?? MIN_POR_DEFECTO;

  if (tieneArreglo("silencios")) {
    minSilencio = Math.min(minSilencio, 0.45);
    avisos.push(
      "Las muletillas solo se van cuando van entre pausas: las que están pegadas a la voz se quedan.",
    );
  }
  if (tieneArreglo("tiktok")) {
    ritmoFinal = "rapido";
    minSilencio = 0.25;
    aplicado.push("cortes rápidos tipo TikTok");
  } else if (tieneArreglo("pausas")) {
    minSilencio = 0.7;
  }

  if (cuantoCortar === "nada") {
    sinCortes = true;
  } else if (cuantoCortar === "poco") {
    ritmoFinal = "tranquilo";
    minSilencio = Math.max(minSilencio, 0.85);
  } else if (cuantoCortar === "agresivo") {
    ritmoFinal = "rapido";
    minSilencio = 0.22;
  }

  // Duración: fuera todo el silencio posible o un objetivo concreto.
  let objetivo = null;
  if (duracion === "todo") {
    sinCortes = false;
    minSilencio = Math.min(minSilencio, 0.22);
    aplicado.push("todo el silencio fuera");
  } else if (duracion !== "decide" && Number(duracion) > 0) {
    objetivo = Number(duracion);
  }

  // «Dejar el vídeo tal cual» es lo más explícito de todo el cuestionario.
  if (tieneArreglo("tal_cual")) sinCortes = true;

  // Lo escrito manda sobre las respuestas, salvo que venga de resolver una aclaración.
  const pidioCortar = CORTAR_MAS.test(t);
  const pidioAire = CORTAR_MENOS.test(t);
  if (!aclaracion && pidioCortar && !pidioAire) {
    ritmoFinal = "rapido";
    minSilencio = 0.25;
    sinCortes = false;
    aplicado.push("cortes más agresivos");
  } else if (!aclaracion && pidioAire && !pidioCortar) {
    ritmoFinal = "tranquilo";
    minSilencio = 0.85;
    sinCortes = false;
    aplicado.push("más aire entre frases");
  }
  if (/(corta el principio|corta el final|quita el principio|quita el final|recorta el principio|recorta el final)/.test(t)) {
    recortarExtremos = true;
    sinCortes = false;
    aplicado.push("recorte del principio y del final");
  }

  // La respuesta a la aclaración resuelve el empate y manda.
  if (aclaracion === "rapido") {
    ritmoFinal = "rapido";
    minSilencio = 0.25;
    sinCortes = false;
    aplicado.push("cortes más agresivos");
  } else if (aclaracion === "tranquilo") {
    ritmoFinal = "tranquilo";
    minSilencio = 0.85;
    sinCortes = false;
    aplicado.push("más aire entre frases");
  } else if (aclaracion === "silencios") {
    sinCortes = false;
  } else if (aclaracion === "nada") {
    sinCortes = true;
  } else if (aclaracion === "audio") {
    sinCortes = true;
  }

  // ---- Audio ----
  let audioFinal = audio === "decide" ? "original" : audio;
  let limpiarRuido = ruido === "decide" ? true : ruido === "limpiar";
  if (tieneArreglo("tal_cual") || aclaracion === "audio") {
    audioFinal = "original";
    limpiarRuido = true;
  }
  if (/(sin m[uú]sica|quita la m[uú]sica|nada de m[uú]sica)/.test(t) && (audioFinal === "musica" || audioFinal === "mezcla")) {
    audioFinal = "original";
    aplicado.push("sin música");
  }
  // El texto manda, pero pedir música no quita la voz: solo «solo música» o «sin voz» la quitan.
  const pideSinAudio = /(sin audio|quita el audio|quita la voz|mudo|muda|sin sonido)/.test(t);
  const hablaDeTramos =
    /(tramos? sin voz|donde no se o[ií]ga|cuando no se o[ií]ga|cuando hable|no se oiga voz)/.test(t);
  const pideSoloMusica = !hablaDeTramos && /(solo m[uú]sica|sin voz)/.test(t);
  const pideMezcla =
    /(voz y m[uú]sica|m[uú]sica de fondo|mezcla|con m[uú]sica|pon m[uú]sica|a[ñn]ade m[uú]sica)/.test(t);

  if (pideSinAudio) {
    audioFinal = "quitar";
    aplicado.push("sin el audio original");
  } else if (pideSoloMusica) {
    audioFinal = "musica";
    aplicado.push("solo música");
  } else if (pideMezcla && audioFinal !== "quitar") {
    audioFinal = "mezcla";
    aplicado.push("voz con música de fondo");
  }
  if (/(limpia|quita el ruido|ruido de fondo|sin ruido)/.test(t)) limpiarRuido = true;
  if (/(deja el ruido|no toques el audio)/.test(t)) limpiarRuido = false;

  const quiereMusica =
    audioFinal === "musica" ||
    audioFinal === "mezcla" ||
    /(pon m[uú]sica|con m[uú]sica|a[ñn]ade m[uú]sica|solo m[uú]sica|m[uú]sica de fondo)/.test(t);

  // Doblaje: se sustituye la voz por una traducción sintética.
  const idiomaEscrito = idiomaEnTexto(texto);
  const pideTraducir = /(traduce|traducir|traducci|doblaje|dobla)/.test(t);
  let doblajeActivo = doblaje === "si" || (pideTraducir && Boolean(idiomaEscrito));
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

  // Sin audio legible no hay voz que meter ni voz que doblar: solo aquí cambia la opción elegida,
  // y se dice claro. «Mantener la voz» sigue dando el vídeo tal cual, sin recomprimir.
  if (!audioLegible) {
    doblajeActivo = false;
    limpiarRuido = false;
    if (audioFinal === "mezcla" || audioFinal === "doblaje") {
      audioFinal = "musica";
      const limpio = aplicado.filter((linea) => !/(audio|música|voz doblada)/i.test(linea));
      aplicado.length = 0;
      aplicado.push(...limpio, "solo música");
      avisos.push("Este vídeo no se deja leer el audio: sale con música en vez de tu voz.");
    }
  }

  // ---- Subtítulos ----
  let subs = subtitulos === "si";
  if (/sin subt[ií]tulos/.test(t)) subs = false;
  else if (/subt[ií]tul/.test(t)) subs = true;
  // Idioma de los subtítulos: independiente del doblaje. «video» = el del propio vídeo.
  let idiomaFinal = idioma === "decide" ? "video" : idioma;
  if (doblajeActivo) idiomaFinal = idiomaDoblar;
  else if (subs && idiomaEscrito) idiomaFinal = idiomaEscrito.id;

  const quiereTextoGrande = tieneExtra("texto");
  const estiloSubFinal =
    estiloSub === "decide"
      ? quiereTextoGrande || estiloVisual !== "profesional"
        ? "grandes"
        : "discretos"
      : estiloSub;
  const posicionFinal = posicionSub === "decide" ? (quiereTextoGrande ? "centro" : "abajo") : posicionSub;
  // La plantilla, si hay una, fija tamaño, color y forma: los controles sueltos no se usan.
  const plantillaFinal = esPlantilla(plantillaSub) ? plantillaSub : null;
  const colorFinal = colorSub === "decide" ? (marca?.color ? "marca" : "blanco") : colorSub;
  const fondoFinal = fondoSub === "decide" ? "si" : fondoSub;

  // ---- Formato ----
  let formatoFinal = formato === "decide" ? "original" : formato;
  if (/(vertical|tiktok|reels|stories|9:16)/.test(t)) formatoFinal = "vertical";
  else if (/(horizontal|youtube|16:9)/.test(t)) formatoFinal = "horizontal";
  if (formatoFinal === "vertical") aplicado.push("encuadre vertical 9:16");
  if (formatoFinal === "horizontal") aplicado.push("encuadre horizontal 16:9");

  // Cortar por silencio puro o solo donde no se oye voz (aguanta el ruido de fondo).
  let corteVozFinal = corteVoz === "decide" ? "silencio" : corteVoz;
  if (/(no se oiga|cuando hable|solo cuando habl|tramos sin voz|sin voz de fondo)/.test(t)) {
    corteVozFinal = "voz";
  } else if (/por silencio/.test(t)) {
    corteVozFinal = "silencio";
  }
  if (corteVozFinal === "voz") aplicado.push("cortes solo donde no hay voz");

  // ---- Estilo visual y extras ----
  let tonoFinal = tono;
  if (estiloVisual === "divertido") tonoFinal = "divertido";
  else if (estiloVisual === "profesional" || estiloVisual === "dramatico") tonoFinal = "profesional";

  const zoom = tieneExtra("zoom") && estiloVisual !== "natural";
  const transiciones = tieneExtra("trans") && estiloVisual !== "natural";
  const textoGrande = quiereTextoGrande && subs;
  if (quiereTextoGrande && !subs) {
    avisos.push(
      "El texto grande en pantalla se hace con los subtítulos y no los has pedido: esta versión sale sin texto.",
    );
  }

  // ---- Música ----
  const conMusica = doblajeActivo ? quiereMusica : audioFinal === "musica" || audioFinal === "mezcla";
  const musica = conMusica ? elegirMusica({ texto, tono: tonoFinal, ritmo: ritmoFinal, energia }) : null;
  if (musica) aplicado.push(`música ${musica.estilo.toLowerCase()}`);

  if (/(filtro|sticker|emoji|animaci)/.test(t)) {
    avisos.push("Los filtros, stickers y animaciones no entran en el montaje automático.");
  }
  if (/(voz en off|narraci|locuci)/.test(t)) {
    avisos.push("La voz en off no se genera: el audio es el de tu vídeo.");
  }
  if (doblajeActivo) {
    avisos.push("La voz doblada es sintética, no la tuya, y la boca no queda sincronizada.");
  }

  // ---- Resumen en palabras claras, lo que se le enseña antes de montar ----
  const idiomaTexto = (id) =>
    id === "video" ? "el idioma del vídeo" : IDIOMA_POR_ID[id]?.label || id;

  const resumen = [];
  if (doblajeActivo) {
    resumen.push("Sin cortes de silencio: la voz nueva lleva su propio ritmo");
  } else if (sinCortes) {
    resumen.push("No corto nada: el vídeo va como está");
  } else {
    resumen.push(
      corteVozFinal === "voz"
        ? `Corto solo donde no se oye voz (${seg(minSilencio)} o más)`
        : `Quito los silencios de más de ${seg(minSilencio)}`,
    );
    if (recortarExtremos) resumen.push("Recorto el principio y el final");
  }

  if (doblajeActivo) {
    resumen.push(
      `Voz doblada al ${(IDIOMA_POR_ID[idiomaDoblar]?.label || idiomaDoblar).toLowerCase()}${
        quiereMusica ? ", con música por debajo" : ""
      }`,
    );
  } else if (audioFinal === "original") {
    resumen.push(limpiarRuido ? "Tu voz, con el fondo más limpio" : "Tu voz original, tal cual");
  } else if (audioFinal === "mezcla") {
    resumen.push("Tu voz con música de fondo por debajo");
  } else if (audioFinal === "musica") {
    resumen.push("Solo música, sin tu voz");
  } else {
    resumen.push("Sin audio");
  }

  if (subs) {
    resumen.push(
      plantillaFinal
        ? `Subtítulos en ${idiomaTexto(idiomaFinal)}: plantilla ${ETIQUETA_PLANTILLA[plantillaFinal]}, ${ETIQUETA_POS[posicionFinal]}`
        : `Subtítulos en ${idiomaTexto(idiomaFinal)}: ${ETIQUETA_SUB[estiloSubFinal]}, ${
            ETIQUETA_POS[posicionFinal]
          }, ${ETIQUETA_COLOR[colorFinal]}${fondoFinal === "si" ? " con fondo" : " sin fondo"}`,
    );
  } else {
    resumen.push("Sin subtítulos");
  }

  if (musica) resumen.push(`Música ${musica.estilo.toLowerCase()} a ${musica.bpm} ppm`);
  if (formatoFinal === "vertical") resumen.push("Encuadre vertical 9:16");
  else if (formatoFinal === "horizontal") resumen.push("Encuadre horizontal 16:9");
  else resumen.push("El encuadre del original");
  if (zoom) resumen.push("Zoom suave en los cortes");
  if (transiciones) resumen.push("Transiciones suaves entre cortes");
  if (textoGrande) resumen.push("Texto grande en pantalla");

  // El kit de marca se dice solo cuando de verdad cambia algo de esta versión:
  // minimalista y viral van en blanco y negro, así que el color no entra.
  const usaColorMarca = Boolean(marca?.color) && subs && !["minimal", "viral"].includes(plantillaFinal);
  if (marca?.logo_file_uri) resumen.push("Tu logo en la esquina que elegiste");
  if (usaColorMarca) resumen.push("Tus colores y tu tipografía de marca");

  // ---- ¿Hay que preguntar antes de tocar nada? ----
  let aclaracionPendiente = null;
  if (!aclaracion) {
    if (pidioCortar && pidioAire) {
      aclaracionPendiente = {
        campo: "ritmo",
        pregunta: "No sé si quieres cortar más o dejar respirar. ¿Cuál de las dos?",
        opciones: [
          { id: "rapido", label: "Cortar más" },
          { id: "tranquilo", label: "Dejar respirar" },
        ],
      };
    } else if (t && VAGO.test(t)) {
      aclaracionPendiente = {
        campo: "prioridad",
        pregunta: `Con «${texto.trim()}» no me queda claro qué toco. ¿Qué miro primero?`,
        opciones: [
          { id: "silencios", label: "Quitar silencios" },
          { id: "audio", label: "Solo mejorar el audio" },
          { id: "nada", label: "No tocar nada" },
        ],
      };
    }
  }

  return {
    audio: audioFinal,
    ritmo: ritmoFinal,
    tono: tonoFinal,
    minSilencio,
    objetivo,
    limpiarRuido,
    formato: formatoFinal,
    doblaje: { activo: doblajeActivo, idioma: idiomaDoblar },
    subtitulos: {
      activo: subs,
      idioma: idiomaFinal,
      plantilla: plantillaFinal,
      estilo: estiloSubFinal,
      posicion: posicionFinal,
      color: colorFinal,
      fondo: fondoFinal,
    },
    corteVoz: corteVozFinal,
    musica,
    sinCortes,
    recortarExtremos: sinCortes ? false : recortarExtremos,
    zoom,
    transiciones,
    textoGrande,
    resumen,
    aclaracion: aclaracionPendiente,
    aplicado,
    avisos,
  };
}