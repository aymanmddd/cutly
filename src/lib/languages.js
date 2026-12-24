// Idiomas que la voz sintética sabe hablar (código ISO-639-1).
export const IDIOMAS = [
  { id: "es", label: "Español", clave: "espanol" },
  { id: "en", label: "Inglés", clave: "ingles" },
  { id: "fr", label: "Francés", clave: "frances" },
  { id: "de", label: "Alemán", clave: "aleman" },
  { id: "it", label: "Italiano", clave: "italiano" },
  { id: "pt", label: "Portugués", clave: "portugues" },
  { id: "ar", label: "Árabe", clave: "arabe" },
  { id: "zh", label: "Chino", clave: "chino" },
  { id: "ja", label: "Japonés", clave: "japones" },
  { id: "ko", label: "Coreano", clave: "coreano" },
  { id: "hi", label: "Hindi", clave: "hindi" },
  { id: "ru", label: "Ruso", clave: "ruso" },
  { id: "nl", label: "Neerlandés", clave: "neerlandes" },
  { id: "pl", label: "Polaco", clave: "polaco" },
  { id: "tr", label: "Turco", clave: "turco" },
  { id: "sv", label: "Sueco", clave: "sueco" },
  { id: "da", label: "Danés", clave: "danes" },
  { id: "fi", label: "Finés", clave: "fines" },
  { id: "cs", label: "Checo", clave: "checo" },
  { id: "el", label: "Griego", clave: "griego" },
  { id: "bg", label: "Búlgaro", clave: "bulgaro" },
  { id: "hr", label: "Croata", clave: "croata" },
  { id: "sk", label: "Eslovaco", clave: "eslovaco" },
  { id: "ro", label: "Rumano", clave: "rumano" },
  { id: "uk", label: "Ucraniano", clave: "ucraniano" },
  { id: "id", label: "Indonesio", clave: "indonesio" },
  { id: "ms", label: "Malayo", clave: "malayo" },
  { id: "ta", label: "Tamil", clave: "tamil" },
  { id: "fil", label: "Filipino", clave: "filipino" },
];

export const IDIOMA_POR_ID = IDIOMAS.reduce((mapa, idioma) => ({ ...mapa, [idioma.id]: idioma }), {});

// Busca un idioma escrito con las palabras del usuario («en inglés», «frances»...).
export function idiomaEnTexto(texto) {
  const limpio = (texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return IDIOMAS.find((idioma) => new RegExp(`\\b${idioma.clave}\\b`).test(limpio)) || null;
}