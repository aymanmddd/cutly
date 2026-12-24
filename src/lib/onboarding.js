import { base44 } from "@/api/base44Client";

export const PASOS = [
  { id: "subir", corto: "Subir", titulo: "Sube tu vídeo" },
  { id: "corte", corto: "Cortar", titulo: "Quita lo que sobra" },
  { id: "estilo", corto: "Estilo", titulo: "Dinos cómo lo quieres" },
  { id: "descargar", corto: "Descargar", titulo: "Descarga tu montaje" },
];

export function leerProgreso(user) {
  const pasos = Array.isArray(user?.onboarding_pasos) ? user.onboarding_pasos : [];
  return { pasos, hecho: Boolean(user?.onboarding_hecho) };
}

export function pasoInicial(pasos) {
  if (pasos.includes("descargar")) return 4;
  if (pasos.includes("estilo")) return 4;
  if (pasos.includes("corte")) return 3;
  if (pasos.includes("subir")) return 2;
  return 1;
}

export async function guardarPasos(pasos) {
  await base44.auth.updateMe({ onboarding_pasos: pasos });
}

export async function marcarHecho() {
  await base44.auth.updateMe({ onboarding_hecho: true });
}