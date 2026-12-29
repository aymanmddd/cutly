import { useEffect, useMemo, useState } from "react";
import { interpretarPrompt } from "@/lib/prompt";
import { base44 } from "@/api/base44Client";
import { colocarFotos } from "@/lib/server-fns";
import { MAXIMO_TOTAL, duracionDeVideos } from "@/lib/extras";
import CajaPrompt from "@/components/welcome/CajaPrompt";
import { IDIOMAS, IDIOMA_POR_ID } from "@/lib/languages";
import PreguntaGrupo from "@/components/welcome/PreguntaGrupo";
import AclaracionPrompt from "@/components/welcome/AclaracionPrompt";
import ResumenMontaje from "@/components/welcome/ResumenMontaje";
import MarcaEditor from "@/components/marca/MarcaEditor";
import {
  ARREGLOS,
  ARREGLOS_EXCLUSIVOS,
  AUDIO,
  COLOR_SUB,
  CORTE_SONIDO,
  CUANTO_CORTAR,
  DOBLAJE,
  DURACION,
  ENERGIA,
  ESTILO_SUB,
  ESTILO_VISUAL,
  EXTRAS,
  EXTRAS_EXCLUSIVOS,
  FONDO_SUB,
  FORMATO,
  PLANTILLA_SUB,
  POSICION_SUB,
  RITMO,
  RUIDO,
  SUBTITULOS,
  TONO,
} from "@/components/welcome/opcionesEstilo";

export default function StepStyle({
  inicial,
  onListo,
  onVolver,
  trabajando,
  puedeDoblar,
  doblaje,
  onDoblar,
  subtitulosPrep,
  onSubtitulos,
  onReintentar,
  reintentando,
  marca,
  userId,
  onGuardarMarca,
  adjuntos,
  onAdjuntos,
  duracionVideo,
}) {
  const [colocando, setColocando] = useState(false);
  const [avisoFotos, setAvisoFotos] = useState("");
  const [estilo, setEstilo] = useState(inicial);
  const [revisando, setRevisando] = useState(false);
  const [marcaAbierta, setMarcaAbierta] = useState(false);
  // El plan enseña lo mismo que se va a montar, se lea o no se lea el audio.
  const plan = useMemo(() => interpretarPrompt(estilo, { audioLegible: puedeDoblar, marca }), [
    estilo,
    puedeDoblar,
    marca,
  ]);

  const cambiar = (campo) => (valor) =>
    setEstilo((actual) => {
      // Al reescribir el texto se olvida la aclaración anterior: vuelve a leerse entero.
      if (campo === "texto") return { ...actual, texto: valor, aclaracion: "" };
      return { ...actual, [campo]: valor };
    });

  // Para las preguntas de varias respuestas: los exclusivos apagan el resto.
  const alternar = (campo, exclusivos) => (id) =>
    setEstilo((actual) => {
      const elegidos = Array.isArray(actual[campo]) ? actual[campo] : [];
      if (exclusivos.includes(id)) {
        return { ...actual, [campo]: elegidos.includes(id) ? [] : [id] };
      }
      const resto = elegidos.filter((valor) => !exclusivos.includes(valor));
      return {
        ...actual,
        [campo]: resto.includes(id) ? resto.filter((valor) => valor !== id) : [...resto, id],
      };
    });

  // Se prepara siempre el idioma que manda el plan: el prompt libre puede cambiarlo.
  const idiomaDoblar = plan.doblaje.idioma;
  const idiomaElegido = estilo.idiomaDoblaje === "decide" ? "es" : estilo.idiomaDoblaje;
  const idiomaSubs = plan.subtitulos.idioma;
  const nombreIdioma = (id) =>
    id === "video" ? "el idioma del vídeo" : IDIOMA_POR_ID[id]?.label || id;

  const vozLista = doblaje?.estado === "listo" && doblaje.idioma === plan.doblaje.idioma;
  const vozPendiente =
    puedeDoblar && plan.doblaje.activo && !vozLista && doblaje?.estado !== "error";
  const subsListos =
    subtitulosPrep?.estado === "listo" && subtitulosPrep.idioma === plan.subtitulos.idioma;
  const subsError =
    subtitulosPrep?.estado === "error" && subtitulosPrep.idioma === plan.subtitulos.idioma;
  const subsPendiente =
    puedeDoblar && plan.subtitulos.activo && !subsListos && !subsError;
  const preparando = vozPendiente
    ? "Preparando la voz…"
    : subsPendiente
      ? "Preparando los subtítulos…"
      : "";
  const conMusica = Boolean(plan.musica);

  useEffect(() => {
    if (puedeDoblar && estilo.doblaje === "si") onDoblar(idiomaDoblar);
  }, [estilo.doblaje, idiomaDoblar, puedeDoblar]);

  useEffect(() => {
    if (puedeDoblar && estilo.subtitulos === "si") onSubtitulos(idiomaSubs);
  }, [estilo.subtitulos, idiomaSubs, puedeDoblar]);

  // Antes de enseñar el plan, la IA coloca las fotos que no tienen segundo.
  const revisar = async () => {
    setAvisoFotos("");
    if (duracionDeVideos(adjuntos) && duracionVideo + duracionDeVideos(adjuntos) > MAXIMO_TOTAL) {
      setAvisoFotos("Tu vídeo más los añadidos pasa de 5 minutos. Quita alguno.");
      return;
    }
    // Se vuelve a preguntar si cambia el texto; lo que el usuario toca a mano se respeta.
    const sueltas = adjuntos.filter(
      (x) =>
        x.tipo === "foto" &&
        (x.manual ? x.uso !== "marca" && x.segundo === "" : x.pedidoIA !== estilo.texto),
    );
    if (sueltas.length) {
      setColocando(true);
      try {
        const fotos = await Promise.all(
          sueltas.map(async (x) => {
            const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: x.file });
            return { id: x.id, nombre: x.nombre, fileUri: file_uri };
          }),
        );
        const salida = await colocarFotos({
          data: { pedido: estilo.texto.slice(0, 2000), duracion: duracionVideo, fotos },
        });
        if (!salida?.ok) throw new Error(salida?.error);
        const segundos = new Map(salida.fotos.map((f) => [f.id, f]));
        if (sueltas.some((x) => !segundos.has(x.id))) throw new Error();
        onAdjuntos(
          adjuntos.map((x) => {
            const ia = segundos.get(x.id);
            if (!ia) return x;
            const segundo = String(Math.max(0, Math.round(ia.segundo)));
            if (x.manual) return { ...x, segundo };
            const { uso, posicion, tono } = ia;
            return { ...x, segundo, uso, posicion, tono, pedidoIA: estilo.texto };
          }),
        );
      } catch (error) {
        setAvisoFotos(error?.message || "La IA no ha podido colocar las fotos. Escribe tú el segundo.");
        return;
      } finally {
        setColocando(false);
      }
    }
    setRevisando(true);
  };

  if (revisando) {
    return (
      <ResumenMontaje
        plan={
          adjuntos.length
            ? {
                ...plan,
                resumen: [
                  ...plan.resumen,
                  ...adjuntos.map((x) =>
                    x.tipo === "video"
                      ? `${x.nombre}: unido al final`
                      : x.uso === "marca"
                        ? `${x.nombre}: marca de agua, ${x.posicion.replace("-", " ")}, ${x.tono.replace("-", " ")}`
                        : `${x.nombre}: en el segundo ${x.segundo}`,
                  ),
                ],
              }
            : plan
        }
        trabajando={trabajando}
        preparando={preparando}
        onMontar={() => onListo(estilo)}
        onCorregir={() => setRevisando(false)}
      />
    );
  }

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

      <div className="mt-5 space-y-5 rounded-3xl border border-ink/12 bg-surface/60 p-5">
        <PreguntaGrupo
          titulo="El audio"
          ayuda="Siempre hay una opción que funciona, se lea o no se lea la voz."
          opciones={AUDIO}
          valor={estilo.audio}
          onElegir={cambiar("audio")}
        />

        {!puedeDoblar && (
          <div className="rounded-2xl bg-flame/10 px-3.5 py-3">
            <p className="text-[12.5px] font-extrabold text-flame">
              {estilo.audio === "mezcla"
                ? "Sin leer la voz no se puede mezclar: esta versión sale solo con música."
                : "No hemos podido leer el audio de este vídeo."}
            </p>
            <p className="mt-1 text-[11.5px] leading-snug text-ink-soft">
              «Quitar el audio» y «poner música» funcionan igual. Con «Mantener la voz» te damos el
              vídeo tal cual lo subiste.
            </p>
            <button
              type="button"
              onClick={onReintentar}
              disabled={reintentando}
              className="mt-2 h-9 rounded-full border border-flame/40 px-3.5 text-[12px] font-extrabold text-flame transition hover:bg-flame/10 disabled:opacity-60"
            >
              {reintentando ? "Probando otra vez…" : "Intentar leerlo otra vez"}
            </button>
          </div>
        )}

        {puedeDoblar && (
          <PreguntaGrupo
            titulo="Cómo cortar por el sonido"
            ayuda="Por silencio se nota más; por voz aguanta el ruido de fondo."
            opciones={CORTE_SONIDO}
            valor={estilo.corteVoz}
            onElegir={cambiar("corteVoz")}
          />
        )}

        <PreguntaGrupo
          titulo="¿Quieres traducir la voz?"
          ayuda={
            puedeDoblar
              ? "Doblamos lo que dices a otro idioma con una voz sintética."
              : "Este vídeo no se puede doblar: no leemos su voz. Usa las otras opciones de audio."
          }
          opciones={puedeDoblar ? DOBLAJE : [{ id: "no", label: "No" }]}
          valor={puedeDoblar ? estilo.doblaje : "no"}
          onElegir={cambiar("doblaje")}
        />

        {puedeDoblar && estilo.doblaje === "si" && (
          <div className="rounded-2xl border border-ink/12 bg-surface px-3.5 py-3">
            <label
              htmlFor="idioma-doblaje"
              className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft"
            >
              Idioma del doblaje
            </label>
            <select
              id="idioma-doblaje"
              value={estilo.idiomaDoblaje}
              onChange={(event) => cambiar("idiomaDoblaje")(event.target.value)}
              className="mt-2 w-full rounded-xl border border-ink/15 bg-surface px-3 py-2.5 text-[13.5px] font-bold text-ink focus:border-flame focus:outline-none"
            >
              <option value="decide">Que decida Cutly (español)</option>
              {IDIOMAS.map((idioma) => (
                <option key={idioma.id} value={idioma.id}>
                  {idioma.label}
                </option>
              ))}
            </select>

            <p className="mt-2 text-[11.5px] leading-snug text-ink-soft">
              La voz doblada es sintética: no es tu voz y la boca no queda sincronizada. Al doblar
              no cortamos silencios, porque la voz nueva lleva su propio ritmo.
            </p>

            {plan.doblaje.idioma !== idiomaElegido && (
              <p className="mt-1 text-[11.5px] font-bold text-flame">
                Tu texto manda: doblamos al {nombreIdioma(plan.doblaje.idioma).toLowerCase()}.
              </p>
            )}

            {vozPendiente && (
              <p className="mt-2 text-[12px] font-extrabold text-flame">Preparando la voz doblada…</p>
            )}
            {vozLista && (
              <p className="mt-2 text-[12px] font-extrabold text-ink">
                Voz doblada lista en {nombreIdioma(plan.doblaje.idioma).toLowerCase()}.
              </p>
            )}
            {doblaje?.estado === "error" && doblaje.idioma === plan.doblaje.idioma && (
              <p className="mt-2 text-[12px] font-extrabold text-flame">{doblaje.mensaje}</p>
            )}
          </div>
        )}

        <PreguntaGrupo
          titulo="El ruido de fondo"
          opciones={RUIDO}
          valor={estilo.ruido}
          onElegir={cambiar("ruido")}
        />

        <PreguntaGrupo
          titulo="Qué arreglos quieres"
          ayuda="Puedes elegir varios."
          opciones={ARREGLOS}
          valor={estilo.arreglos}
          onElegir={alternar("arreglos", ARREGLOS_EXCLUSIVOS)}
          multiple
        />

        <PreguntaGrupo
          titulo="Cuánto cortar"
          opciones={CUANTO_CORTAR}
          valor={estilo.cuantoCortar}
          onElegir={cambiar("cuantoCortar")}
        />

        <PreguntaGrupo
          titulo="El estilo visual"
          opciones={ESTILO_VISUAL}
          valor={estilo.estiloVisual}
          onElegir={cambiar("estiloVisual")}
        />

        <PreguntaGrupo
          titulo="Extras"
          ayuda="Puedes elegir varios."
          opciones={EXTRAS}
          valor={estilo.extras}
          onElegir={alternar("extras", EXTRAS_EXCLUSIVOS)}
          multiple
        />

        <PreguntaGrupo
          titulo="Los subtítulos"
          opciones={SUBTITULOS}
          valor={estilo.subtitulos}
          onElegir={cambiar("subtitulos")}
        />

        {estilo.subtitulos === "si" && (
          <>
            <div className="rounded-2xl border border-ink/12 bg-surface px-3.5 py-3">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
                Idioma de los subtítulos
              </p>

              {plan.doblaje.activo ? (
                <p className="mt-1.5 text-[12.5px] leading-snug text-ink">
                  Con doblaje manda la voz nueva: los subtítulos salen en{" "}
                  <span className="font-extrabold">
                    {nombreIdioma(plan.subtitulos.idioma).toLowerCase()}
                  </span>
                  . El selector de idioma no se usa.
                </p>
              ) : (
                <>
                  <select
                    id="idioma-subs"
                    value={estilo.idioma}
                    onChange={(event) => cambiar("idioma")(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-ink/15 bg-surface px-3 py-2.5 text-[13.5px] font-bold text-ink focus:border-flame focus:outline-none"
                  >
                    <option value="video">El mismo idioma del vídeo</option>
                    <option value="decide">Que decida Cutly</option>
                    {IDIOMAS.map((idioma) => (
                      <option key={idioma.id} value={idioma.id}>
                        {idioma.label}
                      </option>
                    ))}
                  </select>
                  <p className="mt-2 text-[11.5px] leading-snug text-ink-soft">
                    {puedeDoblar
                      ? "Transcribimos la voz y, si eliges otro idioma, traducimos solo el texto de los subtítulos."
                      : "Este vídeo no se puede transcribir: no leemos su voz, así que no habrá subtítulos."}
                  </p>
                </>
              )}

              {subsPendiente && (
                <p className="mt-2 text-[12px] font-extrabold text-flame">Preparando los subtítulos…</p>
              )}
              {subsListos && (
                <p className="mt-2 text-[12px] font-extrabold text-ink">
                  Subtítulos listos en {nombreIdioma(plan.subtitulos.idioma).toLowerCase()}.
                </p>
              )}
              {subsError && (
                <p className="mt-2 text-[12px] font-extrabold text-flame">{subtitulosPrep.mensaje}</p>
              )}
            </div>

            <PreguntaGrupo
              titulo="Plantilla de subtítulos"
              ayuda="Estilos listos. El color y la tipografía salen de tu kit de marca."
              opciones={PLANTILLA_SUB}
              valor={estilo.plantillaSub}
              onElegir={cambiar("plantillaSub")}
            />
            <PreguntaGrupo
              titulo="Dónde van"
              opciones={POSICION_SUB}
              valor={estilo.posicionSub}
              onElegir={cambiar("posicionSub")}
            />
            {estilo.plantillaSub === "libre" && (
              <>
                <PreguntaGrupo
                  titulo="Estilo de subtítulos"
                  opciones={ESTILO_SUB}
                  valor={estilo.estiloSub}
                  onElegir={cambiar("estiloSub")}
                />
                <PreguntaGrupo
                  titulo="Color del texto"
                  opciones={COLOR_SUB}
                  valor={estilo.colorSub}
                  onElegir={cambiar("colorSub")}
                />
                <PreguntaGrupo
                  titulo="Fondo del texto"
                  opciones={FONDO_SUB}
                  valor={estilo.fondoSub}
                  onElegir={cambiar("fondoSub")}
                />
              </>
            )}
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
          <CajaPrompt
            valor={estilo.texto}
            onCambiar={cambiar("texto")}
            onEnviar={revisar}
            puedeEnviar={!trabajando && !preparando && !colocando && !plan.aclaracion}
            adjuntos={adjuntos}
            onAdjuntos={onAdjuntos}
          />
        </div>

        <AclaracionPrompt aclaracion={plan.aclaracion} onResponder={cambiar("aclaracion")} />

        {plan.musica && (
          <div className="rounded-2xl bg-flame/10 px-3.5 py-3">
            <p className="text-[12.5px] font-extrabold text-flame">
              Música elegida: {plan.musica.estilo} · {plan.musica.bpm} ppm
            </p>
            <p className="mt-1 text-[11.5px] leading-snug text-ink-soft">{plan.musica.nota}.</p>
          </div>
        )}
      </div>

      <div className="mt-3">
        <button
          type="button"
          onClick={() => setMarcaAbierta((abierta) => !abierta)}
          className="flex w-full items-center justify-between rounded-2xl border border-ink/12 bg-surface/60 px-4 py-3 text-left transition hover:border-ink/30"
        >
          <span className="text-[12.5px] font-extrabold text-ink">Kit de marca</span>
          <span className="text-[11.5px] font-bold text-ink-soft">
            {marcaAbierta ? "Cerrar" : "Logo, colores y fuente"}
          </span>
        </button>
        {marcaAbierta && (
          <div className="mt-3">
            <MarcaEditor inicial={marca} userId={userId} onGuardar={onGuardarMarca} />
          </div>
        )}
      </div>

      <button
        type="button"
        disabled={trabajando || colocando || Boolean(preparando) || Boolean(plan.aclaracion)}
        onClick={revisar}
        className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-flame text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-[#c8431f] active:scale-[0.99] disabled:opacity-70"
      >
        {preparando || (colocando ? "La IA está mirando tus fotos…" : trabajando ? "Comprobando…" : "Ver lo que voy a hacer")}
      </button>
      {avisoFotos && <p className="mt-2 text-center text-[12px] font-extrabold text-flame">{avisoFotos}</p>}

      {plan.aclaracion && (
        <p className="mt-2 text-center text-[11.5px] font-bold text-ink-soft">
          Contéstame la duda de arriba (o reescribe el texto) y seguimos.
        </p>
      )}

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