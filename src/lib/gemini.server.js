import { secrets } from "base44:runtime";

const MODELO = "gemini-3.5-flash-lite";
const URL_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

// Único punto de contacto con Gemini. La clave se lee en el servidor y nunca
// viaja al navegador ni se devuelve en la respuesta.
export async function generarConGemini({
  prompt,
  temperatura = 0.4,
  maxTokens = 512,
  modelo = MODELO,
} = {}) {
  const clave = secrets.get("GEMINI_API_KEY");
  if (!clave) {
    return { ok: false, error: "Falta GEMINI_API_KEY en Application Secrets." };
  }

  const texto = String(prompt || "").trim();
  if (!texto) return { ok: false, error: "El prompt está vacío." };

  try {
    const respuesta = await fetch(`${URL_BASE}/${modelo}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": clave },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: texto }] }],
        generationConfig: { temperature: temperatura, maxOutputTokens: maxTokens },
      }),
      signal: AbortSignal.timeout(20000),
    });

    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
      const detalle = datos?.error?.message || `HTTP ${respuesta.status}`;
      console.error("Gemini falló", respuesta.status, detalle);
      return {
        ok: false,
        status: respuesta.status,
        error: "Gemini no ha respondido correctamente.",
        detalle,
      };
    }

    const salida = (datos?.candidates?.[0]?.content?.parts || [])
      .map((parte) => parte?.text || "")
      .join("")
      .trim();

    if (!salida) {
      const motivo = datos?.candidates?.[0]?.finishReason || "sin texto";
      return { ok: false, error: "Gemini ha respondido sin texto.", detalle: motivo };
    }

    return { ok: true, modelo, texto: salida };
  } catch (error) {
    console.error("Gemini no alcanzable", error?.message);
    return {
      ok: false,
      error: "No hemos podido conectar con Gemini.",
      detalle: error?.message || "",
    };
  }
}