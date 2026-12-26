// El tema lo elige quien visita la web. Se guarda en el navegador y se aplica
// en el <html> como atributo, así los colores viven solo en el CSS.
const CLAVE = "cutly-tema";
const BARRA = { oscuro: "#14120f", claro: "#f7f2ea" };

export function temaActual() {
  if (typeof document === "undefined") return "oscuro";
  return document.documentElement.getAttribute("data-theme") === "claro" ? "claro" : "oscuro";
}

export function aplicarTema(tema) {
  const siguiente = tema === "claro" ? "claro" : "oscuro";
  document.documentElement.setAttribute("data-theme", siguiente);
  const meta = document.querySelector("meta[name=theme-color]");
  if (meta) meta.setAttribute("content", BARRA[siguiente]);
  try {
    window.localStorage.setItem(CLAVE, siguiente);
  } catch {
    /* sin almacenamiento: el tema dura lo que dure la visita */
  }
  return siguiente;
}