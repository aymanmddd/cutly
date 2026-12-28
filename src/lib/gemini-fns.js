import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

// Función de servidor para usar Gemini desde la app. El prompt lo pone la app,
// nunca un visitante anónimo, y la clave se queda en el servidor.
export const probarGemini = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ prompt: z.string().max(1000).optional() }))
  .handler(async ({ data }) => {
    const { generarConGemini } = await import("@/lib/gemini.server");
    return generarConGemini({
      prompt: data.prompt?.trim() || "Responde en una sola frase: la conexión con Gemini funciona.",
      maxTokens: 200,
    });
  });