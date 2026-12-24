import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const ILIMITADOS = ["ilimitado", "anual"];

async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// La IP del visitante tal como la ve el borde; nunca se guarda en claro.
function ipDelVisitante(request) {
  const cabeceras = request.headers;
  const directa = cabeceras.get("cf-connecting-ip") || cabeceras.get("x-real-ip");
  if (directa) return directa.trim();
  const reenviada = cabeceras.get("x-forwarded-for");
  return reenviada ? reenviada.split(",")[0].trim() : "";
}

async function asegurarSuscripcion(base44, user) {
  const encontrada = await base44.entities.Subscription.filter({ user_id: user.id }, { limit: 1 });
  if (encontrada.items?.length) return encontrada.items[0];
  return base44.entities.Subscription.create({
    user_id: user.id,
    email: user.email,
    plan_id: "free",
    status: "free",
    videos_used: 0,
    videos_limit: 0,
    free_video_used: false,
  });
}

function resumen(sub) {
  const dePago = sub.status === "active" && sub.plan_id !== "free";
  const sinLimite = ILIMITADOS.includes(sub.plan_id);
  return {
    plan: sub.plan_id,
    status: sub.status,
    freeLeft: sub.free_video_used ? 0 : 1,
    videosLeft: dePago ? (sinLimite ? null : Math.max(0, (sub.videos_limit || 0) - (sub.videos_used || 0))) : 0,
  };
}

export const getEntitlement = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const sub = await asegurarSuscripcion(context.getBase44().asServiceRole, context.user);
    return { ...resumen(sub), emailVerified: Boolean(context.user.is_verified) };
  });

export const claimVideo = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ deviceHash: z.string().min(16).max(128) }))
  .handler(async ({ data, context }) => {
    const { user } = context;
    // Sin email verificado no hay vídeo gratis: es la primera barrera contra multicuentas.
    if (!user.is_verified) return { allowed: false, reason: "unverified", plan: "free", freeLeft: 0 };

    const base44 = context.getBase44().asServiceRole;
    const sub = await asegurarSuscripcion(base44, user);
    const sinLimite = ILIMITADOS.includes(sub.plan_id);

    if (sub.status === "active" && sub.plan_id !== "free") {
      const restantes = (sub.videos_limit || 0) - (sub.videos_used || 0);
      if (!sinLimite && restantes <= 0) return { allowed: false, reason: "quota", ...resumen(sub) };
      const actualizada = await base44.entities.Subscription.update(sub.id, {
        videos_used: (sub.videos_used || 0) + 1,
      });
      return { allowed: true, source: "plan", ...resumen(actualizada) };
    }

    if (sub.free_video_used) return { allowed: false, reason: "free_used", ...resumen(sub) };

    const ip = ipDelVisitante(getRequest());
    const ipHash = ip ? await sha256(ip) : "";

    const [porDispositivo, porIp] = await Promise.all([
      base44.entities.FreeVideoClaim.filter({ device_hash: data.deviceHash }, { limit: 1 }),
      ipHash
        ? base44.entities.FreeVideoClaim.filter({ ip_hash: ipHash }, { limit: 1 })
        : Promise.resolve({ items: [] }),
    ]);
    if (porDispositivo.items?.length) return { allowed: false, reason: "device", ...resumen(sub) };
    if (porIp.items?.length) return { allowed: false, reason: "ip", ...resumen(sub) };

    await base44.entities.FreeVideoClaim.create({
      device_hash: data.deviceHash,
      ip_hash: ipHash,
      user_id: user.id,
      email: user.email,
    });
    const actualizada = await base44.entities.Subscription.update(sub.id, {
      free_video_used: true,
      videos_used: 1,
    });
    return { allowed: true, source: "free", ...resumen(actualizada) };
  });