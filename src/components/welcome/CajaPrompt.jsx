import { useEffect, useRef, useState } from "react";
import { ArrowUp, Loader2, Mic, Plus, Square, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { transcribirVoz } from "@/lib/server-fns";
import { wavDeBuffer } from "@/lib/dubAudio";
import {
  MAXIMO_ADJUNTOS,
  MAXIMO_TOTAL,
  POSICIONES_MARCA,
  TONOS_MARCA,
  duracionDeVideos,
  prepararAdjunto,
} from "@/lib/extras";

const SEGUNDOS_MAXIMOS = 60;
const MEGAS_MAXIMOS = 100;
const SELECTOR = "rounded-lg border border-ink/15 bg-surface px-2 py-1 text-[16px] text-ink sm:text-[12.5px]";
const BOTON =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition disabled:opacity-40";

// Pasa a texto un audio (grabado o adjunto): se convierte a WAV, se sube y se transcribe.
async function aTexto(blob) {
  const contexto = new (window.AudioContext || window.webkitAudioContext)();
  try {
    const buffer = await contexto.decodeAudioData(await blob.arrayBuffer());
    const wav = wavDeBuffer(buffer, 0, Math.min(buffer.duration, SEGUNDOS_MAXIMOS));
    const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file: wav });
    const salida = await transcribirVoz({ data: { fileUri: file_uri } });
    if (!salida?.ok) throw new Error(salida?.error);
    return salida.texto;
  } finally {
    contexto.close().catch(() => {});
  }
}

// El cuadro donde se cuenta cómo quiere el vídeo: escribir, hablar, adjuntar y enviar.
export default function CajaPrompt({ valor, onCambiar, onEnviar, puedeEnviar, adjuntos, onAdjuntos }) {
  const [grabando, setGrabando] = useState(false);
  const [ocupado, setOcupado] = useState("");
  const [aviso, setAviso] = useState("");
  const grabadora = useRef(null);
  const reloj = useRef(null);
  const montado = useRef(true);
  const archivo = useRef(null);
  // El texto más reciente: se puede seguir escribiendo mientras se transcribe.
  const texto = useRef(valor);
  texto.current = valor;
  const lista = useRef(adjuntos);
  lista.current = adjuntos;

  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
      window.clearTimeout(reloj.current);
      if (grabadora.current?.state === "recording") grabadora.current.stop();
    };
  }, []);

  const anadir = (nuevo) => onCambiar([texto.current.trim(), nuevo.trim()].filter(Boolean).join(" "));

  const transcribir = async (blob) => {
    setOcupado("Pasando tu audio a texto…");
    setAviso("");
    try {
      const salida = await aTexto(blob);
      if (montado.current) anadir(salida);
    } catch {
      if (montado.current) setAviso("No hemos podido entender el audio. Prueba otra vez o escríbelo.");
    } finally {
      if (montado.current) setOcupado("");
    }
  };

  const parar = () => {
    window.clearTimeout(reloj.current);
    if (grabadora.current?.state === "recording") grabadora.current.stop();
  };

  const grabar = async () => {
    setAviso("");
    setOcupado("Abriendo el micrófono…");
    try {
      const flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
      const soltar = () => flujo.getTracks().forEach((pista) => pista.stop());
      if (!montado.current) return soltar();
      const trozos = [];
      const nueva = new MediaRecorder(flujo);
      nueva.ondataavailable = (evento) => trozos.push(evento.data);
      nueva.onstop = () => {
        soltar();
        if (!montado.current) return;
        setGrabando(false);
        transcribir(new Blob(trozos, { type: nueva.mimeType }));
      };
      grabadora.current = nueva;
      nueva.start();
      setGrabando(true);
      reloj.current = window.setTimeout(parar, SEGUNDOS_MAXIMOS * 1000);
    } catch {
      setAviso("No podemos usar el micrófono. Permítelo en tu navegador o escríbelo.");
    } finally {
      if (montado.current) setOcupado("");
    }
  };

  const guardar = (nuevos) => {
    lista.current = nuevos;
    onAdjuntos(nuevos);
  };
  const cambiar = (id, datos) => guardar(lista.current.map((x) => (x.id === id ? { ...x, ...datos } : x)));

  const adjuntar = async (files) => {
    setAviso("");
    for (const file of files) {
      if (file.size > MEGAS_MAXIMOS * 1024 * 1024) {
        setAviso(`${file.name} pesa más de ${MEGAS_MAXIMOS} MB.`);
        continue;
      }
      if (file.type.startsWith("audio/")) {
        await transcribir(file);
        continue;
      }
      try {
        if (file.type === "text/plain") {
          anadir((await file.text()).slice(0, 2000));
        } else if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
          if (lista.current.length >= MAXIMO_ADJUNTOS) {
            setAviso(`Como máximo ${MAXIMO_ADJUNTOS} fotos y vídeos.`);
            break;
          }
          setOcupado("Añadiendo…");
          const nuevo = await prepararAdjunto(file);
          if (nuevo.tipo === "video" && duracionDeVideos([...lista.current, nuevo]) > MAXIMO_TOTAL) {
            setAviso("Con ese vídeo se pasan los 5 minutos.");
          } else {
            const numero = lista.current.filter((x) => x.tipo === nuevo.tipo).length + 1;
            guardar([...lista.current, { ...nuevo, nombre: `${nuevo.tipo === "foto" ? "Foto" : "Vídeo"} ${numero}` }]);
          }
        } else {
          setAviso("Puedes añadir fotos, vídeos, audios o un texto (.txt).");
        }
      } catch {
        setAviso(`No hemos podido abrir ${file.name}.`);
      } finally {
        setOcupado("");
      }
    }
  };

  const libre = !ocupado && !grabando;

  return (
    <div>
      <div className="mt-2 rounded-3xl border border-ink/15 bg-surface p-2 focus-within:border-flame">
        <textarea
          id="estilo-texto"
          rows={3}
          value={valor}
          onChange={(event) => onCambiar(event.target.value)}
          placeholder="Ejemplo: vídeo de mi rutina en el gimnasio, subtítulos grandes en blanco y música con energía."
          className="w-full resize-none bg-transparent px-2 py-1.5 text-[16px] leading-snug text-ink placeholder:text-ink-soft/70 focus:outline-none sm:text-[13.5px]"
        />
        <div className="flex items-center gap-2">
          <input
            ref={archivo}
            type="file"
            multiple
            accept="image/*,video/*,audio/*,.txt"
            className="hidden"
            onChange={(event) => {
              adjuntar(Array.from(event.target.files || []));
              event.target.value = "";
            }}
          />
          <button type="button" aria-label="Añadir foto o archivo" disabled={!libre} onClick={() => archivo.current?.click()} className={`${BOTON} border border-ink/15 text-ink`}>
            <Plus className="h-5 w-5" />
          </button>
          <span className="flex-1" />
          <button
            type="button"
            aria-label={grabando ? "Parar de grabar" : "Dictar con la voz"}
            disabled={Boolean(ocupado)}
            onClick={grabando ? parar : grabar}
            className={`${BOTON} ${grabando ? "animate-pulse bg-flame text-paper" : "border border-ink/15 text-ink"}`}
          >
            {grabando ? <Square className="h-4 w-4" /> : <Mic className="h-5 w-5" />}
          </button>
          <button type="button" aria-label="Enviar" disabled={!libre || !puedeEnviar || !valor.trim()} onClick={onEnviar} className={`${BOTON} bg-flame text-paper`}>
            <ArrowUp className="h-5 w-5" />
          </button>
        </div>
      </div>

      <p role="status" className="mt-2 flex items-center gap-1.5 text-[11.5px] font-bold leading-snug text-ink-soft">
        {ocupado && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {grabando ? "Grabando… toca el cuadrado para parar." : ocupado || aviso || "Añade fotos o vídeos y di dónde los quieres."}
      </p>

      {adjuntos.length > 0 && (
        <ul className="mt-2 space-y-2">
          {adjuntos.map((adjunto) => (
            <li key={adjunto.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-ink/[0.07] px-3 py-2 text-[12px] font-bold text-ink">
              <input
                aria-label="Nombre"
                value={adjunto.nombre}
                maxLength={80}
                onChange={(event) => cambiar(adjunto.id, { nombre: event.target.value })}
                className="min-w-0 flex-1 bg-transparent text-[16px] font-extrabold focus:outline-none sm:text-[12.5px]"
              />
              {adjunto.tipo === "video" && (
                <span className="shrink-0 text-ink-soft">{Math.round(adjunto.duracion)} s · al final</span>
              )}
              <button type="button" aria-label={`Quitar ${adjunto.nombre}`} onClick={() => guardar(lista.current.filter((x) => x.id !== adjunto.id))}>
                <X className="h-4 w-4" />
              </button>
              {adjunto.tipo === "foto" && (
                <div className="flex w-full flex-wrap items-center gap-2 text-ink-soft">
                  <select aria-label="Uso" value={adjunto.uso} onChange={(e) => cambiar(adjunto.id, { uso: e.target.value, manual: true })} className={SELECTOR}>
                    <option value="momento">En un momento</option>
                    <option value="marca">Marca de agua</option>
                  </select>
                  {adjunto.uso === "marca" ? (
                    <>
                      <select aria-label="Posición" value={adjunto.posicion} onChange={(e) => cambiar(adjunto.id, { posicion: e.target.value, manual: true })} className={SELECTOR}>
                        {POSICIONES_MARCA.map((p) => (
                          <option key={p.id} value={p.id}>{p.label}</option>
                        ))}
                      </select>
                      <select aria-label="Tono" value={adjunto.tono} onChange={(e) => cambiar(adjunto.id, { tono: e.target.value, manual: true })} className={SELECTOR}>
                        {TONOS_MARCA.map((t) => (
                          <option key={t.id} value={t.id}>{t.label}</option>
                        ))}
                      </select>
                    </>
                  ) : (
                    <label className="flex items-center gap-1">
                      segundo
                      <input
                        type="number"
                        min="0"
                        inputMode="numeric"
                        placeholder="IA"
                        value={adjunto.segundo}
                        onChange={(e) => cambiar(adjunto.id, { segundo: e.target.value, manual: true })}
                        className={`w-14 ${SELECTOR}`}
                      />
                    </label>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
