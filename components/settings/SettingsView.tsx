"use client";

/**
 * CONFIGURACIÓN DE PIXELGRAM (pantalla completa, tema oscuro, dificultad realista)
 *
 * Los 8 ajustes están repartidos en pantallas anidadas como en las apps reales:
 * algunos a 1 clic, otros escondidos a 3 clics ("Opciones avanzadas").
 * - El árbol real viene de SECCIONES (lib/settings-data.ts). No se modifica.
 * - Aquí se agregan filas "distractoras" (sin ajustes de privacidad) para que
 *   el camino correcto no sea obvio. Cada clic cuenta para el reporte.
 * - Dentro del menú se navega SOLO con acciones.navegar(), también para "atrás"
 *   (perderse cuesta clics, a propósito). En la raíz, "atrás" sale al perfil.
 * - Cada ajuste se abre en una hoja inferior (ver ControlesAjuste.tsx).
 */
import { useEffect, useRef, useState } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ICONO_AJUSTE, ICONO_SECCION } from "@/components/ui/iconos-app";
import { AJUSTE_DATOS, AJUSTES_OPCION, describirValor, ORDEN_AJUSTES, SECCIONES } from "@/lib/settings-data";
import { useSimulador } from "@/lib/store";
import type { Ajustes, SeccionId, SettingId } from "@/lib/types";
import { HojaAjuste } from "./ControlesAjuste";

/* ------------------------------------------------------------------ */
/*  Filas del menú: secciones reales mezcladas con distractoras        */
/* ------------------------------------------------------------------ */

interface FilaDistractora {
  tipo: "distractor";
  clave: string;
  icono: IconName;
  titulo: string;
  /** Valor gris a la derecha (realismo) */
  valor?: string;
  /** Qué hay "realmente" ahí (se muestra en la nota al tocarla) */
  nota: string;
}

type Fila = { tipo: "seccion"; id: SeccionId } | FilaDistractora;

interface Grupo {
  titulo?: string;
  filas: Fila[];
}

const sec = (id: SeccionId): Fila => ({ tipo: "seccion", id });
const dis = (clave: string, icono: IconName, titulo: string, valor: string | undefined, nota: string): Fila => ({
  tipo: "distractor",
  clave,
  icono,
  titulo,
  valor,
  nota,
});

/** Orden de las filas en cada pantalla. Mezclado a propósito para que el camino no sea obvio. */
const MENU: Partial<Record<SeccionId, Grupo[]>> = {
  raiz: [
    {
      titulo: "Cuenta",
      filas: [
        sec("cuenta"),
        dis("notificaciones", "bell", "Notificaciones", "Activadas", "Aquí solo eliges qué avisos te llegan."),
        sec("info"),
      ],
    },
    {
      titulo: "Contenido y pantalla",
      filas: [
        dis("tema", "moon", "Tema y apariencia", "Oscuro", "Aquí solo cambias cómo se ve la app."),
        sec("privacidad"),
        sec("permisos"),
      ],
    },
    {
      titulo: "Soporte e información",
      filas: [
        dis("ayuda", "help", "Ayuda", undefined, "Aquí hay respuestas a dudas, pero ningún ajuste."),
        dis("acerca", "info", "Acerca de PixelGram", "Versión 3.2", "Aquí solo están la versión y los términos de uso."),
      ],
    },
  ],
  cuenta: [
    {
      filas: [
        dis("usuario", "at", "Nombre de usuario", undefined, "Aquí solo cambias tu @nombre."),
        dis(
          "contrasena",
          "key",
          "Contraseña",
          undefined,
          "Una contraseña fuerte es importante, pero aquí no decides quién ve tu información.",
        ),
        sec("cuenta-privacidad"),
        dis("idioma", "globe", "Idioma", "Español (México)", "Aquí solo eliges el idioma de la app."),
      ],
    },
  ],
  privacidad: [
    {
      filas: [
        dis("bloqueadas", "ban", "Cuentas bloqueadas", "0", "Aquí verías las cuentas que bloqueaste."),
        sec("privacidad-interacciones"),
        dis("actividad", "activity", "Tu actividad", undefined, "Aquí solo ves cuánto tiempo usas la app."),
      ],
    },
  ],
  info: [
    {
      filas: [
        dis("editar", "pencil", "Editar perfil", undefined, "Aquí cambias tu foto y tu biografía, pero no quién las ve."),
        sec("info-visibilidad"),
      ],
    },
  ],
};

/** Secciones que se muestran como fila discreta al final (como esconden las apps reales). */
const SECCIONES_DISCRETAS: SeccionId[] = ["info-avanzadas"];

const TOTAL_AJUSTES = ORDEN_AJUSTES.length;

/** Profundidad de una pantalla (raíz = 0): decide la dirección de la transición. */
function profundidad(id: SeccionId): number {
  let n = 0;
  let actual = SECCIONES[id].padre;
  while (actual) {
    n += 1;
    actual = SECCIONES[actual].padre;
  }
  return n;
}

/** Valor gris a la derecha de cada fila de ajuste. */
function valorAjuste(id: SettingId, ajustes: Ajustes): string {
  if (id === "datos") {
    const visibles = AJUSTE_DATOS.datos.filter((d) => ajustes.datos[d.id]).length;
    return `${visibles} de ${AJUSTE_DATOS.datos.length} visibles`;
  }
  return describirValor(id, ajustes);
}

function tituloAjuste(id: SettingId): string {
  return id === "datos" ? AJUSTE_DATOS.titulo : AJUSTES_OPCION[id].titulo;
}

interface Nota {
  seccion: SeccionId;
  clave: string;
  texto: string;
  /** Contador para repetir la animación si se toca la misma fila dos veces */
  n: number;
}

/* ------------------------------------------------------------------ */
/*  Vista principal                                                    */
/* ------------------------------------------------------------------ */

export function SettingsView() {
  const { estado, acciones } = useSimulador();
  const seccion = estado.navegacion.seccion;
  const def = SECCIONES[seccion];
  const padre = def.padre;

  const [nota, setNota] = useState<Nota | null>(null);
  const [hoja, setHoja] = useState<SettingId | null>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);

  // Dirección de la transición lateral: entrar a una sub-pantalla llega desde la
  // derecha; regresar llega desde la izquierda. Se calcula al cambiar de sección
  // (patrón "guardar el valor previo en el estado"; sin animación al montar).
  const [seccionPrevia, setSeccionPrevia] = useState(seccion);
  const [direccion, setDireccion] = useState<"entrar" | "regresar" | null>(null);
  if (seccionPrevia !== seccion) {
    setSeccionPrevia(seccion);
    setDireccion(profundidad(seccion) >= profundidad(seccionPrevia) ? "entrar" : "regresar");
  }

  // Al cambiar de pantalla, el foco pasa al nuevo título (teclado y lector de pantalla).
  // En el primer montaje no: de eso se encarga AppShell al cambiar de pestaña.
  const seccionEnfocada = useRef(seccion);
  useEffect(() => {
    if (seccionEnfocada.current === seccion) return;
    seccionEnfocada.current = seccion;
    tituloRef.current?.focus({ preventScroll: true });
  }, [seccion]);

  // La nota de una fila distractora se queda hasta el siguiente clic (no hay temporizador).
  const notaActual = nota && nota.seccion === seccion ? nota : null;

  const tocarDistractor = (fila: FilaDistractora) => {
    acciones.contarClic();
    setNota((prev) => ({ seccion, clave: fila.clave, texto: fila.nota, n: (prev?.n ?? 0) + 1 }));
  };

  const irASeccion = (id: SeccionId) => {
    setNota(null);
    acciones.navegar(id);
  };

  const abrirAjuste = (id: SettingId) => {
    setNota(null);
    setHoja(id);
  };

  const regresar = () => {
    setNota(null);
    if (padre) acciones.navegar(padre);
    else acciones.irA("perfil"); // Salir de Configuración no cuenta como clic del menú
  };

  // Grupos de filas: los configurados + cualquier hijo real que no esté listado (por seguridad).
  const grupos: Grupo[] = [...(MENU[seccion] ?? [])];
  const listados = new Set<SeccionId>(
    grupos.flatMap((g) => g.filas.flatMap((f): SeccionId[] => (f.tipo === "seccion" ? [f.id] : []))),
  );
  const faltantes = def.hijos.filter((h) => !listados.has(h) && !SECCIONES_DISCRETAS.includes(h));
  if (faltantes.length > 0) grupos.push({ filas: faltantes.map(sec) });
  const discretas = def.hijos.filter((h) => SECCIONES_DISCRETAS.includes(h));

  const animacion =
    direccion === "entrar" ? "animate-slide-in-right" : direccion === "regresar" ? "animate-slide-in-left" : "";

  return (
    <section aria-labelledby="config-titulo" className="relative h-full overflow-hidden bg-noche text-fg">
      {/* La "key" vuelve a montar la pantalla en cada sección: así corre la transición lateral */}
      <div key={seccion} className={`flex h-full flex-col bg-noche ${animacion}`}>
        {/* Barra superior: atrás a la izquierda, título centrado */}
        <header className="grid h-14 shrink-0 grid-cols-[48px_1fr_48px] items-center border-b border-noche-line px-1">
          <button
            type="button"
            onClick={regresar}
            aria-label={padre ? `Regresar a ${SECCIONES[padre].titulo}` : "Salir de Configuración"}
            className="grid h-11 w-11 place-items-center rounded-md text-fg hover:bg-noche-surface"
          >
            <Icon name="chevronLeft" className="h-7 w-7" grosor={2.4} />
          </button>
          <h1
            id="config-titulo"
            ref={tituloRef}
            tabIndex={-1}
            className="truncate text-center text-[17px] font-bold tracking-tight outline-none"
          >
            {def.titulo}
          </h1>
          <span aria-hidden="true" />
        </header>

        {/* Contenido con scroll propio */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-8">
          {seccion === "raiz" ? (
            <ProgresoBusqueda />
          ) : (
            <p className="px-4 pb-1 pt-4 text-sm leading-snug text-fg-muted">{def.descripcion}</p>
          )}

          {seccion === "info-visibilidad" && <ContenidoVisibilidad />}

          {/* Filas de navegación (secciones reales y distractoras) */}
          {grupos.map((g, gi) => (
            <div key={g.titulo ?? gi} className="pt-3">
              {g.titulo && (
                <h2 className="px-4 pb-1 pt-2 text-[13px] font-semibold text-fg-muted">{g.titulo}</h2>
              )}
              <ul className="divide-y divide-noche-line">
                {g.filas.map((f) => {
                  if (f.tipo === "seccion") {
                    const destino = SECCIONES[f.id];
                    return (
                      <li key={destino.id}>
                        <FilaMenu icono={ICONO_SECCION[destino.id]} titulo={destino.titulo} onClick={() => irASeccion(destino.id)} />
                      </li>
                    );
                  }
                  const distractor: FilaDistractora = f;
                  const conNota = notaActual?.clave === distractor.clave;
                  return (
                    <li key={distractor.clave}>
                      <FilaMenu
                        icono={distractor.icono}
                        titulo={distractor.titulo}
                        valor={distractor.valor}
                        onClick={() => tocarDistractor(distractor)}
                      />
                      {conNota && notaActual && (
                        // Nota visual; el anuncio para lector de pantalla va en la región "status" de abajo.
                        <div
                          key={notaActual.n}
                          aria-hidden="true"
                          className="mx-4 mb-3 flex animate-slide-down items-start gap-3 rounded-lg bg-noche-surface px-3 py-3"
                        >
                          <Icon name="search" className="mt-0.5 h-5 w-5 shrink-0 text-cian" grosor={2.4} />
                          <span className="text-sm leading-snug">
                            <strong className="block font-bold text-fg">
                              Aquí no hay ajustes de privacidad. Sigue buscando.
                            </strong>
                            <span className="text-fg-muted">{notaActual.texto}</span>
                          </span>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Ajustes de esta pantalla: cada fila abre su hoja inferior */}
          {def.ajustes.length > 0 && (
            <div className="pt-3">
              <ul className="divide-y divide-noche-line border-y border-noche-line">
                {def.ajustes.map((id) => (
                  <li key={id}>
                    <FilaMenu
                      icono={ICONO_AJUSTE[id]}
                      titulo={tituloAjuste(id)}
                      valor={valorAjuste(id, estado.ajustes)}
                      onClick={() => abrirAjuste(id)}
                      abreHoja
                    />
                  </li>
                ))}
              </ul>
              <p className="flex items-center gap-2 px-4 pt-3 text-[13px] text-fg-muted">
                <Icon name="checkCircle" className="h-4 w-4 shrink-0" />
                Los cambios se guardan solos.
              </p>
            </div>
          )}

          {/* Fila discreta al final (Opciones avanzadas): poco visible a propósito */}
          {discretas.length > 0 && (
            <div className="mt-8">
              {discretas.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => irASeccion(id)}
                  className="flex min-h-[44px] w-full items-center justify-between gap-2 px-4 text-left text-[13px] font-medium text-fg-muted hover:text-fg"
                >
                  {SECCIONES[id].titulo}
                  <Icon name="chevronRight" className="h-4 w-4 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Región viva para anunciar la nota de las filas distractoras */}
      <p role="status" className="sr-only">
        {notaActual ? `Aquí no hay ajustes de privacidad. ${notaActual.texto} Sigue buscando.` : ""}
      </p>

      {/* Hoja inferior con las opciones del ajuste elegido */}
      <HojaAjuste id={hoja} onCerrar={() => setHoja(null)} />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Piezas                                                             */
/* ------------------------------------------------------------------ */

function FilaMenu({
  icono,
  titulo,
  valor,
  onClick,
  abreHoja = false,
}: {
  icono: IconName;
  titulo: string;
  valor?: string;
  onClick: () => void;
  abreHoja?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup={abreHoja ? "dialog" : undefined}
      className="flex min-h-[56px] w-full items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-noche-surface active:bg-noche-elev"
    >
      <Icon name={icono} className="h-6 w-6 shrink-0 text-fg" />
      <span className="min-w-0 flex-1 text-[15px] font-medium leading-snug text-fg">{titulo}</span>
      {valor && (
        <span className="max-w-[45%] shrink-0 truncate text-right text-sm text-fg-muted">{valor}</span>
      )}
      <Icon name="chevronRight" className="h-5 w-5 shrink-0 text-fg-muted" />
    </button>
  );
}

/** Progreso discreto de la búsqueda (solo en la raíz). */
function ProgresoBusqueda() {
  const { estado } = useSimulador();
  const encontrados = ORDEN_AJUSTES.filter((id) => estado.descubrimiento[id]).length;
  const completo = encontrados === TOTAL_AJUSTES;

  return (
    <div className="flex items-center gap-3 px-4 pt-4">
      <Icon
        name={completo ? "checkCircle" : "search"}
        className={`h-4 w-4 shrink-0 ${completo ? "text-seguro" : "text-fg-muted"}`}
      />
      <p className="text-[13px] font-medium text-fg-muted">
        Ajustes encontrados: <span className="font-bold tabular-nums text-fg">{encontrados}</span> de {TOTAL_AJUSTES}
      </p>
      <span aria-hidden="true" className="ml-auto flex gap-1">
        {ORDEN_AJUSTES.map((id) => (
          <span
            key={id}
            className={["h-1.5 w-3 rounded-sm", estado.descubrimiento[id] ? "bg-cian" : "bg-noche-line"].join(" ")}
          />
        ))}
      </span>
    </div>
  );
}

/** Texto informativo de "Visibilidad del perfil" (sin ajustes: los importantes están más abajo). */
function ContenidoVisibilidad() {
  const elementos: { icono: IconName; titulo: string; texto: string }[] = [
    { icono: "image", titulo: "Foto de perfil", texto: "La ve cualquier persona que pueda ver tu perfil." },
    { icono: "fileText", titulo: "Nombre y biografía", texto: "Aparecen arriba de tus publicaciones." },
    { icono: "activity", titulo: "Estado de actividad", texto: "Tus amigos ven cuándo estuviste en línea por última vez." },
  ];
  return (
    <div className="px-4 pt-3">
      <h2 className="pb-1 text-[13px] font-semibold text-fg-muted">Así se muestra tu información</h2>
      <ul className="divide-y divide-noche-line">
        {elementos.map((e) => (
          <li key={e.titulo} className="flex min-h-[56px] items-start gap-3 py-3">
            <Icon name={e.icono} className="mt-0.5 h-6 w-6 shrink-0 text-fg" />
            <span>
              <span className="block text-[15px] font-medium text-fg">{e.titulo}</span>
              <span className="block text-sm leading-snug text-fg-muted">{e.texto}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="pt-3 text-sm leading-snug text-fg-muted">
        PixelGram usa esta información para sugerirte amigos y contenido. Puedes revisar más detalles sobre los datos
        que se muestran en tu perfil.
      </p>
    </div>
  );
}
