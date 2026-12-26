import { Link, rootRouteId, useMatch, useRouter } from "@tanstack/react-router";
import Wordmark from "@/components/landing/Wordmark";
import SiteFooter from "@/components/SiteFooter";

export function DefaultCatchBoundary({ error }) {
  const router = useRouter();
  const isRoot = useMatch({ strict: false, select: (state) => state.id === rootRouteId });

  return (
    <main className="min-h-[100dvh] bg-paper text-ink">
      <div className="mx-auto w-full max-w-[560px] px-5 pb-16 pt-6 sm:px-8 md:pt-10">
        <header>
          <Wordmark />
        </header>

        <div className="mt-12">
          <h1 className="font-display text-[1.8rem] leading-[1.1]">
            Algo se ha roto por aquí.
          </h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-ink-soft">
            No es culpa tuya. Vuelve a intentarlo y, si sigue igual, escríbenos: lo miramos.
          </p>
          {error?.message && (
            <p className="mt-3 rounded-xl bg-ink/[0.06] px-3 py-2 text-[11.5px] leading-relaxed text-ink-soft">
              {error.message}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => router.invalidate()}
              className="inline-flex h-12 items-center justify-center rounded-full bg-flame px-6 text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-[#c8431f] active:scale-[0.99]"
            >
              Reintentar
            </button>
            {isRoot ? (
              <Link
                to="/"
                className="inline-flex h-12 items-center justify-center rounded-full border border-ink/15 px-6 text-[14px] font-extrabold text-ink transition hover:border-ink/35 hover:bg-surface"
              >
                Ir al inicio
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => window.history.back()}
                className="inline-flex h-12 items-center justify-center rounded-full border border-ink/15 px-6 text-[14px] font-extrabold text-ink transition hover:border-ink/35 hover:bg-surface"
              >
                Volver atrás
              </button>
            )}
          </div>
        </div>

        <SiteFooter />
      </div>
    </main>
  );
}