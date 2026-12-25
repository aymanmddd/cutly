// El catálogo de cobro en un solo sitio: el precio de Stripe y lo que da cada plan.
// Los precios viven en Stripe (en euros); aquí solo se guardan sus ids.
export const PLANES = {
  suelto: { priceId: "price_1Uqc68GVNGzb1bVMSO8E10v9", modo: "payment", videosLimit: 1 },
  mensual: { priceId: "price_1Uqc68GVNGzb1bVMiLQWSRit", modo: "subscription", videosLimit: 40 },
  ilimitado: { priceId: "price_1Uqc68GVNGzb1bVMpuyvEtjW", modo: "subscription", videosLimit: 0 },
  anual: { priceId: "price_1Uqc69GVNGzb1bVMUaKhdyn1", modo: "subscription", videosLimit: 0 },
};

export const PLAN_POR_PRECIO = Object.fromEntries(
  Object.entries(PLANES).map(([id, plan]) => [plan.priceId, id]),
);