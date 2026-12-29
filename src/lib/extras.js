// Las fotos y vídeos que se añaden al montaje.
export const SEGUNDOS_FOTO = 3;
export const MAXIMO_TOTAL = 300; // con vídeos unidos, el resultado no pasa de 5 minutos
export const MAXIMO_ADJUNTOS = 8;

export const POSICIONES_MARCA = [
  { id: "arriba-derecha", label: "Arriba derecha" },
  { id: "arriba-izquierda", label: "Arriba izquierda" },
  { id: "abajo-derecha", label: "Abajo derecha" },
  { id: "abajo-izquierda", label: "Abajo izquierda" },
  { id: "centro", label: "Centro" },
];

export const TONOS_MARCA = [
  { id: "normal", label: "Normal", opacidad: 1 },
  { id: "transparente", label: "Transparente", opacidad: 0.5 },
  { id: "muy-transparente", label: "Muy transparente", opacidad: 0.25 },
  { id: "brillante", label: "Más brillante", opacidad: 1, brillo: 0.4 },
];

// Una foto usada como marca de agua: pequeña, en su esquina y durante todo el vídeo.
export function dibujarFotoMarca(pincel, foto, ancho, alto) {
  const tono = TONOS_MARCA.find((t) => t.id === foto.tono) || TONOS_MARCA[0];
  const { width, height } = foto.imagen;
  const escala = Math.min((ancho * 0.2) / width, (alto * 0.2) / height);
  const w = width * escala;
  const h = height * escala;
  const margen = Math.min(ancho, alto) * 0.04;
  const [vertical, horizontal] = (foto.posicion || "arriba-derecha").split("-");
  const x = vertical === "centro" ? (ancho - w) / 2 : horizontal === "izquierda" ? margen : ancho - w - margen;
  const y = vertical === "centro" ? (alto - h) / 2 : vertical === "abajo" ? alto - h - margen : margen;
  pincel.save();
  pincel.globalAlpha = tono.opacidad;
  pincel.drawImage(foto.imagen, x, y, w, h);
  if (tono.brillo) {
    // Sumar la imagen sobre sí misma la aclara, también en navegadores sin filtros de canvas.
    pincel.globalCompositeOperation = "lighter";
    pincel.globalAlpha = tono.brillo;
    pincel.drawImage(foto.imagen, x, y, w, h);
  }
  pincel.restore();
}

function datosDeVideo(file) {
  return new Promise((listo, fallo) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      if (Number.isFinite(video.duration) && video.duration > 0) listo(video.duration);
      else fallo(new Error("sin duración"));
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      fallo(new Error("vídeo ilegible"));
    };
    video.src = url;
  });
}

async function audioDe(file) {
  const contexto = new (window.AudioContext || window.webkitAudioContext)();
  try {
    return await contexto.decodeAudioData(await file.arrayBuffer());
  } catch {
    return null; // vídeo sin sonido
  } finally {
    contexto.close().catch(() => {});
  }
}

// Deja todo leído al adjuntar: al montar ya no se puede esperar.
export async function prepararAdjunto(file) {
  const base = { id: crypto.randomUUID(), file };
  if (file.type.startsWith("video/")) {
    return { ...base, tipo: "video", duracion: await datosDeVideo(file), audio: await audioDe(file) };
  }
  return { ...base, tipo: "foto", imagen: await createImageBitmap(file), segundo: "", uso: "momento", posicion: "arriba-derecha", tono: "normal" };
}

export function duracionDeVideos(adjuntos = []) {
  return adjuntos.reduce((suma, a) => suma + (a.tipo === "video" ? a.duracion : 0), 0);
}
