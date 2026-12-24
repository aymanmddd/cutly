const MIN_SILENCE_SECONDS = 0.45;

export function formatClock(seconds) {
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

export function formatSpan(seconds) {
  const total = Math.max(0, Math.round(seconds));
  if (total < 60) return `${total} s`;
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
}

export function buildSegments(silences, duration) {
  const segments = [];
  let cursor = 0;
  silences.forEach((silence) => {
    if (silence.start - cursor > 0.01) {
      segments.push({ kept: true, length: silence.start - cursor });
    }
    segments.push({ kept: false, length: silence.end - silence.start });
    cursor = silence.end;
  });
  if (duration - cursor > 0.01) segments.push({ kept: true, length: duration - cursor });
  return segments;
}

export function cutList(silences) {
  return silences.map((s) => `${formatClock(s.start)}–${formatClock(s.end)}`).join(" · ");
}

export async function analyzeVideo(file, onStep) {
  onStep("Leyendo el audio");
  const buffer = await file.arrayBuffer();

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  const context = new AudioContextClass();
  let audio;
  try {
    audio = await context.decodeAudioData(buffer);
  } finally {
    context.close();
  }

  onStep("Buscando los silencios");
  const channel = audio.getChannelData(0);
  const rate = audio.sampleRate;
  const frameSize = Math.max(1, Math.round(rate * 0.02));
  const frames = Math.floor(channel.length / frameSize);
  const levels = new Float32Array(frames);

  for (let i = 0; i < frames; i += 1) {
    let sum = 0;
    const offset = i * frameSize;
    for (let j = 0; j < frameSize; j += 1) {
      const value = channel[offset + j];
      sum += value * value;
    }
    levels[i] = Math.sqrt(sum / frameSize);
  }

  const sorted = Array.from(levels).sort((a, b) => a - b);
  const loud = sorted[Math.floor(sorted.length * 0.9)] || 0;
  const threshold = Math.max(0.006, loud * 0.07);

  const silences = [];
  let runStart = -1;
  for (let i = 0; i < frames; i += 1) {
    const quiet = levels[i] < threshold;
    if (quiet && runStart === -1) runStart = i;
    if (!quiet && runStart !== -1) {
      const start = (runStart * frameSize) / rate;
      const end = (i * frameSize) / rate;
      if (end - start >= MIN_SILENCE_SECONDS) silences.push({ start, end });
      runStart = -1;
    }
  }
  if (runStart !== -1) {
    const start = (runStart * frameSize) / rate;
    if (audio.duration - start >= MIN_SILENCE_SECONDS) {
      silences.push({ start, end: audio.duration });
    }
  }

  const silenceTotal = silences.reduce((total, s) => total + (s.end - s.start), 0);
  return {
    duration: audio.duration,
    silences,
    silenceTotal,
    finalDuration: Math.max(0, audio.duration - silenceTotal),
  };
}

export function grabFrame(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    video.onloadeddata = () => {
      video.currentTime = Math.min(1, (video.duration || 2) / 2);
    };
    video.onseeked = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 360;
        canvas.height = Math.round((video.videoHeight / video.videoWidth) * 360) || 200;
        canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.6));
      } catch {
        resolve(null);
      }
      URL.revokeObjectURL(url);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    video.src = url;
  });
}