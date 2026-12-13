"use client";

/**
 * "Así te ven los demás": vista previa EN VIVO del perfil tal como lo ve
 * un desconocido. Toda la lógica de qué se ve sale de vistaDesconocido()
 * (lib/exposicion.ts); este componente solo la dibuja (tema oscuro).
 *
 * Modos:
 *  - normal (pestaña "vista"): pantalla completa con barra superior, h1 y scroll propio.
 *  - compact: panel lateral de escritorio (proyector), scroll propio, título h2.
 *  - embebido: dentro de Buscar (que ya tiene scroll), sin scroll propio, título h2.
 *
 * No hay región aria-live aquí: los anuncios los hace FeedbackLayer.
 */
import { useId, type ReactNode } from "react";
import { Avatar } from "@/components/pixelgram/Avatar";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ESTILO_TEMA, ICONO_DATO } from "@/components/ui/iconos-app";
import { MapaChilpancingo } from "@/components/vista/MapaChilpancingo";
import { vistaDesconocido, type Exposicion } from "@/lib/exposicion";
import { correoDesdeNombre, DATOS_PERFIL, formatoCorto, PUBLICACIONES, usuarioDesdeNombre } from "@/lib/perfil";
import { AJUSTE_DATOS } from "@/lib/settings-data";
import { useSimulador } from "@/lib/store";
import type { DatoId } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Estilos por nivel de exposición (color + ícono + texto, nunca solo color) */
/* ------------------------------------------------------------------ */

/** Chips sólidos con texto negro: contraste AA alto, ideales para proyector. */
const CHIP: Record<Exposicion, { clase: string; icono: IconName; texto: string }> = {
  visible: { clase: "bg-alerta text-black", icono: "alert", texto: "Expuesto" },
  parcial: { clase: "bg-aviso text-black", icono: "users", texto: "Amigos de amigos" },
  oculto: { clase: "bg-noche-elev text-fg-muted", icono: "lock", texto: "Protegido" },
};

/** Color del texto de respuesta según exposición. */
const TEXTO: Record<Exposicion, string> = {
  visible: "text-alerta",
  parcial: "text-aviso",
  oculto: "text-seguro",
};

const INTERACCIONES: {
  clave: "mensajes" | "comentarios" | "etiquetas";
  icono: IconName;
  pregunta: string;
  respuesta: Record<Exposicion, string>;
}[] = [
  {
    clave: "mensajes",
    icono: "message",
    pregunta: "¿Puede enviarte mensajes?",
    respuesta: { visible: "Sí, cualquiera", parcial: "Si tiene un amigo en común", oculto: "No" },
  },
  {
    clave: "comentarios",
    icono: "comment",
    pregunta: "¿Puede comentar tus videos?",
    respuesta: { visible: "Sí, sin filtro", parcial: "Sí, con filtro", oculto: "No" },
  },
  {
    clave: "etiquetas",
    icono: "tag",
    pregunta: "¿Puede etiquetarte?",
    respuesta: { visible: "Sí, sin avisarte", parcial: "Solo si tú lo apruebas", oculto: "No" },
  },
];

function plural(n: number, uno: string, varios: string) {
  return `${n} ${n === 1 ? uno : varios}`;
}

function Chip({ exp, texto }: { exp: Exposicion; texto?: string }) {
  const c = CHIP[exp];
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-extrabold transition-colors duration-300 ${c.clase}`}
    >
      <Icon name={c.icono} className="h-3.5 w-3.5" grosor={2.6} />
      {texto ?? c.texto}
    </span>
  );
}

/** Bloque con subtítulo (h3/h4 según el nivel del título principal). */
function Bloque({
  titulo,
  icono,
  nivel,
  children,
  compact,
}: {
  titulo: string;
  icono: IconName;
  nivel: "h2" | "h3";
  children: ReactNode;
  compact?: boolean;
}) {
  const Sub = nivel === "h2" ? "h2" : "h3";
  return (
    <section className={["rounded-lg bg-noche-surface", compact ? "p-3" : "p-4"].join(" ")}>
      <Sub className="flex items-center gap-2 text-base font-extrabold tracking-tight text-fg">
        <Icon name={icono} className="h-5 w-5 text-cian" />
        {titulo}
      </Sub>
      {children}
    </section>
  );
}

export function ExposurePreview({ compact, embebido }: { compact?: boolean; embebido?: boolean }) {
  const { estado, acciones } = useSimulador();
  const vista = vistaDesconocido(estado.ajustes);
  const tituloId = useId();
  const pantallaCompleta = !compact && !embebido;
  // Pantalla completa: el título es el h1 y los bloques usan h2; en los otros modos, h2 y h3.
  const nivelBloque = pantallaCompleta ? "h2" : "h3";

  const nombre = estado.alumno.nombre.trim() || "Usuario PixelGram";
  const usuario = usuarioDesdeNombre(estado.alumno.nombre);

  const valores: Record<DatoId, string> = {
    edad: DATOS_PERFIL.edad,
    telefono: DATOS_PERFIL.telefono,
    escuela: DATOS_PERFIL.escuela,
    ciudad: DATOS_PERFIL.ciudad,
    correo: correoDesdeNombre(estado.alumno.nombre),
  };

  const exposiciones = Object.values(vista.datos);
  const nVisibles = exposiciones.filter((e) => e === "visible").length;
  const nParciales = exposiciones.filter((e) => e === "parcial").length;

  // Todo blindado: sin alertas y nada a la vista de un desconocido.
  const todoProtegido =
    vista.alertas.length === 0 &&
    vista.perfil === "oculto" &&
    vista.publicaciones === "oculto" &&
    vista.ubicacion === "nunca" &&
    vista.mensajes === "oculto" &&
    vista.comentarios === "oculto" &&
    vista.etiquetas === "oculto" &&
    !vista.camaraSiempre &&
    exposiciones.every((e) => e === "oculto");

  // Resumen breve, visible bajo el título.
  const resumen =
    nVisibles > 0
      ? `${plural(nVisibles, "dato expuesto", "datos expuestos")} a desconocidos`
      : nParciales > 0
        ? `${plural(nParciales, "dato", "datos")} a la vista de amigos de amigos`
        : "Ningún dato personal a la vista";
  const tonoResumen: Exposicion = nVisibles > 0 || vista.alertas.length > 0 ? "visible" : nParciales > 0 ? "parcial" : "oculto";

  const espacio = compact ? "space-y-3" : "space-y-4";

  /* ---------------- Encabezado ---------------- */
  const encabezado = (
    <header className={pantallaCompleta ? "space-y-2" : "space-y-1.5"}>
      {!pantallaCompleta && (
        <h2 id={tituloId} className={compact ? "text-2xl font-extrabold tracking-tight text-fg" : "text-xl font-extrabold tracking-tight text-fg"}>
          Así te ven los demás
        </h2>
      )}
      <p className="text-sm text-fg-muted">Así ve tu perfil alguien que no te sigue</p>
      <p className="flex flex-wrap items-center gap-2">
        <Chip exp={tonoResumen} texto={resumen} />
        {vista.alertas.length > 0 && <Chip exp="visible" texto={plural(vista.alertas.length, "alerta", "alertas")} />}
      </p>
    </header>
  );

  /* ---------------- Contenido ---------------- */
  const contenido = (
    <div className={espacio}>
      {encabezado}

      {/* Alertas, estado intermedio o "Perfil blindado" */}
      {vista.alertas.length > 0 ? (
        <section className="rounded-lg border-l-[3px] border-alerta bg-alerta/10 p-3">
          {nivelBloque === "h2" ? (
            <h2 className="flex items-center gap-2 text-base font-extrabold text-alerta">
              <Icon name="shieldAlert" className="h-5 w-5" grosor={2.4} />
              {plural(vista.alertas.length, "alerta", "alertas")} de riesgo
            </h2>
          ) : (
            <h3 className="flex items-center gap-2 text-base font-extrabold text-alerta">
              <Icon name="shieldAlert" className="h-5 w-5" grosor={2.4} />
              {plural(vista.alertas.length, "alerta", "alertas")} de riesgo
            </h3>
          )}
          <ul className="mt-2 space-y-1.5">
            {vista.alertas.map((a) => (
              <li key={a} className="flex animate-fade-in gap-2 text-sm font-semibold leading-snug text-fg">
                <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0 text-alerta" grosor={2.4} />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : todoProtegido ? (
        <div className="flex animate-pop items-center gap-3 rounded-lg border-l-[3px] border-seguro bg-seguro/10 p-4">
          <Icon name="shieldCheck" className="h-10 w-10 shrink-0 text-seguro" grosor={2.2} />
          <div>
            <p className="text-lg font-extrabold tracking-tight text-seguro">Perfil blindado</p>
            <p className="text-sm font-medium text-fg">
              Un desconocido ya no puede ver tus datos, tus videos ni dónde estás.
            </p>
          </div>
        </div>
      ) : (
        <p className="flex items-start gap-2 rounded-lg border-l-[3px] border-aviso bg-aviso/10 p-3 text-sm font-semibold text-fg">
          <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-aviso" grosor={2.4} />
          Ya no hay alertas graves, pero todavía hay cosas que puedes proteger.
        </p>
      )}

      {/* Tarjeta del perfil vista por un desconocido */}
      <div className={["rounded-lg bg-noche-surface", compact ? "p-3" : "p-4"].join(" ")}>
        <div className="flex items-center gap-3">
          <Avatar nombre={nombre} size={compact ? 56 : 64} bloqueado={vista.perfil === "oculto"} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-extrabold leading-tight tracking-tight">{nombre}</p>
            <p className="truncate text-sm text-fg-muted">@{usuario}</p>
            <span
              className={[
                "mt-1.5 inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-extrabold transition-colors duration-300",
                vista.perfil === "visible" ? "bg-alerta text-black" : "bg-noche-elev text-fg",
              ].join(" ")}
            >
              <Icon name={vista.perfil === "visible" ? "globe" : "lock"} className="h-3.5 w-3.5" grosor={2.6} />
              {vista.perfil === "visible" ? "Cuenta pública" : "Cuenta privada"}
            </span>
          </div>
        </div>
        {vista.perfil === "parcial" && (
          <p className="mt-2 text-xs font-semibold text-aviso">
            Tu perfil lo ven amigos de amigos: gente que quizá no conoces.
          </p>
        )}

        {/* Datos personales */}
        {nivelBloque === "h2" ? (
          <h2 className="mt-4 text-xs font-bold uppercase tracking-wider text-fg-muted">Datos personales</h2>
        ) : (
          <h3 className="mt-4 text-xs font-bold uppercase tracking-wider text-fg-muted">Datos personales</h3>
        )}
        <ul className="mt-1 divide-y divide-noche-line">
          {AJUSTE_DATOS.datos.map((d) => {
            const exp = vista.datos[d.id];
            return (
              <li
                key={d.id}
                className={[
                  "flex items-center gap-3 transition-colors duration-300",
                  compact ? "py-2" : "py-2.5",
                ].join(" ")}
              >
                <span
                  aria-hidden="true"
                  className={[
                    "grid h-9 w-9 shrink-0 place-items-center rounded-md transition-colors duration-300",
                    exp === "visible" ? "bg-alerta/15 text-alerta" : exp === "parcial" ? "bg-aviso/15 text-aviso" : "bg-noche-elev text-fg-muted",
                  ].join(" ")}
                >
                  <Icon name={ICONO_DATO[d.id]} className="h-5 w-5" />
                </span>
                {/* key={exp}: el contenido se vuelve a animar al cambiar de nivel */}
                <div key={exp} className="min-w-0 flex-1 animate-fade-in">
                  <p className="text-xs font-semibold text-fg-muted">{d.etiqueta}</p>
                  {exp === "oculto" ? (
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-fg-muted">
                      <Icon name="lock" className="h-4 w-4" />
                      Información protegida
                    </p>
                  ) : (
                    <p className="break-words text-[15px] font-bold leading-snug text-fg">{valores[d.id]}</p>
                  )}
                </div>
                {exp !== "oculto" && <Chip exp={exp} />}
              </li>
            );
          })}
        </ul>

        {/* Aviso fuerte si el teléfono está a la vista */}
        {vista.datos.telefono === "visible" && (
          <div className="mt-3 animate-pop rounded-lg bg-alerta p-3 text-black" role="note">
            <p className="flex items-center gap-2 text-sm font-extrabold">
              <Icon name="phone" className="h-4 w-4" grosor={2.6} />
              Tu número está a la vista de todos
            </p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight">{DATOS_PERFIL.telefono}</p>
            <p className="mt-1 text-xs font-bold">
              Cualquiera puede llamarte, escribirte o meterte a grupos sin conocerte.
            </p>
          </div>
        )}
      </div>

      {/* Ubicación */}
      <Bloque titulo="Ubicación" icono="mapPin" nivel={nivelBloque} compact={compact}>
        <MapaChilpancingo modo={vista.ubicacion} className="mt-3" />
        <p
          key={vista.ubicacion}
          className={[
            "mt-2 flex animate-fade-in items-start gap-2 text-sm font-bold",
            vista.ubicacion === "siempre" ? "text-alerta" : vista.ubicacion === "en-uso" ? "text-aviso" : "text-seguro",
          ].join(" ")}
        >
          <Icon
            name={vista.ubicacion === "siempre" ? "alert" : vista.ubicacion === "en-uso" ? "clock" : "lock"}
            className="mt-0.5 h-4 w-4 shrink-0"
            grosor={2.4}
          />
          {vista.ubicacion === "siempre"
            ? "Cualquier persona puede saber dónde estás ahora"
            : vista.ubicacion === "en-uso"
              ? "Mientras usas la app se ve tu última ubicación"
              : "Ubicación protegida: nadie sabe dónde estás"}
        </p>
      </Bloque>

      {/* Publicaciones */}
      <Bloque titulo="Publicaciones" icono="grid" nivel={nivelBloque} compact={compact}>
        {vista.publicaciones === "oculto" ? (
          <p className="mt-3 flex animate-fade-in items-center justify-center gap-2 rounded-md bg-noche-elev px-3 py-4 text-sm font-bold text-fg-muted">
            <Icon name="lock" className="h-5 w-5 text-seguro" />
            Publicaciones protegidas
          </p>
        ) : (
          <div className="animate-fade-in">
            <ul className="mt-3 grid grid-cols-4 gap-1" aria-label="Videos que puede ver un desconocido">
              {PUBLICACIONES.map((p) => {
                const t = ESTILO_TEMA[p.tema];
                return (
                  <li
                    key={p.id}
                    className={`relative grid aspect-[3/4] place-items-center rounded-md bg-gradient-to-br ${t.degradado}`}
                  >
                    <Icon name={t.icono} titulo={p.texto} className={compact ? "h-7 w-7 text-white" : "h-8 w-8 text-white"} />
                    <span aria-hidden="true" className="absolute bottom-1 left-1 flex items-center gap-0.5 text-[10px] font-bold text-white">
                      <Icon name="play" className="h-2.5 w-2.5" relleno />
                      {formatoCorto(p.vistas)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className={`mt-2 text-xs font-semibold ${TEXTO[vista.publicaciones]}`}>
              {vista.publicaciones === "visible"
                ? "Cualquiera puede verlas, descargarlas y compartirlas."
                : "Las ven amigos de amigos (gente que quizá no conoces)."}
            </p>
          </div>
        )}
      </Bloque>

      {/* Interacciones */}
      <Bloque titulo="Lo que un desconocido puede hacer" icono="users" nivel={nivelBloque} compact={compact}>
        <ul className="mt-2 divide-y divide-noche-line">
          {INTERACCIONES.map((it) => {
            const exp = vista[it.clave];
            return (
              <li key={it.clave} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 py-2.5 transition-colors duration-300">
                <span className="flex items-center gap-2 text-sm font-medium text-fg">
                  <Icon name={it.icono} className="h-4 w-4 shrink-0 text-fg-muted" />
                  {it.pregunta}
                </span>
                <span key={exp} className={`ml-auto flex shrink-0 animate-fade-in items-center gap-1 text-sm font-extrabold ${TEXTO[exp]}`}>
                  <Icon name={exp === "oculto" ? "lock" : exp === "parcial" ? "filter" : "alert"} className="h-4 w-4" grosor={2.4} />
                  {it.respuesta[exp]}
                </span>
              </li>
            );
          })}
        </ul>
        {vista.camaraSiempre && (
          <p className="mt-2 flex animate-fade-in items-start gap-2 rounded-md bg-alerta/10 px-3 py-2 text-sm font-semibold text-fg">
            <Icon name="camera" className="mt-0.5 h-4 w-4 shrink-0 text-alerta" grosor={2.4} />
            PixelGram puede usar tu cámara y micrófono en cualquier momento.
          </p>
        )}
      </Bloque>
    </div>
  );

  /* ---------------- Modo embebido (dentro de Buscar) ---------------- */
  if (embebido) {
    return <section aria-labelledby={tituloId}>{contenido}</section>;
  }

  /* ---------------- Modo compacto (panel lateral, scroll propio) ---------------- */
  if (compact) {
    return (
      <section
        aria-labelledby={tituloId}
        // No hay controles adentro: tabIndex permite desplazar el panel con el teclado.
        tabIndex={0}
        className="h-full overflow-y-auto overscroll-contain p-4 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cian"
      >
        {contenido}
      </section>
    );
  }

  /* ---------------- Pantalla completa (pestaña "vista") ---------------- */
  return (
    <div className="flex h-full flex-col bg-noche">
      <div className="flex shrink-0 items-center gap-1 border-b border-noche-line px-1 py-1">
        <button
          type="button"
          onClick={() => acciones.irA("perfil")}
          aria-label="Volver a tu perfil"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-fg hover:bg-noche-elev"
        >
          <Icon name="chevronLeft" className="h-7 w-7" grosor={2.4} />
        </button>
        <h1 id={tituloId} className="min-w-0 flex-1 truncate pr-12 text-center text-lg font-extrabold tracking-tight outline-none">
          Así te ven los demás
        </h1>
      </div>
      <div className="sin-barra min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6 pt-4">{contenido}</div>
    </div>
  );
}
