import { useMemo, useState } from "react";
import { elegirMusica } from "@/lib/music";
import { interpretarPrompt } from "@/lib/prompt";

const AUDIO = [
  { id: "original", label: "Dejar el original" },
  { id: "quitar", label: "Quitarlo" },
  { id: "musica", label: "Poner música" },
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

function Grupo({ titulo, opciones, valor, onElegir }) {
  return (
    <div>
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">{titulo}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {opciones.map((opcion) => {
          const activo = valor === opcion.id;
          return (
            <button
              key={opcion.id}
              type="button"
              aria-pressed={activo}
              onClick={() => onElegir(opcion.id)}
              className={`rounded-full border px-3.5 py-2 text-[12.5px] font-extrabold transition active:scale-[0.98] ${
                activo
                  ? "border-flame bg-flame text-paper"
                  : "border-ink/15 bg-white/60 text-ink hover:border-ink/35 hover:bg-white"
              }`}
            >
              {opcion.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function StepStyle({ inicial, onListo, onVolver, trabajando }) {
  const [estilo, setEstilo] = useState(inicial);
  const musica = useMemo(() => elegirMusica(estilo), [estilo]);
  const plan = useMemo(() => interpretarPrompt(estilo), [estilo]);

  const cambiar = (campo) => (valor) => setEstilo((actual) => ({ ...actual, [campo]: valor }));

  return (
    <div>
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">Paso 3 de 4</p>
      <h2 className="mt-2 font-display text-[1.75rem] leading-[1.1] sm:text-[2rem]">
        Cómo quieres que <span className="italic text-flame">quede</span>.
      </h2>
      <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">
        Tres respuestas y una línea tuya. Con eso montamos el vídeo como lo tienes en la cabeza.
      </p>

      <div className="mt-5 space-y-4 rounded-3xl border border-ink/12 bg-white/60 p-5">
        <Grupo titulo="El audio" opciones={AUDIO} valor={estilo.audio} onElegir={cambiar("audio")} />
        <Grupo titulo="El ritmo" opciones={RITMO} valor={estilo.ritmo} onElegir={cambiar("ritmo")} />
        <Grupo titulo="El tono" opciones={TONO} valor={estilo.tono} onElegir={cambiar("tono")} />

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

        {estilo.audio === "musica" && (
          <div className="rounded-2xl bg-flame/10 px-3.5 py-3">
            <p className="text-[12.5px] font-extrabold text-flame">
              Música elegida: {musica.estilo} · {musica.bpm} ppm
            </p>
            <p className="mt-1 text-[11.5px] leading-snug text-ink-soft">{musica.nota}.</p>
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