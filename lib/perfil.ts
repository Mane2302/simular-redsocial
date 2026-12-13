/**
 * Contenido ficticio de PixelGram: perfil del alumno, videos,
 * comentarios y mensajes de cuentas desconocidas.
 * Todos los datos son inventados. Sin emojis: la UI usa íconos SVG.
 */

/** Convierte el nombre del alumno en un usuario tipo "ana.lopez_13" (sin la @). */
export function usuarioDesdeNombre(nombre: string): string {
  const base =
    nombre
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .join(".") || "pixel.user";
  return `${base}_13`;
}

/** Iniciales para el avatar (máx. 2 letras). */
export function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return "PG";
  const letras = partes.length === 1 ? partes[0].slice(0, 2) : partes[0][0] + partes[1][0];
  return letras.toUpperCase();
}

/** Datos personales ficticios que aparecen en el perfil. */
export const DATOS_PERFIL = {
  edad: "13 años",
  telefono: "747 123 45 67",
  escuela: "Secundaria Técnica No. 27",
  ciudad: "Chilpancingo, Gro.",
  /** El correo se arma con el usuario: usuario@correo.pg */
  dominioCorreo: "correo.pg",
  bio: "Gamer de fin de semana · K-pop todo el día · Dibujo anime",
  seguidores: 248,
  siguiendo: 312,
  meGusta: 1840,
};

export function correoDesdeNombre(nombre: string): string {
  return `${usuarioDesdeNombre(nombre).replace(/_13$/, "")}@${DATOS_PERFIL.dominioCorreo}`;
}

/** Tema visual del "video" (decide el ícono grande y el degradado). */
export type TemaVideo = "videojuegos" | "comida" | "kpop" | "anime";

export interface Comentario {
  usuario: string;
  texto: string;
  /** true = cuenta que el alumno no conoce */
  desconocido?: boolean;
}

export interface Publicacion {
  id: string;
  /** Autor: "yo" = el alumno; si no, el @ de un amigo */
  autor: "yo" | string;
  tema: TemaVideo;
  /** Descripción corta (sin hashtags) */
  texto: string;
  /** Hashtags sin el # */
  hashtags: string[];
  /** Nombre del sonido (marquesina) */
  sonido: string;
  likes: number;
  comentariosTotal: number;
  compartidos: number;
  /** Vistas (miniaturas del perfil) */
  vistas: number;
  hace: string;
  /** Ubicación etiquetada en la publicación (solo una la tiene) */
  ubicacion?: string;
  comentarios: Comentario[];
}

/** Videos del alumno ("Para ti" y la cuadrícula del perfil). */
export const PUBLICACIONES: Publicacion[] = [
  {
    id: "p1",
    autor: "yo",
    tema: "videojuegos",
    texto: "¡Por fin pasé el jefe final! 3 horas intentándolo",
    hashtags: ["gamer", "jefefinal"],
    sonido: "Sonido original · Pixel Beats",
    likes: 87,
    comentariosTotal: 12,
    compartidos: 3,
    vistas: 1240,
    hace: "hace 2 h",
    comentarios: [
      { usuario: "@dani_rmz", texto: "nooo yo sigo atorado ahí" },
      { usuario: "@gamer_x_4421", texto: "agrégame, juguemos en línea. ¿Cuál es tu número?", desconocido: true },
    ],
  },
  {
    id: "p2",
    autor: "yo",
    tema: "comida",
    texto: "Saliendo de la escuela, tacos con la banda",
    hashtags: ["tacos", "viernes"],
    sonido: "Cumbia del recreo · DJ Patio",
    likes: 64,
    comentariosTotal: 8,
    compartidos: 1,
    vistas: 860,
    hace: "ayer",
    ubicacion: "Chilpancingo, Gro.",
    comentarios: [
      { usuario: "@sofi.mtz", texto: "¡invitaaa!" },
      { usuario: "@usuario_9f3b", texto: "¿siempre salen a esa hora?", desconocido: true },
    ],
  },
  {
    id: "p3",
    autor: "yo",
    tema: "kpop",
    texto: "Ya tengo mi lightstick para el concierto",
    hashtags: ["kpop", "concierto"],
    sonido: "Neon Hearts · Star Unit",
    likes: 132,
    comentariosTotal: 21,
    compartidos: 9,
    vistas: 2310,
    hace: "hace 3 días",
    comentarios: [{ usuario: "@vale_kpopper", texto: "¡QUÉ ENVIDIA!" }],
  },
  {
    id: "p4",
    autor: "yo",
    tema: "anime",
    texto: "Mi dibujo estilo anime de hoy, ¿qué opinan?",
    hashtags: ["anime", "dibujo", "arte"],
    sonido: "Lo-fi para dibujar · Sakura Tapes",
    likes: 95,
    comentariosTotal: 15,
    compartidos: 4,
    vistas: 1580,
    hace: "hace 5 días",
    comentarios: [
      { usuario: "@prof.arte.oficial", texto: "Mándame una foto tuya y te hago un retrato gratis", desconocido: true },
      { usuario: "@mau_dibuja", texto: "te quedó bien chido" },
    ],
  },
];

/** Videos de amigos (pestaña "Siguiendo"). */
export const PUBLICACIONES_AMIGOS: Publicacion[] = [
  {
    id: "a1",
    autor: "@sofi.mtz",
    tema: "kpop",
    texto: "Ensayando la coreo para el festival",
    hashtags: ["baile", "festival"],
    sonido: "Neon Hearts · Star Unit",
    likes: 210,
    comentariosTotal: 30,
    compartidos: 12,
    vistas: 3400,
    hace: "hace 1 h",
    comentarios: [{ usuario: "@vale_kpopper", texto: "¡les va a quedar increíble!" }],
  },
  {
    id: "a2",
    autor: "@dani_rmz",
    tema: "videojuegos",
    texto: "Nuevo récord en la carrera de karts",
    hashtags: ["gamer", "karts"],
    sonido: "Turbo Loop · 8bit Crew",
    likes: 98,
    comentariosTotal: 9,
    compartidos: 2,
    vistas: 1100,
    hace: "hace 4 h",
    comentarios: [{ usuario: "@mau_dibuja", texto: "¿cómo le hiciste?" }],
  },
];

export interface MensajeDirecto {
  id: string;
  usuario: string;
  texto: string;
  hace: string;
  desconocido: boolean;
}

export const MENSAJES: MensajeDirecto[] = [
  {
    id: "m1",
    usuario: "@usuario_9f3b",
    texto: "hola, te vi cerca de tu escuela",
    hace: "hace 15 min",
    desconocido: true,
  },
  {
    id: "m2",
    usuario: "@regalos_pixel_oficial",
    texto: "¡Ganaste 5,000 monedas! Entra al enlace y pon tu contraseña para reclamarlas.",
    hace: "hace 1 h",
    desconocido: true,
  },
  {
    id: "m3",
    usuario: "@nuevo.amigo_2013",
    texto: "oye tengo tu edad, ¿me pasas tu número para hablar por otra app?",
    hace: "hace 3 h",
    desconocido: true,
  },
  {
    id: "m4",
    usuario: "@sofi.mtz",
    texto: "¿mañana hacemos la tarea de Tecnología juntos?",
    hace: "ayer",
    desconocido: false,
  },
];

/** Formato corto para contadores: 1840 → "1.8 mil" */
export function formatoCorto(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")} M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")} mil`;
  return String(n);
}
