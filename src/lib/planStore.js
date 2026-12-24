const RECAP_KEY = "cutly:recap";
const TASTE_KEY = "cutly:taste";

function save(key, data) {
  try {
    sessionStorage.setItem(key, JSON.stringify(data));
  } catch {
    /* el navegador puede bloquear el almacenamiento */
  }
}

function read(key) {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveRecap(data) {
  save(RECAP_KEY, data);
}

export function readRecap() {
  return read(RECAP_KEY);
}

export function saveTaste(data) {
  save(TASTE_KEY, data);
}

export function readTaste() {
  return read(TASTE_KEY);
}

export const PLANS = [
  { id: "inicio", name: "Inicio", price: 29, videos: "10 vídeos al mes" },
  { id: "creador", name: "Creador", price: 79, videos: "40 vídeos al mes", recommended: true },
  { id: "ilimitado", name: "Ilimitado", price: 149, videos: "Vídeos sin límite" },
];

export function dailyPrice(price) {
  return (price / 30).toLocaleString("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}