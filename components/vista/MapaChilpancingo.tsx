import { Icon } from "@/components/ui/Icon";
import type { VistaDesconocido } from "@/lib/exposicion";

/**
 * Mapa estilizado (ficticio) de Chilpancingo hecho con SVG en línea, tema oscuro.
 * NO es un mapa real: cuadras oscuras, calles grises, una avenida cian,
 * un río y un parque, para que el alumno "vea" qué significa compartir su ubicación.
 */

type ModoUbicacion = VistaDesconocido["ubicacion"];

interface MapaProps {
  modo: ModoUbicacion;
  className?: string;
}

/** Cuadras de la ciudad (x, y, ancho, alto). La de "parque" se pinta verde oscuro. */
const CUADRAS: { x: number; y: number; w: number; h: number; parque?: boolean }[] = [
  { x: 10, y: 74, w: 48, h: 34 },
  { x: 66, y: 74, w: 48, h: 34 },
  { x: 122, y: 74, w: 48, h: 34, parque: true },
  { x: 178, y: 74, w: 30, h: 34 },
  { x: 10, y: 116, w: 48, h: 34 },
  { x: 66, y: 116, w: 48, h: 34 },
  { x: 122, y: 116, w: 48, h: 34 },
  { x: 178, y: 116, w: 30, h: 34 },
  { x: 10, y: 158, w: 48, h: 34 },
  { x: 66, y: 158, w: 48, h: 34 },
  { x: 122, y: 158, w: 48, h: 34 },
  { x: 258, y: 40, w: 54, h: 26 },
  { x: 258, y: 74, w: 54, h: 34 },
  { x: 258, y: 116, w: 54, h: 34 },
  { x: 262, y: 158, w: 50, h: 34 },
];

const ETIQUETA: Record<ModoUbicacion, string> = {
  siempre: "Mapa de Chilpancingo, Guerrero, con un pin rojo que marca en tiempo real dónde estás.",
  "en-uso": "Mapa de Chilpancingo, Guerrero, con un pin tenue que marca tu última ubicación conocida.",
  nunca: "Mapa de Chilpancingo, Guerrero, borroso y sin pin: tu ubicación está protegida.",
};

// Punto donde cae el pin (una esquina cerca de la "escuela").
const PIN_X = 118;
const PIN_Y = 112;

export function MapaChilpancingo({ modo, className }: MapaProps) {
  const protegido = modo === "nunca";

  return (
    <div className={["relative overflow-hidden rounded-lg bg-[#0a0a0a]", className ?? ""].join(" ")}>
      <svg
        viewBox="0 0 320 200"
        role="img"
        aria-label={ETIQUETA[modo]}
        className={[
          "block h-auto w-full transition-[filter,opacity] duration-500",
          protegido ? "opacity-40 blur-[3px] grayscale" : "",
        ].join(" ")}
      >
        {/* Fondo: la red de calles (gris) */}
        <rect width="320" height="200" fill="#2a2a2e" />

        {/* Cerro al noroeste */}
        <path d="M0 0 H124 Q104 32 72 48 Q38 64 0 58 Z" fill="#11261a" />
        <path d="M20 0 Q42 24 24 42" stroke="#1d3b29" strokeWidth="3" fill="none" />

        {/* Cuadras oscuras y parque */}
        {CUADRAS.map((c, i) => (
          <rect
            key={i}
            x={c.x}
            y={c.y}
            width={c.w}
            height={c.h}
            rx="2"
            fill={c.parque ? "#123d26" : "#141416"}
          />
        ))}
        {/* Árboles del parque */}
        <circle cx="136" cy="86" r="5" fill="#1f6b3f" />
        <circle cx="152" cy="96" r="6" fill="#1f6b3f" />
        <circle cx="158" cy="82" r="4" fill="#1f6b3f" />

        {/* Calles secundarias marcadas en gris claro */}
        <path d="M62 70 V200 M118 70 V200 M174 70 V200 M0 112 H214 M0 154 H214" stroke="#3a3a40" strokeWidth="1.5" />

        {/* Río Huacapa (estilizado) */}
        <path
          d="M238 0 C216 44 254 80 232 120 S210 176 224 200"
          stroke="#0c4a6e"
          strokeWidth="16"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M238 0 C216 44 254 80 232 120 S210 176 224 200"
          stroke="#0e7490"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
          strokeDasharray="6 10"
        />

        {/* Avenida principal en cian con puente sobre el río */}
        <path d="M0 66 L320 24" stroke="#22D3EE" strokeOpacity="0.55" strokeWidth="6" />
        <rect x="218" y="30" width="34" height="10" rx="1" fill="#155e75" transform="rotate(-7.5 235 35)" />

        {/* Nombre de la ciudad (con halo negro para leerse sobre el mapa) */}
        <text
          x="312"
          y="194"
          textAnchor="end"
          fontSize="13"
          fontWeight="800"
          fill="#FFFFFF"
          stroke="#000000"
          strokeWidth="4"
          paintOrder="stroke"
          fontFamily="system-ui, sans-serif"
        >
          Chilpancingo, Gro.
        </text>

        {/* Pin de ubicación: se vuelve a montar (y a "caer") cada vez que cambia el modo */}
        {modo !== "nunca" && (
          <g key={modo} transform={`translate(${PIN_X} ${PIN_Y})`}>
            {modo === "siempre" && (
              <circle
                r="12"
                fill="#EF4444"
                fillOpacity="0.45"
                className="animate-pulse-ring"
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
              />
            )}
            <ellipse cx="0" cy="1" rx="6" ry="2.5" fill="#000" fillOpacity="0.6" />
            <g className="animate-pin-drop" opacity={modo === "en-uso" ? 0.55 : 1}>
              <path
                d="M0 0 C-9 -12 -13 -18 -13 -25 A13 13 0 1 1 13 -25 C13 -18 9 -12 0 0 Z"
                fill={modo === "siempre" ? "#EF4444" : "#F59E0B"}
                stroke="#000"
                strokeWidth="2"
              />
              <circle cx="0" cy="-25" r="5" fill="#000" />
            </g>
          </g>
        )}
      </svg>

      {/* Capa de "protegido" cuando la ubicación nunca se comparte */}
      {protegido && (
        <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <span className="inline-flex items-center gap-2 rounded-md bg-black/85 px-4 py-2 text-base font-bold text-seguro">
            <Icon name="lock" className="h-5 w-5" grosor={2.4} />
            Ubicación protegida
          </span>
        </div>
      )}
    </div>
  );
}
