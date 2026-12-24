import { useState } from "react";
import { Lock } from "lucide-react";
import { formatPrice } from "@/lib/planStore";

const FIELD =
  "h-11 w-full rounded-xl border border-ink/15 bg-white px-3 text-[14px] font-semibold text-ink placeholder:font-normal placeholder:text-ink-soft/70 focus:border-flame focus:outline-none focus:ring-1 focus:ring-flame";

export default function CardForm({ plan }) {
  const [notice, setNotice] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setNotice("El pago todavía no está activo. No se ha cobrado nada.");
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-ink/12 bg-white/60 p-5">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
        Pago
      </p>

      <div className="mt-3 space-y-2.5">
        <input
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder="Tu email, para enviarte el vídeo"
          aria-label="Tu email"
          className={FIELD}
        />
        <input
          type="text"
          name="card"
          autoComplete="cc-number"
          inputMode="numeric"
          maxLength={19}
          placeholder="1234 1234 1234 1234"
          aria-label="Número de tarjeta"
          className={FIELD}
        />
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="text"
            name="expiry"
            autoComplete="cc-exp"
            inputMode="numeric"
            maxLength={5}
            placeholder="MM/AA"
            aria-label="Caducidad"
            className={FIELD}
          />
          <input
            type="text"
            name="cvc"
            autoComplete="cc-csc"
            inputMode="numeric"
            maxLength={4}
            placeholder="CVC"
            aria-label="Código de seguridad"
            className={FIELD}
          />
        </div>
      </div>

      <button
        type="submit"
        className="mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-flame text-[15.5px] font-extrabold tracking-tight text-paper shadow-[0_16px_34px_-14px_rgba(223,75,38,0.7)] transition hover:bg-[#c8431f] active:scale-[0.99]"
      >
        <Lock className="h-4 w-4" strokeWidth={2.6} />
        Pagar {formatPrice(plan.price)} € y empezar
      </button>

      <p className="mt-3 text-center text-[12px] font-bold text-ink-soft">
        Sin compromiso, cancela cuando quieras.
      </p>

      {notice && (
        <p
          role="status"
          className="mt-3 rounded-xl bg-ink/[0.06] px-3 py-2 text-center text-[12px] leading-snug text-ink-soft"
        >
          {notice}
        </p>
      )}
    </form>
  );
}