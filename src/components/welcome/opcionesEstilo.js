export const DECIDE = { id: "decide", label: "Que decida Cutly" };

export const AUDIO = [
  { id: "original", label: "Mantener la voz" },
  { id: "mezcla", label: "Voz + música de fondo" },
  { id: "musica", label: "Quitar el audio y poner música" },
  { id: "quitar", label: "Quitar el audio y dejar solo la imagen" },
  DECIDE,
];

// Cómo se busca lo que sobra: silencio puro o solo donde no se oye voz.
export const CORTE_SONIDO = [
  { id: "silencio", label: "Por silencio" },
  { id: "voz", label: "Solo cuando no se oiga voz" },
  DECIDE,
];

export const DOBLAJE = [
  { id: "si", label: "Sí, traducir" },
  { id: "no", label: "No" },
  DECIDE,
];

export const RUIDO = [
  { id: "limpiar", label: "Limpiarlo" },
  { id: "dejar", label: "Dejarlo tal cual" },
  DECIDE,
];

// Lo que se ofrece cuando el audio no se puede leer. Son los mismos valores que AUDIO.
export const SALIDAS = [
  { id: "original", label: "Dejarlo igual" },
  { id: "quitar", label: "Quitar el audio y dejar solo la imagen" },
  { id: "musica", label: "Quitar el audio y poner música" },
  DECIDE,
];

export const SUBTITULOS = [
  { id: "si", label: "Sí" },
  { id: "no", label: "No" },
  DECIDE,
];

// Plantillas cerradas: fijan tamaño, color y forma. «A tu gusto» usa los controles de siempre.
export const PLANTILLA_SUB = [
  { id: "libre", label: "A tu gusto" },
  { id: "karaoke", label: "Karaoke, palabra a palabra" },
  { id: "caja", label: "Caja sólida" },
  { id: "minimal", label: "Minimalista" },
  { id: "viral", label: "Viral con borde" },
];

export const ESTILO_SUB = [
  { id: "grandes", label: "Grandes y llamativos" },
  { id: "discretos", label: "Discretos" },
  { id: "palabra", label: "Palabra a palabra" },
  DECIDE,
];

export const POSICION_SUB = [
  { id: "abajo", label: "Abajo" },
  { id: "centro", label: "En el centro" },
  { id: "arriba", label: "Arriba" },
  DECIDE,
];

export const COLOR_SUB = [
  { id: "blanco", label: "Blanco" },
  { id: "amarillo", label: "Amarillo" },
  { id: "negro", label: "Negro" },
  { id: "marca", label: "El color de tu marca" },
  DECIDE,
];

export const FONDO_SUB = [
  { id: "si", label: "Con fondo" },
  { id: "no", label: "Sin fondo" },
  DECIDE,
];

export const FORMATO = [
  { id: "vertical", label: "Vertical (TikTok y Reels)" },
  { id: "horizontal", label: "Horizontal (YouTube)" },
  { id: "original", label: "El del original" },
  DECIDE,
];

export const DURACION = [
  { id: "todo", label: "Quitar todo el silencio" },
  { id: "15", label: "Unos 15 s" },
  { id: "30", label: "Unos 30 s" },
  { id: "60", label: "Unos 60 s" },
  { id: "300", label: "Hasta 5 min" },
  DECIDE,
];

export const ENERGIA = [
  { id: "tranquilo", label: "Tranquila" },
  { id: "animado", label: "Animada" },
  { id: "epico", label: "Épica" },
  DECIDE,
];

export const RITMO = [
  { id: "rapido", label: "Rápido, con cortes" },
  { id: "normal", label: "Normal" },
  { id: "tranquilo", label: "Tranquilo" },
];

export const TONO = [
  { id: "cercano", label: "Cercano" },
  { id: "profesional", label: "Profesional" },
  { id: "divertido", label: "Divertido" },
];

export const ARREGLOS = [
  { id: "silencios", label: "Silencios y muletillas" },
  { id: "extremos", label: "Recortar principio y final" },
  { id: "tiktok", label: "Cortes rápidos tipo TikTok" },
  { id: "pausas", label: "Quitar pausas largas" },
  { id: "tal_cual", label: "Dejarlo tal cual, solo mejorar el audio" },
  DECIDE,
];

// Los que no se combinan con nada: al elegirlos se apaga el resto.
export const ARREGLOS_EXCLUSIVOS = ["decide", "tal_cual"];

export const CUANTO_CORTAR = [
  { id: "nada", label: "Nada" },
  { id: "poco", label: "Un poco" },
  { id: "agresivo", label: "Agresivo" },
  DECIDE,
];

export const ESTILO_VISUAL = [
  { id: "limpio", label: "Limpio y sobrio" },
  { id: "divertido", label: "Divertido y con energía" },
  { id: "profesional", label: "Profesional" },
  { id: "dramatico", label: "Dramático" },
  { id: "natural", label: "Natural, sin tocar nada" },
  DECIDE,
];

export const EXTRAS = [
  { id: "zoom", label: "Zoom suave en los cortes" },
  { id: "trans", label: "Transiciones" },
  { id: "texto", label: "Texto grande en pantalla" },
  DECIDE,
];

export const EXTRAS_EXCLUSIVOS = ["decide"];