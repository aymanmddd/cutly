import { useEffect } from "react";
import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { aplicarTema, temaPreferido } from "@/lib/theme";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/AuthContext";
import { INTRO_SCRIPT } from "@/lib/introInicial";
import { Base44Scripts } from "base44:document";
import appCss from "@/index.css?url";

export const Route = createRootRoute({
  // Per-page <title>/meta come from each route's head(); this is the shared base.
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#13110D" },
      { title: "Base44 App" },
      { name: "description", content: "A full-stack Base44 app built with TanStack Start." },
    ],
    // Iconos cuadrados: la C con el play, sin la cinta de vídeo del icono genérico.
    links: [
      {
        rel: "icon",
        type: "image/png",
        sizes: "32x32",
        href: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/9eebbfe149c2fbbbec834622dc32e7b3_favicon.ico",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "192x192",
        href: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/db76b30873313bf61c217898e1994a46_icon-192.png",
      },
      {
        rel: "icon",
        type: "image/png",
        sizes: "512x512",
        href: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/140da5c8fe995e8034c4650b6037806f_icon-512.png",
      },
      {
        rel: "apple-touch-icon",
        sizes: "180x180",
        href: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/33fc5ff359097e86a68cbe972e8f9a6f_icon-180.png",
      },
      {
        rel: "mask-icon",
        href: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/140da5c8fe995e8034c4650b6037806f_icon-512.png",
        color: "#DF4B26",
      },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;700;800&display=swap",
      },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  shellComponent: RootDocument,
  component: RootComponent,
});

function RootComponent() {
  // Mientras nadie elija tema, la web sigue lo que diga el dispositivo, también al vuelo.
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const seguir = () => {
      if (temaPreferido() === "dispositivo") aplicarTema("dispositivo");
    };
    // El color de la barra del navegador se ajusta con la página ya montada, nunca en el HTML servido.
    aplicarTema(temaPreferido());
    media.addEventListener("change", seguir);
    return () => media.removeEventListener("change", seguir);
  }, []);

  return (
    <AuthProvider>
    <Outlet />
    <Toaster />
    </AuthProvider>
  );
}

// The document. There is no index.html: the server renders <html> from here.
function RootDocument({ children }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        {/* La intro tapa la web desde el primer fotograma: el logo primero, la web después. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('cutly-intro-on')",
          }}
        />
        <style
          dangerouslySetInnerHTML={{
            __html:
              "html.cutly-intro-on #root,html.cutly-intro-on body > *:not(#cutly-intro):not(script){visibility:hidden}html.cutly-intro-on body{overflow:hidden}",
          }}
        />
        <HeadContent />
        {/* El tema (elegido o el del dispositivo) se aplica antes de pintar: sin destello. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var p=localStorage.getItem('cutly-tema');var c=p==='claro'||p==='oscuro'?p:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: light)').matches?'claro':'oscuro');var r=document.documentElement;r.setAttribute('data-theme',c);if(p==='claro'||p==='oscuro')r.setAttribute('data-tema',p)}catch(e){}",
          }}
        />
      </head>
      {/* data-react-root: the builder's preview bridge looks for #root and falls back to this. */}
      <body data-react-root="true">
        {/* La intro ya viene pintada en el HTML inicial: se ve antes que el bundle. */}
        <div
          id="cutly-intro"
          suppressHydrationWarning
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 99999,
            background: "#000000",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <video
            id="cutly-intro-video"
            suppressHydrationWarning
            playsInline
            preload="auto"
            aria-hidden="true"
            style={{ width: "100%", height: "100%", objectFit: "contain" }}
          />
        </div>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        {children}
        <Base44Scripts />
        <Scripts />
      </body>
    </html>
  );
}