import { Link } from "@tanstack/react-router";
import Wordmark from "@/components/landing/Wordmark";
import SiteFooter from "@/components/SiteFooter";

export function NotFound({ children }) {
  return (
    <main className="min-h-[100dvh] bg-paper text-ink">
      <div className="mx-auto w-full max-w-[560px] px-5 pb-16 pt-6 sm:px-8 md:pt-10">
        <header>
          <Wordmark />
        </header>

        <div className="mt-12">
          <p className="font-display text-[4rem] leading-none text-flame">404</p>
          <h1 className="mt-3 font-display text-[1.8rem] leading-[1.1]">
            Esta página no existe.
          </h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-ink-soft">
            {children ?? "Puede que el enlace esté mal escrito o que la página se haya movido."}
          </p>

          <Link
            to="/"
            className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-flame px-6 text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-[#c8431f] active:scale-[0.99]"
          >
            Volver al inicio
          </Link>
        </div>

        <SiteFooter />
      </div>
    </main>
  );
}