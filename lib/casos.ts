/**
 * "Casos" emergentes: si el alumno deja un ajuste inseguro más de 30 segundos,
 * le llega un MENSAJE DIRECTO de una cuenta desconocida (badge rojo en Mensajes).
 * Muestran una consecuencia realista pero apropiada para menores
 * (sin violencia ni alarmismo). Cada caso se dispara UNA sola vez por alumno.
 */
import type { Ajustes, CasoActivo, SettingId } from "./types";

/** Tiempo que un ajuste puede seguir inseguro antes de disparar su caso. */
export const ESPERA_CASO_MS = 30_000;

export interface CasoDef extends CasoActivo {
  /** Ajustes de los que depende (el temporizador se reinicia si cambia cualquiera) */
  dependeDe: SettingId[];
  /** true mientras la situación siga siendo insegura */
  inseguro: (a: Ajustes) => boolean;
}

export const CASOS: CasoDef[] = [
  {
    id: "caso-ubicacion",
    cuenta: "@usuario_9f3b",
    titulo: "Alguien conoce tu rutina",
    mensajes: [
      "oye, siempre pasas por la misma calle a las 2:10, ¿verdad?",
      "te vi salir de la escuela hoy",
    ],
    explicacion:
      "Tu ubicación compartida todo el tiempo le muestra a cualquiera por dónde andas y a qué hora sales.",
    pista: "Pista: la ubicación está bien escondida. Busca en Información personal.",
    setting: "ubicacion",
    dependeDe: ["ubicacion"],
    inseguro: (a) => a.ubicacion === 0,
  },
  {
    id: "caso-telefono",
    cuenta: "@premios_mx_oficial",
    titulo: "¡Ganaste un celular!",
    mensajes: [
      "¡Felicidades! Te mandamos un SMS al 747 123 45 67",
      "Responde con tu nombre completo y tu escuela para reclamar tu premio",
    ],
    explicacion:
      "Esta cuenta sacó tu número de tu perfil público. Los premios que piden tus datos son un engaño.",
    pista: "Pista: revisa qué datos personales muestras y quién puede ver tu perfil.",
    setting: "datos",
    dependeDe: ["datos", "perfil"],
    inseguro: (a) => a.datos.telefono && a.perfil === 0,
  },
  {
    id: "caso-mensajes",
    cuenta: "@nuevo.amigo_2013",
    titulo: "Otra vez la misma cuenta",
    mensajes: ["¿por qué no me contestas?", "no le digas a nadie que hablamos, ¿va?"],
    explicacion:
      "Cualquiera puede escribirte con tu configuración actual. Una persona de confianza nunca te pide guardar secretos.",
    pista: "Pista: en Privacidad → Interacciones decides quién puede escribirte.",
    setting: "mensajes",
    dependeDe: ["mensajes"],
    inseguro: (a) => a.mensajes === 0,
  },
];

/** Busca la definición pública de un caso por id. */
export function casoPorId(id: string): CasoActivo | undefined {
  const c = CASOS.find((x) => x.id === id);
  if (!c) return undefined;
  const { cuenta, titulo, mensajes, explicacion, pista, setting } = c;
  return { id: c.id, cuenta, titulo, mensajes, explicacion, pista, setting };
}
