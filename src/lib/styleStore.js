import { base44 } from "@/api/base44Client";

const CLAVE = "cutly:estilo";

// Todo lo que responde la persona antes de montar. «decide» deja la decisión en Cutly.
export const ESTILO_POR_DEFECTO = {
  audio: "decide",
  ruido: "decide",
  corteVoz: "decide",
  doblaje: "decide",
  idiomaDoblaje: "decide",
  subtitulos: "decide",
  idioma: "decide",
  plantillaSub: "libre",
  estiloSub: "decide",
  posicionSub: "decide",
  colorSub: "decide",
  fondoSub: "decide",
  formato: "decide",
  duracion: "decide",
  energia: "decide",
  ritmo: "normal",
  tono: "cercano",
  arreglos: [],
  cuantoCortar: "decide",
  estiloVisual: "decide",
  extras: [],
  aclaracion: "",
  texto: "",
};

function completar(valor) {
  return valor && typeof valor === "object" ? { ...ESTILO_POR_DEFECTO, ...valor } : ESTILO_POR_DEFECTO;
}

export function leerEstilo(user) {
  if (user?.video_estilo) return completar(user.video_estilo);
  try {
    const guardado = sessionStorage.getItem(CLAVE);
    if (guardado) return completar(JSON.parse(guardado));
  } catch {
    /* el navegador puede bloquear el almacenamiento */
  }
  return ESTILO_POR_DEFECTO;
}

export async function guardarEstilo(estilo) {
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify(estilo));
  } catch {
    /* seguimos: queda en la cuenta */
  }
  await base44.auth.updateMe({ video_estilo: estilo }).catch(() => {});
}