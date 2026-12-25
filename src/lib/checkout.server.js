import { getRequestHeader } from "@tanstack/react-start/server";
import { PLANES } from "@/lib/planes";
import { SITE_URL } from "@/lib/site";
import { activarPlan, finDePeriodo, stripe } from "@/lib/stripe.server";

const APP_ID = import.meta.env.VITE_BASE44_APP_ID;

// El origen público lo pone la plataforma; nunca se toma de lo que manda el navegador.
function origen() {
  const cabecera = getRequestHeader("Base44-Api-Url") || getRequestHeader("X-Base44-App-Url");
  return (cabecera || SITE_URL).replace(/\/$/, "");
}

export async function crearSesionPago(user, planId) {
  const plan = PLANES[planId];
  if (!plan) throw new Error("Ese plan no existe.");

  const base = origen();
  const cuerpo = new URLSearchParams();
  cuerpo.set("mode", plan.modo);
  cuerpo.set("line_items[0][price]", plan.priceId);
  cuerpo.set("line_items[0][quantity]", "1");
  cuerpo.set("success_url", `${base}/precio?checkout=success&session_id={CHECKOUT_SESSION_ID}`);
  cuerpo.set("cancel_url", `${base}/precio?checkout=cancel`);
  cuerpo.set("client_reference_id", user.id);
  cuerpo.set("customer_email", user.email);
  cuerpo.set("locale", "es");
  cuerpo.set("metadata[user_id]", user.id);
  cuerpo.set("metadata[plan]", planId);
  if (APP_ID) {
    cuerpo.set("metadata[base44_app_id]", APP_ID);
    cuerpo.set("subscription_data[metadata][base44_app_id]", APP_ID);
  }
  if (plan.modo === "subscription") {
    cuerpo.set("subscription_data[metadata][user_id]", user.id);
    cuerpo.set("subscription_data[metadata][plan]", planId);
  }

  const sesion = await stripe("/checkout/sessions", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "Idempotency-Key": `cutly-${user.id}-${planId}-${Date.now()}`,
    },
    body: cuerpo.toString(),
  });
  if (!sesion?.url) throw new Error("Stripe no ha devuelto la página de pago.");
  return { url: sesion.url, sessionId: sesion.id };
}

// Al volver del pago: se comprueba la sesión contra Stripe y se activa el plan.
export async function confirmarSesionPago(base44, user, sessionId) {
  const sesion = await stripe(`/checkout/sessions/${encodeURIComponent(sessionId)}`);
  const duenio = sesion?.metadata?.user_id || sesion?.client_reference_id;
  if (duenio !== user.id) return { ok: false, error: "Este pago no es de tu cuenta." };

  const planId = sesion?.metadata?.plan;
  if (!PLANES[planId]) return { ok: false, error: "No reconocemos el plan de este pago." };

  const pagado = sesion.payment_status === "paid" || sesion.status === "complete";
  if (!pagado) return { ok: false, error: "El pago todavía no está confirmado." };

  let periodEnd = null;
  let subscriptionId = null;
  let customerId = sesion.customer || null;
  if (sesion.subscription) {
    const sub = await stripe(`/subscriptions/${sesion.subscription}`);
    subscriptionId = sub.id;
    customerId = sub.customer || customerId;
    periodEnd = finDePeriodo(sub);
  }

  await activarPlan(base44, {
    userId: user.id,
    email: user.email,
    planId,
    subscriptionId,
    customerId,
    periodEnd,
    reiniciarUso: true,
  });

  return { ok: true, plan: planId, periodEnd };
}