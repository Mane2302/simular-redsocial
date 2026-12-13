/**
 * Íconos de cada ajuste, pantalla del menú, dato personal y tema de video.
 * Viven en la capa visual: la lógica (lib/) no sabe nada de íconos.
 */
import type { TemaVideo } from "@/lib/perfil";
import type { DatoId, Nivel, SeccionId, SettingId } from "@/lib/types";
import type { IconName } from "./Icon";

export const ICONO_AJUSTE: Record<SettingId, IconName> = {
  perfil: "user",
  publicaciones: "image",
  mensajes: "message",
  ubicacion: "mapPin",
  datos: "idCard",
  camara: "camera",
  comentarios: "comment",
  etiquetas: "tag",
};

export const ICONO_SECCION: Record<SeccionId, IconName> = {
  raiz: "settings",
  cuenta: "user",
  "cuenta-privacidad": "lock",
  privacidad: "shield",
  "privacidad-interacciones": "users",
  permisos: "smartphone",
  info: "idCard",
  "info-visibilidad": "eye",
  "info-avanzadas": "sliders",
};

export const ICONO_DATO: Record<DatoId, IconName> = {
  edad: "cake",
  telefono: "phone",
  escuela: "school",
  ciudad: "city",
  correo: "mail",
};

export const ICONO_NIVEL: Record<Nivel, IconName> = {
  Expuesto: "unlock",
  Riesgoso: "alert",
  Aceptable: "shield",
  Blindado: "shieldCheck",
};

/** Ícono grande y degradado de fondo de cada "video" (sin imágenes). */
export const ESTILO_TEMA: Record<TemaVideo, { icono: IconName; degradado: string; etiqueta: string }> = {
  videojuegos: { icono: "gamepad", degradado: "from-[#0e7490] via-[#1e1b4b] to-[#4c1d95]", etiqueta: "Videojuegos" },
  comida: { icono: "utensils", degradado: "from-[#9a3412] via-[#3f0d12] to-[#881337]", etiqueta: "Comida" },
  kpop: { icono: "mic", degradado: "from-[#9d174d] via-[#2e1065] to-[#0e7490]", etiqueta: "K-pop" },
  anime: { icono: "pencil", degradado: "from-[#155e75] via-[#111827] to-[#be123c]", etiqueta: "Anime" },
};
