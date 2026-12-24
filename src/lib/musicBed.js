// Pista de fondo sintetizada en el navegador: ni archivos ni licencias.
// Se conecta a la misma salida que la voz, así entra en la grabación.
export function crearPista(audioCtx, destino, opciones = {}) {
  const { bpm = 100, patron = "marcado", volumen = 0.35 } = opciones;

  const salida = audioCtx.createGain();
  salida.gain.value = 0;
  salida.connect(destino);
  salida.gain.setTargetAtTime(volumen, audioCtx.currentTime, 0.8);

  const filtro = audioCtx.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.value = patron === "suave" ? 900 : 1800;
  filtro.connect(salida);

  const pad = audioCtx.createGain();
  pad.gain.value = patron === "epico" ? 0.22 : 0.14;
  pad.connect(filtro);

  const osciladores = [];
  const acorde = patron === "epico" ? [110, 164.81, 220, 329.63] : [220, 261.63, 329.63];
  acorde.forEach((frecuencia, indice) => {
    const osc = audioCtx.createOscillator();
    osc.type = indice % 2 ? "sine" : "triangle";
    osc.frequency.value = frecuencia;
    osc.detune.value = indice * 3;
    osc.connect(pad);
    osc.start();
    osciladores.push(osc);
  });

  // Ruido corto para las chispas del ritmo.
  const ruido = audioCtx.createBuffer(1, Math.floor(audioCtx.sampleRate * 0.06), audioCtx.sampleRate);
  const datos = ruido.getChannelData(0);
  for (let i = 0; i < datos.length; i += 1) {
    datos[i] = (Math.random() * 2 - 1) * (1 - i / datos.length);
  }

  const golpe = (cuando, tipo) => {
    if (tipo === "bombo") {
      const osc = audioCtx.createOscillator();
      const env = audioCtx.createGain();
      osc.frequency.setValueAtTime(120, cuando);
      osc.frequency.exponentialRampToValueAtTime(45, cuando + 0.18);
      env.gain.setValueAtTime(patron === "epico" ? 0.5 : 0.3, cuando);
      env.gain.exponentialRampToValueAtTime(0.001, cuando + 0.22);
      osc.connect(env);
      env.connect(salida);
      osc.start(cuando);
      osc.stop(cuando + 0.25);
      return;
    }
    const fuente = audioCtx.createBufferSource();
    const env = audioCtx.createGain();
    const brillo = audioCtx.createBiquadFilter();
    brillo.type = "highpass";
    brillo.frequency.value = 6000;
    fuente.buffer = ruido;
    env.gain.setValueAtTime(0.05, cuando);
    env.gain.exponentialRampToValueAtTime(0.001, cuando + 0.05);
    fuente.connect(brillo);
    brillo.connect(env);
    env.connect(salida);
    fuente.start(cuando);
  };

  const paso = 60 / bpm / 2;
  let siguiente = audioCtx.currentTime + 0.05;
  let posicion = 0;
  const reloj = window.setInterval(() => {
    while (siguiente < audioCtx.currentTime + 0.5) {
      if (patron !== "suave" && posicion % 2 === 0) golpe(siguiente, "bombo");
      if (patron === "marcado" && posicion % 2 === 1) golpe(siguiente, "chispa");
      if (patron === "epico" && posicion % 4 === 3) golpe(siguiente, "chispa");
      posicion += 1;
      siguiente += paso;
    }
  }, 120);

  return {
    stop() {
      window.clearInterval(reloj);
      const fin = audioCtx.currentTime;
      salida.gain.cancelScheduledValues(fin);
      salida.gain.setTargetAtTime(0, fin, 0.2);
      osciladores.forEach((osc) => {
        try {
          osc.stop(fin + 0.6);
        } catch {
          /* ya estaba parado */
        }
      });
    },
  };
}