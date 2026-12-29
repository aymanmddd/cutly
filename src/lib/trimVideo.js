import { MAXIMO_TOTAL, SEGUNDOS_FOTO, dibujarFotoMarca } from "@/lib/extras";
import { crearPista } from "@/lib/musicBed";
import { dibujarCue, dibujarLogo } from "@/lib/subtitles";
import { brilloMedio, cargarMarcas, dibujarMarca } from "@/lib/marcaAgua";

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
    const modoAudio = opciones.audio || "original";
    const conDoblaje = Boolean(opciones.vozDoblada);
    const sinVoz = conDoblaje || modoAudio === "quitar" || modoAudio === "musica";
    const conMusica =
      modoAudio === "musica" || modoAudio === "mezcla" || (conDoblaje && Boolean(opciones.musica));
    // La voz que entra en la grabación sale de su propio buffer, no del elemento de vídeo.
    const vozOriginal = sinVoz ? null : opciones.vozOriginal || null;

    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.src = url;
    video.playsInline = true;
    video.preload = "auto";
    // Mudo siempre: un vídeo sin sonido se reproduce y se salta sin permiso del navegador.
    video.muted = true;
    video.volume = 0;

    // Desbloqueo: la primera instrucción, sin ningún await por delante. Con el vídeo mudo
    // ya no hace falta, pero se mantiene por cortesía con los navegadores más estrictos.
    let arrancado = false;
    video
      .play()
      .then(() => {
        if (!arrancado) video.pause();
      })
      .catch(() => {});

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const audioCtx = new AudioCtx();
    let destino = null;
    let entradaVoz = null;
    try {
      destino = audioCtx.createMediaStreamDestination();
      entradaVoz = destino;
      if (opciones.limpiarRuido) {
        // Filtro de paso alto + compresor: quita retumbe y fondo sin tocar la voz.
        const paso = audioCtx.createBiquadFilter();
        paso.type = "highpass";
        paso.frequency.value = 90;
        const compresor = audioCtx.createDynamicsCompressor();
        paso.connect(compresor);
        compresor.connect(destino);
        entradaVoz = paso;
      }
    } catch {
      destino = null;
      entradaVoz = null;
    }
    audioCtx.resume().catch(() => {});

    let recorder = null;
    let stream = null;
    let pistaMusica = null;
    let fuenteDoblaje = null;
    let fuenteTramo = null;
    let marcaAguaImagen = null;

    const cerrar = () => {
      if (pistaMusica) pistaMusica.stop();
      if (fuenteTramo) {
        try {
          fuenteTramo.stop();
        } catch {
          /* ya había terminado */
        }
        fuenteTramo = null;
      }
      if (fuenteDoblaje) {
        try {
          fuenteDoblaje.stop();
        } catch {
          /* ya había terminado */
        }
      }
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
        const principal = tramos.reduce((suma, tramo) => suma + (tramo.end - tramo.start), 0);
        const videos = opciones.videos || [];
        const total = principal + videos.reduce((suma, extra) => suma + extra.duracion, 0);
        if (videos.length && total > MAXIMO_TOTAL + 1) {
          throw new Error("El resultado pasa de 5 minutos. Quita algún vídeo añadido.");
        }

        const anchoOriginal = video.videoWidth || 720;
        const altoOriginal = video.videoHeight || 1280;
        const canvas = document.createElement("canvas");
        canvas.width =
          opciones.formato === "vertical" ? 720 : opciones.formato === "horizontal" ? 1280 : anchoOriginal;
        canvas.height =
          opciones.formato === "vertical" ? 1280 : opciones.formato === "horizontal" ? 720 : altoOriginal;
        const pincel = canvas.getContext("2d");
        pincel.fillStyle = "#000";
        pincel.fillRect(0, 0, canvas.width, canvas.height);

        stream = canvas.captureStream(30);
        if (destino) {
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
            sinVoz,
            musica: conMusica ? opciones.musica || null : null,
          });
        };

        // Encuadre tipo «cover»: llena el lienzo y recorta lo que sobra por los lados.
        const escala = Math.max(canvas.width / anchoOriginal, canvas.height / altoOriginal);
        const anchoDibujo = anchoOriginal * escala;
        const altoDibujo = altoOriginal * escala;
        const xDibujo = (canvas.width - anchoDibujo) / 2;
        const yDibujo = (canvas.height - altoDibujo) / 2;

        const cues = opciones.subtitulos || [];

        // Las fotos ocupan la pantalla unos segundos, en el segundo del resultado que se pidió.
        const pintarFoto = (segundo) => {
          const foto = (opciones.fotos || []).find((f) => {
            if (f.uso === "marca" || f.segundo === "") return false;
            const inicio = Math.max(0, Math.min(Number(f.segundo), total - SEGUNDOS_FOTO));
            return segundo >= inicio && segundo < inicio + SEGUNDOS_FOTO;
          });
          if (!foto) return;
          const { width, height } = foto.imagen;
          const ajuste = Math.min(canvas.width / width, canvas.height / height);
          pincel.fillStyle = "#000";
          pincel.fillRect(0, 0, canvas.width, canvas.height);
          pincel.drawImage(
            foto.imagen,
            (canvas.width - width * ajuste) / 2,
            (canvas.height - height * ajuste) / 2,
            width * ajuste,
            height * ajuste,
          );
        };

        // El logo del kit de marca y la marca de agua van encima de todo.
        const pintarMarcas = () => {
          (opciones.fotos || [])
            .filter((f) => f.uso === "marca")
            .forEach((f) => dibujarFotoMarca(pincel, f, canvas.width, canvas.height));
          if (opciones.logo) {
            dibujarLogo(pincel, opciones.logo, canvas.width, canvas.height, opciones.logoPosicion);
          }
          // La marca de agua solo entra en el vídeo gratis: con plan, el vídeo sale limpio.
          if (opciones.marcaAgua) {
            dibujarMarca(pincel, marcaAguaImagen, canvas.width, canvas.height);
          }
        };

        let hecho = 0;

        const pintar = (tramo) => {
          if (video.readyState < 2) return;
          try {
            // Zoom suave: el encuadre se acerca poco a poco dentro de cada tramo.
            let zoom = 1;
            if (opciones.zoom) {
              const largo = Math.max(0.2, tramo.end - tramo.start);
              const avance = Math.min(1, Math.max(0, (video.currentTime - tramo.start) / largo));
              zoom = 1 + 0.06 * avance;
            }
            const ancho = anchoDibujo * zoom;
            const alto = altoDibujo * zoom;
            pincel.drawImage(
              video,
              xDibujo - (ancho - anchoDibujo) / 2,
              yDibujo - (alto - altoDibujo) / 2,
              ancho,
              alto,
            );
            // Transición: un fundido corto desde negro al empezar cada tramo.
            if (opciones.transiciones) {
              const entrada = Math.min(0.16, (tramo.end - tramo.start) / 3);
              const dentro = video.currentTime - tramo.start;
              if (dentro < entrada) {
                pincel.fillStyle = `rgba(0,0,0,${Math.max(0, 1 - dentro / entrada)})`;
                pincel.fillRect(0, 0, canvas.width, canvas.height);
              }
            }
            pintarFoto(hecho + Math.max(0, video.currentTime - tramo.start));
            if (cues.length) {
              const ahora = video.currentTime;
              const cue = cues.find((linea) => ahora >= linea.start && ahora <= linea.end);
              if (cue) dibujarCue(pincel, cue, ahora, canvas.width, canvas.height, opciones.estiloSub);
            }
            pintarMarcas();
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

        // La marca de agua elige su color una sola vez: mide el brillo de la esquina
        // inferior derecha en el fotograma del medio y usa la misma versión en todo el vídeo.
        if (opciones.marcaAgua) {
          const marcas = await cargarMarcas();
          let blanca = true;
          try {
            await irA(duration / 2);
            pincel.drawImage(video, xDibujo, yDibujo, anchoDibujo, altoDibujo);
            const zonaX = Math.floor(canvas.width * 0.75);
            const zonaY = Math.floor(canvas.height * 0.75);
            const zonaAncho = Math.max(1, canvas.width - zonaX);
            const zonaAlto = Math.max(1, canvas.height - zonaY);
            blanca = brilloMedio(pincel, zonaX, zonaY, zonaAncho, zonaAlto) < 128;
          } catch {
            blanca = true;
          }
          marcaAguaImagen = blanca ? marcas.blanca : marcas.negra;
        }

        recorder.start(250);
        if (conDoblaje && destino) {
          fuenteDoblaje = audioCtx.createBufferSource();
          fuenteDoblaje.buffer = opciones.vozDoblada;
          fuenteDoblaje.connect(destino);
          fuenteDoblaje.start();
        }
        if (conMusica && destino) {
          pistaMusica = crearPista(audioCtx, destino, {
            bpm: opciones.bpm,
            patron: opciones.patron,
            // Con voz doblada o mezclada la música va siempre por debajo de la voz.
            volumen: modoAudio === "mezcla" || conDoblaje ? 0.18 : 0.4,
          });
        }
        let indice = 0;

        // El play de un tramo puede chocar con el seek o el pause anterior: eso llega como
        // AbortError y no es un bloqueo. Solo se avisa si de verdad no hay forma de arrancar.
        const reproducir = async () => {
          for (let intento = 0; intento < 3; intento += 1) {
            try {
              await video.play();
              return;
            } catch (error) {
              if (error?.name === "AbortError" && intento < 2) {
                await new Promise((listo) => setTimeout(listo, 120));
                continue;
              }
              throw new Error("Tu navegador ha bloqueado la reproducción. Pulsa reintentar.");
            }
          }
        };

        const montar = async () => {
          const tramo = tramos[indice];
          await irA(tramo.start);
          arrancado = true;
          await reproducir();
          // La voz de este tramo entra por buffer: arranca en tramo.start y para en tramo.end.
          if (vozOriginal && entradaVoz) {
            try {
              fuenteTramo = audioCtx.createBufferSource();
              fuenteTramo.buffer = vozOriginal;
              fuenteTramo.connect(entradaVoz);
              fuenteTramo.start(0, tramo.start, Math.max(0.05, tramo.end - tramo.start));
            } catch {
              fuenteTramo = null;
            }
          }
          await new Promise((listo) => {
            const fotograma = () => {
              pintar(tramo);
              if (video.currentTime >= tramo.end - 0.02 || video.ended) {
                video.pause();
                if (fuenteTramo) {
                  try {
                    fuenteTramo.stop();
                  } catch {
                    /* ya había terminado */
                  }
                  fuenteTramo = null;
                }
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
          if (indice < tramos.length) await montar();
        };

        // Un vídeo añadido entra entero, detrás del principal, con su propio sonido.
        const unir = async (extra) => {
          const origen = URL.createObjectURL(extra.file);
          const clip = document.createElement("video");
          clip.muted = true;
          clip.playsInline = true;
          clip.preload = "auto";
          let fuente = null;
          try {
            await new Promise((listo, fallo) => {
              clip.onloadeddata = listo;
              clip.onerror = () => fallo(new Error(`No se puede abrir ${extra.nombre}`));
              clip.src = origen;
            });
            await clip.play();
            if (!sinVoz && entradaVoz && extra.audio) {
              fuente = audioCtx.createBufferSource();
              fuente.buffer = extra.audio;
              fuente.connect(entradaVoz);
              fuente.start();
            }
            const ajuste = Math.max(canvas.width / clip.videoWidth, canvas.height / clip.videoHeight);
            const ancho = clip.videoWidth * ajuste;
            const alto = clip.videoHeight * ajuste;
            await new Promise((listo) => {
              const fotograma = () => {
                pincel.drawImage(clip, (canvas.width - ancho) / 2, (canvas.height - alto) / 2, ancho, alto);
                pintarFoto(hecho + clip.currentTime);
                pintarMarcas();
                if (clip.ended || clip.currentTime >= extra.duracion - 0.02) return listo();
                requestAnimationFrame(fotograma);
              };
              fotograma();
            });
          } finally {
            clip.pause();
            fuente?.stop();
            URL.revokeObjectURL(origen);
          }
          hecho += extra.duracion;
          onProgress(Math.min(0.99, hecho / total));
        };

        await montar();
        for (const extra of videos) await unir(extra);
        onProgress(1);
        window.setTimeout(() => {
          if (recorder.state !== "inactive") recorder.stop();
        }, 250);
      } catch (error) {
        if (recorder && recorder.state !== "inactive") recorder.stop();
        cerrar();
        reject(error);
      }
    };
  });
}