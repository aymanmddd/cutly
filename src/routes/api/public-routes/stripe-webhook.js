import { createFileRoute } from "@tanstack/react-router";

// El webhook de Stripe: solo se atiende lo que venga firmado con el secreto del endpoint.
// Todo lo que toca Stripe y secretos se carga aquí dentro, nunca en el navegador.
export const Route = createFileRoute("/api/public-routes/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const { verificarWebhook, procesarEvento } = await import("@/lib/stripe.server");
        const payload = await request.text();
        const firma = request.headers.get("stripe-signature");

        if (!(await verificarWebhook(payload, firma))) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        let evento;
        try {
          evento = JSON.parse(payload);
        } catch {
          return Response.json({ error: "Bad payload" }, { status: 400 });
        }

        try {
          await procesarEvento(context.getBase44().asServiceRole, evento);
          return Response.json({ received: true });
        } catch (error) {
          console.log("Webhook de Stripe: ", error?.message);
          return Response.json({ error: error?.message || "Error" }, { status: 500 });
        }
      },
    },
  },
});