"use client";

/**
 * Inicio de PixelGram: videos verticales a pantalla completa, uno por pantalla.
 *
 * - "Para ti" (por defecto) = videos del alumno; "Siguiendo" = videos de amigos.
 * - No hay video real: cada "video" es un degradado animado del tema, un patrón
 *   SVG distinto por publicación y un ícono grande al centro.
 * - Lo que depende de la Configuración se lee del store en vivo:
 *     ubicacion   → etiqueta roja de "Chilpancingo, Gro." bajo el @usuario
 *     comentarios → qué comentarios de desconocidos se ven en la hoja
 * - Los "me gusta", "seguir" y "compartir" son estado local (no cuentan puntos).
 */
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Avatar } from "@/components/pixelgram/Avatar";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Icon } from "@/components/ui/Icon";
import { ESTILO_TEMA } from "@/components/ui/iconos-app";
import {
  DATOS_PERFIL,
  formatoCorto,
  PUBLICACIONES,
  PUBLICACIONES_AMIGOS,
  usuarioDesdeNombre,
  type Comentario,
  type Publicacion,
} from "@/lib/perfil";
import { useSimulador } from "@/lib/store";
import type { OpcionIndex } from "@/lib/types";

type Pestania = "siguiendo" | "para-ti";

/** Respeta "reducir movimiento" en el desplazamiento hecho con JS. */
function comportamientoScroll(): ScrollBehavior {
  if (typeof window === "undefined") return "auto";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export function FeedView() {
  const { estado } = useSimulador();
  const [pestania, setPestania] = useState<Pestania>("para-ti");
  const [gustados, setGustados] = useState<Record<string, boolean>>({});
  const [seguidos, setSeguidos] = useState<Record<string, boolean>>({});
  const [comentariosDe, setComentariosDe] = useState<Publicacion | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const temporizador = useRef<number | null>(null);
  const contenedor = useRef<HTMLDivElement>(null);

  const usuario = `@${usuarioDesdeNombre(estado.alumno.nombre)}`;
  const videos = pestania === "para-ti" ? PUBLICACIONES : PUBLICACIONES_AMIGOS;

  // Limpia el temporizador del aviso "Enlace copiado" al salir de la pantalla
  useEffect(
    () => () => {
      if (temporizador.current) window.clearTimeout(temporizador.current);
    },
    [],
  );

  // Al cambiar de pestaña se vuelve al primer video
  useEffect(() => {
    contenedor.current?.scrollTo({ top: 0 });
  }, [pestania]);

  function compartir() {
    setAviso("Enlace copiado");
    if (temporizador.current) window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setAviso(null), 2200);
  }

  // Teclado: flechas y Re Pág / Av Pág saltan exactamente un video
  function onTecla(e: KeyboardEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return;
    const el = e.currentTarget;
    const abajo = e.key === "ArrowDown" || e.key === "PageDown";
    const arriba = e.key === "ArrowUp" || e.key === "PageUp";
    if (!abajo && !arriba) return;
    e.preventDefault();
    el.scrollBy({ top: abajo ? el.clientHeight : -el.clientHeight, behavior: comportamientoScroll() });
  }

  /** ¿Se muestra la etiqueta de ubicación en este video? (ajuste 4) */
  function muestraUbicacion(p: Publicacion): boolean {
    if (p.autor !== "yo") return false;
    if (estado.ajustes.ubicacion === 0) return true;
    if (estado.ajustes.ubicacion === 1) return Boolean(p.ubicacion);
    return false;
  }

  return (
    <div className="relative h-full bg-noche">
      <h1 className="sr-only">Inicio</h1>

      {/* Pestañas superiores "Siguiendo | Para ti" */}
      <div
        role="group"
        aria-label="Elige qué videos ver"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center gap-6 bg-gradient-to-b from-black/60 to-transparent pb-6 pt-2"
      >
        <BotonPestania activa={pestania === "siguiendo"} onClick={() => setPestania("siguiendo")}>
          Siguiendo
        </BotonPestania>
        <span aria-hidden="true" className="self-center pb-1 text-lg font-bold text-fg-muted">
          |
        </span>
        <BotonPestania activa={pestania === "para-ti"} onClick={() => setPestania("para-ti")}>
          Para ti
        </BotonPestania>
      </div>

      {/* Aviso breve (compartir) */}
      <div role="status" aria-live="polite" className="pointer-events-none absolute inset-x-0 top-16 z-30 flex justify-center">
        {aviso && (
          <p className="flex animate-fade-in items-center gap-2 rounded-lg bg-noche-elev px-4 py-2 text-sm font-semibold text-fg">
            <Icon name="check" className="h-4 w-4 text-seguro" grosor={3} />
            {aviso}
          </p>
        )}
      </div>

      {/* Lista vertical: un video por pantalla con snap */}
      <div
        ref={contenedor}
        tabIndex={0}
        onKeyDown={onTecla}
        aria-label={`Videos de ${pestania === "para-ti" ? "Para ti" : "Siguiendo"}. Usa las flechas arriba y abajo para cambiar de video.`}
        className="sin-barra h-full snap-y snap-mandatory overflow-y-auto overscroll-contain"
      >
        {videos.map((p, i) => {
          const autor = p.autor === "yo" ? usuario : p.autor;
          return (
            <VideoVertical
              key={p.id}
              publicacion={p}
              indice={i}
              total={videos.length}
              autor={autor}
              propio={p.autor === "yo"}
              ubicacion={muestraUbicacion(p) ? (p.ubicacion ?? DATOS_PERFIL.ciudad) : null}
              gustado={Boolean(gustados[p.id])}
              onGustar={() => setGustados((g) => ({ ...g, [p.id]: !g[p.id] }))}
              seguido={Boolean(seguidos[autor])}
              onSeguir={() => setSeguidos((s) => ({ ...s, [autor]: !s[autor] }))}
              onComentarios={() => setComentariosDe(p)}
              onCompartir={compartir}
            />
          );
        })}
      </div>

      <HojaComentarios
        publicacion={comentariosDe}
        onCerrar={() => setComentariosDe(null)}
        filtro={estado.ajustes.comentarios}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Pestaña superior                                                   */
/* ------------------------------------------------------------------ */

function BotonPestania({ activa, onClick, children }: { activa: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className={[
        "pointer-events-auto relative min-h-[44px] px-2 text-[17px] font-extrabold tracking-tight",
        activa ? "text-fg" : "text-fg-muted hover:text-fg",
      ].join(" ")}
    >
      {children}
      {/* Subrayado de la pestaña activa */}
      <span
        aria-hidden="true"
        className={[
          "absolute bottom-1 left-1/2 h-[3px] w-7 -translate-x-1/2 rounded-full bg-fg transition-opacity",
          activa ? "opacity-100" : "opacity-0",
        ].join(" ")}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Un video a pantalla completa                                       */
/* ------------------------------------------------------------------ */

interface VideoProps {
  publicacion: Publicacion;
  indice: number;
  total: number;
  autor: string;
  propio: boolean;
  ubicacion: string | null;
  gustado: boolean;
  onGustar: () => void;
  seguido: boolean;
  onSeguir: () => void;
  onComentarios: () => void;
  onCompartir: () => void;
}

function VideoVertical({
  publicacion: p,
  indice,
  total,
  autor,
  propio,
  ubicacion,
  gustado,
  onGustar,
  seguido,
  onSeguir,
  onComentarios,
  onCompartir,
}: VideoProps) {
  const tema = ESTILO_TEMA[p.tema];
  const likes = p.likes + (gustado ? 1 : 0);

  return (
    <article
      aria-label={`Video ${indice + 1} de ${total}: ${p.texto}`}
      className="relative h-full snap-start snap-always overflow-hidden"
    >
      {/* "Video": degradado del tema en movimiento + patrón + ícono grande */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 animate-gradient-pan bg-gradient-to-br bg-[length:200%_200%] ${tema.degradado}`}
      />
      <PatronVideo variante={indice + (propio ? 0 : 2)} />
      <div aria-hidden="true" className="absolute inset-0 grid place-items-center pb-16">
        <Icon name={tema.icono} className="h-[120px] w-[120px] text-white/85" grosor={1.4} />
      </div>

      {/* Velo inferior para que el texto se lea sobre cualquier degradado */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

      {/* Columna de acciones a la derecha */}
      <div className="absolute bottom-4 right-1.5 z-10 flex w-[60px] flex-col items-center gap-3">
        {/* Avatar con botón de seguir (solo en videos de amigos) */}
        <div className="relative mb-4 h-12 w-12">
          <Avatar nombre={autor.replace(/^@/, "")} size={48} className="rounded-full ring-2 ring-white" />
          {!propio && (
            <button
              type="button"
              onClick={onSeguir}
              aria-pressed={seguido}
              aria-label={`Seguir a ${autor}`}
              className="absolute -bottom-[22px] left-1/2 grid h-11 w-11 -translate-x-1/2 place-items-center"
            >
              <span
                className={[
                  "grid h-6 w-6 place-items-center rounded-full",
                  seguido ? "bg-white text-magenta" : "bg-magenta text-white",
                ].join(" ")}
              >
                <Icon name={seguido ? "check" : "plus"} className="h-4 w-4" grosor={3} />
              </span>
            </button>
          )}
        </div>

        <BotonAccion
          onClick={onGustar}
          pressed={gustado}
          etiqueta="Me gusta"
          contador={formatoCorto(likes)}
        >
          <Icon
            name="heart"
            relleno={gustado}
            className={["h-9 w-9 transition-transform", gustado ? "scale-110 text-magenta" : "text-white"].join(" ")}
          />
        </BotonAccion>

        <BotonAccion onClick={onComentarios} etiqueta="Comentarios" contador={formatoCorto(p.comentariosTotal)} dialogo>
          <Icon name="message" className="h-9 w-9 text-white" />
        </BotonAccion>

        <BotonAccion onClick={onCompartir} etiqueta="Compartir" contador={formatoCorto(p.compartidos)}>
          <Icon name="share" className="h-9 w-9 text-white" />
        </BotonAccion>

        {/* Disco del sonido girando (decorativo) */}
        <div aria-hidden="true" className="mt-1 grid h-12 w-12 animate-spin-slow place-items-center rounded-full bg-[conic-gradient(#27272a,#3f3f46,#18181b,#3f3f46,#27272a)]">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-noche">
            <Icon name="music" className="h-3.5 w-3.5 text-fg" />
          </span>
        </div>
      </div>

      {/* Texto inferior izquierdo */}
      <div className="absolute bottom-4 left-3 right-[76px] z-10 text-fg">
        <h2 className="flex flex-wrap items-baseline gap-x-2 text-[17px] font-extrabold tracking-tight">
          {autor}
          <span className="text-sm font-semibold text-fg-muted">· {p.hace}</span>
        </h2>

        {/* Etiqueta de ubicación (depende del ajuste "Ubicación") */}
        {ubicacion && (
          <p className="mt-1.5 inline-flex animate-pin-drop items-center gap-1 rounded-md bg-alerta/15 px-2 py-1 text-sm font-bold text-alerta">
            <Icon name="mapPin" className="h-4 w-4" grosor={2.4} />
            <span className="sr-only">Ubicación visible: </span>
            {ubicacion}
          </p>
        )}

        <p className="mt-2 text-[15px] leading-snug">
          {p.texto}{" "}
          {p.hashtags.map((h) => (
            <strong key={h} className="font-extrabold">
              #{h}{" "}
            </strong>
          ))}
        </p>

        {/* Sonido en marquesina (texto duplicado para que el ciclo no se corte) */}
        <div className="mt-2 flex items-center gap-2 text-sm font-semibold">
          <Icon name="music" className="h-4 w-4 shrink-0" />
          <span className="sr-only">Sonido: {p.sonido}</span>
          <div aria-hidden="true" className="relative w-44 max-w-full overflow-hidden">
            <div className="flex w-max animate-marquee whitespace-nowrap">
              <span className="pr-10">{p.sonido}</span>
              <span className="pr-10">{p.sonido}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/** Botón de la columna derecha: ícono grande + contador debajo (área ≥ 44 × 44). */
function BotonAccion({
  onClick,
  pressed,
  etiqueta,
  contador,
  dialogo = false,
  children,
}: {
  onClick: () => void;
  pressed?: boolean;
  etiqueta: string;
  contador: string;
  dialogo?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-haspopup={dialogo ? "dialog" : undefined}
      className="flex min-h-[44px] w-[60px] flex-col items-center gap-0.5 rounded-lg py-0.5 text-fg active:scale-95"
    >
      {children}
      <span className="sr-only">{etiqueta}, </span>
      <span className="text-[13px] font-bold leading-none">{contador}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Patrón SVG sutil: cambia según la publicación                      */
/* ------------------------------------------------------------------ */

function PatronVideo({ variante }: { variante: number }) {
  const id = `patron-${useId().replace(/:/g, "")}`;
  const tipo = variante % 4;
  return (
    <svg aria-hidden="true" className="absolute inset-0 h-full w-full opacity-[0.14]">
      <defs>
        <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse">
          {tipo === 0 && (
            // Cuadrícula de pixeles (videojuegos)
            <g fill="#fff">
              <rect x="2" y="2" width="5" height="5" />
              <rect x="16" y="16" width="5" height="5" />
            </g>
          )}
          {tipo === 1 && (
            // Líneas diagonales
            <path d="M-7 7 7-7M0 28 28 0M21 35 35 21" stroke="#fff" strokeWidth="2" />
          )}
          {tipo === 2 && (
            // Anillos
            <circle cx="14" cy="14" r="8" fill="none" stroke="#fff" strokeWidth="1.5" />
          )}
          {tipo === 3 && (
            // Zigzag
            <path d="M0 18 7 10l7 8 7-8 7 8" fill="none" stroke="#fff" strokeWidth="1.5" />
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Hoja de comentarios                                                */
/* ------------------------------------------------------------------ */

function HojaComentarios({
  publicacion,
  onCerrar,
  filtro,
}: {
  publicacion: Publicacion | null;
  onCerrar: () => void;
  /** Ajuste "comentarios": 0 Permitidos, 1 Filtrados, 2 Bloqueados */
  filtro: OpcionIndex;
}) {
  const p = publicacion;
  const propio = p?.autor === "yo";
  // Los comentarios de desconocidos dependen del ajuste solo en tus propios videos
  const visibles = (p?.comentarios ?? []).filter((c) => !(propio && c.desconocido && filtro === 2));

  return (
    <BottomSheet
      abierta={p !== null}
      onCerrar={onCerrar}
      titulo={p ? `${formatoCorto(p.comentariosTotal)} comentarios` : "Comentarios"}
    >
      {p && (
        <div className="flex flex-col">
          {propio && filtro === 2 && (
            <p className="mx-4 mt-3 flex items-center gap-2 rounded-lg bg-seguro/15 px-3 py-2.5 text-sm font-semibold text-seguro">
              <Icon name="shieldCheck" className="h-5 w-5 shrink-0" />
              Solo tus amigos pueden comentar
            </p>
          )}

          <ul className="divide-y divide-noche-line">
            {visibles.map((c, i) =>
              propio && c.desconocido && filtro === 1 ? (
                <li key={i} className="px-4 py-3">
                  <details className="group">
                    <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-2 text-sm font-semibold text-fg-muted [&::-webkit-details-marker]:hidden">
                      <Icon name="filter" className="h-5 w-5 shrink-0" />
                      <span className="flex-1">Comentario oculto por el filtro</span>
                      <span className="text-xs font-bold text-cian group-open:hidden">Ver</span>
                      <Icon name="chevronDown" className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="pt-2">
                      <FilaComentario comentario={c} />
                    </div>
                  </details>
                </li>
              ) : (
                <li key={i} className="px-4 py-3">
                  <FilaComentario comentario={c} />
                </li>
              ),
            )}
          </ul>

          {/* Campo para comentar (desactivado en el simulador) */}
          <div className="mt-2 flex items-center gap-3 border-t border-noche-line px-4 pt-3">
            <label className="sr-only" htmlFor={`comentar-${p.id}`}>
              Agrega un comentario (no disponible en el simulador)
            </label>
            <input
              id={`comentar-${p.id}`}
              type="text"
              disabled
              placeholder="Agrega un comentario…"
              className="min-h-[44px] flex-1 cursor-not-allowed rounded-lg bg-noche-elev px-3 text-[15px] text-fg placeholder:text-fg-muted"
            />
            <span aria-hidden="true" className="text-fg-muted">
              <Icon name="send" className="h-6 w-6" />
            </span>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}

function FilaComentario({ comentario: c }: { comentario: Comentario }) {
  return (
    <div className="flex gap-3">
      <Avatar nombre={c.usuario.replace(/^@/, "")} size={36} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold text-fg-muted">
          <span>{c.usuario}</span>
          {c.desconocido && (
            <span className="inline-flex items-center gap-1 rounded-md bg-alerta/15 px-1.5 py-0.5 text-xs font-bold text-red-400">
              <Icon name="alert" className="h-3.5 w-3.5" grosor={2.4} />
              Cuenta desconocida
            </span>
          )}
        </p>
        <p className="mt-0.5 break-words text-[15px] leading-snug text-fg">{c.texto}</p>
      </div>
    </div>
  );
}
