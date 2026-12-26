export const WEEKS_PER_MONTH = 4;
export const REVIEW_MINUTES = 5;

export const QUESTIONS = [
  {
    id: "volume",
    title: "¿Cuántos vídeos grabas en una semana normal?",
    hint: "Los que grabas, no los que publicas.",
    options: [
      { value: "1-2", label: "1 a 2", perWeek: 1.5, basis: "el punto medio de 1 a 2" },
      { value: "3-5", label: "3 a 5", perWeek: 4, basis: "el punto medio de 3 a 5" },
      { value: "6-10", label: "6 a 10", perWeek: 8, basis: "el punto medio de 6 a 10" },
      { value: "10+", label: "Más de 10", perWeek: 10, basis: "el mínimo de más de 10" },
      {
        value: "0",
        label: "Todavía no grabo, pero quiero empezar",
        perWeek: 1,
        basis: "todavía no grabas, así que cuento un vídeo para que el cálculo no salga a cero",
      },
    ],
  },
  {
    id: "minutes",
    title: "¿Cuánto tardas en montar uno?",
    hint: "Cortar silencios, subtítulos y música incluidos.",
    options: [
      { value: "u15", label: "Menos de 15 minutos", minutes: 10, basis: "el punto medio de menos de 15" },
      { value: "15-40", label: "Entre 15 y 40 minutos", minutes: 27, basis: "el punto medio de 15 a 40" },
      {
        value: "40-120",
        label: "Entre 40 minutos y 2 horas",
        minutes: 80,
        basis: "el punto medio de 40 min a 2 h",
      },
      { value: "120+", label: "Más de 2 horas", minutes: 120, basis: "el mínimo de más de 2 h" },
      {
        value: "never",
        label: "Nunca he editado un vídeo",
        minutes: 60,
        basis: "no lo has hecho nunca: es mi estimación, no un dato tuyo",
        estimate: true,
      },
    ],
  },
  {
    id: "spend",
    title: "¿Cuánto pagas ahora por montar tus vídeos?",
    hint: "A un montador, a una herramienta, o a nadie.",
    options: [
      { value: "0", label: "Nada, lo hago yo", euros: 0, basis: "no pagas a nadie" },
      { value: "u50", label: "Menos de 50 € al mes", euros: 30, basis: "el punto medio de menos de 50" },
      { value: "50-200", label: "Entre 50 y 200 € al mes", euros: 125, basis: "el punto medio de 50 a 200" },
      { value: "200+", label: "Más de 200 € al mes", euros: 200, basis: "el mínimo de más de 200" },
      {
        value: "never",
        label: "Nunca he montado un vídeo",
        euros: 0,
        basis: "nunca has montado un vídeo, así que no pagas a nadie por ello",
        nunca: true,
      },
    ],
  },
];

const number = (value) => value.toLocaleString("es-ES", { maximumFractionDigits: 1 });

export function formatMinutes(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export function formatHours(hours) {
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  return `${number(hours)} h`;
}

function findOption(index, value) {
  return QUESTIONS[index].options.find((option) => option.value === value);
}

export function computeRecap(answers) {
  const volume = findOption(0, answers.volume);
  const minutes = findOption(1, answers.minutes);
  const spend = findOption(2, answers.spend);

  const noVideos = answers.volume === "0";
  const videosMonth = noVideos ? 1 : volume.perWeek * WEEKS_PER_MONTH;
  const hoursToday = (videosMonth * minutes.minutes) / 60;
  const reviewHours = (videosMonth * REVIEW_MINUTES) / 60;
  const hoursBack = hoursToday - reviewHours;
  const euros = noVideos ? 0 : spend.euros;
  const suffix = noVideos ? "" : " al mes";
  const count = videosMonth === 1 ? "1 vídeo" : `${videosMonth} vídeos`;

  return {
    videosMonth,
    hoursToday,
    hoursBack,
    euros,
    noVideos,
    isBeginner: answers.volume === "0",
    neverEdited: minutes.estimate === true,
    calcToday: `${count} × ${formatMinutes(minutes.minutes)} = ${formatHours(hoursToday)}${suffix}`,
    sourceToday: noVideos
      ? `Tus respuestas: todavía no grabas, así que cuento un vídeo y ${formatMinutes(minutes.minutes)} de montaje (${minutes.basis}).`
      : `Tus respuestas: ${number(volume.perWeek)} ${
          volume.perWeek === 1 ? "vídeo" : "vídeos"
        } a la semana (${volume.basis}) y ${formatMinutes(minutes.minutes)} por vídeo (${minutes.basis}).`,
    calcAfter: `${formatHours(hoursToday)} − ${formatHours(reviewHours)} revisando = ${formatHours(hoursBack)}${suffix}`,
    sourceAfter: `Revisar y descargar son ${REVIEW_MINUTES} min por vídeo. ${
      minutes.estimate
        ? "Junto con la hora de partida, es de las pocas cifras que pongo yo, no una media de mercado."
        : "Es la única cifra que pongo yo, no una media de mercado."
    }`,
    eurosLine: noVideos
      ? "Todavía no pagas a nadie: el coste es tu tiempo."
      : spend.nunca
        ? "Nunca has montado uno: cuando empieces, el coste será tu tiempo."
        : spend.euros > 0
          ? `${spend.euros} € al mes en montaje (${spend.basis}).`
          : "Hoy no pagas a nadie: el coste es tu tiempo.",
  };
}