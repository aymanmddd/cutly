import { POSICIONES_MARCA, TONOS_MARCA } from "@/lib/extras";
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

// Pago con Stripe: se crea la sesión aquí y la tarjeta se mete en Stripe, nunca en Cutly.
export const crearCheckout = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ plan: z.enum(["suelto", "mensual", "ilimitado", "anual"]) }))
  .handler(async ({ data, context }) => {
    const { crearSesionPago } = await import("@/lib/checkout.server");
    return crearSesionPago(context.user, data.plan);
  });

// Al volver del pago se confirma contra Stripe y se activa el plan de la cuenta.
export const confirmarPago = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ sessionId: z.string().min(8).max(200) }))
  .handler(async ({ data, context }) => {
    const { confirmarSesionPago } = await import("@/lib/checkout.server");
    return confirmarSesionPago(context.getBase44().asServiceRole, context.user, data.sessionId);
  });

// Lo que dice el vídeo. Sirve igual para doblar y para subtitular.
export const transcribirVoz = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ fileUri: z.string().min(4).max(500) }))
  .handler(async ({ data, context }) => {
    try {
      const transcripcion = await context
        .getBase44()
        .asServiceRole.integrations.Core.TranscribeAudio({ audio_url: data.fileUri });
      const texto = String(transcripcion || "").trim();
      if (texto.length < 2) {
        // El servicio respondió bien: simplemente no había voz en ese tramo.
        return {
          ok: false,
          vacio: true,
          status: 200,
          error: "No hemos encontrado voz en este vídeo.",
          detalle: "transcripción vacía",
        };
      }
      return { ok: true, texto };
    } catch (error) {
      // El motivo real queda en el registro: sin él solo se puede adivinar.
      const detalle = `${error?.status || error?.response?.status || "sin estado"}: ${
        error?.message || "sin mensaje"
      }`;
      console.error("TranscribeAudio falló", detalle, error?.response?.data ?? "");
      return {
        ok: false,
        error: "No hemos podido transcribir la voz de este vídeo.",
        detalle,
        // El estado real: 429 significa límite de peticiones, y eso se reintenta, no se pierde.
        status: error?.status || error?.response?.status || null,
      };
    }
  });

export const traducirTexto = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ texto: z.string().min(1).max(6000), idioma: z.string().min(2).max(8) }))
  .handler(async ({ data, context }) => {
    const idioma = IDIOMA_POR_ID[data.idioma];
    if (!idioma) return { ok: false, error: "Ese idioma no está disponible." };
    try {
      const traducido = await context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
        prompt: `Eres traductor de vídeos. Traduce al ${idioma.label} el texto que va entre las marcas <<< >>>. Devuelve solo la traducción, sin comillas ni comentarios, manteniendo el tono natural de alguien hablando a cámara.\n<<<\n${data.texto}\n>>>`,
      });
      const texto = String(traducido || "").trim();
      if (texto.length < 2) return { ok: false, error: `No hemos podido traducir al ${idioma.label.toLowerCase()}.` };
      return { ok: true, texto };
    } catch {
      return { ok: false, error: `No hemos podido traducir al ${idioma.label.toLowerCase()}.` };
    }
  });

export const generarVoz = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ texto: z.string().min(1).max(5000), idioma: z.string().min(2).max(8) }))
  .handler(async ({ data, context }) => {
    const idioma = IDIOMA_POR_ID[data.idioma];
    if (!idioma) return { ok: false, error: "Ese idioma no está disponible para doblar." };
    try {
      const voz = await context
        .getBase44()
        .asServiceRole.integrations.Core.GenerateSpeech({ text: data.texto, language_code: idioma.id });
      if (!voz?.url) return { ok: false, error: "No hemos podido generar la voz doblada." };
      return { ok: true, url: voz.url };
    } catch {
      return { ok: false, error: "El doblaje ha fallado. Vuelve a intentarlo en un momento." };
    }
  });
// La IA mira cada foto, reconoce qué es y decide en qué segundo va según lo que pidió el usuario.
export const colocarFotos = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      pedido: z.string().max(2000),
      duracion: z.number().positive().max(900),
      fotos: z
        .array(z.object({ id: z.string().max(60), nombre: z.string().max(80), fileUri: z.string().min(4).max(500) }))
        .min(1)
        .max(8),
    }),
  )
  .handler(async ({ data, context }) => {
    try {
      const { Core } = context.getBase44().integrations;
      const firmadas = await Promise.all(data.fotos.map((f) => Core.CreateFileSignedUrl({ file_uri: f.fileUri })));
      const lista = data.fotos.map((f, i) => `Imagen ${i + 1}: id "${f.id}", nombre "${f.nombre}"`).join("\n");
      const salida = await Core.InvokeLLM({
        prompt: `Colocas fotos en un vídeo de ${Math.round(data.duracion)} segundos. Mira cada imagen para reconocer qué muestra (las imágenes van en el mismo orden que la lista). El usuario puede referirse a ellas por su nombre o describiéndolas. Para cada una decide: "uso" es "marca" solo si pide que sea marca de agua o logo fijo, y "momento" en otro caso; "segundo" es cuándo aparece (0 si es marca); "posicion" de la marca es "arriba-derecha" salvo que pida otro sitio; "tono" es "normal" salvo que la pida transparente, muy transparente o brillante. Si el pedido no dice nada de una foto, úsala en un momento donde quede bien.\n${lista}\nPedido del usuario: <<<${data.pedido}>>>`,
        file_urls: firmadas.map((f) => f.signed_url),
        response_json_schema: {
          type: "object",
          properties: {
            fotos: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  segundo: { type: "number" },
                  uso: { type: "string", enum: ["momento", "marca"] },
                  posicion: { type: "string", enum: POSICIONES_MARCA.map((p) => p.id) },
                  tono: { type: "string", enum: TONOS_MARCA.map((t) => t.id) },
                },
                required: ["id", "segundo", "uso", "posicion", "tono"],
              },
            },
          },
          required: ["fotos"],
        },
      });
      return { ok: true, fotos: salida?.fotos || [] };
    } catch (error) {
      console.error("colocarFotos falló", error?.message);
      return { ok: false, error: "La IA no ha podido colocar las fotos. Escribe tú el segundo." };
    }
  });
