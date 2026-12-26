// Un móvil no siempre deja leer el audio del archivo: HEVC, .mov, contenedores que
// decodeAudioData rechaza. Aquí van los intentos de rescate, del más barato al más caro.

// El núcleo en módulo: el worker que arma Vite es un módulo y no puede usar importScripts.
const CORE_URL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm";
const TIPOS_GRABACION = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];

function nuevoContexto() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  return AudioCtx ? new AudioCtx() : null;
}

let contextoCompartido = null;

// Se llama al elegir el archivo, dentro del toque: en iOS el contexto solo arranca ahí.
export function prepararAudio() {
  if (typeof window === "undefined") return;
  if (!contextoCompartido) contextoCompartido = nuevoContexto();
  contextoCompartido?.resume?.().catch(() => {});
}

export async function decodificarBlob(datos) {
  const contexto = nuevoContexto();
  if (!contexto || !datos) return null;
  try {
    return await contexto.decodeAudioData(datos);
  } catch {
    return null;
  } finally {
    contexto.close().catch(() => {});
  }
}

// Una captura muda no vale: cortaría el vídeo entero. Se comprueba que haya voz de verdad.
export function tieneSonido(buffer) {
  if (!buffer || !buffer.length) return false;
  const datos = buffer.getChannelData(0);
  const paso = Math.max(1, Math.floor(datos.length / 40000));
  let pico = 0;
  for (let i = 0; i < datos.length; i += paso) {
    const valor = Math.abs(datos[i]);
    if (valor > pico) pico = valor;
  }
  return pico > 0.01;
}

// Una captura cortada dejaría medio vídeo «en silencio» y el montaje se lo comería.
export function audioCompleto(buffer, duracion) {
  if (!buffer || !duracion) return false;
  return buffer.duration >= duracion * 0.85;
}

function tipoGrabacion() {
  if (typeof MediaRecorder === "undefined") return null;
  return TIPOS_GRABACION.find((tipo) => MediaRecorder.isTypeSupported?.(tipo)) || "";
}

// Segundo intento: se reproduce el vídeo una vez y se graba su audio por WebAudio.
// El sonido va al grabador, no a los altavoces: el elemento no se conecta a la salida.
export async function audioPorReproduccion(file, duracion = 60, onStep = () => {}) {
  if (typeof MediaRecorder === "undefined") return null;
  const contexto = contextoCompartido || nuevoContexto();
  if (!contexto?.createMediaStreamDestination) return null;

  onStep("Escuchando tu vídeo entero");
  const tipo = tipoGrabacion();
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.src = url;
  video.setAttribute("playsinline", "");
  video.playsInline = true;
  video.preload = "auto";
  video.muted = true;
  video.style.cssText =
    "position:fixed;right:0;bottom:0;width:1px;height:1px;opacity:0.01;pointer-events:none;z-index:-1";
  document.body.appendChild(video);

  let recorder = null;
  let reloj = null;
  const trozos = [];

  const grabado = new Promise((listo) => {
    try {
      const destino = contexto.createMediaStreamDestination();
      contexto.createMediaElementSource(video).connect(destino);
      recorder = new MediaRecorder(destino.stream, tipo ? { mimeType: tipo } : undefined);
      recorder.ondataavailable = (evento) => {
        if (evento.data && evento.data.size) trozos.push(evento.data);
      };
      recorder.onstop = () => listo(new Blob(trozos, { type: recorder.mimeType || "audio/webm" }));
      recorder.start(250);
    } catch {
      listo(null);
    }
  });

  let cerrarCaptura = () => {};
  let vigilante = null;
  const fin = new Promise((listo) => {
    cerrarCaptura = () => {
      video.removeEventListener("ended", cerrarCaptura);
      video.removeEventListener("pause", cerrarCaptura);
      video.removeEventListener("error", cerrarCaptura);
      if (reloj) window.clearTimeout(reloj);
      if (vigilante) window.clearInterval(vigilante);
      listo();
    };
    // Margen corto: la captura no puede quedarse colgada mucho más que el propio vídeo.
    reloj = window.setTimeout(cerrarCaptura, Math.min(330000, duracion * 1000 + 8000));
    video.addEventListener("ended", cerrarCaptura);
    video.addEventListener("pause", cerrarCaptura);
    video.addEventListener("error", cerrarCaptura);
  });

  try {
    await contexto.resume().catch(() => {});
    // Un contexto en pausa graba silencio: mejor pasar al siguiente camino ya.
    if (contexto.state !== "running") throw new Error("audio en pausa");
    // play() puede quedarse esperando para siempre: nunca puede parar el análisis.
    await Promise.race([video.play(), new Promise((listo) => window.setTimeout(listo, 4000))]);
    if (video.paused) throw new Error("no arranca");
    // Ya corre: se sube el volumen para que el audio llegue al grabador.
    video.muted = false;
    video.volume = 1;
    // Si la reproducción se queda parada no hay nada que grabar: se pasa al siguiente camino.
    let ultimo = video.currentTime;
    vigilante = window.setInterval(() => {
      if (video.currentTime > ultimo + 0.05) {
        ultimo = video.currentTime;
        return;
      }
      cerrarCaptura();
    }, 2000);
    await fin;
  } catch {
    // Sin reproducción no hay captura: se intenta el siguiente camino.
  }

  try {
    if (recorder && recorder.state !== "inactive") recorder.stop();
  } catch {
    /* ya estaba parado */
  }

  // Si el grabador no contesta, se sigue sin él.
  const blob = await Promise.race([
    grabado,
    new Promise((listo) => window.setTimeout(() => listo(null), 3000)),
  ]);
  if (reloj) window.clearTimeout(reloj);
  try {
    video.pause();
  } catch {
    /* da igual */
  }
  video.remove();
  URL.revokeObjectURL(url);
  if (!contextoCompartido) contexto.close().catch(() => {});

  if (!blob || !blob.size) return null;
  return decodificarBlob(await blob.arrayBuffer());
}

async function blobDesde(url, tipo) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error("No hemos podido cargar el lector de audio.");
  return URL.createObjectURL(new Blob([await respuesta.arrayBuffer()], { type: tipo }));
}

// Tercer intento: ffmpeg entiende contenedores y códecs que decodeAudioData rechaza.
export async function audioPorFfmpeg(file, onStep = () => {}) {
  onStep("Extrayendo el audio del archivo");
  const { FFmpeg } = await import("@ffmpeg/ffmpeg");
  const ffmpeg = new FFmpeg();
  const [coreURL, wasmURL] = await Promise.all([
    blobDesde(`${CORE_URL}/ffmpeg-core.js`, "text/javascript"),
    blobDesde(`${CORE_URL}/ffmpeg-core.wasm`, "application/wasm"),
  ]);

  try {
    await ffmpeg.load({ coreURL, wasmURL });
    await ffmpeg.writeFile("entrada", new Uint8Array(await file.arrayBuffer()));
    const codigo = await ffmpeg.exec([
      "-i",
      "entrada",
      "-vn",
      "-ac",
      "1",
      "-ar",
      "16000",
      "-f",
      "wav",
      "salida.wav",
    ]);
    if (codigo !== 0) return null;
    const datos = await ffmpeg.readFile("salida.wav");
    return await decodificarBlob(new Uint8Array(datos).buffer);
  } finally {
    URL.revokeObjectURL(coreURL);
    URL.revokeObjectURL(wasmURL);
    try {
      ffmpeg.terminate();
    } catch {
      /* ya estaba cerrado */
    }
  }
}