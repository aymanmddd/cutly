import { base44 } from "@/api/base44Client";
import { transcribirVoz } from "@/lib/server-fns";
import { wavDeBuffer } from "@/lib/dubAudio";

// Un tramo de 18 s puede tardar: agotar la espera no es un fallo definitivo.
const TIEMPO_POR_TROZO = 30000;
// Esperas entre intentos: cortas si es un fallo suelto, largas si es un límite.
const ESPERA_BASE = 1200;
const ESPERA_LIMITE = 5000;
const ESPERA_AISLADA = 2500;
const INTENTOS = 3;
const INTENTOS_LIMITE = 5;
// Por debajo de esto el tramo está mudo: partirlo no daría texto.
const UMBRAL_VOZ = 0.004;

const espera = (ms) => new Promise((listo) => window.setTimeout(listo, ms));

// Energía media del tramo: separa un trozo con voz de uno en silencio.
function energia(buffer, desde, hasta) {
  const canal = buffer.getChannelData(0);
  const inicio = Math.max(0, Math.floor(desde * buffer.sampleRate));
  const fin = Math.min(canal.length, Math.floor(hasta * buffer.sampleRate));
  let suma = 0;
  let muestras = 0;
  for (let i = inicio; i < fin; i += 32) {
    suma += canal[i] * canal[i];
    muestras += 1;
  }
  return muestras ? Math.sqrt(suma / muestras) : 0;
}

function conVoz(buffer, trozo) {
  const total = energia(buffer, 0, buffer.duration);
  return energia(buffer, trozo.start, trozo.end) >= Math.max(UMBRAL_VOZ, total * 0.35);
}

// Una petición: recorta el tramo, lo sube y lo transcribe.
// Devuelve texto, estado real y el motivo técnico, que es lo que se enseña en el diagnóstico.
function pedir(buffer, trozo) {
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
    espera(TIEMPO_POR_TROZO).then(() => ({
      texto: "",
      status: "tiempo",
      detalle: `sin respuesta en ${TIEMPO_POR_TROZO / 1000} s`,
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

// Tres intentos del tramo entero, con más paciencia si el servicio pide esperar (429).
// Si aun así vuelve vacío pero hay voz, se prueba su mitad central y luego cada mitad.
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

  if (!conVoz(buffer, trozo)) return ultimo;
  const centro = (trozo.start + trozo.end) / 2;
  const radio = Math.max(1, (trozo.end - trozo.start) / 4);
  await espera(ESPERA_BASE);
  const mitad = await pedir(buffer, { start: Math.max(0, centro - radio), end: centro + radio });
  if (mitad.texto) return mitad;

  const izquierda = await pedir(buffer, { start: trozo.start, end: centro });
  await espera(ESPERA_BASE);
  const derecha = await pedir(buffer, { start: centro, end: trozo.end });
  const texto = [izquierda.texto, derecha.texto].filter(Boolean).join(" ");
  return texto ? { ...derecha, texto } : derecha;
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
    if (textos[i] || !conVoz(buffer, trozos[i])) continue;
    await espera(ESPERA_AISLADA);
    const salida = await pedir(buffer, trozos[i]);
    estados[i] = salida;
    if (salida.texto) textos[i] = salida.texto;
  }

  const conTexto = trozos
    .map((trozo, indice) => ({ ...trozo, texto: textos[indice] || "" }))
    .filter((trozo) => trozo.texto);

  const diagnostico = trozos.map((trozo, indice) => ({
    tramo: indice + 1,
    segundos: Math.round((trozo.end - trozo.start) * 10) / 10,
    kb: Math.round((estados[indice]?.bytes || 0) / 1024),
    ok: Boolean(textos[indice]),
    vacio: Boolean(estados[indice]?.vacio),
    status: estados[indice]?.status ?? null,
    detalle: estados[indice]?.detalle || "",
  }));

  return {
    trozos: conTexto,
    texto: conTexto.map((trozo) => trozo.texto).join(" "),
    sinTexto: trozos.length - conTexto.length,
    totalTrozos: trozos.length,
    diagnostico,
  };
}