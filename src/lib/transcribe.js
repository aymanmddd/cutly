import { base44 } from "@/api/base44Client";
import { transcribirVoz } from "@/lib/server-fns";
import { medirEnergia, wavDeBuffer } from "@/lib/dubAudio";

// Un tramo de 18 s puede tardar: agotar la espera no es un fallo definitivo.
const TIEMPO_POR_TROZO = 30000;
// Esperas entre intentos: cortas si es un fallo suelto, largas si es un límite.
const ESPERA_BASE = 1200;
const ESPERA_LIMITE = 5000;
const INTENTOS = 3;
const INTENTOS_LIMITE = 5;
// Si el corte cae a mitad de palabra, el servicio devuelve vacío: se pide con solape.
const SOLAPE = 2;
const DESPLAZAMIENTOS = [0, 1, -1];
// Por debajo de esto no hay nada grabado en el tramo: no hay texto que buscar.
const MUDO_DB = -60;

const espera = (ms) => new Promise((listo) => window.setTimeout(listo, ms));

// Una petición: recorta el tramo, lo sube y lo transcribe.
// Devuelve texto, estado real y el motivo técnico, que es lo que se enseña en el diagnóstico.
function pedir(buffer, trozo, esperaMaxima = TIEMPO_POR_TROZO) {
  if (!(trozo.end > trozo.start)) {
    return Promise.resolve({ texto: "", status: null, detalle: "tramo vacío", bytes: 0, vacio: false });
  }
  const audio = wavDeBuffer(buffer, trozo.start, trozo.end);
  const bytes = audio.size;
  return Promise.race([
    (async () => {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: audio });
      const salida = await transcribirVoz({ data: { fileUri: file_uri } });
      if (salida?.ok) {
        return { texto: String(salida.texto || "").trim(), status: 200, detalle: "", bytes, vacio: false };
      }
      return {
        texto: "",
        status: salida?.status ?? null,
        detalle: `${salida?.error || "sin mensaje"}${salida?.detalle ? ` (${salida.detalle})` : ""}`,
        bytes,
        vacio: Boolean(salida?.vacio),
      };
    })(),
    espera(esperaMaxima).then(() => ({
      texto: "",
      status: "tiempo",
      detalle: `sin respuesta en ${esperaMaxima / 1000} s`,
      bytes,
      vacio: false,
    })),
  ]).catch((error) => ({
    texto: "",
    status: null,
    detalle: String(error?.message || error),
    bytes,
    vacio: false,
  }));
}

// Hay voz en el tramo si tiene energía de verdad, no si se parece a la media del vídeo:
// una segunda mitad más baja no es un tramo mudo.
function conEnergia(buffer, trozo) {
  return medirEnergia(buffer, trozo.start, trozo.end).media > MUDO_DB;
}

// Ventana ampliada: 2 s más por delante y por detrás, sin salirse del vídeo,
// con un desplazamiento distinto en cada intento.
function conSolape(trozo, desplazamiento, total) {
  const start = Math.max(0, Math.min(trozo.start - SOLAPE + desplazamiento, total - 0.5));
  const end = Math.min(total, trozo.end + SOLAPE + desplazamiento);
  return { start, end: Math.max(start + 0.5, end) };
}

// Tres intentos del tramo entero, con más paciencia si el servicio pide esperar (429).
// Si vuelve vacío y hay voz, el problema está en el borde: se reintenta con solape.
async function conReintentos(buffer, trozo) {
  const total = buffer.duration || trozo.end;
  let ultimo = { status: null, detalle: "", bytes: 0, vacio: false };

  for (let intento = 1; intento <= INTENTOS_LIMITE; intento += 1) {
    const salida = await pedir(buffer, trozo);
    if (salida.texto) return salida;
    ultimo = salida;

    const limite = salida.status === 429;
    if (!limite && intento >= INTENTOS) break;
    if (intento === INTENTOS_LIMITE) break;
    await espera(limite ? ESPERA_LIMITE : ESPERA_BASE * intento);
  }

  if (!conEnergia(buffer, trozo)) return ultimo;

  for (const desplazamiento of DESPLAZAMIENTOS) {
    await espera(ESPERA_BASE);
    const salida = await pedir(buffer, conSolape(trozo, desplazamiento, total));
    if (salida.texto) return salida;
    ultimo = salida;
  }

  return ultimo;
}

// Un hueco sin texto se rellena con la parte proporcional del tramo vecino,
// para que los subtítulos no salten en mitad del vídeo.
function rellenarHuecos(buffer, trozos, textos) {
  const vecino = (indice, paso) => {
    for (let i = indice + paso; i >= 0 && i < trozos.length; i += paso) {
      if (textos[i]) return i;
    }
    return -1;
  };

  const rellenados = [];
  for (let indice = 0; indice < trozos.length; indice += 1) {
    if (textos[indice]) continue;
    const trozo = trozos[indice];
    if (!conEnergia(buffer, trozo)) continue;

    const anterior = vecino(indice, -1);
    const siguiente = anterior === -1 ? vecino(indice, 1) : -1;
    const fuente = anterior !== -1 ? anterior : siguiente;
    if (fuente === -1) continue;

    const palabras = textos[fuente].split(/\s+/).filter(Boolean);
    if (palabras.length < 2) continue;

    const duracion = Math.max(0.1, trozo.end - trozo.start);
    const delVecino = Math.max(0.1, trozos[fuente].end - trozos[fuente].start);
    // Ni todo el vecino ni nada: la mitad como mucho, para que él siga teniendo texto.
    const cuantas = Math.min(
      Math.max(1, Math.floor(palabras.length / 2)),
      Math.max(1, Math.round((palabras.length * duracion) / delVecino)),
    );

    const desdeElFinal = anterior !== -1;
    textos[indice] = (desdeElFinal ? palabras.slice(palabras.length - cuantas) : palabras.slice(0, cuantas)).join(" ");
    textos[fuente] = (desdeElFinal ? palabras.slice(0, palabras.length - cuantas) : palabras.slice(cuantas)).join(" ");
    rellenados.push(indice);
  }
  return rellenados;
}

// Devuelve los tramos con texto, cuántos se quedaron sin él y el diagnóstico de cada uno.
// Va en serie, de uno en uno: el servicio de transcripción no admite varias a la vez.
export async function transcribirTrozos(buffer, trozos) {
  const textos = new Array(trozos.length).fill("");
  const estados = new Array(trozos.length).fill(null);

  for (let i = 0; i < trozos.length; i += 1) {
    const salida = await conReintentos(buffer, trozos[i]);
    textos[i] = salida.texto || "";
    estados[i] = salida;
  }

  // Lo que aún quede vacío con voz se rellena con el texto del tramo vecino.
  rellenarHuecos(buffer, trozos, textos).forEach((indice) => {
    estados[indice] = {
      ...(estados[indice] || {}),
      bytes: estados[indice]?.bytes || 0,
      vacio: false,
      repartido: true,
    };
  });

  const conTexto = trozos
    .map((trozo, indice) => ({ ...trozo, texto: textos[indice] || "" }))
    .filter((trozo) => trozo.texto);

  const diagnostico = trozos.map((trozo, indice) => {
    const { pico, media } = medirEnergia(buffer, trozo.start, trozo.end);
    return {
      tramo: indice + 1,
      segundos: Math.round((trozo.end - trozo.start) * 10) / 10,
      kb: Math.round((estados[indice]?.bytes || 0) / 1024),
      pico,
      media,
      ok: Boolean(textos[indice]),
      vacio: Boolean(estados[indice]?.vacio),
      repartido: Boolean(estados[indice]?.repartido),
      status: estados[indice]?.status ?? null,
      detalle: estados[indice]?.detalle || "",
    };
  });

  return {
    trozos: conTexto,
    texto: conTexto.map((trozo) => trozo.texto).join(" "),
    sinTexto: trozos.length - conTexto.length,
    totalTrozos: trozos.length,
    diagnostico,
  };
}