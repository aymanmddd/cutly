import { base44 } from "@/api/base44Client";

// El kit de marca se guarda en la cuenta y se aplica solo a cada vídeo montado.
export const MARCA_POR_DEFECTO = {
  logo_file_uri: "",
  logo_posicion: "arriba-derecha",
  color: "#DF4B26",
  fuente: "manrope",
};

function completar(kit) {
  return { ...MARCA_POR_DEFECTO, ...(kit || {}) };
}

export async function cargarMarca(userId) {
  if (!userId) return completar(null);
  const { items } = await base44.entities.BrandKit.filter({ user_id: userId }, { limit: 1 });
  return items?.length ? { ...items[0], ...completar(items[0]) } : completar(null);
}

export async function guardarMarca(kit) {
  const datos = {
    user_id: kit.user_id,
    logo_file_uri: kit.logo_file_uri || "",
    logo_posicion: kit.logo_posicion || MARCA_POR_DEFECTO.logo_posicion,
    color: kit.color || MARCA_POR_DEFECTO.color,
    fuente: kit.fuente || MARCA_POR_DEFECTO.fuente,
  };
  const { items } = await base44.entities.BrandKit.filter({ user_id: kit.user_id }, { limit: 1 });
  if (items?.length) return { ...(await base44.entities.BrandKit.update(items[0].id, datos)), ...completar(datos) };
  return { ...(await base44.entities.BrandKit.create(datos)), ...completar(datos) };
}

// El logo se sube privado: la URL firmada se pide al vuelo y solo se queda en memoria.
export async function urlDelLogo(kit) {
  if (!kit?.logo_file_uri) return "";
  const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
    file_uri: kit.logo_file_uri,
  });
  return signed_url || "";
}

export function cargarLogo(kit) {
  return urlDelLogo(kit).then(
    (url) =>
      new Promise((listo) => {
        if (!url) {
          listo(null);
          return;
        }
        const imagen = new Image();
        imagen.onload = () => listo(imagen);
        imagen.onerror = () => listo(null);
        imagen.src = url;
      }),
  );
}