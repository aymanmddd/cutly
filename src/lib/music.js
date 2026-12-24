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

// La energía que elige la persona manda sobre el resto.
const ENERGIAS = {
  tranquilo: { estilo: "Calma", bpm: 82, nota: "Textura suave, sin percusión", patron: "suave" },
  animado: { estilo: "Pulso", bpm: 124, nota: "Ritmo constante y brillante", patron: "marcado" },
  epico: { estilo: "Épica", bpm: 110, nota: "Pads amplios y golpe grave", patron: "epico" },
};

// Elige la música con la energía pedida, lo que ha escrito y el ritmo.
export function elegirMusica(estilo = {}) {
  const texto = `${estilo.texto || ""} ${estilo.tono || ""}`.toLowerCase();
  const encontrado = CLAVES.find((item) => item.claves.some((clave) => texto.includes(clave)));
  const porEnergia = ENERGIAS[estilo.energia];

  if (porEnergia) {
    return {
      ...porEnergia,
      nota: encontrado ? `${porEnergia.nota}. Base ${encontrado.estilo.toLowerCase()}` : porEnergia.nota,
    };
  }
  if (encontrado) return { ...encontrado, patron: "marcado" };

  if (estilo.ritmo === "rapido") {
    return { estilo: "Pulso", bpm: 124, nota: "Ritmo constante y brillante", patron: "marcado" };
  }
  if (estilo.ritmo === "tranquilo") {
    return { estilo: "Calma", bpm: 82, nota: "Textura suave sin percusión", patron: "suave" };
  }
  return { estilo: "Neutro", bpm: 100, nota: "Base discreta que no tapa la voz", patron: "marcado" };
}