import { base44 } from "@/api/base44Client";
import { transcribirVoz } from "@/lib/server-fns";
import { wavDeBuffer } from "@/lib/dubAudio";

// Un tramo de 18 s puede tardar: agotar la espera no es un fallo definitivo.
const TIEMPO_POR_TROZO = 30000;
const ESPERA_ENTRE_INTENTOS = 500;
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

// Una petición: recorta el tramo, lo sube y lo transcribe, con espera máxima.
function pedir(buffer, trozo) {
  if (!(trozo.end > trozo.start)) return Promise.resolve("");
  return Promise.race([
    (async () => {
      const audio = wavDeBuffer(buffer, trozo.start, trozo.end);
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: audio });
      const salida = await transcribirVoz({ data: { fileUri: file_uri } });
      return salida?.ok ? String(salida.texto || "").trim() : "";
    })(),
    espera(TIEMPO_POR_TROZO).then(() => ""),
  ]).catch(() => "");
}

// Tres intentos por tramo: entero, su mitad central y entero otra vez.
// Si aun así vuelve vacío pero el tramo tiene voz, se parte en dos mitades.
async function transcribirTrozo(buffer, trozo) {
  const primero = await pedir(buffer, trozo);
  if (primero) return primero;

  const centro = (trozo.start + trozo.end) / 2;
  const radio = Math.max(1, (trozo.end - trozo.start) / 4);
  await espera(ESPERA_ENTRE_INTENTOS);
  const mitad = await pedir(buffer, { start: Math.max(0, centro - radio), end: centro + radio });
  if (mitad) return mitad;

  await espera(ESPERA_ENTRE_INTENTOS * 2);
  const entero = await pedir(buffer, trozo);
  if (entero) return entero;

  if (!conVoz(buffer, trozo)) return "";
  const [izquierda, derecha] = await Promise.all([
    pedir(buffer, { start: trozo.start, end: centro }),
    pedir(buffer, { start: centro, end: trozo.end }),
  ]);
  return [izquierda, derecha].filter(Boolean).join(" ");
}

// Devuelve los tramos con texto y cuántos se quedaron sin él, para poder avisar.
export async function transcribirTrozos(buffer, trozos) {
  const textos = await Promise.all(trozos.map((trozo) => transcribirTrozo(buffer, trozo)));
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