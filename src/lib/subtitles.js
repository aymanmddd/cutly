const PALABRAS_POR_LINEA = 5;
const TAMANOS = { grandes: 0.055, discretos: 0.036, palabra: 0.065 };
const COLORES = {
  blanco: { relleno: "#ffffff", borde: "rgba(0,0,0,0.9)" },
  amarillo: { relleno: "#ffe14d", borde: "rgba(0,0,0,0.9)" },
  negro: { relleno: "#111111", borde: "rgba(255,255,255,0.9)" },
};
const ALTURAS = { abajo: 0.86, centro: 0.5, arriba: 0.15 };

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

export function dibujarCue(pincel, cue, tiempo, ancho, alto, estilo = {}) {
  if (!cue) return;

  const modo = estilo.modo || "grandes";
  const colores = COLORES[estilo.color] || COLORES.blanco;
  const tamano = Math.round(ancho * (TAMANOS[modo] || TAMANOS.grandes));

  let texto = cue.texto;
  if (modo === "palabra") {
    const palabras = cue.texto.split(" ");
    const avance = Math.min(0.999, Math.max(0, (tiempo - cue.start) / Math.max(0.25, cue.end - cue.start)));
    texto = palabras[Math.floor(avance * palabras.length)] || palabras[palabras.length - 1];
  }

  pincel.font = `800 ${tamano}px Manrope, system-ui, sans-serif`;
  pincel.textAlign = "center";
  pincel.textBaseline = "middle";
  pincel.lineJoin = "round";

  const lineas = envolver(pincel, texto, ancho * 0.84);
  const altoLinea = tamano * 1.28;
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
    const w = anchoMax + relleno * 2;
    const h = bloque + relleno;
    const radio = Math.min(h / 2, tamano * 0.45);
    pincel.fillStyle = "rgba(0,0,0,0.55)";
    pincel.beginPath();
    pincel.moveTo(x + radio, y);
    pincel.arcTo(x + w, y, x + w, y + h, radio);
    pincel.arcTo(x + w, y + h, x, y + h, radio);
    pincel.arcTo(x, y + h, x, y, radio);
    pincel.arcTo(x, y, x + w, y, radio);
    pincel.closePath();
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