import { createFileRoute } from "@tanstack/react-router";

// Endpoint de prueba. No acepta texto del visitante: siempre lanza el mismo
// prompt corto, así nadie puede usar la clave como pasarela gratuita.
export const Route = createFileRoute("/api/public-routes/gemini-test")({
  server: {
    handlers: {
      GET: async () => {
        const { generarConGemini } = await import("@/lib/gemini.server");
        const inicio = Date.now();
        const resultado = await generarConGemini({
          prompt: "Responde únicamente con la palabra: OK",
          temperatura: 0,
          maxTokens: 32,
        });
        return Response.json(
          { ...resultado, ms: Date.now() - inicio, cuando: new Date().toISOString() },
          { status: resultado.ok ? 200 : 502 },
        );
      },
    },
  },
});