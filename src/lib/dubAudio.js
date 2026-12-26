// El navegador saca la voz del vídeo y la deja en un WAV mono de 16 kHz,
// que es lo que se manda a transcribir. Nada se guarda en el dispositivo.
export async function decodificar(file) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const context = new AudioCtx();
  try {
    return await context.decodeAudioData(await file.arrayBuffer());
  } finally {
    context.close().catch(() => {});
  }
}

// La pista puede venir en estéreo o con varios canales: se mezcla a mono una sola vez
// y todos los tramos salen de esa misma mezcla del archivo completo.
const mezclas = new WeakMap();

export function monoDeBuffer(buffer) {
  const guardada = mezclas.get(buffer);
  if (guardada) return guardada;

  const origen = buffer.getChannelData(0);
  const canales = Math.max(1, buffer.numberOfChannels || 1);
  let mono = origen;
  if (canales > 1) {
    mono = new Float32Array(origen.length);
    for (let canal = 0; canal < canales; canal += 1) {
      const datos = buffer.getChannelData(canal);
      for (let i = 0; i < origen.length; i += 1) mono[i] += (datos[i] || 0) / canales;
    }
  }
  mezclas.set(buffer, mono);
  return mono;
}

// Posición del tramo en muestras del búfer original, con la tasa real del audio.
function limites(buffer, desde, hasta) {
  const origen = monoDeBuffer(buffer);
  const tasa = buffer.sampleRate || 16000;
  const inicio = Math.min(origen.length, Math.max(0, Math.round((Number(desde) || 0) * tasa)));
  const fin = Math.min(origen.length, Math.max(inicio, Math.round((Number(hasta) || 0) * tasa)));
  return { origen, tasa, inicio, fin };
}

const aDb = (valor) => (valor > 0 ? Math.round(20 * Math.log10(valor) * 10) / 10 : -90);

// Pico y media del tramo en dB: un tramo mudo se ve aquí antes de subirlo.
export function medirEnergia(buffer, desde = 0, hasta = buffer.duration) {
  const { origen, inicio, fin } = limites(buffer, desde, hasta);
  let pico = 0;
  let suma = 0;
  for (let i = inicio; i < fin; i += 1) {
    const valor = origen[i] || 0;
    const absoluto = Math.abs(valor);
    if (absoluto > pico) pico = absoluto;
    suma += valor * valor;
  }
  const muestras = Math.max(0, fin - inicio);
  return { pico: aDb(pico), media: aDb(muestras ? Math.sqrt(suma / muestras) : 0) };
}

// Recorta el audio a un tramo concreto: cada trozo se transcribe por su cuenta.
export function wavDeBuffer(buffer, desde = 0, hasta = buffer.duration) {
  const rate = 16000;
  const { origen, tasa, inicio, fin } = limites(buffer, desde, hasta);
  const largo = Math.max(0, Math.floor(((fin - inicio) * rate) / tasa));
  const datos = new Float32Array(largo);
  for (let i = 0; i < largo; i += 1) {
    const posicion = inicio + Math.floor((i * tasa) / rate);
    datos[i] = posicion < fin ? origen[posicion] || 0 : 0;
  }

  const bytes = new ArrayBuffer(44 + largo * 2);
  const vista = new DataView(bytes);
  const escribir = (posicion, cadena) => {
    for (let i = 0; i < cadena.length; i += 1) vista.setUint8(posicion + i, cadena.charCodeAt(i));
  };

  escribir(0, "RIFF");
  vista.setUint32(4, 36 + largo * 2, true);
  escribir(8, "WAVE");
  escribir(12, "fmt ");
  vista.setUint32(16, 16, true);
  vista.setUint16(20, 1, true);
  vista.setUint16(22, 1, true);
  vista.setUint32(24, rate, true);
  vista.setUint32(28, rate * 2, true);
  vista.setUint16(32, 2, true);
  vista.setUint16(34, 16, true);
  escribir(36, "data");
  vista.setUint32(40, largo * 2, true);

  for (let i = 0; i < largo; i += 1) {
    const muestra = Math.max(-1, Math.min(1, datos[i]));
    vista.setInt16(44 + i * 2, muestra < 0 ? muestra * 0x8000 : muestra * 0x7fff, true);
  }

  return new File([bytes], "voz.wav", { type: "audio/wav" });
}

export async function extraerAudioParaSubir(file) {
  return wavDeBuffer(await decodificar(file));
}

// Descarga la voz doblada y la deja lista para entrar en la grabación.
export async function descargarVoz(url) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error("No hemos podido descargar la voz doblada.");
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const context = new AudioCtx();
  try {
    return await context.decodeAudioData(await respuesta.arrayBuffer());
  } finally {
    context.close().catch(() => {});
  }
}