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

// Una petición: recorta el tramo, lo sube y lo transcribe. Devuelve texto y estado real.
function pedir(buffer, trozo) {
  if (!(trozo.end > trozo.start)) return Promise.resolve({ texto: "", status: null });
  return Promise.race([
    (async () => {
      const audio = wavDeBuffer(buffer, trozo.start, trozo.end);
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: audio });
      const salida = await transcribirVoz({ data: { fileUri: file_uri } });
      return {
        texto: salida?.ok ? String(salida.texto || "").trim() : "",
        status: salida?.ok ? 200 : salida?.status || null,
      };
    })(),
    espera(TIEMPO_POR_TROZO).then(() => ({ texto: "", status: "tiempo" })),
  ]).catch(() => ({ texto: "", status: null }));
}

// Tres intentos del tramo entero, con más paciencia si el servicio pide esperar (429).
// Si aun así vuelve vacío pero hay voz, se prueba su mitad central y luego cada mitad.
async function conReintentos(buffer, trozo) {
  for (let intento = 1; intento <= INTENTOS_LIMITE; intento += 1) {
    const salida = await pedir(buffer, trozo);
    if (salida.texto) return salida.texto;

    const limite = salida.status === 429;
    if (!limite && intento >= INTENTOS) break;
    if (intento === INTENTOS_LIMITE) break;
    await espera(limite ? ESPERA_LIMITE : ESPERA_BASE * intento);
  }

  if (!conVoz(buffer, trozo)) return "";
  const centro = (trozo.start + trozo.end) / 2;
  const radio = Math.max(1, (trozo.end - trozo.start) / 4);
  await espera(ESPERA_BASE);
  const mitad = await pedir(buffer, { start: Math.max(0, centro - radio), end: centro + radio });
  if (mitad.texto) return mitad.texto;

  const izquierda = await pedir(buffer, { start: trozo.start, end: centro });
  await espera(ESPERA_BASE);
  const derecha = await pedir(buffer, { start: centro, end: trozo.end });
  return [izquierda.texto, derecha.texto].filter(Boolean).join(" ");
}

// Devuelve los tramos con texto y cuántos se quedaron sin él, para poder avisar.
// Va en serie, de uno en uno: el servicio de transcripción no admite varias a la vez.
export async function transcribirTrozos(buffer, trozos) {
  const textos = new Array(trozos.length).fill("");

  for (let i = 0; i < trozos.length; i += 1) {
    textos[i] = await conReintentos(buffer, trozos[i]);
  }

  // Última pasada: lo que quedó vacío va solo, sin nada más compitiendo.
  for (let i = 0; i < trozos.length; i += 1) {
    if (textos[i] || !conVoz(buffer, trozos[i])) continue;
    await espera(ESPERA_AISLADA);
    const salida = await pedir(buffer, trozos[i]);
    if (salida.texto) textos[i] = salida.texto;
  }

  const conTexto = trozos
    .map((trozo, indice) => ({ ...trozo, texto: textos[indice] || "" }))
    .filter((trozo) => trozo.texto);

  return {
    trozos: conTexto,
    texto: conTexto.map((trozo) => trozo.texto).join(" "),
    sinTexto: trozos.length - conTexto.length,
    totalTrozos: trozos.length,
  };
}