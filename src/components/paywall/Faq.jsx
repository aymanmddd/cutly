import { ChevronDown } from "lucide-react";

export default function Faq({ hours }) {
  const items = [
    {
      q: "¿Funciona con mis vídeos?",
      a: "Sí, si los grabas con el móvil o la cámara: MP4, MOV o WEBM. Leemos el audio y quitamos los silencios. Tu encuadre, tu voz y tu luz no se tocan.",
    },
    {
      q: "¿Por qué piezas de hasta 5 minutos?",
      a: "Porque corto es mejor. Los vídeos que funcionan en shorts, reels y TikTok se cuentan en segundos, no en horas: por eso Cutly se centra en piezas de hasta 5 minutos y las deja perfectas. Además el montaje se hace en tu navegador, donde las piezas largas no caben. Si el tuyo dura más, recorta el tramo que quieras y lo montamos igual.",
    },
    {
      q: "¿Cuánto tiempo me lleva?",
      a: hours
        ? `Subir el vídeo y revisar. Hoy dedicas ${hours} al mes a montar; con Cutly eso se queda en minutos por vídeo.`
        : "Subir el vídeo y revisar. El resto lo hace Cutly: cortes, subtítulos y música. Tú solo compruebas y descargas.",
    },
    {
      q: "¿Qué pasa si quiero dejarlo?",
      a: "Cancelas respondiendo al email de tu recibo. No hay contrato ni permanencia: dejas de pagar y ya está. Si estás en los primeros 30 días, además te devolvemos el dinero.",
    },
    {
      q: "¿Qué estoy pagando exactamente?",
      a: "Que tus cortes se apliquen de verdad, los subtítulos en tu estilo, la música y la descarga del vídeo final. El análisis de tu vídeo es gratis; el plan es lo que lo convierte en el vídeo terminado.",
    },
  ];

  return (
    <div className="border-t border-ink/10">
      {items.map((item) => (
        <details key={item.q} className="group border-b border-ink/10">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-[13.5px] font-extrabold leading-snug [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown
              className="h-4 w-4 shrink-0 text-ink-soft transition-transform group-open:rotate-180"
              strokeWidth={2.6}
            />
          </summary>
          <p className="pb-4 text-[13px] leading-relaxed text-ink-soft">{item.a}</p>
        </details>
      ))}
    </div>
  );
}