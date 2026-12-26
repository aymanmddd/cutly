import { useEffect } from "react";
import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { aplicarTema, temaPreferido } from "@/lib/theme";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/AuthContext";
import IntroLogo from "@/components/landing/IntroLogo";
import { Base44Scripts } from "base44:document";
import appCss from "@/index.css?url";

export const Route = createRootRoute({
  // Per-page <title>/meta come from each route's head(); this is the shared base.
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#13110d" },
      { title: "Base44 App" },
      { name: "description", content: "A full-stack Base44 app built with TanStack Start." },
    ],
    // No icon link: the platform adds the app's logo when serving.
    links: [
      {
        rel: "icon",
        type: "image/png",
        href: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/bc0217b2326eca0ec2de90af367d549f_c_play_oscura.png",
      },
      {
        rel: "apple-touch-icon",
        href: "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/bc0217b2326eca0ec2de90af367d549f_c_play_oscura.png",
      },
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
      <IntroLogo />
    </AuthProvider>
  );
}

// The document. There is no index.html: the server renders <html> from here.
function RootDocument({ children }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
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
        {children}
        <Base44Scripts />
        <Scripts />
      </body>
    </html>
  );
}