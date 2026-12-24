// El navegador saca la voz del vídeo y la deja en un WAV mono de 16 kHz,
// que es lo que se manda a transcribir. Nada se guarda en el dispositivo.
export async function extraerAudioParaSubir(file) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const context = new AudioCtx();
  try {
    const buffer = await context.decodeAudioData(await file.arrayBuffer());
    return wavMono(buffer);
  } finally {
    context.close().catch(() => {});
  }
}

function wavMono(buffer) {
  const rate = 16000;
  const origen = buffer.getChannelData(0);
  const ratio = buffer.sampleRate / rate;
  const largo = Math.min(Math.floor(origen.length / ratio), rate * 600);
  const datos = new Float32Array(largo);
  for (let i = 0; i < largo; i += 1) datos[i] = origen[Math.floor(i * ratio)] || 0;

  const bytes = new ArrayBuffer(44 + largo * 2);
  const vista = new DataView(bytes);
  const escribir = (posicion, cadena) => {
    for (let i = 0; i < cadena.length; i += 1) vista.setUint8(posicion + i, cadena.charCodeAt(i));
  };

  escribir(0, "RIFF");
  vista.setUint32(4, 36 + largo * 2, true);
  escribir(8, "WAVE");
  escribir(12, "fmt ");
  vista.setUint32(16, 16, true);
  vista.setUint16(20, 1, true);
  vista.setUint16(22, 1, true);
  vista.setUint32(24, rate, true);
  vista.setUint32(28, rate * 2, true);
  vista.setUint16(32, 2, true);
  vista.setUint16(34, 16, true);
  escribir(36, "data");
  vista.setUint32(40, largo * 2, true);

  for (let i = 0; i < largo; i += 1) {
    const muestra = Math.max(-1, Math.min(1, datos[i]));
    vista.setInt16(44 + i * 2, muestra < 0 ? muestra * 0x8000 : muestra * 0x7fff, true);
  }

  return new File([bytes], "voz.wav", { type: "audio/wav" });
}

// Descarga la voz doblada y la deja lista para entrar en la grabación.
export async function descargarVoz(url) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error("No hemos podido descargar la voz doblada.");
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const context = new AudioCtx();
  try {
    return await context.decodeAudioData(await respuesta.arrayBuffer());
  } finally {
    context.close().catch(() => {});
  }
}