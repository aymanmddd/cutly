import {
  audioCompleto,
  audioPorFfmpeg,
  audioPorReproduccion,
  decodificarBlob,
  tieneSonido,
} from "@/lib/audioFallback";

// Se detectan desde 0,2 s para que el prompt pueda pedir cortes más agresivos.
const MIN_SILENCE_SECONDS = 0.2;
export const MIN_POR_DEFECTO = 0.45;

export function formatClock(seconds) {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function formatSpan(seconds) {
  const total = Math.max(0, Math.round(seconds));
  if (total < 60) return `${total} s`;
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
}

export function buildSegments(silences, duration) {
  const segments = [];
  let cursor = 0;
  silences.forEach((silence) => {
    if (silence.start - cursor > 0.01) {
      segments.push({ kept: true, length: silence.start - cursor });
    }
    segments.push({ kept: false, length: silence.end - silence.start });
    cursor = silence.end;
  });
  if (duration - cursor > 0.01) segments.push({ kept: true, length: duration - cursor });
  return segments;
}

export function cutList(silences) {
  return silences.map((s) => `${formatClock(s.start)}–${formatClock(s.end)}`).join(" · ");
}

// Añade el silencio de la primera y de la última esquina: «recortar principio y final».
export function conExtremos(cortes, todos, duracion) {
  const lista = [...cortes];
  const primero = (todos || [])[0];
  if (primero && primero.start <= 0.05 && !lista.some((c) => c.start <= 0.05)) lista.push(primero);
  const ultimo = (todos || [])[(todos || []).length - 1];
  if (ultimo && ultimo.end >= duracion - 0.05 && !lista.some((c) => c.end >= duracion - 0.05)) {
    lista.push(ultimo);
  }
  return lista;
}

// Elige qué silencios se cortan según lo que pida el prompt.
export function filtrarSilencios(silences, minDuracion = MIN_POR_DEFECTO) {
  const elegidos = (silences || []).filter((s) => s.end - s.start >= minDuracion);
  return {
    silences: elegidos,
    silenceTotal: elegidos.reduce((sum, s) => sum + (s.end - s.start), 0),
  };
}

// El montaje se hace en el navegador: las piezas largas no caben.
// El montaje se hace en el navegador y va en tiempo real, así que el techo real lo pone
// la memoria (el audio se decodifica entero) y no la paciencia. Con estos topes un vídeo
// largo se monta sin quedarse sin memoria en un ordenador normal.
export const LIMITE_SEGUNDOS = 300;
export const LIMITE_BYTES = 300 * 1024 * 1024;

// Solo falla si el navegador no puede abrir el vídeo: sin audio se sigue adelante.
export function leerMetadatos(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    let terminado = false;

    const cerrar = () => {
      if (terminado) return false;
      terminado = true;
      video.onerror = null;
      video.onloadedmetadata = null;
      video.ontimeupdate = null;
      URL.revokeObjectURL(url);
      return true;
    };

    const listo = () => {
      if (!cerrar()) return;
      resolve({
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
      });
    };

    const fallar = () => {
      if (!cerrar()) return;
      reject(
        new Error(
          "No hemos podido abrir este archivo como vídeo. Expórtalo en MP4 desde tu móvil o tu editor y vuelve a intentarlo.",
        ),
      );
    };

    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    video.onerror = fallar;
    video.onloadedmetadata = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) {
        listo();
        return;
      }
      // Algunos WEBM dan duración infinita hasta que se busca dentro del archivo.
      video.ontimeupdate = () => {
        if (video.currentTime > 0 && Number.isFinite(video.currentTime)) {
          video.ontimeupdate = null;
          listo();
        }
      };
      video.currentTime = 1e101;
    };
    video.src = url;

    window.setTimeout(() => {
      if (video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) listo();
      else fallar();
    }, 15000);
  });
}

// Tres intentos, en este orden: el archivo, su reproducción y ffmpeg. Solo si los tres
// fallan se avisa. Devuelve { buffer } o { motivo: "formato" | "sin-sonido" }.
// Un método que no contesta no puede dejar el análisis a medias.
function conLimite(promesa, ms) {
  return Promise.race([
    promesa.catch(() => null),
    new Promise((listo) => setTimeout(() => listo(null), ms)),
  ]);
}

async function readAudio(file, duracion, onStep) {
  const directo = await decodificarBlob(await file.arrayBuffer());
  if (directo) return tieneSonido(directo) ? { buffer: directo } : { motivo: "sin-sonido" };

  const capturado = await conLimite(
    audioPorReproduccion(file, duracion, onStep),
    duracion * 1000 + 15000,
  );
  if (capturado && tieneSonido(capturado) && audioCompleto(capturado, duracion)) {
    return { buffer: capturado };
  }

  const extraido = await conLimite(audioPorFfmpeg(file, onStep), 120000);
  if (extraido && tieneSonido(extraido) && audioCompleto(extraido, duracion)) {
    return { buffer: extraido };
  }

  return { motivo: "formato" };
}

// Tramos por debajo del umbral: silencio puro o «no se oye voz», según el umbral.
function detectarTramos(levels, frames, frameSize, rate, limite, threshold) {
  const tramos = [];
  let inicio = -1;
  for (let i = 0; i < frames; i += 1) {
    const callado = levels[i] < threshold;
    if (callado && inicio === -1) inicio = i;
    if (!callado && inicio !== -1) {
      const start = (inicio * frameSize) / rate;
      const end = Math.min((i * frameSize) / rate, limite);
      if (end - start >= MIN_SILENCE_SECONDS) tramos.push({ start, end });
      inicio = -1;
    }
  }
  if (inicio !== -1) {
    const start = (inicio * frameSize) / rate;
    if (limite - start >= MIN_SILENCE_SECONDS) tramos.push({ start, end: limite });
  }
  return tramos;
}

export async function analyzeVideo(file, onStep = () => {}, metaPrevia = null) {
  onStep("Leyendo el vídeo");
  const meta = metaPrevia || (await leerMetadatos(file));
  const total = meta.duration;

  const leido = await readAudio(file, total, onStep);

  if (!leido.buffer) {
    return {
      duration: total,
      width: meta.width,
      height: meta.height,
      audio: false,
      motivo: leido.motivo,
      buffer: null,
      silences: [],
      silencesAll: [],
      silenceTotal: 0,
      silencesVoz: [],
      silencesVozAll: [],
      silenceTotalVoz: 0,
      finalDuration: total,
    };
  }

  onStep("Buscando los silencios");
  const audio = leido.buffer;
  const channel = audio.getChannelData(0);
  const rate = audio.sampleRate;
  const audioDuration = Math.min(audio.duration, total);
  const frameSize = Math.max(1, Math.round(rate * 0.02));
  const frames = Math.floor(channel.length / frameSize);
  const levels = new Float32Array(frames);

  for (let i = 0; i < frames; i += 1) {
    let sum = 0;
    const offset = i * frameSize;
    for (let j = 0; j < frameSize; j += 1) {
      const value = channel[offset + j];
      sum += value * value;
    }
    levels[i] = Math.sqrt(sum / frameSize);
  }

  const sorted = Array.from(levels).sort((a, b) => a - b);
  const loud = sorted[Math.floor(sorted.length * 0.9)] || 0;
  const threshold = Math.max(0.006, loud * 0.07);

  const silencesAll = detectarTramos(levels, frames, frameSize, rate, audioDuration, threshold);
  const { silences, silenceTotal } = filtrarSilencios(silencesAll);

  // Segundo umbral, mucho más alto: los tramos donde no se oye voz aunque haya ruido de fondo.
  const thresholdVoz = Math.max(0.015, loud * 0.35);
  const silencesVozAll = detectarTramos(levels, frames, frameSize, rate, audioDuration, thresholdVoz);
  const { silences: silencesVoz, silenceTotal: silenceTotalVoz } = filtrarSilencios(silencesVozAll);

  return {
    duration: total,
    width: meta.width,
    height: meta.height,
    audio: true,
    // El audio ya decodificado: el montaje lo usa para grabar la voz sin tocar el vídeo.
    buffer: audio,
    silences,
    silencesAll,
    silenceTotal,
    silencesVoz,
    silencesVozAll,
    silenceTotalVoz,
    finalDuration: Math.max(0, total - silenceTotal),
  };
}

export function grabFrame(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    video.onloadeddata = () => {
      video.currentTime = Math.min(1, (video.duration || 2) / 2);
    };
    video.onseeked = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 360;
        canvas.height = Math.round((video.videoHeight / video.videoWidth) * 360) || 200;
        canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.6));
      } catch {
        resolve(null);
      }
      URL.revokeObjectURL(url);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    video.src = url;
  });
}