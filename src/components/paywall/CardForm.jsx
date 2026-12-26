import { useState } from "react";
import { Lock } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { formatPrice } from "@/lib/planStore";
import { useAuth } from "@/lib/AuthContext";
import { crearCheckout } from "@/lib/server-fns";

export default function CardForm({ plan }) {
  const { user, isLoadingAuth, navigateToLogin } = useAuth();
  const crear = useServerFn(crearCheckout);
  const [yendo, setYendo] = useState(false);
  const [error, setError] = useState("");

  const pagar = async () => {
    if (isLoadingAuth || yendo) return;
    if (!user) {
      navigateToLogin();
      return;
    }

    setError("");
    setYendo(true);

    // Dentro de la vista previa (en un iframe) la pestaña se abre en el clic,
    // antes de esperar la sesión; si no, el navegador la bloquea.
    const enMarco = window.self !== window.top;
    const pestana = enMarco ? window.open("", "_blank") : null;
    if (enMarco && !pestana) {
      setYendo(false);
      setError("Permite las ventanas emergentes para ir al pago.");
      return;
    }
    if (pestana) pestana.opener = null;

    try {
      const { url } = await crear({ data: { plan: plan.id } });
      if (pestana) pestana.location.replace(url);
      else window.location.assign(url);
    } catch (e) {
      if (pestana) pestana.close();
      setYendo(false);
      setError(e?.message || "No hemos podido abrir el pago. Vuelve a intentarlo.");
    }
  };

  return (
    <div className="rounded-3xl border border-ink/12 bg-surface/60 p-5">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">Pago</p>

      <button
        type="button"
        onClick={pagar}
        disabled={yendo}
        className="mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-flame text-[15.5px] font-extrabold tracking-tight text-paper shadow-[0_16px_34px_-14px_rgba(223,75,38,0.7)] transition hover:bg-[#c8431f] active:scale-[0.99] disabled:opacity-70"
      >
        <Lock className="h-4 w-4" strokeWidth={2.6} />
        {yendo ? "Abriendo el pago…" : `Pagar ${formatPrice(plan.price)} € y empezar`}
      </button>

      <p className="mt-3 text-center text-[12px] font-bold leading-snug text-ink-soft">
        La tarjeta se mete en Stripe. Sin compromiso, cancela cuando quieras.
      </p>

      {error && (
        <p
          role="status"
          className="mt-3 rounded-xl bg-flame/10 px-3 py-2 text-center text-[12px] leading-snug text-ink"
        >
          {error}
        </p>
      )}
    </div>
  );
}