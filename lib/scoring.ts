/**
 * LÓGICA DEL PUNTAJE DE PRIVACIDAD (0 a 100)
 *
 * Cada ajuste aporta puntos según qué tan segura es la opción elegida.
 * Los valores están en settings-data.ts y suman exactamente 100 cuando
 * todo está en la opción más segura:
 *
 *   Ajuste                          Expuesta  Intermedia  Segura
 *   1 Quién ve tu perfil                0         8         15
 *   2 Visibilidad de publicaciones      0         6         12
 *   3 Quién te envía mensajes           0         7         13
 *   4 Ubicación compartida              0         8         15
 *   5 Datos personales (3 por casilla oculta, 5 casillas) ... 15
 *   6 Cámara y micrófono                0         7         10
 *   7 Comentarios de desconocidos       0         6         10
 *   8 Etiquetas de otras personas       0         6         10
 *                                                       ─────
 *                                                        100
 *
 * Los pesos más altos van a lo que más expone a un menor fuera de la
 * pantalla: perfil abierto, ubicación y datos personales.
 */
import { AJUSTE_DATOS, AJUSTES_INICIALES, AJUSTES_OPCION, ORDEN_AJUSTES } from "./settings-data";
import type { Ajustes, Nivel, SettingId } from "./types";

export const PUNTAJE_MAXIMO = 100;

/** Puntos que aporta UN ajuste con la configuración dada. */
export function puntosAjuste(id: SettingId, ajustes: Ajustes): number {
  if (id === "datos") {
    // Cada dato OCULTO suma sus puntos; los visibles no suman nada.
    return AJUSTE_DATOS.datos.reduce((acc, d) => acc + (ajustes.datos[d.id] ? 0 : d.puntos), 0);
  }
  return AJUSTES_OPCION[id].opciones[ajustes[id]].puntos;
}

/** Puntos máximos posibles de un ajuste. */
export function puntosMaximosAjuste(id: SettingId): number {
  if (id === "datos") return AJUSTE_DATOS.datos.reduce((acc, d) => acc + d.puntos, 0);
  return AJUSTES_OPCION[id].opciones[2].puntos;
}

/** Puntaje total (0–100). */
export function calcularPuntaje(ajustes: Ajustes): number {
  const total = ORDEN_AJUSTES.reduce((acc, id) => acc + puntosAjuste(id, ajustes), 0);
  return Math.max(0, Math.min(PUNTAJE_MAXIMO, total));
}

/**
 * Niveles del medidor:
 *   0–39   Expuesto   (rojo)
 *   40–69  Riesgoso   (ámbar)
 *   70–89  Aceptable  (verde claro)
 *   90–100 Blindado   (verde)
 */
export function nivelDePuntaje(puntaje: number): Nivel {
  if (puntaje >= 90) return "Blindado";
  if (puntaje >= 70) return "Aceptable";
  if (puntaje >= 40) return "Riesgoso";
  return "Expuesto";
}

export const ORDEN_NIVELES: Nivel[] = ["Expuesto", "Riesgoso", "Aceptable", "Blindado"];

export function indiceNivel(nivel: Nivel): number {
  return ORDEN_NIVELES.indexOf(nivel);
}

/** Mensaje motivador al subir a cada nivel. */
export const MENSAJE_NIVEL: Record<Nivel, string> = {
  Expuesto: "Tu cuenta está muy expuesta. ¡Vamos a protegerla!",
  Riesgoso: "¡Vas bien! Ya cerraste varias puertas, pero aún hay datos a la vista.",
  Aceptable: "¡Buen trabajo! Tu cuenta ya es bastante segura. Busca los ajustes escondidos.",
  Blindado: "¡Excelente! Tu cuenta está blindada. Muy pocas personas saben configurar así.",
};

/**
 * Color de la barra según el puntaje: interpola de rojo (0) → ámbar (50) → verde (100).
 * Devuelve un color CSS hsl().
 */
export function colorPuntaje(puntaje: number): string {
  const p = Math.max(0, Math.min(100, puntaje));
  // Tono: 0 (rojo) → 38 (ámbar) → 140 (verde)
  const hue = p <= 50 ? (p / 50) * 38 : 38 + ((p - 50) / 50) * 102;
  const light = p <= 50 ? 46 : 46 - ((p - 50) / 50) * 14; // verde más oscuro para contraste
  return `hsl(${hue.toFixed(0)} 80% ${light.toFixed(0)}%)`;
}

export interface CambioImportante {
  id: SettingId;
  /** Puntos ganados respecto al estado inicial */
  ganados: number;
}

/**
 * Los cambios que más puntos sumaron respecto al estado inicial
 * (todo inseguro = 0 puntos). Se usan en la Actividad 6.
 */
export function cambiosMasImportantes(ajustes: Ajustes, cuantos = 3): CambioImportante[] {
  return ORDEN_AJUSTES.map((id) => ({
    id,
    ganados: puntosAjuste(id, ajustes) - puntosAjuste(id, AJUSTES_INICIALES),
  }))
    .filter((c) => c.ganados > 0)
    // Mayor ganancia primero; si empatan, se respeta el orden del libro.
    .sort((a, b) => b.ganados - a.ganados || ORDEN_AJUSTES.indexOf(a.id) - ORDEN_AJUSTES.indexOf(b.id))
    .slice(0, cuantos);
}
