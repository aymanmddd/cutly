// La C de Cutly: el arco abierto a la derecha con la cuña naranja dentro.
// Es el mismo trazado del SVG del logo, con el color de la C configurable.
export default function CutlyMark({ className = "", color = "#23232A", cuna = "#FF6B3D" }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M86.87 33.13 A38 38 0 1 1 86.87 86.87"
        fill="none"
        stroke={color}
        strokeWidth="22"
        strokeLinecap="round"
      />
      <path d="M90 42 L90 78 L114 60 Z" fill={cuna} />
    </svg>
  );
}