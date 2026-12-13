/**
 * Tipos compartidos de Perfil Seguro.
 *
 * Convención clave: en los ajustes de opción única, el índice 0 es SIEMPRE
 * la opción más expuesta y el 2 la más segura. Así el puntaje y la
 * retroalimentación se calculan de forma uniforme.
 */

/** 0 = más expuesta, 1 = intermedia, 2 = más segura */
export type OpcionIndex = 0 | 1 | 2;

export type SettingId =
  | "perfil"
  | "publicaciones"
  | "mensajes"
  | "ubicacion"
  | "datos"
  | "camara"
  | "comentarios"
  | "etiquetas";

/** Ajustes que se eligen con una sola opción (todos menos "datos"). */
export type SettingOpcionId = Exclude<SettingId, "datos">;

export type DatoId = "edad" | "telefono" | "escuela" | "ciudad" | "correo";

export interface Ajustes {
  perfil: OpcionIndex;
  publicaciones: OpcionIndex;
  mensajes: OpcionIndex;
  ubicacion: OpcionIndex;
  /** Casillas: true = el dato se muestra en el perfil */
  datos: Record<DatoId, boolean>;
  camara: OpcionIndex;
  comentarios: OpcionIndex;
  etiquetas: OpcionIndex;
}

/** Pantallas del menú de Configuración (anidadas a propósito). */
export type SeccionId =
  | "raiz"
  | "cuenta"
  | "cuenta-privacidad"
  | "privacidad"
  | "privacidad-interacciones"
  | "permisos"
  | "info"
  | "info-visibilidad"
  | "info-avanzadas";

/**
 * Pantallas de la app.
 *  feed     = Inicio (videos verticales "Siguiendo | Para ti")
 *  buscar   = Buscar (incluye "Así te ven los demás" como resultado de buscarte)
 *  mensajes = Bandeja de mensajes y chats (aquí llegan los "casos")
 *  perfil   = Tu perfil
 *  config   = Configuración (se abre desde el engrane del perfil)
 *  vista    = "Así te ven los demás" a pantalla completa
 *  reporte  = Mi reporte (Actividades 4 y 6), estilo documento
 */
export type Pestana = "feed" | "buscar" | "mensajes" | "perfil" | "config" | "vista" | "reporte";

export const PESTANAS_VALIDAS: Pestana[] = ["feed", "buscar", "mensajes", "perfil", "config", "vista", "reporte"];

export interface Descubrimiento {
  /** Clics dentro de Configuración desde que se abrió hasta encontrar el ajuste */
  clics: number;
  /** Marca de tiempo (ms) */
  en: number;
}

export type Nivel = "Expuesto" | "Riesgoso" | "Aceptable" | "Blindado";

/** Estado que se guarda en localStorage. */
export interface EstadoPersistido {
  version: 1;
  alumno: { nombre: string; grupo: string };
  /** Momento en que entró por primera vez a PixelGram (null = aún en inicio) */
  iniciadoEn: number | null;
  vista: "inicio" | "app";
  pestana: Pestana;
  ajustes: Ajustes;
  /** Último momento (ms) en que se cambió cada ajuste: alimenta los "casos" de 30 s */
  ultimoCambio: Partial<Record<SettingId, number>>;
  /** Navegación actual dentro de Configuración y clics acumulados desde que se abrió */
  navegacion: { seccion: SeccionId; clics: number };
  /** Primera vez que el alumno llegó a la pantalla de cada ajuste */
  descubrimiento: Partial<Record<SettingId, Descubrimiento>>;
  /** Casos emergentes que ya se dispararon (cada uno aparece una sola vez) */
  casosMostrados: string[];
  /** Casos cuyo chat ya abrió el alumno (los demás cuentan para el badge rojo de Mensajes) */
  casosLeidos: string[];
  /** Insignia "Experto en privacidad" desbloqueada al llegar a 100 */
  insignia: boolean;
  /** Actividad 4: respuesta "¿Por qué?" del alumno por cada elemento */
  actividad4: Partial<Record<SettingId, string>>;
  actividad6: {
    /** Justificación del alumno para cada uno de los 3 cambios más importantes */
    justificaciones: Partial<Record<SettingId, string>>;
    facilDificil: string;
    mejoras: string;
  };
}

/** Tarjeta de retroalimentación que aparece tras cambiar un ajuste (no se persiste). */
export interface Retro {
  id: number;
  setting: SettingId;
  titulo: string;
  texto: string;
  tono: "riesgo" | "medio" | "bien";
}

/** Un "caso" emergente: llega como mensaje directo de una cuenta desconocida. */
export interface CasoActivo {
  id: string;
  /** Cuenta desconocida que escribe, p. ej. "@usuario_9f3b" */
  cuenta: string;
  /** Título corto para la notificación y la bandeja */
  titulo: string;
  /** Burbujas de chat que envía la cuenta desconocida */
  mensajes: string[];
  /** Explicación educativa: por qué pasó esto (se muestra como nota del sistema en el chat) */
  explicacion: string;
  pista: string;
  setting: SettingId;
}

/** Aviso de subida de nivel del medidor (no se persiste). */
export interface SubidaNivel {
  id: number;
  nivel: Nivel;
  mensaje: string;
  /** true cuando este aviso es el desbloqueo de la insignia (puntaje 100) */
  insignia?: boolean;
}
