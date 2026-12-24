const CLAVES = [
  {
    claves: ["gym", "fitness", "entren", "deporte", "correr", "rutina", "pesas", "yoga"],
    estilo: "Energía",
    bpm: 120,
    nota: "Percusión marcada y sintetizadores cortos",
  },
  {
    claves: ["receta", "cocina", "comida", "postre", "café", "pan", "restaurante"],
    estilo: "Cocina",
    bpm: 95,
    nota: "Guitarra acústica cálida y palmas suaves",
  },
  {
    claves: ["viaje", "playa", "montaña", "ruta", "vuelo", "hotel"],
    estilo: "Aire libre",
    bpm: 105,
    nota: "Pads amplios y percusión ligera",
  },
  {
    claves: ["negocio", "empresa", "ventas", "cliente", "tutorial", "curso", "explic", "marca"],
    estilo: "Corporativo ligero",
    bpm: 100,
    nota: "Piano suave y ritmo discreto",
  },
  {
    claves: ["moda", "ropa", "outfit", "look", "belleza", "maquillaje"],
    estilo: "Urbano suave",
    bpm: 110,
    nota: "Beat limpio y bajo redondo",
  },
  {
    claves: ["niño", "niña", "familia", "bebé", "mascota", "perro"],
    estilo: "Cercano",
    bpm: 90,
    nota: "Ukelele y campanas suaves",
  },
];

// Elige el estilo musical con lo que el usuario ha escrito y el ritmo que ha pedido.
export function elegirMusica(estilo = {}) {
  const texto = `${estilo.texto || ""} ${estilo.tono || ""}`.toLowerCase();
  const encontrado = CLAVES.find((item) => item.claves.some((clave) => texto.includes(clave)));
  if (encontrado) return encontrado;

  if (estilo.ritmo === "rapido") {
    return { estilo: "Pulso", bpm: 124, nota: "Ritmo constante y brillante" };
  }
  if (estilo.ritmo === "tranquilo") {
    return { estilo: "Calma", bpm: 82, nota: "Textura suave sin percusión" };
  }
  return { estilo: "Neutro", bpm: 100, nota: "Base discreta que no tapa la voz" };
}