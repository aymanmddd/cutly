export default function FreeCredit({ cuenta }) {
  if (!cuenta) return null;

  let texto;
  if (cuenta.plan === "ilimitado" || cuenta.plan === "anual") {
    texto = "Plan ilimitado";
  } else if (cuenta.plan === "mensual") {
    texto = `${cuenta.videosLeft} de 40 este mes`;
  } else {
    texto = cuenta.freeLeft > 0 ? "Te queda 1 vídeo gratis" : "Ya usaste tu vídeo gratis";
  }

  const activo = cuenta.plan === "free" && cuenta.freeLeft > 0;

  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.12em] ${
        activo ? "bg-flame/12 text-flame" : "bg-ink/[0.07] text-ink-soft"
      }`}
    >
      {texto}
    </span>
  );
}