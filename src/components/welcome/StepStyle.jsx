import { useMemo, useState } from "react";
import { interpretarPrompt } from "@/lib/prompt";
import PreguntaGrupo from "@/components/welcome/PreguntaGrupo";

const DECIDE = { id: "decide", label: "Que decida Cutly" };

const AUDIO = [
  { id: "original", label: "Mantener la voz" },
  { id: "mezcla", label: "Voz + música de fondo" },
  { id: "musica", label: "Solo música" },
  { id: "quitar", label: "Sin audio" },
  DECIDE,
];

const RUIDO = [
  { id: "limpiar", label: "Limpiarlo" },
  { id: "dejar", label: "Dejarlo tal cual" },
  DECIDE,
];

const ILEGIBLE = [
  { id: "silencio", label: "Montarlo en silencio" },
  { id: "musica", label: "Poner música" },
  DECIDE,
];

const SUBTITULOS = [
  { id: "si", label: "Sí" },
  { id: "no", label: "No" },
  DECIDE,
];

const IDIOMA = [
  { id: "es", label: "Español" },
  { id: "en", label: "Inglés" },
  { id: "pt", label: "Portugués" },
  DECIDE,
];

const ESTILO_SUB = [
  { id: "grandes", label: "Grandes y llamativos" },
  { id: "discretos", label: "Discretos" },
  { id: "palabra", label: "Palabra a palabra" },
  DECIDE,
];

const FORMATO = [
  { id: "vertical", label: "Vertical (TikTok y Reels)" },
  { id: "horizontal", label: "Horizontal (YouTube)" },
  { id: "original", label: "El del original" },
  DECIDE,
];

const DURACION = [
  { id: "todo", label: "Quitar todo el silencio" },
  { id: "15", label: "Unos 15 s" },
  { id: "30", label: "Unos 30 s" },
  { id: "60", label: "Unos 60 s" },
  DECIDE,
];

const ENERGIA = [
  { id: "tranquilo", label: "Tranquila" },
  { id: "animado", label: "Animada" },
  { id: "epico", label: "Épica" },
  DECIDE,
];

const RITMO = [
  { id: "rapido", label: "Rápido, con cortes" },
  { id: "normal", label: "Normal" },
  { id: "tranquilo", label: "Tranquilo" },
];

const TONO = [
  { id: "cercano", label: "Cercano" },
  { id: "profesional", label: "Profesional" },
  { id: "divertido", label: "Divertido" },
];

export default function StepStyle({ inicial, onListo, onVolver, trabajando }) {
  const [estilo, setEstilo] = useState(inicial);
  const plan = useMemo(() => interpretarPrompt(estilo), [estilo]);

  const cambiar = (campo) => (valor) => setEstilo((actual) => ({ ...actual, [campo]: valor }));
  const conMusica = plan.audio === "musica" || plan.audio === "mezcla";

  return (
    <div>
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">Paso 3 de 4</p>
      <h2 className="mt-2 font-display text-[1.75rem] leading-[1.1] sm:text-[2rem]">
        Cómo quieres que <span className="italic text-flame">quede</span>.
      </h2>
      <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">
        Unas respuestas rápidas y una línea tuya. Con eso montamos el vídeo como lo tienes en la
        cabeza.
      </p>

      <div className="mt-5 space-y-5 rounded-3xl border border-ink/12 bg-white/60 p-5">
        <PreguntaGrupo
          titulo="El audio"
          ayuda="Qué hacemos con la voz y la música."
          opciones={AUDIO}
          valor={estilo.audio}
          onElegir={cambiar("audio")}
        />

        <PreguntaGrupo
          titulo="El ruido de fondo"
          opciones={RUIDO}
          valor={estilo.ruido}
          onElegir={cambiar("ruido")}
        />

        <PreguntaGrupo
          titulo="Si el audio no se puede leer"
          ayuda="Cuando el navegador no sabe decodificar el sonido del archivo."
          opciones={ILEGIBLE}
          valor={estilo.audioIlegible}
          onElegir={cambiar("audioIlegible")}
        />

        <PreguntaGrupo
          titulo="Los subtítulos"
          opciones={SUBTITULOS}
          valor={estilo.subtitulos}
          onElegir={cambiar("subtitulos")}
        />

        {estilo.subtitulos === "si" && (
          <>
            <PreguntaGrupo
              titulo="En qué idioma"
              opciones={IDIOMA}
              valor={estilo.idioma}
              onElegir={cambiar("idioma")}
            />
            <PreguntaGrupo
              titulo="Estilo de subtítulos"
              opciones={ESTILO_SUB}
              valor={estilo.estiloSub}
              onElegir={cambiar("estiloSub")}
            />
          </>
        )}

        <PreguntaGrupo
          titulo="El formato"
          opciones={FORMATO}
          valor={estilo.formato}
          onElegir={cambiar("formato")}
        />

        <PreguntaGrupo
          titulo="La duración"
          ayuda="Los objetivos son una meta: aquí solo quitamos silencios."
          opciones={DURACION}
          valor={estilo.duracion}
          onElegir={cambiar("duracion")}
        />

        {conMusica && (
          <PreguntaGrupo
            titulo="La energía de la música"
            opciones={ENERGIA}
            valor={estilo.energia}
            onElegir={cambiar("energia")}
          />
        )}

        <PreguntaGrupo
          titulo="El ritmo"
          opciones={RITMO}
          valor={estilo.ritmo}
          onElegir={cambiar("ritmo")}
        />

        <PreguntaGrupo
          titulo="El tono"
          opciones={TONO}
          valor={estilo.tono}
          onElegir={cambiar("tono")}
        />

        <div>
          <label
            htmlFor="estilo-texto"
            className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft"
          >
            Cuéntamelo con tus palabras
          </label>
          <textarea
            id="estilo-texto"
            rows={3}
            value={estilo.texto}
            onChange={(event) => cambiar("texto")(event.target.value)}
            placeholder="Ejemplo: vídeo de mi rutina en el gimnasio, subtítulos grandes en blanco y música con energía."
            className="mt-2 w-full rounded-2xl border border-ink/15 bg-white px-3.5 py-3 text-[13.5px] leading-snug text-ink placeholder:text-ink-soft/70 focus:border-flame focus:outline-none focus:ring-1 focus:ring-flame"
          />
        </div>

        {plan.musica && (
          <div className="rounded-2xl bg-flame/10 px-3.5 py-3">
            <p className="text-[12.5px] font-extrabold text-flame">
              Música elegida: {plan.musica.estilo} · {plan.musica.bpm} ppm
            </p>
            <p className="mt-1 text-[11.5px] leading-snug text-ink-soft">{plan.musica.nota}.</p>
          </div>
        )}

        {(plan.aplicado.length > 0 || plan.avisos.length > 0) && (
          <div className="rounded-2xl bg-ink/[0.06] px-3.5 py-3">
            {plan.aplicado.length > 0 && (
              <p className="text-[12px] font-extrabold leading-snug text-ink">
                Se aplicará: {plan.aplicado.join(" · ")}
              </p>
            )}
            {plan.avisos.map((aviso) => (
              <p key={aviso} className="mt-1 text-[11.5px] leading-snug text-flame">
                {aviso}
              </p>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={trabajando}
        onClick={() => onListo(estilo)}
        className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-flame text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-[#c8431f] active:scale-[0.99] disabled:opacity-70"
      >
        {trabajando ? "Comprobando…" : "Montar mi vídeo"}
      </button>

      <button
        type="button"
        onClick={onVolver}
        className="mt-4 text-[12.5px] font-bold text-ink-soft underline decoration-ink/20 underline-offset-4 transition hover:text-ink"
      >
        Volver a los cortes
      </button>
    </div>
  );
}