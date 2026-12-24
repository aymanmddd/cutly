export default function Faltante({ children }) {
  return (
    <mark className="rounded bg-flame/15 px-1 font-bold text-flame">[completar: {children}]</mark>
  );
}