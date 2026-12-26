import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useAuth } from "@/lib/AuthContext";
import { confirmarPago } from "@/lib/server-fns";
import Wordmark from "@/components/landing/Wordmark";
import ThemeToggle from "@/components/ThemeToggle";
import PlanPicker from "@/components/paywall/PlanPicker";
import CardForm from "@/components/paywall/CardForm";
import Guarantee from "@/components/paywall/Guarantee";
import Faq from "@/components/paywall/Faq";
import { PLANS, formatPrice, readRecap, readTaste, unitPrice } from "@/lib/planStore";
import { formatHours } from "@/lib/quiz";
import { formatClock, formatSpan } from "@/lib/videoAnalysis";
import SiteFooter from "@/components/SiteFooter";
import { metaFor } from "@/lib/site";
import { medir } from "@/lib/analytics";

export const Route = createFileRoute("/precio")({
  validateSearch: (search) => ({
    checkout: typeof search.checkout === "string" ? search.checkout : undefined,
    session_id: typeof search.session_id === "string" ? search.session_id : undefined,
  }),
  head: () => ({
    meta: metaFor({
      title: "Tu plan — Cutly",
      description:
        "Desbloquea el vídeo montado: cortes aplicados, subtítulos y música. 30 días de garantía.",
      path: "/precio",
    }),
  }),
  component: Precio,
});

function Precio() {
  const { checkout, session_id: sessionId } = Route.useSearch();
  const { isAuthenticated } = useAuth();
  const confirmar = useServerFn(confirmarPago);
  const [planId, setPlanId] = useState("mensual");
  const [recap, setRecap] = useState(null);
  const [taste, setTaste] = useState(null);
  const [pago, setPago] = useState({ estado: "idle", mensaje: "", plan: null });

  useEffect(() => {
    setRecap(readRecap());
    setTaste(readTaste());
    medir("paywall_visto");
  }, []);

  // Al volver de Stripe se confirma la sesión y se activa el plan.
  useEffect(() => {
    if (checkout !== "success" || !sessionId || !isAuthenticated) return;
    let vivo = true;
    setPago({ estado: "confirmando", mensaje: "", plan: null });
    confirmar({ data: { sessionId } })
      .then((salida) => {
        if (!vivo) return;
        if (salida?.ok) {
          setPago({ estado: "listo", mensaje: "", plan: salida.plan });
          medir("pago_confirmado");
        } else {
          setPago({
            estado: "error",
            mensaje: salida?.error || "No hemos podido confirmar el pago.",
            plan: null,
          });
        }
      })
      .catch((error) => {
        if (!vivo) return;
        setPago({
          estado: "error",
          mensaje: error?.message || "No hemos podido confirmar el pago.",
          plan: null,
        });
      });
    return () => {
      vivo = false;
    };
  }, [checkout, sessionId, isAuthenticated]);

  const plan = PLANS.find((item) => item.id === planId);
  const unit = unitPrice(plan);
  const silenceSeconds = taste ? Math.round(taste.silenceTotal) : 0;

  return (
    <main className="min-h-[100dvh] bg-paper text-ink">
      <div className="mx-auto w-full max-w-[560px] px-5 pb-16 pt-6 sm:px-8 md:pt-10">
        <header className="flex items-center justify-between gap-3">
          <Wordmark />
          <ThemeToggle />
        </header>

        <h1 className="mt-8 font-display text-[1.95rem] font-normal leading-[1.06] tracking-[-0.01em] sm:text-[2.4rem]">
          Tu plan está <span className="italic text-flame">listo</span>.
        </h1>

        {checkout === "success" && (
          <div className="mt-4 rounded-3xl border border-flame/30 bg-flame/[0.08] px-5 py-4">
            {pago.estado === "confirmando" && (
              <p className="text-[13px] font-extrabold">Confirmando tu pago…</p>
            )}
            {pago.estado === "listo" && (
              <>
                <p className="text-[14px] font-extrabold leading-snug">
                  Pago confirmado. Tu plan{" "}
                  {PLANS.find((item) => item.id === pago.plan)?.name || "de pago"} ya está activo.
                </p>
                <p className="mt-1 text-[12.5px] leading-snug text-ink-soft">
                  Vuelve a tu vídeo y monta cuando quieras.
                </p>
                <Link
                  to="/bienvenida"
                  className="mt-3 inline-flex h-10 items-center rounded-full bg-flame px-4 text-[13px] font-extrabold text-paper transition hover:bg-[#c8431f]"
                >
                  Ir a montar mi vídeo
                </Link>
              </>
            )}
            {pago.estado === "error" && (
              <p className="text-[13px] leading-snug text-ink">{pago.mensaje}</p>
            )}
          </div>
        )}

        {checkout === "cancel" && (
          <p className="mt-4 rounded-2xl bg-ink/[0.06] px-4 py-3 text-[12.5px] leading-snug text-ink-soft">
            No se ha cobrado nada. Puedes elegir tu plan cuando quieras.
          </p>
        )}

        <div className="mt-4 rounded-3xl border border-ink/12 bg-surface/60 p-5">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
            Lo que ya está hecho
          </p>
          <p className="mt-2 text-[14px] font-bold leading-snug">
            {taste ? (
              <>
                Medimos tu vídeo: {taste.silences}{" "}
                {taste.silences === 1 ? "silencio" : "silencios"}, {formatSpan(silenceSeconds)}{" "}
                fuera. Pasa de {formatClock(taste.duration)} a{" "}
                {formatClock(taste.duration - silenceSeconds)}.
              </>
            ) : (
              <>Los cortes de tu vídeo ya están calculados.</>
            )}
          </p>
          <p className="mt-1.5 text-[12.5px] leading-snug text-ink-soft">
            El plan es lo que los aplica de verdad, añade los subtítulos y la música, y te deja el
            vídeo listo para descargar.
          </p>
        </div>

        {recap && (
          <div className="mt-3 rounded-3xl bg-ink p-5 text-paper">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-paper/50">
              Lo que recuperas
            </p>
            <p className="mt-2 flex items-baseline gap-1.5">
              <span className="font-display text-[2.6rem] leading-none text-flame">
                {formatHours(recap.hoursBack)}
              </span>
              <span className="text-[12px] font-extrabold uppercase tracking-[0.12em] text-paper/50">
                al mes
              </span>
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-paper/70">
              Hoy se te van {formatHours(recap.hoursToday)} al mes montando
              {recap.euros > 0 ? `, y ${recap.euros} €` : ""}. Con {plan.name},{" "}
              {formatPrice(plan.price)} €{plan.suffix}
              {unit ? `: ${unit}` : ""}.
            </p>
          </div>
        )}

        <div className="mt-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
            Elige tu plan
          </p>
          <div className="mt-3">
            <PlanPicker plans={PLANS} selected={planId} onSelect={setPlanId} />
          </div>
        </div>

        <div className="mt-3">
          <Guarantee />
        </div>

        <div className="mt-3">
          <CardForm plan={plan} />
        </div>

        <p className="mt-3 text-center text-[11.5px] text-ink-soft">
          ¿Ya eres cliente?{" "}
          <Link
            to="/bienvenida"
            className="font-extrabold text-ink underline decoration-ink/20 underline-offset-4"
          >
            Entra en tu espacio
          </Link>
        </p>

        <div className="mt-8">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
            Antes de pagar
          </p>
          <div className="mt-3">
            <Faq hours={recap ? formatHours(recap.hoursToday) : null} />
          </div>
        </div>

        <SiteFooter />
      </div>
    </main>
  );
}