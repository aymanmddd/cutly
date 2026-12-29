import { ChevronDown } from "lucide-react";

const PASOS = [
  { titulo: "Sube tu vídeo", texto: "Desde el móvil o el ordenador. Fuera silencios, dudas y tomas fallidas, automáticamente." },
  { titulo: "Elige el estilo", texto: "Los subtítulos aparecen solos, en el estilo que elijas. Pon la banda sonora." },
  { titulo: "Revisa y descarga", texto: "Compruebas el resultado, bajas el vídeo listo y lo publicas." },
];

const EXTRAS = [
  { titulo: "Karaoke y viral", texto: "Subtítulos palabra a palabra, en caja o con borde." },
  { titulo: "Pídelo a tu manera", texto: "Escríbelo o díctalo, y añade tu logo." },
  { titulo: "Tu marca", texto: "Tu logo y tu color en tus vídeos." },
  { titulo: "TikTok o YouTube", texto: "Sácalo en vertical o en horizontal." },
  { titulo: "La duración justa", texto: "Marca tu objetivo: 15, 30, 60 segundos o hasta 5 min." },
  { titulo: "Otros idiomas", texto: "Traduce subtítulos o dobla la voz, si quieres." },
];

const PREGUNTAS = [
  {
    q: "¿Tengo que saber editar?",
    a: "No. No hay línea de tiempo ni capas: subes el vídeo, eliges el estilo y lo descargas.",
  },
  {
    q: "¿El vídeo gratis lleva marca de agua?",
    a: "Sí, lleva el logo de Cutly. Con un plan, el vídeo sale limpio.",
  },
  {
    q: "¿Cuánto tarda el montaje?",
    a: "Se hace en tu navegador, a la velocidad del vídeo: uno de 2 minutos tarda unos 2 minutos. Mantén la pestaña abierta.",
  },
  {
    q: "¿Puedo publicar en otro idioma?",
    a: "Sí: puedes traducir los subtítulos o doblar la voz, por ejemplo al inglés, francés o árabe.",
  },
];

const TITULO = "font-display text-[1.75rem] font-normal leading-[1.08] sm:text-[2.2rem]";
export default function Detalles() {
  return (
    <>
      <section className="mt-16">
        <h2 className={TITULO}>
          Tres pasos, <span className="italic text-flame">ninguna línea de tiempo.</span>
        </h2>
        <ol className="mt-6 grid gap-3 md:grid-cols-3">
          {PASOS.map((paso, i) => (
            <li key={paso.titulo} className="rounded-3xl border border-ink/12 p-5">
              <span className="font-display text-[2rem] leading-none text-flame">{i + 1}</span>
              <p className="mt-3 text-[15px] font-extrabold">{paso.titulo}</p>
              <p className="mt-1 text-[13.5px] leading-snug text-ink-soft">{paso.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-6 rounded-[28px] bg-ink p-5 text-paper sm:p-8">
        <h2 className={TITULO}>
          Y no se queda <span className="italic text-flame">en cortar.</span>
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-2.5 md:grid-cols-3">
          {EXTRAS.map((extra) => (
            <li key={extra.titulo} className="rounded-2xl bg-paper/[0.08] p-3.5">
              <p className="font-display text-[1.35rem] leading-[1.05] text-flame">{extra.titulo}</p>
              <p className="mt-2 text-[12.5px] leading-snug text-paper/70">{extra.texto}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16">
        <h2 className={TITULO}>Antes de probar</h2>
        <div className="mt-4 border-t border-ink/10">
          {PREGUNTAS.map((item) => (
            <details key={item.q} className="group border-b border-ink/10">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-[14px] font-extrabold [&::-webkit-details-marker]:hidden">
                {item.q}
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p className="pb-4 text-[13.5px] leading-relaxed text-ink-soft">{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
