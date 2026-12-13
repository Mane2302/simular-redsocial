/**
 * Cálculos derivados para "Mi reporte": qué falta por contestar, cómo le
 * fue al alumno encontrando cada ajuste, la selección estable de los
 * 3 cambios de la Actividad 6 y el borrador de respuesta.
 * Funciones puras: no leen ni escriben estado.
 */
import { cambiosMasImportantes, type CambioImportante } from "@/lib/scoring";
import {
  ELEMENTOS_ACTIVIDAD_4,
  nombreElemento,
  ORDEN_AJUSTES,
  profundidadMinima,
  rutaMenu,
} from "@/lib/settings-data";
import type { EstadoPersistido, SettingId } from "@/lib/types";

/** Ids fijos de los campos (solo hay un reporte en pantalla). Sirven para saltar desde el aviso. */
export const CAMPO = {
  a4: (id: SettingId) => `a4-${id}`,
  justificacion: (id: SettingId) => `a6-just-${id}`,
  facilDificil: "a6-facil-dificil",
  mejoras: "a6-mejoras",
} as const;

export function lleno(texto: string | undefined): boolean {
  return (texto ?? "").trim().length > 0;
}

export function textoClics(n: number): string {
  return n === 1 ? "1 clic" : `${n} clics`;
}

/** Fecha larga en español de México: "12 de diciembre de 2026". */
export function fechaHoy(): string {
  return new Date().toLocaleDateString("es-MX", { dateStyle: "long" });
}

/* ------------------------------------------------------------------ */
/*  Selección ESTABLE de los 3 cambios de la Actividad 6                */
/* ------------------------------------------------------------------ */

export interface SeleccionA6 {
  /** Hasta 3 cambios a mostrar (en pantalla y en el PDF), en orden de importancia */
  cambios: CambioImportante[];
  /** Ajustes con justificación escrita que ya no aparecen entre los cambios */
  fuera: SettingId[];
}

/**
 * cambiosMasImportantes() se recalcula en vivo: si el alumno hace otro cambio
 * después de justificar, un ajuste ya justificado podría salir del top 3 y su
 * respuesta desaparecería sin aviso. Para evitarlo:
 *   1) Se conservan primero los ajustes que YA tienen justificación y que
 *      todavía suman puntos (máx. 3).
 *   2) Los lugares libres se llenan con los mejor clasificados del ranking.
 *   3) Las justificaciones que quedaron fuera se reportan para avisarle al alumno
 *      (el texto sigue guardado en el store; no se borra nada).
 * Pantalla y versión impresa usan ESTA misma función.
 */
export function seleccionarCambiosA6(estado: EstadoPersistido): SeleccionA6 {
  const ranking = cambiosMasImportantes(estado.ajustes, ORDEN_AJUSTES.length);
  const justificado = (id: SettingId) => lleno(estado.actividad6.justificaciones[id]);

  const conservados = ranking.filter((c) => justificado(c.id)).slice(0, 3);
  const elegidos = new Set(conservados.map((c) => c.id));
  const relleno = ranking.filter((c) => !elegidos.has(c.id)).slice(0, 3 - conservados.length);

  // Se respeta el orden del ranking (mayor ganancia primero) para que la lista se lea natural.
  const cambios = [...conservados, ...relleno].sort(
    (a, b) => ranking.indexOf(a) - ranking.indexOf(b),
  );
  const mostrados = new Set(cambios.map((c) => c.id));
  const fuera = ORDEN_AJUSTES.filter((id) => justificado(id) && !mostrados.has(id));

  return { cambios, fuera };
}

/* ------------------------------------------------------------------ */
/*  Lista de verificación y pendientes                                  */
/* ------------------------------------------------------------------ */

export interface Pendiente {
  texto: string;
  /** id del campo al que se puede saltar (si existe) */
  campo?: string;
}

export interface Avance {
  a4Respondidas: number;
  a4Total: number;
  /** Cambios importantes que existen (máx. 3) */
  cambios: number;
  justificados: number;
  facilDificil: boolean;
  mejoras: boolean;
  pendientes: Pendiente[];
  completo: boolean;
}

export function calcularAvance(estado: EstadoPersistido, cambios: CambioImportante[]): Avance {
  const pendientes: Pendiente[] = [];

  let a4Respondidas = 0;
  for (const id of ELEMENTOS_ACTIVIDAD_4) {
    if (lleno(estado.actividad4[id])) a4Respondidas += 1;
    else pendientes.push({ texto: `Actividad 4: ¿por qué? de «${nombreElemento(id)}»`, campo: CAMPO.a4(id) });
  }

  if (cambios.length < 3) {
    pendientes.push({
      texto: `Actividad 6: haz al menos 3 cambios en Configuración (llevas ${cambios.length})`,
    });
  }

  let justificados = 0;
  for (const c of cambios) {
    if (lleno(estado.actividad6.justificaciones[c.id])) justificados += 1;
    else
      pendientes.push({
        texto: `Actividad 6: por qué es importante «${nombreElemento(c.id)}»`,
        campo: CAMPO.justificacion(c.id),
      });
  }

  const facilDificil = lleno(estado.actividad6.facilDificil);
  if (!facilDificil)
    pendientes.push({ texto: "Actividad 6: pregunta 1 (más fácil y más difícil de encontrar)", campo: CAMPO.facilDificil });

  const mejoras = lleno(estado.actividad6.mejoras);
  if (!mejoras) pendientes.push({ texto: "Actividad 6: pregunta 2 (qué mejorarías)", campo: CAMPO.mejoras });

  return {
    a4Respondidas,
    a4Total: ELEMENTOS_ACTIVIDAD_4.length,
    cambios: cambios.length,
    justificados,
    facilDificil,
    mejoras,
    pendientes,
    completo: pendientes.length === 0,
  };
}

/* ------------------------------------------------------------------ */
/*  Datos de descubrimiento (clics para encontrar cada ajuste)          */
/* ------------------------------------------------------------------ */

export interface FilaDescubrimiento {
  id: SettingId;
  nombre: string;
  /** null = no lo encontró */
  clics: number | null;
  ruta: string;
  profundidad: number;
}

/** Los 8 ajustes ordenados del más fácil (menos clics) al más difícil; los no encontrados al final. */
export function ordenarDescubrimiento(estado: EstadoPersistido): FilaDescubrimiento[] {
  const filas = ORDEN_AJUSTES.map<FilaDescubrimiento>((id) => ({
    id,
    nombre: nombreElemento(id),
    clics: estado.descubrimiento[id]?.clics ?? null,
    ruta: rutaMenu(id),
    profundidad: profundidadMinima(id),
  }));
  return filas.sort((a, b) => {
    if (a.clics === null && b.clics === null) return ORDEN_AJUSTES.indexOf(a.id) - ORDEN_AJUSTES.indexOf(b.id);
    if (a.clics === null) return 1;
    if (b.clics === null) return -1;
    return a.clics - b.clics || a.profundidad - b.profundidad || ORDEN_AJUSTES.indexOf(a.id) - ORDEN_AJUSTES.indexOf(b.id);
  });
}

/** Borrador de respuesta para la pregunta 1 a partir de los clics registrados (null si no hay datos). */
export function borradorFacilDificil(filas: FilaDescubrimiento[]): string | null {
  const encontrados = filas.filter((f) => f.clics !== null);
  const noEncontrados = filas.filter((f) => f.clics === null);
  if (encontrados.length === 0) return null;

  const facil = encontrados[0];
  const dificil = encontrados[encontrados.length - 1];
  let texto: string;
  if (encontrados.length === 1) {
    texto = `Solo encontré «${facil.nombre}» (${textoClics(facil.clics!)}).`;
  } else {
    texto =
      `La más fácil de encontrar fue «${facil.nombre}» (${textoClics(facil.clics!)}) ` +
      `y la más difícil fue «${dificil.nombre}» (${textoClics(dificil.clics!)}).`;
  }
  if (noEncontrados.length > 0) {
    texto += ` No encontré: ${noEncontrados.map((f) => `«${f.nombre}»`).join(", ")}.`;
  }
  return `${texto} Creo que fue así porque…`;
}
