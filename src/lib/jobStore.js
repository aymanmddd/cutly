// El trabajo se guarda en el navegador mientras se monta: si se cierra o se recarga
// la pestaña, el vídeo sigue ahí y se puede retomar sin volver a elegirlo.
const BASE = "cutly-trabajos";
const ALMACEN = "trabajos";
const CLAVE = "actual";

function abrirBase() {
  return new Promise((listo, fallo) => {
    const peticion = indexedDB.open(BASE, 1);
    peticion.onupgradeneeded = () => {
      if (!peticion.result.objectStoreNames.contains(ALMACEN)) {
        peticion.result.createObjectStore(ALMACEN);
      }
    };
    peticion.onsuccess = () => listo(peticion.result);
    peticion.onerror = () => fallo(peticion.error);
  });
}

async function conAlmacen(modo, accion) {
  const base = await abrirBase();
  try {
    return await new Promise((listo, fallo) => {
      const transaccion = base.transaction(ALMACEN, modo);
      const peticion = accion(transaccion.objectStore(ALMACEN));
      peticion.onsuccess = () => listo(peticion.result);
      peticion.onerror = () => fallo(peticion.error);
    });
  } finally {
    base.close();
  }
}

export async function guardarTrabajo(trabajo) {
  try {
    await conAlmacen("readwrite", (almacen) => almacen.put(trabajo, CLAVE));
  } catch {
    // Sin espacio o sin IndexedDB: el montaje funciona igual, solo no se puede retomar.
  }
}

export async function leerTrabajo() {
  try {
    return (await conAlmacen("readonly", (almacen) => almacen.get(CLAVE))) || null;
  } catch {
    return null;
  }
}

export async function borrarTrabajo() {
  try {
    await conAlmacen("readwrite", (almacen) => almacen.delete(CLAVE));
  } catch {
    /* nada que borrar */
  }
}