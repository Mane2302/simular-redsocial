"use client";

import { useId } from "react";
import { iniciales } from "@/lib/perfil";

/** Paletas de degradado para avatares (se elige una según el nombre). */
const DEGRADADOS = [
  ["#7440f5", "#2f6bff"],
  ["#c026d3", "#7440f5"],
  ["#2f6bff", "#0e7490"],
  ["#f43f5e", "#a855f7"],
  ["#b45309", "#dc2626"],
  ["#047857", "#2f6bff"],
];

function hash(texto: string): number {
  let h = 0;
  for (let i = 0; i < texto.length; i++) h = (h * 31 + texto.charCodeAt(i)) >>> 0;
  return h;
}

interface AvatarProps {
  /** Nombre o usuario del que salen las iniciales */
  nombre: string;
  /** Tamaño en px (por defecto 48) */
  size?: number;
  /** Muestra un candado en lugar de las iniciales (perfil protegido) */
  bloqueado?: boolean;
  /** Si se da, se anuncia a lectores de pantalla; si no, es decorativo */
  etiqueta?: string;
  className?: string;
}

/** Avatar SVG con iniciales sobre un degradado. Sin imágenes externas. */
export function Avatar({ nombre, size = 48, bloqueado = false, etiqueta, className }: AvatarProps) {
  const [c1, c2] = DEGRADADOS[hash(nombre || "PG") % DEGRADADOS.length];
  // useId: id único por instancia (evita degradados duplicados en el DOM)
  const id = `av-${useId().replace(/:/g, "")}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      role={etiqueta ? "img" : undefined}
      aria-label={etiqueta}
      aria-hidden={etiqueta ? undefined : true}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bloqueado ? "#3f3f46" : c1} />
          <stop offset="100%" stopColor={bloqueado ? "#27272a" : c2} />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="50" fill={`url(#${id})`} />
      {bloqueado ? (
        // Candado dibujado (sin emojis)
        <g fill="none" stroke="#A1A1AA" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
          <rect x="31" y="46" width="38" height="28" rx="5" />
          <path d="M39 46V37a11 11 0 0 1 22 0v9" />
        </g>
      ) : (
        <text
          x="50"
          y="50"
          dy=".35em"
          textAnchor="middle"
          fontSize="38"
          fontWeight="800"
          fill="#fff"
          fontFamily="system-ui, sans-serif"
        >
          {iniciales(nombre)}
        </text>
      )}
    </svg>
  );
}
