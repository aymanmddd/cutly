// Huella técnica del navegador: sirve para saber si este dispositivo ya usó su
// vídeo gratis. No identifica a nadie por sí sola y no sale del navegador hasta
// que se envía, ya convertida en hash, junto con la petición.
export async function deviceHash() {
  const partes = [
    navigator.userAgent,
    navigator.language,
    (navigator.languages || []).join(","),
    `${screen.width}x${screen.height}x${screen.colorDepth}`,
    new Date().getTimezoneOffset(),
    navigator.hardwareConcurrency || "",
    navigator.deviceMemory || "",
    navigator.platform || "",
  ];
  const bytes = new TextEncoder().encode(partes.join("|"));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}