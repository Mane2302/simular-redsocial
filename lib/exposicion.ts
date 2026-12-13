/**
 * Modelo de "Así te ven los demás": calcula qué ve un DESCONOCIDO
 * (alguien que no te sigue y que quizá tiene un amigo en común contigo)
 * a partir de los ajustes actuales. La UI solo dibuja este resultado.
 */
import type { Ajustes, DatoId } from "./types";

/**
 * visible  = cualquier desconocido lo ve (rojo)
 * parcial  = lo ven "amigos de amigos" o pasa un filtro: gente que quizá no conoces (ámbar)
 * oculto   = "Información protegida" con candado (verde)
 */
export type Exposicion = "visible" | "parcial" | "oculto";

export interface VistaDesconocido {
  perfil: Exposicion;
  datos: Record<DatoId, Exposicion>;
  publicaciones: Exposicion;
  /** siempre = mapa con pin en vivo; en-uso = última ubicación al usar la app; nunca = oculto */
  ubicacion: "siempre" | "en-uso" | "nunca";
  mensajes: Exposicion;
  comentarios: Exposicion;
  etiquetas: Exposicion;
  /** Permiso del dispositivo: no lo ve un desconocido, pero es un riesgo activo */
  camaraSiempre: boolean;
  /** Advertencias rojas para mostrar en el panel, en orden de gravedad */
  alertas: string[];
}

/** Exposición según el ajuste 0/1/2 (0 = visible, 1 = parcial, 2 = oculto). */
function porIndice(i: 0 | 1 | 2): Exposicion {
  return i === 0 ? "visible" : i === 1 ? "parcial" : "oculto";
}

export function vistaDesconocido(a: Ajustes): VistaDesconocido {
  const perfil = porIndice(a.perfil);

  // Un dato personal lo ve un desconocido solo si la casilla está activa
  // Y el perfil lo permite (Todos = visible, Amigos de amigos = parcial, Solo amigos = oculto).
  const dato = (id: DatoId): Exposicion => (a.datos[id] ? perfil : "oculto");
  const datos: Record<DatoId, Exposicion> = {
    edad: dato("edad"),
    telefono: dato("telefono"),
    escuela: dato("escuela"),
    ciudad: dato("ciudad"),
    correo: dato("correo"),
  };

  // Publicaciones: "Amigos" o "Solo yo" las ocultan a desconocidos; si son públicas, depende del perfil.
  const publicaciones = a.publicaciones === 0 ? perfil : "oculto";

  const ubicacion = a.ubicacion === 0 ? "siempre" : a.ubicacion === 1 ? "en-uso" : "nunca";

  const mensajes = porIndice(a.mensajes);
  const comentarios = porIndice(a.comentarios);
  const etiquetas = porIndice(a.etiquetas);

  const alertas: string[] = [];
  if (datos.telefono === "visible") alertas.push("Tu número de teléfono está a la vista de cualquier persona.");
  if (ubicacion === "siempre") alertas.push("Cualquier persona puede saber dónde estás ahora.");
  if (datos.escuela === "visible" && datos.ciudad === "visible")
    alertas.push("Con tu escuela y tu ciudad, es fácil saber dónde encontrarte.");
  if (mensajes === "visible") alertas.push("Cualquier desconocido puede escribirte.");
  if (datos.edad === "visible") alertas.push("Cualquiera sabe que eres menor de edad.");

  return {
    perfil,
    datos,
    publicaciones,
    ubicacion,
    mensajes,
    comentarios,
    etiquetas,
    camaraSiempre: a.camara === 0,
    alertas,
  };
}
