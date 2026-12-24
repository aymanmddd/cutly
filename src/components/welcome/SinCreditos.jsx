import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";

const MOTIVOS = {
  free_used: {
    titulo: "Ya has usado tu vídeo gratis",
    texto: "Ese primero ya está montado. Para el siguiente, elige un plan: desde 4,99 € el vídeo suelto.",
  },
  device: {
    titulo: "Este dispositivo ya usó su vídeo gratis",
    texto:
      "El vídeo gratis es uno por persona y dispositivo. Puedes seguir montando con un plan, desde 4,99 €.",
  },
  ip: {
    titulo: "Desde esta conexión ya se usó el vídeo gratis",
    texto:
      "El vídeo gratis es uno por persona y conexión. Puedes seguir montando con un plan, desde 4,99 €.",
  },
  quota: {
    titulo: "Has llegado al límite de tu plan",
    texto: "Los 40 vídeos del mes están usados. Se renuevan con tu próxima factura.",
  },
  unverified: {
    titulo: "Verifica tu email para usar el vídeo gratis",
    texto:
      "Te enviamos un código al registrarte. Revisa tu correo, confirma la cuenta y vuelve aquí.",
  },
};

export default function SinCreditos({ motivo }) {
  const { titulo, texto } = MOTIVOS[motivo] || MOTIVOS.free_used;

  return (
    <div className="rounded-3xl border border-ink/12 bg-white/60 p-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-flame/12">
        <Lock className="h-4 w-4 text-flame" strokeWidth={2.4} />
      </span>
      <h2 className="mt-3 font-display text-[1.5rem] leading-[1.1]">{titulo}</h2>
      <p className="mt-2 text-[13.5px] leading-snug text-ink-soft">{texto}</p>

      {motivo !== "unverified" && (
        <Link
          to="/precio"
          className="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-flame text-[14px] font-extrabold tracking-tight text-paper transition hover:bg-[#c8431f] active:scale-[0.99]"
        >
          Ver los planes
        </Link>
      )}
    </div>
  );
}