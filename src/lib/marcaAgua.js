// La marca de agua del vídeo gratis: el logo CUTLY sin fondo, solo las letras.
// Blanca sobre vídeo oscuro y negra sobre vídeo claro.
export const MARCA_BLANCA =
  "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/6dc16e05b25711cc13b5d0d60aa5de82_marca_blanca.png";
export const MARCA_NEGRA =
  "https://base44.app/api/apps/6b2c544d3ad292f40819b8e0/files/mp/public/6b2c544d3ad292f40819b8e0/8a70ec5acb143068f0223869e25a8a0a_marca_negra.png";

const PROPORCION = 169 / 95; // el logo original: nunca se deforma

let cargadas = null;

function cargar(src) {
  return new Promise((listo) => {
    const imagen = new Image();
    imagen.crossOrigin = "anonymous";
    imagen.onload = () => listo(imagen);
    imagen.onerror = () => listo(null);
    imagen.src = src;
  });
}

export function cargarMarcas() {
  if (!cargadas) cargadas = Promise.all([cargar(MARCA_BLANCA), cargar(MARCA_NEGRA)]);
  return cargadas.then(([blanca, negra]) => ({ blanca, negra }));
}

// Luminancia media (0-255) de una zona del lienzo ya pintado.
export function brilloMedio(pincel, x, y, ancho, alto) {
  const datos = pincel.getImageData(x, y, ancho, alto).data;
  if (!datos.length) return 0;
  let suma = 0;
  for (let i = 0; i < datos.length; i += 4) {
    suma += 0.2126 * datos[i] + 0.7152 * datos[i + 1] + 0.0722 * datos[i + 2];
  }
  return suma / (datos.length / 4);
}

// Solo las letras: 11% del ancho, margen del 3% por la derecha y por abajo, opacidad 0,9.
// Sin sombra, sin caja y sin borde.
export function dibujarMarca(pincel, imagen, ancho, alto) {
  if (!imagen) return;
  const anchoMarca = Math.round(ancho * 0.11);
  const altoMarca = Math.round(anchoMarca / PROPORCION);
  const x = ancho - Math.round(ancho * 0.03) - anchoMarca;
  const y = alto - Math.round(alto * 0.03) - altoMarca;
  if (pincel.save) pincel.save();
  pincel.globalAlpha = 0.9;
  pincel.drawImage(imagen, x, y, anchoMarca, altoMarca);
  pincel.globalAlpha = 1;
  if (pincel.restore) pincel.restore();
}