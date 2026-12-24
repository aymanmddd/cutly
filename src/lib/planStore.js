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
  {
    id: "suelto",
    name: "Vídeo suelto",
    price: 4.99,
    suffix: "/vídeo",
    period: "once",
    videos: "Un vídeo, sin suscripción",
  },
  {
    id: "mensual",
    name: "40 vídeos",
    price: 14.99,
    suffix: "/mes",
    period: "month",
    videos: "Hasta 40 vídeos al mes",
    recommended: true,
  },
  {
    id: "ilimitado",
    name: "Ilimitado",
    price: 19.99,
    suffix: "/mes",
    period: "month",
    videos: "Vídeos sin límite",
  },
  {
    id: "anual",
    name: "Ilimitado anual",
    price: 199,
    suffix: "/año",
    period: "year",
    videos: "Vídeos sin límite, dos meses gratis",
  },
];

export function formatPrice(price) {
  return price.toLocaleString("es-ES", {
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

// Precio por día solo tiene sentido en los planes que se renuevan.
export function dailyPrice(plan) {
  if (plan.period === "once") return null;
  const days = plan.period === "year" ? 365 : 30;
  return (plan.price / days).toLocaleString("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}