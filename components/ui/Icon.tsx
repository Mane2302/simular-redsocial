/**
 * Set de íconos propio de PixelGram (SVG de trazo, 24×24).
 * Sin librerías ni emojis. Uso:
 *   <Icon name="home" className="h-6 w-6" />            decorativo (aria-hidden)
 *   <Icon name="lock" titulo="Información protegida" />  con nombre accesible
 */
import type { CSSProperties, ReactNode } from "react";

const P = (d: string) => <path d={d} />;
const C = (cx: number, cy: number, r: number) => <circle cx={cx} cy={cy} r={r} />;

const ICONOS = {
  home: <>{P("M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z")}</>,
  search: <>{C(11, 11, 7)}{P("m20 20-3.5-3.5")}</>,
  plus: <>{P("M12 5v14M5 12h14")}</>,
  message: <>{P("M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z")}</>,
  user: <>{C(12, 8, 4)}{P("M4 21a8 8 0 0 1 16 0")}</>,
  users: <>{C(9, 8, 3.5)}{P("M2.5 20a6.5 6.5 0 0 1 13 0")}{P("M16 4.5a3.5 3.5 0 0 1 0 7")}{P("M18 14a6 6 0 0 1 3.5 6")}</>,
  userPlus: <>{C(10, 8, 4)}{P("M3 21a7 7 0 0 1 14 0")}{P("M19 8v6M16 11h6")}</>,
  settings: (
    <>
      {P("M12 2.5l1.6 2.3 2.7-.6.6 2.7 2.3 1.6-1.2 2.5 1.2 2.5-2.3 1.6-.6 2.7-2.7-.6L12 21.5l-1.6-2.3-2.7.6-.6-2.7-2.3-1.6L6 13l-1.2-2.5 2.3-1.6.6-2.7 2.7.6z")}
      {C(12, 12, 3)}
    </>
  ),
  heart: <>{P("M12 20s-7.5-4.6-9.2-9.3C1.6 7.3 3.8 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.4 0 5.6 3.3 4.4 6.7C19.5 15.4 12 20 12 20z")}</>,
  comment: <>{P("M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H10l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z")}{P("M8 10h.01M12 10h.01M16 10h.01")}</>,
  share: <>{P("M14 5l7 7-7 7")}{P("M21 12H10a7 7 0 0 0-7 7v1")}</>,
  send: <>{P("M21 3 10 14")}{P("M21 3l-7 18-4-7-7-4z")}</>,
  music: <>{P("M9 18V5l12-2v13")}{C(6, 18, 3)}{C(18, 16, 3)}</>,
  disc: <>{C(12, 12, 9)}{C(12, 12, 2.5)}</>,
  mapPin: <>{P("M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z")}{C(12, 9.5, 2.5)}</>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" />{P("M8 11V7a4 4 0 0 1 8 0v4")}</>,
  unlock: <><rect x="5" y="11" width="14" height="10" rx="2" />{P("M8 11V7a4 4 0 0 1 7.5-2")}</>,
  alert: <>{P("M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z")}{P("M12 9v4M12 17h.01")}</>,
  check: <>{P("M5 12.5l4.5 4.5L19 7")}</>,
  checkCircle: <>{C(12, 12, 9)}{P("m8 12 3 3 5-6")}</>,
  chevronRight: <>{P("m9 6 6 6-6 6")}</>,
  chevronLeft: <>{P("m15 6-6 6 6 6")}</>,
  chevronDown: <>{P("m6 9 6 6 6-6")}</>,
  chevronUp: <>{P("m6 15 6-6 6 6")}</>,
  arrowLeft: <>{P("M19 12H5M11 6l-6 6 6 6")}</>,
  x: <>{P("M6 6l12 12M18 6 6 18")}</>,
  eye: <>{P("M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z")}{C(12, 12, 3)}</>,
  eyeOff: (
    <>
      {P("M3 3l18 18")}
      {P("M10.6 6.1A10 10 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 6.6C3.9 8.3 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6")}
      {P("M9.9 9.9a3 3 0 0 0 4.2 4.2")}
    </>
  ),
  shield: <>{P("M12 3l8 3v6c0 5-3.5 8.5-8 9.5C7.5 20.5 4 17 4 12V6z")}</>,
  shieldCheck: <>{P("M12 3l8 3v6c0 5-3.5 8.5-8 9.5C7.5 20.5 4 17 4 12V6z")}{P("m9 12 2 2 4-4")}</>,
  shieldAlert: <>{P("M12 3l8 3v6c0 5-3.5 8.5-8 9.5C7.5 20.5 4 17 4 12V6z")}{P("M12 8v4M12 16h.01")}</>,
  camera: <>{P("M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z")}{C(12, 13.5, 3.5)}</>,
  cameraOff: <>{P("M3 3l18 18")}{P("M9 5h6l2 3h3a1 1 0 0 1 1 1v9M18 20H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h3")}{P("M9.6 11a3.5 3.5 0 0 0 4.9 4.9")}</>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" />{P("M5 11a7 7 0 0 0 14 0M12 18v3")}</>,
  tag: <>{P("M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z")}{C(7.5, 7.5, 1.5)}</>,
  globe: <>{C(12, 12, 9)}{P("M3 12h18")}{P("M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18")}</>,
  phone: <>{P("M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z")}</>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" />{P("m3 7 9 6 9-6")}</>,
  school: <>{P("M2 9l10-5 10 5-10 5z")}{P("M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5")}{P("M22 9v6")}</>,
  city: <>{P("M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 9h5a1 1 0 0 1 1 1v11M2 21h20")}{P("M8 8h2M8 12h2M8 16h2M17 13h.01M17 17h.01")}</>,
  cake: <>{P("M4 21h16v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z")}{P("M4 16c2 0 2-1.5 4-1.5s2 1.5 4 1.5 2-1.5 4-1.5 2 1.5 4 1.5")}{P("M12 11V7M12 4.5v.01")}</>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" />{C(9, 10, 2)}{P("m21 16-5-5-9 9")}</>,
  gamepad: <>{P("M6 8h12a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6l-.5-.6h-5l-.5.6A4 4 0 0 1 2 13v-1a4 4 0 0 1 4-4z")}{P("M7 11v3M5.5 12.5h3M16 11.5h.01M18 13.5h.01")}</>,
  utensils: <>{P("M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10")}{P("M17 21v-8h-3V8c0-3 1-5 3-5z")}</>,
  sparkles: <>{P("M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z")}{P("M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z")}</>,
  pencil: <>{P("M4 20l1-4L16 5l3 3L8 19z")}{P("M14 7l3 3")}</>,
  bell: <>{P("M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z")}{P("M10 21h4")}</>,
  moon: <>{P("M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z")}</>,
  help: <>{C(12, 12, 9)}{P("M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01")}</>,
  info: <>{C(12, 12, 9)}{P("M12 11v5M12 8h.01")}</>,
  fileText: <>{P("M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z")}{P("M14 3v5h5M8 13h8M8 17h6")}</>,
  download: <>{P("M12 4v11M8 11l4 4 4-4")}{P("M4 19h16")}</>,
  refresh: <>{P("M20 11a8 8 0 1 0-2.3 5.7")}{P("M20 4v7h-7")}</>,
  award: <>{C(12, 9, 6)}{P("M8.5 14 7 22l5-3 5 3-1.5-8")}</>,
  verified: <>{P("M12 2l2.4 1.8 3-.2.9 2.9 2.4 1.8-.9 2.9.9 2.9-2.4 1.8-.9 2.9-3-.2L12 22l-2.4-1.8-3 .2-.9-2.9-2.4-1.8.9-2.9-.9-2.9 2.4-1.8.9-2.9 3 .2z")}<path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="var(--icono-contraste, currentColor)" /></>,
  ban: <>{C(12, 12, 9)}{P("M5.6 5.6l12.8 12.8")}</>,
  clock: <>{C(12, 12, 9)}{P("M12 7v5l3 2")}</>,
  bookmark: <>{P("M6 3h12v18l-6-4-6 4z")}</>,
  more: <>{P("M5 12h.01M12 12h.01M19 12h.01")}</>,
  filter: <>{P("M3 5h18l-7 8v6l-4 2v-8z")}</>,
  key: <>{C(8, 15, 4)}{P("M11 12l9-9M17 6l2 2M15 8l2 2")}</>,
  at: <>{C(12, 12, 4)}{P("M16 12v1.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.5 7.1")}</>,
  activity: <>{P("M3 12h4l3-8 4 16 3-8h4")}</>,
  smartphone: <><rect x="6" y="2" width="12" height="20" rx="2" />{P("M11 18h2")}</>,
  idCard: <><rect x="3" y="5" width="18" height="14" rx="2" />{C(9, 11, 2)}{P("M6 16a3 3 0 0 1 6 0M14 10h4M14 14h4")}</>,
  sliders: <>{P("M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12")}{C(16, 6, 2)}{C(10, 12, 2)}{C(18, 18, 2)}</>,
  grid: <>{P("M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z")}</>,
  play: <>{P("M7 4l13 8-13 8z")}</>,
  trendingUp: <>{P("M3 17l6-6 4 4 8-8")}{P("M14 7h7v7")}</>,
  hash: <>{P("M5 9h14M5 15h14M10 3 8 21M16 3l-2 18")}</>,
  layers: <>{P("M12 3l9 5-9 5-9-5z")}{P("M3 13l9 5 9-5")}</>,
  logOut: <>{P("M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4")}{P("M16 17l5-5-5-5M21 12H9")}</>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONOS;

interface IconProps {
  name: IconName;
  /** Clases de tamaño/color, p. ej. "h-6 w-6 text-cian" (por defecto h-6 w-6) */
  className?: string;
  /** Nombre accesible. Si se omite, el ícono es decorativo (aria-hidden). */
  titulo?: string;
  /** Grosor del trazo (por defecto 2) */
  grosor?: number;
  /** Rellena la forma con el color actual (corazón con "me gusta", insignia) */
  relleno?: boolean;
}

export function Icon({ name, className = "h-6 w-6", titulo, grosor = 2, relleno = false }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={relleno ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      focusable="false"
      // Con relleno, los detalles internos (palomita de "verified") se dibujan en negro para que se vean
      style={relleno ? ({ "--icono-contraste": "#000" } as CSSProperties) : undefined}
    >
      {ICONOS[name]}
    </svg>
  );
}
