const PALABRAS_POR_LINEA = 6;

// Los subtítulos se reparten por los tramos donde suena la voz, que ya conocemos
// del análisis del audio: así cada línea cae cerca de donde se habla.
function tramosDeHabla(silences, duration) {
  const cortes = [...(silences || [])].sort((a, b) => a.start - b.start);
  const tramos = [];
  let cursor = 0;
  cortes.forEach((corte) => {
    if (corte.start - cursor > 0.08) tramos.push({ start: cursor, end: Math.min(corte.start, duration) });
    cursor = Math.max(cursor, corte.end);
  });
  if (duration - cursor > 0.08) tramos.push({ start: cursor, end: duration });
  return tramos.length ? tramos : [{ start: 0, end: duration }];
}

export function construirCues(texto, duration, silences = []) {
  const limpio = String(texto || "").replace(/\s+/g, " ").trim();
  if (!limpio || !(duration > 0)) return [];

  const palabras = limpio.split(" ");
  const lineas = [];
  for (let i = 0; i < palabras.length; i += PALABRAS_POR_LINEA) {
    lineas.push(palabras.slice(i, i + PALABRAS_POR_LINEA).join(" "));
  }

  const tramos = tramosDeHabla(silences, duration);
  const totalHabla = tramos.reduce((suma, tramo) => suma + (tramo.end - tramo.start), 0);
  const totalLetras = lineas.reduce((suma, linea) => suma + linea.length, 0) || 1;
  if (totalHabla < 0.2) return [];

  const cues = [];
  let indice = 0;
  let posicion = tramos[0].start;

  lineas.forEach((linea) => {
    let restante = (linea.length / totalLetras) * totalHabla;
    while (restante > 0.08 && indice < tramos.length) {
      const tramo = tramos[indice];
      if (posicion < tramo.start) posicion = tramo.start;
      const disponible = tramo.end - posicion;
      if (disponible <= 0.08) {
        indice += 1;
        posicion = tramos[indice]?.start ?? posicion;
        continue;
      }
      const usar = Math.min(restante, disponible);
      cues.push({ start: posicion, end: posicion + usar, texto: linea });
      posicion += usar;
      restante -= usar;
      if (posicion >= tramo.end - 0.05) {
        indice += 1;
        posicion = tramos[indice]?.start ?? posicion;
      }
    }
  });

  return cues;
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

export function dibujarCue(pincel, cue, tiempo, ancho, alto, estilo = "grandes") {
  if (!cue) return;

  let texto = cue.texto;
  if (estilo === "palabra") {
    const palabras = cue.texto.split(" ");
    const avance = Math.min(0.999, Math.max(0, (tiempo - cue.start) / Math.max(0.25, cue.end - cue.start)));
    texto = palabras[Math.floor(avance * palabras.length)] || palabras[palabras.length - 1];
  }

  const tamano = Math.round(ancho * (estilo === "discretos" ? 0.036 : 0.055));
  pincel.font = `800 ${tamano}px Manrope, system-ui, sans-serif`;
  pincel.textAlign = "center";
  pincel.textBaseline = "middle";
  pincel.lineJoin = "round";

  const lineas = envolver(pincel, texto, ancho * 0.86);
  const altoLinea = tamano * 1.25;
  const base = alto - alto * 0.1 - (lineas.length - 1) * altoLinea;

  lineas.forEach((linea, indice) => {
    const y = base + indice * altoLinea;
    pincel.lineWidth = Math.max(4, tamano * 0.18);
    pincel.strokeStyle = "rgba(0,0,0,0.9)";
    pincel.strokeText(linea, ancho / 2, y);
    pincel.fillStyle = "#ffffff";
    pincel.fillText(linea, ancho / 2, y);
  });
}