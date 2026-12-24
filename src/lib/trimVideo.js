const FORMATOS = [
  "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
  "video/mp4",
  "video/webm;codecs=vp9,opus",
  "video/webm;codecs=vp8,opus",
  "video/webm",
];

function elegirFormato() {
  return FORMATOS.find((tipo) => MediaRecorder.isTypeSupported(tipo)) || "";
}

function tramosUtiles(silences, duration) {
  const cortes = [...silences].sort((a, b) => a.start - b.start);
  const tramos = [];
  let cursor = 0;
  cortes.forEach((corte) => {
    if (corte.start - cursor > 0.05) tramos.push({ start: cursor, end: Math.min(corte.start, duration) });
    cursor = Math.max(cursor, corte.end);
  });
  if (duration - cursor > 0.05) tramos.push({ start: cursor, end: duration });
  // Si el detector marca el vídeo entero como silencio, se entrega completo: nunca vacío.
  if (!tramos.length) return [{ start: 0, end: duration }];
  return tramos;
}

/**
 * Monta el vídeo en el navegador: reproduce solo los tramos que se quedan,
 * los dibuja en un canvas y graba imagen y audio mezclados. Nada sale del móvil.
 */
export function montarVideo(file, silences, duracion, opciones = {}, onProgress = () => {}) {
  return new Promise((resolve, reject) => {
    const sinAudio = opciones.audio === "quitar" || opciones.audio === "musica";
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.src = url;
    video.playsInline = true;
    video.preload = "auto";

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const audioCtx = new AudioCtx();
    let destino = null;
    try {
      const fuente = audioCtx.createMediaElementSource(video);
      destino = audioCtx.createMediaStreamDestination();
      // Con «quitar» o «música» el audio original no llega a la grabación.
      if (!sinAudio) fuente.connect(destino);
    } catch {
      destino = null;
    }
    audioCtx.resume().catch(() => {});

    // Desbloqueo dentro del toque: iOS no deja arrancar la reproducción más tarde.
    let arrancado = false;
    video
      .play()
      .then(() => {
        if (!arrancado) video.pause();
      })
      .catch(() => {});

    let recorder = null;
    let stream = null;

    const cerrar = () => {
      if (stream) stream.getTracks().forEach((pista) => pista.stop());
      if (audioCtx.state !== "closed") audioCtx.close().catch(() => {});
      URL.revokeObjectURL(url);
    };

    video.onerror = () => {
      cerrar();
      reject(new Error("Este navegador no puede abrir este vídeo"));
    };

    video.onloadedmetadata = async () => {
      try {
        const duration = Number.isFinite(duracion) && duracion > 0 ? duracion : video.duration;
        if (!Number.isFinite(duration) || duration <= 0) {
          throw new Error("No hemos podido leer la duración del vídeo");
        }
        const tramos = tramosUtiles(silences, duration);
        const total = tramos.reduce((suma, tramo) => suma + (tramo.end - tramo.start), 0);

        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth || 720;
        canvas.height = video.videoHeight || 1280;
        const pincel = canvas.getContext("2d");
        pincel.fillStyle = "#000";
        pincel.fillRect(0, 0, canvas.width, canvas.height);

        stream = canvas.captureStream(30);
        if (destino && !sinAudio) {
          destino.stream.getAudioTracks().forEach((pista) => stream.addTrack(pista));
        }

        const tipo = elegirFormato();
        recorder = new MediaRecorder(stream, {
          ...(tipo ? { mimeType: tipo } : {}),
          videoBitsPerSecond: 4000000,
        });

        const trozos = [];
        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size) trozos.push(event.data);
        };
        recorder.onstop = () => {
          const blob = new Blob(trozos, { type: recorder.mimeType || "video/webm" });
          cerrar();
          resolve({
            blob,
            duration: total,
            tipo: blob.type,
            sinAudio,
            musica: opciones.audio === "musica" ? opciones.musica || null : null,
          });
        };

        const pintar = () => {
          if (video.readyState < 2) return;
          try {
            pincel.drawImage(video, 0, 0, canvas.width, canvas.height);
          } catch {
            // fotograma todavía no disponible: el siguiente lo pinta
          }
        };

        const irA = (segundo) =>
          new Promise((listo) => {
            if (Math.abs(video.currentTime - segundo) < 0.02) {
              listo();
              return;
            }
            const alLlegar = () => {
              video.removeEventListener("seeked", alLlegar);
              listo();
            };
            video.addEventListener("seeked", alLlegar);
            video.currentTime = segundo;
          });

        recorder.start(250);
        let indice = 0;
        let hecho = 0;

        const montar = async () => {
          const tramo = tramos[indice];
          await irA(tramo.start);
          arrancado = true;
          try {
            await video.play();
          } catch {
            throw new Error("Tu navegador ha bloqueado la reproducción. Pulsa reintentar.");
          }
          await new Promise((listo) => {
            const fotograma = () => {
              pintar();
              if (video.currentTime >= tramo.end - 0.02 || video.ended) {
                video.pause();
                listo();
                return;
              }
              requestAnimationFrame(fotograma);
            };
            fotograma();
          });
          hecho += tramo.end - tramo.start;
          onProgress(Math.min(0.99, hecho / total));
          indice += 1;
          if (indice < tramos.length) {
            await montar();
          } else {
            onProgress(1);
            window.setTimeout(() => {
              if (recorder.state !== "inactive") recorder.stop();
            }, 250);
          }
        };

        await montar();
      } catch (error) {
        if (recorder && recorder.state !== "inactive") recorder.stop();
        cerrar();
        reject(error);
      }
    };
  });
}