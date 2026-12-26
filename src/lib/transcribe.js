import { base44 } from "@/api/base44Client";
import { transcribirVoz } from "@/lib/server-fns";
import { medirEnergia, wavDeBuffer } from "@/lib/dubAudio";

// Un tramo de 18 s puede tardar: agotar la espera no es un fallo definitivo.
const TIEMPO_POR_TROZO = 30000;
// El audio completo de una pieza de 5 minutos necesita más paciencia.
const TIEMPO_COMPLETO = 90000;
// Esperas entre intentos: cortas si es un fallo suelto, largas si es un límite.
const ESPERA_BASE = 1200;
const ESPERA_LIMITE = 5000;
const ESPERA_AISLADA = 2500;
const INTENTOS = 3;
const INTENTOS_LIMITE = 5;
// Por debajo de esto no hay nada grabado en el tramo: partirlo no daría texto.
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

// Tres intentos del tramo entero, con más paciencia si el servicio pide esperar (429).
// Si vuelve vacío y el tramo tiene voz: la mitad central, el tramo entero otra vez y,
// como última salida, cada mitad por su lado.
async function conReintentos(buffer, trozo) {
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

  const centro = (trozo.start + trozo.end) / 2;
  const radio = Math.max(1, (trozo.end - trozo.start) / 4);
  await espera(ESPERA_BASE);
  const mitad = await pedir(buffer, { start: Math.max(0, centro - radio), end: centro + radio });
  if (mitad.texto) return mitad;

  await espera(ESPERA_BASE);
  const entero = await pedir(buffer, trozo);
  if (entero.texto) return entero;

  const izquierda = await pedir(buffer, { start: trozo.start, end: centro });
  await espera(ESPERA_BASE);
  const derecha = await pedir(buffer, { start: centro, end: trozo.end });
  const texto = [izquierda.texto, derecha.texto].filter(Boolean).join(" ");
  return texto ? { ...derecha, texto } : derecha;
}

// Reparte el texto del vídeo completo entre los tramos, en proporción a su duración.
function repartirPorDuracion(texto, trozos) {
  const palabras = String(texto).split(/\s+/).filter(Boolean);
  if (!palabras.length || !trozos.length) return [];

  const duraciones = trozos.map((trozo) => Math.max(0.1, trozo.end - trozo.start));
  const total = duraciones.reduce((suma, valor) => suma + valor, 0) || 1;

  let cursor = 0;
  let acumulado = 0;
  return duraciones.map((duracion, indice) => {
    acumulado += duracion;
    const hasta =
      indice === duraciones.length - 1
        ? palabras.length
        : Math.round((palabras.length * acumulado) / total);
    const parte = palabras.slice(cursor, Math.max(cursor, hasta)).join(" ");
    cursor = Math.max(cursor, hasta);
    return parte;
  });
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

  // Última pasada: lo que quedó vacío va solo, sin nada más compitiendo.
  for (let i = 0; i < trozos.length; i += 1) {
    if (textos[i] || !conEnergia(buffer, trozos[i])) continue;
    await espera(ESPERA_AISLADA);
    const salida = await pedir(buffer, trozos[i]);
    estados[i] = salida;
    if (salida.texto) textos[i] = salida.texto;
  }

  // Plan B: si un tramo con voz sigue vacío, se transcribe el audio completo de una vez
  // y se reparte el texto por tiempo, en proporción a la duración de cada tramo.
  const pendientes = trozos.map((trozo, indice) => ({ trozo, indice })).filter(
    ({ trozo, indice }) => !textos[indice] && conEnergia(buffer, trozo),
  );

  if (pendientes.length) {
    await espera(ESPERA_AISLADA);
    const completo = await pedir(
      buffer,
      { start: 0, end: buffer.duration || trozos[trozos.length - 1].end },
      TIEMPO_COMPLETO,
    );
    if (completo.texto) {
      const reparto = repartirPorDuracion(completo.texto, trozos);
      pendientes.forEach(({ trozo, indice }) => {
        const parte = reparto[indice];
        if (!parte) return;
        textos[indice] = parte;
        estados[indice] = { ...completo, bytes: estados[indice]?.bytes || 0, texto: parte, repartido: true };
      });
    }
  }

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