import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { IDIOMA_POR_ID } from "@/lib/languages";

const ILIMITADOS = ["ilimitado", "anual"];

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

    const yaUsado = await base44.entities.FreeVideoClaim.filter(
      { device_hash: data.deviceHash },
      { limit: 1 },
    );
    if (yaUsado.items?.length) return { allowed: false, reason: "device", ...resumen(sub) };

    await base44.entities.FreeVideoClaim.create({
      device_hash: data.deviceHash,
      user_id: user.id,
      email: user.email,
    });
    const actualizada = await base44.entities.Subscription.update(sub.id, {
      free_video_used: true,
      videos_used: 1,
    });
    return { allowed: true, source: "free", ...resumen(actualizada) };
  });

// Doblaje: transcribe la voz, la traduce y genera una voz sintética en el idioma pedido.
export const doblarVoz = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ fileUri: z.string().min(4).max(500), idioma: z.string().min(2).max(8) }))
  .handler(async ({ data, context }) => {
    const idioma = IDIOMA_POR_ID[data.idioma];
    if (!idioma) return { ok: false, error: "Ese idioma no está disponible para doblar." };

    const core = context.getBase44().asServiceRole.integrations.Core;
    try {
      const transcripcion = await core.TranscribeAudio({ audio_url: data.fileUri });
      const original = String(transcripcion || "").trim();
      if (original.length < 2) {
        return { ok: false, error: "No hemos encontrado voz en este vídeo, así que no hay nada que doblar." };
      }

      const traducido = await core.InvokeLLM({
        prompt: `Eres traductor de vídeos. Traduce al ${idioma.label} el texto que va entre las marcas <<< >>>. Devuelve solo la traducción, sin comillas ni comentarios, manteniendo el tono natural de alguien hablando a cámara.\n<<<\n${original.slice(0, 5000)}\n>>>`,
      });
      const texto = String(traducido || "").trim();
      if (texto.length < 2) return { ok: false, error: "No hemos podido traducir la voz de este vídeo." };

      const voz = await core.GenerateSpeech({ text: texto.slice(0, 4500), language_code: idioma.id });
      if (!voz?.url) return { ok: false, error: "No hemos podido generar la voz doblada." };

      return { ok: true, url: voz.url, idioma: idioma.id, original: original.slice(0, 300), traducido: texto.slice(0, 300) };
    } catch {
      return { ok: false, error: "El doblaje ha fallado. Vuelve a intentarlo en un momento." };
    }
  });