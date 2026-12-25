import { secrets } from "base44:runtime";
import { PLANES, PLAN_POR_PRECIO } from "@/lib/planes";

const VERSION = "2025-10-29.clover";

export async function stripe(ruta, opciones = {}) {
  const clave = secrets.get("STRIPE_SECRET_KEY");
  if (!clave) throw new Error("Falta la clave de Stripe.");
  const res = await fetch(`https://api.stripe.com/v1${ruta}`, {
    ...opciones,
    headers: {
      Authorization: `Bearer ${clave}`,
      "Stripe-Version": VERSION,
      ...(opciones.headers || {}),
    },
  });
  const datos = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(datos?.error?.message || "Stripe ha rechazado la operación.");
  return datos;
}

// Firma del webhook: HMAC-SHA256 de «timestamp.payload» con el secreto del endpoint.
export async function firmaValida(payload, cabecera, secreto) {
  if (!payload || !cabecera || !secreto) return false;
  const partes = cabecera.split(",").map((parte) => parte.trim());
  const sello = partes.find((parte) => parte.startsWith("t="))?.slice(2);
  const firmas = partes.filter((parte) => parte.startsWith("v1=")).map((parte) => parte.slice(3));
  if (!sello || !firmas.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(sello)) > 300) return false;

  const llave = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secreto),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    llave,
    new TextEncoder().encode(`${sello}.${payload}`),
  );
  const hex = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return firmas.some((firma) => firma.length === hex.length && firma === hex);
}

export async function verificarWebhook(payload, cabecera) {
  const secreto = secrets.get("STRIPE_WEBHOOK_SECRET");
  return firmaValida(payload, cabecera, secreto);
}

export function planDeSuscripcion(sub) {
  const precio = sub?.items?.data?.[0]?.price?.id || sub?.plan?.id || null;
  return (precio && PLAN_POR_PRECIO[precio]) || null;
}

// Stripe movió el fin de periodo a los items: se leen los dos sitios.
export function finDePeriodo(sub) {
  const fin = sub?.current_period_end || sub?.items?.data?.[0]?.current_period_end;
  if (!fin) return null;
  return new Date(fin * 1000).toISOString().slice(0, 10);
}

export async function buscarSuscripcion(base44, { userId, subscriptionId, customerId }) {
  if (subscriptionId) {
    const porSuscripcion = await base44.entities.Subscription.filter(
      { stripe_subscription_id: subscriptionId },
      { limit: 1 },
    );
    if (porSuscripcion.items?.length) return porSuscripcion.items[0];
  }
  if (userId) {
    const porUsuario = await base44.entities.Subscription.filter({ user_id: userId }, { limit: 1 });
    if (porUsuario.items?.length) return porUsuario.items[0];
  }
  if (customerId) {
    const porCliente = await base44.entities.Subscription.filter(
      { stripe_customer_id: customerId },
      { limit: 1 },
    );
    if (porCliente.items?.length) return porCliente.items[0];
  }
  return null;
}

// Deja la cuenta con el plan pagado. `reiniciarUso` solo al comprar, no en cada aviso de Stripe.
export async function activarPlan(
  base44,
  {
    userId,
    email,
    planId,
    subscriptionId = null,
    customerId = null,
    periodEnd = null,
    status = "active",
    reiniciarUso = false,
  },
) {
  const plan = PLANES[planId];
  if (!plan || !userId) return null;
  const datos = {
    plan_id: planId,
    status,
    videos_limit: plan.videosLimit,
    period_end: periodEnd,
    stripe_subscription_id: subscriptionId,
    stripe_customer_id: customerId,
  };
  if (reiniciarUso) datos.videos_used = 0;

  const encontradas = await base44.entities.Subscription.filter({ user_id: userId }, { limit: 1 });
  if (encontradas.items?.length) {
    return base44.entities.Subscription.update(encontradas.items[0].id, datos);
  }
  return base44.entities.Subscription.create({
    user_id: userId,
    email: email || "",
    videos_used: 0,
    free_video_used: false,
    ...datos,
  });
}

export async function procesarEvento(base44, evento) {
  const tipo = evento?.type;
  const objeto = evento?.data?.object;
  if (!tipo || !objeto) return;

  if (tipo === "checkout.session.completed" || tipo === "checkout.session.async_payment_succeeded") {
    // Cobro de prueba del propio panel de Base44: no es un cliente.
    if (objeto.metadata?.base44_test_checkout === "true") return;
    const userId = objeto.metadata?.user_id || objeto.client_reference_id;
    const planId = objeto.metadata?.plan;
    if (!userId || !PLANES[planId]) return;
    if (objeto.payment_status !== "paid" && objeto.status !== "complete") return;

    let periodEnd = null;
    let subscriptionId = null;
    let customerId = objeto.customer || null;
    if (objeto.subscription) {
      const sub = await stripe(`/subscriptions/${objeto.subscription}`);
      subscriptionId = sub.id;
      customerId = sub.customer || customerId;
      periodEnd = finDePeriodo(sub);
    }
    await activarPlan(base44, {
      userId,
      email: objeto.customer_details?.email,
      planId,
      subscriptionId,
      customerId,
      periodEnd,
      reiniciarUso: true,
    });
    return;
  }

  if (tipo === "customer.subscription.updated" || tipo === "customer.subscription.deleted") {
    const sub = objeto;
    const cuenta = await buscarSuscripcion(base44, {
      userId: sub.metadata?.user_id,
      subscriptionId: sub.id,
      customerId: sub.customer,
    });
    if (!cuenta) return;

    if (tipo === "customer.subscription.deleted") {
      await base44.entities.Subscription.update(cuenta.id, {
        status: "canceled",
        videos_limit: 0,
      });
      return;
    }

    const estado =
      sub.status === "active" || sub.status === "trialing"
        ? "active"
        : sub.status === "past_due" || sub.status === "unpaid"
          ? "past_due"
          : sub.status === "canceled"
            ? "canceled"
            : cuenta.status;
    const datos = {
      status: estado,
      stripe_subscription_id: sub.id,
      stripe_customer_id: sub.customer || null,
      period_end: finDePeriodo(sub),
    };
    const planId = planDeSuscripcion(sub);
    if (planId && planId !== cuenta.plan_id) {
      datos.plan_id = planId;
      datos.videos_limit = PLANES[planId].videosLimit;
      datos.videos_used = 0;
    }
    await base44.entities.Subscription.update(cuenta.id, datos);
    return;
  }

  if (tipo === "invoice.payment_failed") {
    const cuenta = await buscarSuscripcion(base44, {
      subscriptionId: objeto.subscription,
      customerId: objeto.customer,
    });
    if (!cuenta) return;
    await base44.entities.Subscription.update(cuenta.id, { status: "past_due" });
  }
}