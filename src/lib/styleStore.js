import { base44 } from "@/api/base44Client";

const CLAVE = "cutly:estilo";

export const ESTILO_POR_DEFECTO = {
  audio: "original",
  ritmo: "normal",
  tono: "cercano",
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