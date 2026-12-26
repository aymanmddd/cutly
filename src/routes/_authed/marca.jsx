import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import Wordmark from "@/components/landing/Wordmark";
import SiteFooter from "@/components/SiteFooter";
import MarcaEditor from "@/components/marca/MarcaEditor";
import { MARCA_POR_DEFECTO, cargarMarca } from "@/lib/brandKit";

export const Route = createFileRoute("/_authed/marca")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Tu kit de marca — Cutly" },
      { description: "Tu logo, tus colores y tu tipografía, aplicados a todos tus vídeos." },
    ],
  }),
  component: Marca,
});

function Marca() {
  const { user } = Route.useRouteContext();
  const [kit, setKit] = useState(null);

  useEffect(() => {
    cargarMarca(user.id)
      .then(setKit)
      .catch(() => setKit(MARCA_POR_DEFECTO));
  }, [user.id]);

  return (
    <main className="min-h-[100dvh] bg-paper text-ink">
      <div className="mx-auto w-full max-w-[560px] px-5 pb-16 pt-6 sm:px-8 md:pt-10">
        <header className="flex items-center justify-between gap-3">
          <Wordmark />
          <Link
            to="/bienvenida"
            className="text-[12px] font-bold text-ink-soft underline decoration-ink/20 underline-offset-4 transition hover:text-ink"
          >
            Volver al vídeo
          </Link>
        </header>

        <h1 className="mt-8 font-display text-[1.95rem] leading-[1.06] tracking-[-0.01em] sm:text-[2.4rem]">
          Tu kit de <span className="italic text-flame">marca</span>.
        </h1>
        <p className="mt-2.5 text-[14px] leading-snug text-ink-soft">
          Se guarda en tu cuenta y entra en todos los vídeos que montes, también en los subtítulos.
        </p>

        <div className="mt-5">
          {kit ? (
            <MarcaEditor inicial={kit} userId={user.id} onGuardar={setKit} />
          ) : (
            <p className="text-[12.5px] font-bold text-ink-soft">Cargando tu kit…</p>
          )}
        </div>

        <SiteFooter />
      </div>
    </main>
  );
}