/**
 * Catálogo de los 8 ajustes de privacidad de PixelGram.
 *
 * Aquí vive TODO el contenido educativo: etiquetas de cada opción, en qué
 * pantalla del menú está escondido cada ajuste, cuántos puntos vale cada
 * opción y el texto de retroalimentación que ve el alumno al cambiarlo.
 */
import type {
  Ajustes,
  DatoId,
  OpcionIndex,
  Retro,
  SeccionId,
  SettingId,
  SettingOpcionId,
} from "./types";

/* ------------------------------------------------------------------ */
/*  Estado inicial: TODO en la opción más expuesta (índice 0 / true)   */
/* ------------------------------------------------------------------ */

export const AJUSTES_INICIALES: Ajustes = {
  perfil: 0,
  publicaciones: 0,
  mensajes: 0,
  ubicacion: 0,
  datos: { edad: true, telefono: true, escuela: true, ciudad: true, correo: true },
  camara: 0,
  comentarios: 0,
  etiquetas: 0,
};

/** Orden canónico de los ajustes (el mismo de la tabla del libro). */
export const ORDEN_AJUSTES: SettingId[] = [
  "perfil",
  "publicaciones",
  "mensajes",
  "ubicacion",
  "datos",
  "camara",
  "comentarios",
  "etiquetas",
];

/** Los 5 elementos que pide la tabla de la Actividad 4, en el orden del libro. */
export const ELEMENTOS_ACTIVIDAD_4: SettingId[] = [
  "perfil",
  "publicaciones",
  "mensajes",
  "ubicacion",
  "datos",
];

/* ------------------------------------------------------------------ */
/*  Definición de cada ajuste                                          */
/* ------------------------------------------------------------------ */

export interface OpcionDef {
  etiqueta: string;
  /** Descripción corta debajo de la opción */
  detalle: string;
  /** Puntos que aporta al medidor (0–100 en total) */
  puntos: number;
  /** Retroalimentación al elegirla (máx. ~2 líneas) */
  retro: string;
}

export interface AjusteOpcionDef {
  id: SettingOpcionId;
  numero: number;
  /** Pregunta tal como aparece en el menú */
  titulo: string;
  /** Nombre corto para tablas y reporte (como en el libro) */
  elemento: string;
  seccion: SeccionId;
  opciones: [OpcionDef, OpcionDef, OpcionDef];
}

export interface DatoDef {
  id: DatoId;
  etiqueta: string;
  /** Puntos que suma OCULTAR este dato */
  puntos: number;
  retroVisible: string;
  retroOculto: string;
}

export interface AjusteDatosDef {
  id: "datos";
  numero: number;
  titulo: string;
  elemento: string;
  seccion: SeccionId;
  datos: DatoDef[];
}

export const AJUSTES_OPCION: Record<SettingOpcionId, AjusteOpcionDef> = {
  perfil: {
    id: "perfil",
    numero: 1,
    titulo: "¿Quién puede ver tu perfil?",
    elemento: "Quién puede ver tu perfil",
    seccion: "cuenta-privacidad",
    opciones: [
      {
        etiqueta: "Todos",
        detalle: "Cualquier persona en PixelGram, aunque no te siga.",
        puntos: 0,
        retro: "Con el perfil abierto, cualquier persona, aunque no la conozcas, puede ver tus fotos y tus datos.",
      },
      {
        etiqueta: "Amigos de amigos",
        detalle: "Tus amigos y los amigos de ellos.",
        puntos: 8,
        retro: "Va mejor, pero los amigos de tus amigos pueden ser cientos de personas que nunca has visto.",
      },
      {
        etiqueta: "Solo amigos",
        detalle: "Solo las personas que tú aceptaste.",
        puntos: 15,
        retro: "¡Bien! Ahora solo la gente que tú aceptaste puede ver tu perfil.",
      },
    ],
  },
  publicaciones: {
    id: "publicaciones",
    numero: 2,
    titulo: "Visibilidad de tus publicaciones",
    elemento: "Visibilidad de tus publicaciones",
    seccion: "cuenta-privacidad",
    opciones: [
      {
        etiqueta: "Público",
        detalle: "Cualquiera puede verlas, descargarlas y compartirlas.",
        puntos: 0,
        retro: "Lo que publicas en público se puede descargar, compartir y quedarse en internet para siempre.",
      },
      {
        etiqueta: "Amigos",
        detalle: "Solo tus amigos ven lo que publicas.",
        puntos: 6,
        retro: "Buena decisión: tus publicaciones ya solo las ve la gente que aceptaste.",
      },
      {
        etiqueta: "Solo yo",
        detalle: "Nadie más las ve. Ideal para guardar recuerdos.",
        puntos: 12,
        retro: "Máxima privacidad: nadie más ve tus publicaciones. Tú decides si algún día las compartes.",
      },
    ],
  },
  mensajes: {
    id: "mensajes",
    numero: 3,
    titulo: "¿Quién puede enviarte mensajes?",
    elemento: "Quién puede enviarte mensajes",
    seccion: "privacidad-interacciones",
    opciones: [
      {
        etiqueta: "Cualquiera",
        detalle: "Te puede escribir cualquier cuenta, aunque no la conozcas.",
        puntos: 0,
        retro: "Cualquier desconocido puede escribirte, incluso alguien que finge tener tu edad.",
      },
      {
        etiqueta: "Amigos de amigos",
        detalle: "Solo cuentas con algún amigo en común.",
        puntos: 7,
        retro: "Llegan menos mensajes raros, pero alguien que no conoces aún puede escribirte si tiene un amigo en común.",
      },
      {
        etiqueta: "Solo amigos",
        detalle: "Solo personas que tú aceptaste.",
        puntos: 13,
        retro: "¡Bien! Solo te pueden escribir personas que ya aceptaste.",
      },
    ],
  },
  ubicacion: {
    id: "ubicacion",
    numero: 4,
    titulo: "Ubicación compartida",
    elemento: "Ubicación compartida",
    seccion: "info-avanzadas",
    opciones: [
      {
        etiqueta: "Siempre",
        detalle: "La app sabe dónde estás todo el tiempo, aunque esté cerrada.",
        puntos: 0,
        retro: "Compartir tu ubicación todo el tiempo permite que un desconocido sepa a qué hora sales de la escuela.",
      },
      {
        etiqueta: "Solo al usar la app",
        detalle: "Solo mientras tienes PixelGram abierto.",
        puntos: 8,
        retro: "La app ya no te sigue todo el día, pero sabe dónde estás mientras la usas. Evita etiquetar lugares.",
      },
      {
        etiqueta: "Nunca",
        detalle: "PixelGram no sabe dónde estás.",
        puntos: 15,
        retro: "¡Perfecto! Nadie puede saber dónde estás desde la app.",
      },
    ],
  },
  camara: {
    id: "camara",
    numero: 6,
    titulo: "Acceso a cámara y micrófono",
    elemento: "Acceso a cámara y micrófono",
    seccion: "permisos",
    opciones: [
      {
        etiqueta: "Siempre",
        detalle: "La app puede usarlos en cualquier momento.",
        puntos: 0,
        retro: "Una app con acceso permanente puede usar tu cámara o micrófono sin que te des cuenta.",
      },
      {
        etiqueta: "Preguntar cada vez",
        detalle: "Te pide permiso antes de usarlos.",
        puntos: 7,
        retro: "Bien: ahora tú decides cada vez si la app puede usar tu cámara o tu micrófono.",
      },
      {
        etiqueta: "Denegado",
        detalle: "La app no puede usarlos.",
        puntos: 10,
        retro: "Máxima protección. Si algún día quieres subir una foto, puedes dar permiso solo esa vez.",
      },
    ],
  },
  comentarios: {
    id: "comentarios",
    numero: 7,
    titulo: "Comentarios de desconocidos",
    elemento: "Comentarios de desconocidos",
    seccion: "privacidad-interacciones",
    opciones: [
      {
        etiqueta: "Permitidos",
        detalle: "Cualquier cuenta puede comentar tus publicaciones.",
        puntos: 0,
        retro: "Cualquiera puede comentarte, incluso con burlas o desde cuentas falsas.",
      },
      {
        etiqueta: "Filtrados",
        detalle: "Se ocultan comentarios ofensivos o de spam.",
        puntos: 6,
        retro: "Los comentarios con groserías o spam ahora se ocultan solos.",
      },
      {
        etiqueta: "Bloqueados",
        detalle: "Solo tus amigos pueden comentar.",
        puntos: 10,
        retro: "Solo tus amigos pueden comentar. Se acabaron los comentarios de extraños.",
      },
    ],
  },
  etiquetas: {
    id: "etiquetas",
    numero: 8,
    titulo: "Etiquetas de otras personas",
    elemento: "Etiquetas de otras personas",
    seccion: "privacidad-interacciones",
    opciones: [
      {
        etiqueta: "Automáticas",
        detalle: "Te pueden etiquetar y aparece en tu perfil sin avisarte.",
        puntos: 0,
        retro: "Te pueden etiquetar en fotos que no quieres que se vean y aparecen en tu perfil sin preguntarte.",
      },
      {
        etiqueta: "Revisar antes",
        detalle: "Tú apruebas cada etiqueta.",
        puntos: 6,
        retro: "¡Bien! Ahora apruebas cada foto antes de que aparezca en tu perfil.",
      },
      {
        etiqueta: "No permitir",
        detalle: "Nadie puede etiquetarte.",
        puntos: 10,
        retro: "Nadie puede etiquetarte. Tu perfil solo muestra lo que tú decides.",
      },
    ],
  },
};

export const AJUSTE_DATOS: AjusteDatosDef = {
  id: "datos",
  numero: 5,
  titulo: "Datos personales visibles",
  elemento: "Datos personales visibles",
  seccion: "info-avanzadas",
  datos: [
    {
      id: "edad",
      etiqueta: "Edad",
      puntos: 3,
      retroVisible: "Mostrar tu edad le avisa a cualquiera que eres menor de edad.",
      retroOculto: "Tu edad ya no aparece en tu perfil.",
    },
    {
      id: "telefono",
      etiqueta: "Teléfono",
      puntos: 3,
      retroVisible: "Tu número puede terminar en listas de spam o usarse para hacerse pasar por ti.",
      retroOculto: "¡Bien! Tu número ya no está a la vista de nadie.",
    },
    {
      id: "escuela",
      etiqueta: "Escuela",
      puntos: 3,
      retroVisible: "Con el nombre de tu escuela, alguien sabe dónde encontrarte entre semana.",
      retroOculto: "Tu escuela ya no aparece. Es más difícil saber dónde estás entre semana.",
    },
    {
      id: "ciudad",
      etiqueta: "Ciudad",
      puntos: 3,
      retroVisible: "Tu ciudad junto con tu escuela hace muy fácil ubicarte.",
      retroOculto: "Tu ciudad ya no está a la vista.",
    },
    {
      id: "correo",
      etiqueta: "Correo",
      puntos: 3,
      retroVisible: "A un correo visible pueden llegar mensajes falsos que buscan robar tus contraseñas.",
      retroOculto: "Tu correo ya no está a la vista. Menos mensajes falsos para ti.",
    },
  ],
};

/* ------------------------------------------------------------------ */
/*  Estructura del menú de Configuración (dificultad realista)          */
/* ------------------------------------------------------------------ */

export interface SeccionDef {
  id: SeccionId;
  titulo: string;
  descripcion: string;
  /** Pantalla anterior (para el botón "atrás") */
  padre: SeccionId | null;
  /** Sub-pantallas a las que se puede entrar desde aquí */
  hijos: SeccionId[];
  /** Ajustes que se muestran en esta pantalla */
  ajustes: SettingId[];
}

/**
 * Árbol del menú. Profundidad desde la raíz:
 *  - Cuenta → Privacidad de la cuenta ........................ 2 clics (ajustes 1, 2)
 *  - Privacidad → Interacciones ............................... 2 clics (ajustes 3, 7, 8)
 *  - Permisos del dispositivo ................................. 1 clic  (ajuste 6)
 *  - Información personal → Visibilidad del perfil → Avanzadas  3 clics (ajustes 4, 5)
 * La UI añade opciones "distractoras" (sin ajustes de privacidad) como en las apps reales.
 */
export const SECCIONES: Record<SeccionId, SeccionDef> = {
  raiz: {
    id: "raiz",
    titulo: "Configuración",
    descripcion: "Administra tu cuenta de PixelGram.",
    padre: null,
    hijos: ["cuenta", "privacidad", "permisos", "info"],
    ajustes: [],
  },
  cuenta: {
    id: "cuenta",
    titulo: "Cuenta",
    descripcion: "Nombre de usuario, contraseña y privacidad de la cuenta.",
    padre: "raiz",
    hijos: ["cuenta-privacidad"],
    ajustes: [],
  },
  "cuenta-privacidad": {
    id: "cuenta-privacidad",
    titulo: "Privacidad de la cuenta",
    descripcion: "Decide quién ve tu perfil y tus publicaciones.",
    padre: "cuenta",
    hijos: [],
    ajustes: ["perfil", "publicaciones"],
  },
  privacidad: {
    id: "privacidad",
    titulo: "Privacidad",
    descripcion: "Interacciones, actividad y cuentas bloqueadas.",
    padre: "raiz",
    hijos: ["privacidad-interacciones"],
    ajustes: [],
  },
  "privacidad-interacciones": {
    id: "privacidad-interacciones",
    titulo: "Interacciones",
    descripcion: "Mensajes, comentarios y etiquetas.",
    padre: "privacidad",
    hijos: [],
    ajustes: ["mensajes", "comentarios", "etiquetas"],
  },
  permisos: {
    id: "permisos",
    titulo: "Permisos del dispositivo",
    descripcion: "Qué partes de tu celular puede usar PixelGram.",
    padre: "raiz",
    hijos: [],
    ajustes: ["camara"],
  },
  info: {
    id: "info",
    titulo: "Información personal",
    descripcion: "Tus datos y cómo se muestran.",
    padre: "raiz",
    hijos: ["info-visibilidad"],
    ajustes: [],
  },
  "info-visibilidad": {
    id: "info-visibilidad",
    titulo: "Visibilidad del perfil",
    descripcion: "Cómo aparece tu información para otras personas.",
    padre: "info",
    hijos: ["info-avanzadas"],
    ajustes: [],
  },
  "info-avanzadas": {
    id: "info-avanzadas",
    titulo: "Opciones avanzadas",
    descripcion: "Ubicación y datos personales que se muestran en tu perfil.",
    padre: "info-visibilidad",
    hijos: [],
    ajustes: ["ubicacion", "datos"],
  },
};

/** Sección del menú donde vive cada ajuste. */
export function seccionDeAjuste(id: SettingId): SeccionId {
  return id === "datos" ? AJUSTE_DATOS.seccion : AJUSTES_OPCION[id].seccion;
}

/** Profundidad mínima (clics desde la raíz) para llegar a cada ajuste. */
export function profundidadMinima(id: SettingId): number {
  let n = 0;
  let actual: SeccionId | null = seccionDeAjuste(id);
  while (actual && actual !== "raiz") {
    n += 1;
    actual = SECCIONES[actual].padre;
  }
  return n;
}

/** Ruta legible: "Información personal → Visibilidad del perfil → Opciones avanzadas" */
export function rutaMenu(id: SettingId): string {
  const partes: string[] = [];
  let actual: SeccionId | null = seccionDeAjuste(id);
  while (actual && actual !== "raiz") {
    partes.unshift(SECCIONES[actual].titulo);
    actual = SECCIONES[actual].padre;
  }
  return partes.join(" → ");
}

/* ------------------------------------------------------------------ */
/*  Utilidades de texto                                                */
/* ------------------------------------------------------------------ */

export function nombreElemento(id: SettingId): string {
  return id === "datos" ? AJUSTE_DATOS.elemento : AJUSTES_OPCION[id].elemento;
}

/** Describe en texto cómo está un ajuste: "Todos", o "Visibles: Edad, Teléfono" para datos. */
export function describirValor(id: SettingId, ajustes: Ajustes): string {
  if (id === "datos") {
    const visibles = AJUSTE_DATOS.datos.filter((d) => ajustes.datos[d.id]).map((d) => d.etiqueta);
    if (visibles.length === 0) return "Ninguno visible";
    if (visibles.length === AJUSTE_DATOS.datos.length) return "Todos visibles (" + visibles.join(", ") + ")";
    return "Visibles: " + visibles.join(", ");
  }
  return AJUSTES_OPCION[id].opciones[ajustes[id]].etiqueta;
}

/** ¿El ajuste cambió respecto al estado inicial? */
export function cambioDesdeInicio(id: SettingId, ajustes: Ajustes): boolean {
  if (id === "datos") {
    return AJUSTE_DATOS.datos.some((d) => ajustes.datos[d.id] !== AJUSTES_INICIALES.datos[d.id]);
  }
  return ajustes[id] !== AJUSTES_INICIALES[id];
}

/* ------------------------------------------------------------------ */
/*  Retroalimentación educativa                                        */
/* ------------------------------------------------------------------ */

let retroSeq = 0;

function tonoPorIndice(i: OpcionIndex): Retro["tono"] {
  return i === 0 ? "riesgo" : i === 1 ? "medio" : "bien";
}

/** Tarjeta para un ajuste de opción única recién elegido. */
export function retroOpcion(id: SettingOpcionId, valor: OpcionIndex): Retro {
  const def = AJUSTES_OPCION[id];
  const op = def.opciones[valor];
  retroSeq += 1;
  return {
    id: retroSeq,
    setting: id,
    titulo: `${def.elemento}: ${op.etiqueta}`,
    texto: op.retro,
    tono: tonoPorIndice(valor),
  };
}

/** Tarjeta para una casilla de "Datos personales" recién cambiada. */
export function retroDato(dato: DatoId, visible: boolean): Retro {
  const def = AJUSTE_DATOS.datos.find((d) => d.id === dato)!;
  retroSeq += 1;
  return {
    id: retroSeq,
    setting: "datos",
    titulo: `${def.etiqueta}: ${visible ? "visible" : "oculto"}`,
    texto: visible ? def.retroVisible : def.retroOculto,
    tono: visible ? "riesgo" : "bien",
  };
}
