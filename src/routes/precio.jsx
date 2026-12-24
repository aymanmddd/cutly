import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import Wordmark from "@/components/landing/Wordmark";
import PlanPicker from "@/components/paywall/PlanPicker";
import CardForm from "@/components/paywall/CardForm";
import Guarantee from "@/components/paywall/Guarantee";
import Faq from "@/components/paywall/Faq";
import { PLANS, dailyPrice, formatPrice, readRecap, readTaste } from "@/lib/planStore";
import { formatHours } from "@/lib/quiz";
import { formatClock, formatSpan } from "@/lib/videoAnalysis";
import SiteFooter from "@/components/SiteFooter";
import { metaFor } from "@/lib/site";
import { medir } from "@/lib/analytics";

export const Route = createFileRoute("/precio")({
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
  const [planId, setPlanId] = useState("mensual");
  const [recap, setRecap] = useState(null);
  const [taste, setTaste] = useState(null);

  useEffect(() => {
    setRecap(readRecap());
    setTaste(readTaste());
    medir("paywall_visto");
  }, []);

  const plan = PLANS.find((item) => item.id === planId);
  const daily = dailyPrice(plan);
  const silenceSeconds = taste ? Math.round(taste.silenceTotal) : 0;

  return (
    <main className="min-h-[100dvh] bg-paper text-ink">
      <div className="mx-auto w-full max-w-[560px] px-5 pb-16 pt-6 sm:px-8 md:pt-10">
        <header>
          <Wordmark />
        </header>

        <h1 className="mt-8 font-display text-[1.95rem] font-normal leading-[1.06] tracking-[-0.01em] sm:text-[2.4rem]">
          Tu plan está <span className="italic text-flame">listo</span>.
        </h1>

        <div className="mt-4 rounded-3xl border border-ink/12 bg-white/60 p-5">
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
              {daily ? `: ${daily} € al día` : ""}.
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