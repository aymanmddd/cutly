const PALABRAS_POR_LINEA = 5;
const TAMANOS = { grandes: 0.055, discretos: 0.036, palabra: 0.065 };
const COLORES = {
  blanco: { relleno: "#ffffff", borde: "rgba(0,0,0,0.9)" },
  amarillo: { relleno: "#ffe14d", borde: "rgba(0,0,0,0.9)" },
  negro: { relleno: "#111111", borde: "rgba(255,255,255,0.9)" },
};
const ALTURAS = { abajo: 0.86, centro: 0.5, arriba: 0.15 };

// Tipografías del kit de marca: pilas que ya existen en el sistema, sin descargas.
export const FUENTES = {
  manrope: "Manrope, system-ui, sans-serif",
  impacto: 'Impact, "Arial Black", Haettenschweiler, sans-serif',
  clasica: 'Georgia, "Times New Roman", serif',
  tecnica: '"Courier New", Courier, monospace',
};

// Plantillas listas: fijan tamaño, color y forma. La posición la elige la persona.
const PLANTILLAS = ["karaoke", "caja", "minimal", "viral"];
export const esPlantilla = (valor) => PLANTILLAS.includes(valor);

const fuente = (estilo) => FUENTES[estilo.fuente] || FUENTES.manrope;

function luminancia(hex) {
  const limpio = String(hex || "").replace("#", "");
  if (limpio.length !== 6) return 0.2;
  const r = parseInt(limpio.slice(0, 2), 16) / 255;
  const g = parseInt(limpio.slice(2, 4), 16) / 255;
  const b = parseInt(limpio.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Texto legible encima de cualquier color de marca.
const tinta = (hex) => (luminancia(hex) > 0.6 ? "#111111" : "#ffffff");
const bordeDe = (hex) => (luminancia(hex) > 0.6 ? "rgba(0,0,0,0.9)" : "rgba(255,255,255,0.9)");

// Cada trozo se transcribe por separado, así el texto de cada uno cae en su segundo exacto.
// El límite va por duración, no por número de tramos: un WAV largo en una sola petición falla.
const TROZO_OBJETIVO = 18;
const TROZO_MAXIMO = 20;

export function construirTrozos(silences, duration) {
  const total = Math.max(0, Number(duration) || 0);
  if (total <= 0.2) return [];

  // El centro de cada silencio: el mejor sitio para cortar cuando existe.
  const cortes = (silences || [])
    .map((silencio) => (silencio.start + silencio.end) / 2)
    .filter((punto) => punto > 2 && punto < total - 2)
    .sort((a, b) => a - b);

  const trozos = [];
  let inicio = 0;
  while (total - inicio > 0.2) {
    const restante = total - inicio;
    if (restante <= TROZO_OBJETIVO) {
      trozos.push({ start: inicio, end: total });
      break;
    }
    const cuantos = Math.ceil(restante / TROZO_OBJETIVO);
    const ideal = inicio + restante / cuantos;
    // El silencio más cercano al corte ideal, si no pasa del máximo ni deja un trozo minúsculo.
    const cercano = cortes.reduce(
      (mejor, punto) => (Math.abs(punto - ideal) < Math.abs(mejor - ideal) ? punto : mejor),
      ideal,
    );
    const vale = Math.abs(cercano - ideal) <= 4 && cercano > inicio + 4 && cercano - inicio <= TROZO_MAXIMO;
    const fin = vale ? cercano : ideal;
    trozos.push({ start: inicio, end: fin });
    inicio = fin;
  }
  return trozos;
}

// Trozos con su texto → líneas cortas repartidas dentro de cada trozo.
export function construirCues(trozos = []) {
  const cues = [];
  trozos.forEach((trozo) => {
    const limpio = String(trozo.texto || "").replace(/\s+/g, " ").trim();
    if (!limpio || !(trozo.end > trozo.start)) return;

    const palabras = limpio.split(" ");
    const lineas = [];
    for (let i = 0; i < palabras.length; i += PALABRAS_POR_LINEA) {
      lineas.push(palabras.slice(i, i + PALABRAS_POR_LINEA).join(" "));
    }

    const totalLetras = lineas.reduce((suma, linea) => suma + linea.length, 0) || 1;
    const duracion = Math.max(0.6, trozo.end - trozo.start);
    let cursor = trozo.start;

    lineas.forEach((linea, indice) => {
      const parte = (linea.length / totalLetras) * duracion;
      const fin = indice === lineas.length - 1 ? trozo.end : Math.min(trozo.end, cursor + parte);
      cues.push({ start: cursor, end: Math.max(cursor + 0.4, fin), texto: linea });
      cursor = fin;
    });
  });
  return cues;
}

// Reparte una traducción completa entre los trozos, en proporción a lo que decía cada uno.
export function repartirTraduccion(trozos = [], textoTraducido = "") {
  const palabras = String(textoTraducido).split(/\s+/).filter(Boolean);
  if (!palabras.length) return trozos;
  const totalLetras = trozos.reduce((suma, trozo) => suma + (trozo.texto || "").length, 0) || 1;

  let cursor = 0;
  return trozos.map((trozo, indice) => {
    const resto = palabras.length - cursor;
    const cantidad =
      indice === trozos.length - 1
        ? resto
        : Math.max(1, Math.round((palabras.length * (trozo.texto || "").length) / totalLetras));
    const parte = palabras.slice(cursor, cursor + Math.min(cantidad, resto)).join(" ");
    cursor += cantidad;
    return { ...trozo, texto: parte };
  });
}

function envolver(pincel, texto, anchoMaximo) {
  const palabras = String(texto).split(" ");
  const lineas = [];
  let actual = "";
  palabras.forEach((palabra) => {
    const prueba = actual ? `${actual} ${palabra}` : palabra;
    if (actual && pincel.measureText(prueba).width > anchoMaximo) {
      lineas.push(actual);
      actual = palabra;
    } else {
      actual = prueba;
    }
  });
  if (actual) lineas.push(actual);
  return lineas;
}

// Las mismas palabras, pero agrupadas por índices: el karaoke necesita saber cuál suena.
function agrupar(pincel, palabras, anchoMaximo) {
  const lineas = [];
  let actual = [];
  palabras.forEach((_, indice) => {
    const prueba = [...actual, indice].map((i) => palabras[i]).join(" ");
    if (actual.length && pincel.measureText(prueba).width > anchoMaximo) {
      lineas.push(actual);
      actual = [indice];
    } else {
      actual = [...actual, indice];
    }
  });
  if (actual.length) lineas.push(actual);
  return lineas;
}

function rectRedondo(pincel, x, y, ancho, alto, radio) {
  pincel.beginPath();
  pincel.moveTo(x + radio, y);
  pincel.arcTo(x + ancho, y, x + ancho, y + alto, radio);
  pincel.arcTo(x + ancho, y + alto, x, y + alto, radio);
  pincel.arcTo(x, y + alto, x, y, radio);
  pincel.arcTo(x, y, x + ancho, y, radio);
  pincel.closePath();
}

function altoDeLinea(tamano) {
  return tamano * 1.28;
}

// Karaoke: se lee palabra a palabra y la que suena va en el color de la marca.
function karaoke(pincel, cue, tiempo, ancho, alto, estilo) {
  const acento = estilo.colorMarca || "#ffe14d";
  const tamano = Math.round(ancho * 0.058);
  const familia = fuente(estilo);
  const palabras = String(cue.texto || "").split(" ").filter(Boolean);
  if (!palabras.length) return;

  pincel.font = `800 ${tamano}px ${familia}`;
  pincel.textAlign = "left";
  pincel.textBaseline = "middle";
  pincel.lineJoin = "round";

  const avance = Math.min(0.999, Math.max(0, (tiempo - cue.start) / Math.max(0.25, cue.end - cue.start)));
  const activa = Math.min(palabras.length - 1, Math.floor(avance * palabras.length));

  const lineas = agrupar(pincel, palabras, ancho * 0.84);
  const altoLinea = altoDeLinea(tamano);
  const bloque = lineas.length * altoLinea;
  const centroY = alto * (ALTURAS[estilo.posicion] || ALTURAS.abajo);
  const primera = centroY - bloque / 2 + altoLinea / 2;
  const espacio = pincel.measureText(" ").width;

  lineas.forEach((indices, fila) => {
    const texto = indices.map((i) => palabras[i]).join(" ");
    let x = (ancho - pincel.measureText(texto).width) / 2;
    const y = primera + fila * altoLinea;
    indices.forEach((i) => {
      const palabra = palabras[i];
      pincel.lineWidth = Math.max(4, tamano * 0.16);
      pincel.strokeStyle = "rgba(0,0,0,0.85)";
      pincel.strokeText(palabra, x, y);
      pincel.fillStyle = i === activa ? acento : "#ffffff";
      pincel.fillText(palabra, x, y);
      x += pincel.measureText(palabra).width + espacio;
    });
  });
}

// Caja sólida: el texto va dentro de un bloque del color de la marca.
function caja(pincel, cue, tiempo, ancho, alto, estilo) {
  const fondo = estilo.colorMarca || "#141210";
  const tamano = Math.round(ancho * 0.05);
  const familia = fuente(estilo);

  pincel.font = `800 ${tamano}px ${familia}`;
  pincel.textAlign = "center";
  pincel.textBaseline = "middle";
  const lineas = envolver(pincel, cue.texto, ancho * 0.8);
  const altoLinea = altoDeLinea(tamano);
  const bloque = lineas.length * altoLinea;
  const centroY = alto * (ALTURAS[estilo.posicion] || ALTURAS.abajo);
  const primera = centroY - bloque / 2 + altoLinea / 2;

  let anchoMax = 0;
  lineas.forEach((linea) => {
    anchoMax = Math.max(anchoMax, pincel.measureText(linea).width);
  });
  const relleno = tamano * 0.55;
  const x = (ancho - anchoMax) / 2 - relleno;
  const y = primera - altoLinea / 2 - relleno * 0.55;
  const anchoCaja = anchoMax + relleno * 2;
  const altoCaja = bloque + relleno * 1.1;

  pincel.fillStyle = fondo;
  rectRedondo(pincel, x, y, anchoCaja, altoCaja, Math.min(altoCaja / 2, tamano * 0.3));
  pincel.fill();

  pincel.fillStyle = tinta(fondo);
  lineas.forEach((linea, indice) => pincel.fillText(linea, ancho / 2, primera + indice * altoLinea));
}

// Minimalista: texto pequeño, sin caja y con una sombra suave.
function minimal(pincel, cue, tiempo, ancho, alto, estilo) {
  const tamano = Math.round(ancho * 0.036);
  const familia = fuente(estilo);

  pincel.font = `600 ${tamano}px ${familia}`;
  pincel.textAlign = "center";
  pincel.textBaseline = "middle";
  const lineas = envolver(pincel, cue.texto, ancho * 0.8);
  const altoLinea = altoDeLinea(tamano);
  const bloque = lineas.length * altoLinea;
  const centroY = alto * (ALTURAS[estilo.posicion] || ALTURAS.abajo);
  const primera = centroY - bloque / 2 + altoLinea / 2;

  pincel.shadowColor = "rgba(0,0,0,0.65)";
  pincel.shadowBlur = tamano * 0.45;
  pincel.fillStyle = "#ffffff";
  lineas.forEach((linea, indice) => pincel.fillText(linea, ancho / 2, primera + indice * altoLinea));
  pincel.shadowBlur = 0;
  pincel.shadowColor = "transparent";
}

// Viral: mayúsculas, muy grande y con borde negro grueso.
function viral(pincel, cue, tiempo, ancho, alto, estilo) {
  const tamano = Math.round(ancho * 0.062);
  const familia = fuente(estilo);
  const texto = String(cue.texto || "").toUpperCase();

  pincel.font = `900 ${tamano}px ${familia}`;
  pincel.textAlign = "center";
  pincel.textBaseline = "middle";
  pincel.lineJoin = "round";
  const lineas = envolver(pincel, texto, ancho * 0.86);
  const altoLinea = altoDeLinea(tamano);
  const bloque = lineas.length * altoLinea;
  const centroY = alto * (ALTURAS[estilo.posicion] || ALTURAS.abajo);
  const primera = centroY - bloque / 2 + altoLinea / 2;

  pincel.lineWidth = Math.max(6, tamano * 0.2);
  pincel.strokeStyle = "rgba(0,0,0,0.92)";
  lineas.forEach((linea, indice) => pincel.strokeText(linea, ancho / 2, primera + indice * altoLinea));

  pincel.fillStyle = "#ffffff";
  lineas.forEach((linea, indice) => pincel.fillText(linea, ancho / 2, primera + indice * altoLinea));
}

export function dibujarCue(pincel, cue, tiempo, ancho, alto, estilo = {}) {
  if (!cue) return;

  if (esPlantilla(estilo.plantilla)) {
    const plantilla = estilo.plantilla;
    if (plantilla === "karaoke") karaoke(pincel, cue, tiempo, ancho, alto, estilo);
    else if (plantilla === "caja") caja(pincel, cue, tiempo, ancho, alto, estilo);
    else if (plantilla === "minimal") minimal(pincel, cue, tiempo, ancho, alto, estilo);
    else viral(pincel, cue, tiempo, ancho, alto, estilo);
    return;
  }

  const modo = estilo.modo || "grandes";
  const marca = estilo.colorMarca || "";
  const colores =
    estilo.color === "marca" && marca
      ? { relleno: marca, borde: bordeDe(marca) }
      : COLORES[estilo.color] || COLORES.blanco;
  const tamano = Math.round(ancho * (TAMANOS[modo] || TAMANOS.grandes));

  let texto = cue.texto;
  if (modo === "palabra") {
    const palabras = cue.texto.split(" ");
    const avance = Math.min(0.999, Math.max(0, (tiempo - cue.start) / Math.max(0.25, cue.end - cue.start)));
    texto = palabras[Math.floor(avance * palabras.length)] || palabras[palabras.length - 1];
  }

  pincel.font = `800 ${tamano}px ${fuente(estilo)}`;
  pincel.textAlign = "center";
  pincel.textBaseline = "middle";
  pincel.lineJoin = "round";

  const lineas = envolver(pincel, texto, ancho * 0.84);
  const altoLinea = altoDeLinea(tamano);
  const bloque = lineas.length * altoLinea;
  const centroY = alto * (ALTURAS[estilo.posicion] || ALTURAS.abajo);
  const primera = centroY - bloque / 2 + altoLinea / 2;

  if (estilo.fondo !== "no") {
    let anchoMax = 0;
    lineas.forEach((linea) => {
      anchoMax = Math.max(anchoMax, pincel.measureText(linea).width);
    });
    const relleno = tamano * 0.42;
    const x = (ancho - anchoMax) / 2 - relleno;
    const y = primera - altoLinea / 2 - relleno * 0.5;
    const anchoCaja = anchoMax + relleno * 2;
    const altoCaja = bloque + relleno;
    pincel.fillStyle = "rgba(0,0,0,0.55)";
    rectRedondo(pincel, x, y, anchoCaja, altoCaja, Math.min(altoCaja / 2, tamano * 0.45));
    pincel.fill();
  }

  lineas.forEach((linea, indice) => {
    const y = primera + indice * altoLinea;
    if (estilo.fondo === "no") {
      pincel.lineWidth = Math.max(4, tamano * 0.18);
      pincel.strokeStyle = colores.borde;
      pincel.strokeText(linea, ancho / 2, y);
    }
    pincel.fillStyle = colores.relleno;
    pincel.fillText(linea, ancho / 2, y);
  });
}

// Una sola familia para todo el logo: la C es la letra «C» de esa misma fuente.
const FAMILIA_LOGO = '"Instrument Serif", Georgia, serif';
const ALTO_MAYUSCULA = 0.7;

function fuenteLogo(lado) {
  return `400 ${Math.round(lado / ALTO_MAYUSCULA)}px ${FAMILIA_LOGO}`;
}

// La C como letra, con la cuña naranja dentro de su hueco.
function dibujarLetraC(pincel, x, yTop, lado, color, cuna) {
  if (pincel.save) pincel.save();
  if ("letterSpacing" in pincel) pincel.letterSpacing = "0px";
  pincel.font = fuenteLogo(lado);
  pincel.textAlign = "left";
  pincel.textBaseline = "alphabetic";
  pincel.fillStyle = color;
  pincel.fillText("C", x, yTop + lado);

  const ancho = pincel.measureText("C").width;
  const altoCuna = lado * 0.5;
  const centroX = x + ancho * 0.52;
  const centroY = yTop + lado * 0.5;
  pincel.fillStyle = cuna;
  pincel.beginPath();
  pincel.moveTo(centroX, centroY - altoCuna / 2);
  pincel.lineTo(centroX, centroY + altoCuna / 2);
  pincel.lineTo(centroX + altoCuna * 0.55, centroY);
  pincel.closePath();
  pincel.fill();
  if (pincel.restore) pincel.restore();
}

// Marca de agua de Cutly: la C blanca con la cuña naranja y «utly» al lado, abajo a la
// derecha y por debajo de la banda de subtítulos. Solo en el vídeo gratis.
export function dibujarMarcaAgua(pincel, ancho, alto) {
  const lado = Math.max(26, Math.round(alto * 0.026));
  const texto = "UTLY";
  const relleno = lado * 0.28;

  if (pincel.save) pincel.save();
  if ("letterSpacing" in pincel) pincel.letterSpacing = "0px";
  pincel.font = fuenteLogo(lado);
  pincel.textAlign = "left";
  pincel.textBaseline = "alphabetic";
  const anchoC = pincel.measureText("C").width;

  pincel.font = fuenteLogo(lado * 0.5);
  if ("letterSpacing" in pincel) pincel.letterSpacing = "-0.02em";
  const anchoTexto = pincel.measureText(texto).width;

  const xTexto = relleno + anchoC + lado * 0.1;
  const anchoCaja = xTexto + anchoTexto + relleno;
  const altoCaja = lado + relleno * 1.4;
  const margen = Math.round(Math.min(ancho, alto) * 0.018);
  const x = ancho - margen - anchoCaja;
  const y = alto - margen - altoCaja;

  pincel.globalAlpha = 0.9;
  pincel.fillStyle = "rgba(20,18,16,0.55)";
  rectRedondo(pincel, x, y, anchoCaja, altoCaja, altoCaja / 2);
  pincel.fill();

  const yC = y + (altoCaja - lado) / 2;
  dibujarLetraC(pincel, x + relleno, yC, lado, "#f7f1e9", "#df4b26");

  // La palabra apoya en la base de la C: misma línea, misma familia.
  pincel.font = fuenteLogo(lado * 0.5);
  if ("letterSpacing" in pincel) pincel.letterSpacing = "-0.02em";
  pincel.fillStyle = "#f7f1e9";
  pincel.fillText(texto, x + xTexto, yC + lado);
  pincel.globalAlpha = 1;
  if (pincel.restore) pincel.restore();
}

// El logo del kit de marca, en la esquina elegida, en todos los fotogramas.
export function dibujarLogo(pincel, logo, ancho, alto, posicion = "arriba-derecha") {
  const anchoReal = logo?.naturalWidth || logo?.width || 0;
  const altoReal = logo?.naturalHeight || logo?.height || 0;
  if (!anchoReal || !altoReal) return;

  const anchoLogo = Math.round(ancho * 0.13);
  const altoLogo = Math.round((altoReal / anchoReal) * anchoLogo);
  const margen = Math.round(ancho * 0.05);
  const x = String(posicion).includes("derecha") ? ancho - margen - anchoLogo : margen;
  const y = String(posicion).includes("abajo") ? alto - margen - altoLogo : margen;
  pincel.drawImage(logo, x, y, anchoLogo, altoLogo);
}