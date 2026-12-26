// El tema lo elige quien visita la web: claro, oscuro o el del dispositivo (por defecto).
// La preferencia se guarda en el navegador y el color se aplica en el <html> como
// atributo, así los colores viven solo en el CSS.
const CLAVE = "cutly-tema";
const BARRA = { oscuro: "#14120f", claro: "#f7f2ea" };

// Lo que pidió la persona: "claro", "oscuro" o "dispositivo" (sin elegir).
export function temaPreferido() {
  if (typeof document === "undefined") return "dispositivo";
  const guardado = document.documentElement.getAttribute("data-tema");
  return guardado === "claro" || guardado === "oscuro" ? guardado : "dispositivo";
}

export function temaDelDispositivo() {
  if (typeof window === "undefined" || !window.matchMedia) return "oscuro";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "claro" : "oscuro";
}

export function aplicarTema(preferido) {
  const siguiente = preferido === "claro" || preferido === "oscuro" ? preferido : "dispositivo";
  const resuelto = siguiente === "dispositivo" ? temaDelDispositivo() : siguiente;
  const raiz = document.documentElement;
  raiz.setAttribute("data-tema", siguiente);
  raiz.setAttribute("data-theme", resuelto);
  const meta = document.querySelector("meta[name=theme-color]");
  if (meta) meta.setAttribute("content", BARRA[resuelto]);
  try {
    if (siguiente === "dispositivo") window.localStorage.removeItem(CLAVE);
    else window.localStorage.setItem(CLAVE, siguiente);
  } catch {
    /* sin almacenamiento: el tema dura lo que dure la visita */
  }
  return siguiente;
}