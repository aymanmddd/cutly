import { MIN_POR_DEFECTO } from "@/lib/videoAnalysis";

// Traduce lo que escribe la persona en órdenes concretas para el montaje.
// Lo que pide y no se puede hacer sale en `avisos`, nunca se ignora en silencio.
export function interpretarPrompt({ texto = "", audio = "original", ritmo = "normal", tono = "cercano" } = {}) {
  const t = (texto || "").toLowerCase();
  const aplicado = [];
  const avisos = [];

  let audioFinal = audio;
  let ritmoFinal = ritmo;
  let minSilencio = ritmo === "rapido" ? 0.3 : ritmo === "tranquilo" ? 0.8 : MIN_POR_DEFECTO;

  if (/(sin m[uú]sica|quita la m[uú]sica|nada de m[uú]sica)/.test(t)) {
    if (audioFinal === "musica") {
      audioFinal = "original";
      aplicado.push("sin música");
    }
  }
  if (/(sin audio|quita el audio|mudo|muda|sin sonido)/.test(t)) {
    audioFinal = "quitar";
    aplicado.push("sin el audio original");
  } else if (/(pon m[uú]sica|con m[uú]sica|a[ñn]ade m[uú]sica)/.test(t)) {
    audioFinal = "musica";
    aplicado.push("con música de fondo");
  }

  if (/(corta m[aá]s|m[aá]s r[aá]pido|m[aá]s cortes|sin pausas|agresiv|recorta)/.test(t)) {
    minSilencio = 0.25;
    ritmoFinal = "rapido";
    aplicado.push("cortes más agresivos");
  } else if (/(deja respirar|menos cortes|m[aá]s lento|tranquil|despacio|sin prisa|m[aá]s aire)/.test(t)) {
    minSilencio = 0.85;
    ritmoFinal = "tranquilo";
    aplicado.push("más aire entre frases");
  }

  if (/subt[ií]tul/.test(t)) {
    avisos.push(
      "Los subtítulos aún no se queman en el vídeo: guardo tu indicación, pero la versión montada sale sin ellos.",
    );
  }
  if (/(zoom|transici|efecto|filtro|sticker|emoji|animaci)/.test(t)) {
    avisos.push("Los zooms, transiciones y efectos no están disponibles en el montaje automático.");
  }
  if (/(voz en off|narraci|locuci)/.test(t)) {
    avisos.push("La voz en off no se genera: el audio es el de tu vídeo.");
  }
  if (/(corta el principio|corta el final|quita el principio|quita el final)/.test(t)) {
    avisos.push(
      "El corte del principio y del final todavía se hace a mano: aquí solo quitamos silencios.",
    );
  }

  return { audio: audioFinal, ritmo: ritmoFinal, tono, minSilencio, aplicado, avisos };
}