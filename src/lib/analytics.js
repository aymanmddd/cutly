import { base44 } from "@/api/base44Client";

/** Medición de audiencia propia: eventos del embudo, sin datos personales. */
export function medir(evento, propiedades) {
  base44.analytics?.track?.({ eventName: evento, properties: propiedades });
}