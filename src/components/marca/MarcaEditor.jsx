import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { FUENTES } from "@/lib/subtitles";
import { MARCA_POR_DEFECTO, guardarMarca, urlDelLogo } from "@/lib/brandKit";

const POSICIONES = [
  { id: "arriba-izquierda", label: "Arriba izquierda" },
  { id: "arriba-derecha", label: "Arriba derecha" },
  { id: "abajo-izquierda", label: "Abajo izquierda" },
  { id: "abajo-derecha", label: "Abajo derecha" },
];

const TIPOGRAFIAS = [
  { id: "manrope", label: "Moderna" },
  { id: "impacto", label: "Impacto" },
  { id: "clasica", label: "Clásica" },
  { id: "tecnica", label: "Técnica" },
];

// Kit de marca: logo, color y tipografía que se aplican a todos los vídeos.
export default function MarcaEditor({ inicial, userId, onGuardar }) {
  const [kit, setKit] = useState({ ...MARCA_POR_DEFECTO, ...(inicial || {}) });
  const [estado, setEstado] = useState("");
  const [subiendo, setSubiendo] = useState(false);
  const [vistaLogo, setVistaLogo] = useState("");
  const entrada = useRef(null);

  useEffect(() => {
    setKit({ ...MARCA_POR_DEFECTO, ...(inicial || {}) });
  }, [inicial]);

  useEffect(() => {
    let vigente = true;
    urlDelLogo(kit)
      .then((url) => {
        if (vigente) setVistaLogo(url);
      })
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [kit.logo_file_uri]);

  const cambiar = (campo) => (valor) => setKit((actual) => ({ ...actual, [campo]: valor }));

  const subirLogo = async (file) => {
    if (!file) return;
    setSubiendo(true);
    setEstado("Subiendo tu logo…");
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      setKit((actual) => ({ ...actual, logo_file_uri: file_uri }));
      setEstado("Logo listo. Guarda para aplicarlo.");
    } catch {
      setEstado("No hemos podido subir el logo. Prueba con un PNG.");
    } finally {
      setSubiendo(false);
    }
  };

  const guardar = async () => {
    setEstado("Guardando…");
    try {
      const guardado = await guardarMarca({ ...kit, user_id: userId });
      setKit(guardado);
      setEstado("Guardado. Se aplica a todos tus vídeos.");
      onGuardar?.(guardado);
    } catch {
      setEstado("No hemos podido guardar tu kit. Vuelve a intentarlo.");
    }
  };

  return (
    <div className="rounded-3xl border border-ink/12 bg-surface/60 p-5">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
        Kit de marca
      </p>
      <p className="mt-1.5 text-[12.5px] leading-snug text-ink-soft">
        Tu logo, tu color y tu tipografía. Se aplican solos a todos los vídeos que montes.
      </p>

      <div className="mt-4 flex items-center gap-3">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-ink/12 bg-paper">
          {vistaLogo ? (
            <img src={vistaLogo} alt="Tu logo" className="max-h-full max-w-full object-contain" />
          ) : (
            <ImagePlus className="h-5 w-5 text-ink-soft" strokeWidth={2.2} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => entrada.current?.click()}
            disabled={subiendo}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-ink/15 text-[12.5px] font-extrabold text-ink transition hover:border-ink/35 hover:bg-surface disabled:opacity-60"
          >
            {subiendo ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            {kit.logo_file_uri ? "Cambiar el logo" : "Subir tu logo"}
          </button>
          <p className="mt-1 text-[11px] leading-snug text-ink-soft">
            PNG con fondo transparente, cuadrado si puedes.
          </p>
        </div>
        <input
          ref={entrada}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="hidden"
          onChange={(event) => subirLogo(event.target.files?.[0])}
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
            Color de marca
          </span>
          <div className="mt-2 flex items-center gap-2">
            <input
              type="color"
              value={kit.color}
              onChange={(event) => cambiar("color")(event.target.value)}
              className="h-10 w-12 cursor-pointer rounded-xl border border-ink/15 bg-surface p-1"
            />
            <span className="text-[12px] font-bold uppercase text-ink-soft">{kit.color}</span>
          </div>
        </label>

        <label className="block">
          <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
            Dónde va el logo
          </span>
          <select
            value={kit.logo_posicion}
            onChange={(event) => cambiar("logo_posicion")(event.target.value)}
            className="mt-2 w-full rounded-xl border border-ink/15 bg-surface px-3 py-2.5 text-[13px] font-bold text-ink focus:border-flame focus:outline-none"
          >
            {POSICIONES.map((posicion) => (
              <option key={posicion.id} value={posicion.id}>
                {posicion.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3">
        <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink-soft">
          Tipografía de los subtítulos
        </span>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {TIPOGRAFIAS.map((tipo) => {
            const activa = kit.fuente === tipo.id;
            return (
              <button
                key={tipo.id}
                type="button"
                onClick={() => cambiar("fuente")(tipo.id)}
                style={{ fontFamily: FUENTES[tipo.id] }}
                className={`rounded-xl border px-3 py-2.5 text-[13px] font-extrabold transition ${
                  activa
                    ? "border-flame bg-flame/10 text-ink"
                    : "border-ink/12 bg-surface text-ink-soft hover:border-ink/30"
                }`}
              >
                {tipo.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl bg-ink px-4 py-5 text-center">
        <p
          style={{ fontFamily: FUENTES[kit.fuente] || FUENTES.manrope, color: kit.color }}
          className="text-[15px] font-extrabold uppercase tracking-tight"
        >
          Así se ven tus subtítulos
        </p>
      </div>

      <button
        type="button"
        onClick={guardar}
        className="mt-4 flex h-11 w-full items-center justify-center rounded-full bg-ink text-[13px] font-extrabold text-paper transition hover:bg-ink/90 active:scale-[0.99]"
      >
        Guardar mi kit
      </button>

      {estado && <p className="mt-2 text-center text-[11.5px] font-bold text-ink-soft">{estado}</p>}
    </div>
  );
}