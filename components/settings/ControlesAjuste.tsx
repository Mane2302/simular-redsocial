"use client";

/**
 * Hojas inferiores (bottom sheets) con los controles de cada ajuste de privacidad.
 *
 * - HojaOpcion: ajustes de opción única. Radios nativos (ocultos a la vista
 *   pero enfocables) dentro de fieldset/legend; la opción elegida lleva una
 *   palomita cian. La hoja NO se cierra al elegir: abajo queda una tarjeta con
 *   la explicación de la opción ACTUAL (riesgo / regular / seguro).
 * - HojaDatos: los 5 interruptores de "Datos personales visibles" y la
 *   explicación de cada dato que sigue a la vista.
 *
 * A propósito NO se marca cuál opción es la "recomendada" antes de elegir:
 * el alumno debe razonarlo.
 */
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ICONO_DATO } from "@/components/ui/iconos-app";
import { AJUSTE_DATOS, AJUSTES_OPCION } from "@/lib/settings-data";
import { useSimulador } from "@/lib/store";
import type { OpcionIndex, SettingId, SettingOpcionId } from "@/lib/types";

/** Tono de la explicación según el índice de la opción (0 = más expuesta). */
const TONO: Record<OpcionIndex, { icono: IconName; clase: string; palabra: string }> = {
  0: { icono: "alert", clase: "text-alerta", palabra: "Riesgo" },
  1: { icono: "alert", clase: "text-aviso", palabra: "Regular" },
  2: { icono: "shieldCheck", clase: "text-seguro", palabra: "Seguro" },
};

/** Abre la hoja que corresponde al ajuste; con id = null no se dibuja nada. */
export function HojaAjuste({ id, onCerrar }: { id: SettingId | null; onCerrar: () => void }) {
  if (id === null) return null;
  return id === "datos" ? <HojaDatos onCerrar={onCerrar} /> : <HojaOpcion id={id} onCerrar={onCerrar} />;
}

/* ------------------------------------------------------------------ */
/*  Ajustes de opción única                                            */
/* ------------------------------------------------------------------ */

function HojaOpcion({ id, onCerrar }: { id: SettingOpcionId; onCerrar: () => void }) {
  const { estado, acciones } = useSimulador();
  const def = AJUSTES_OPCION[id];
  const actual = estado.ajustes[id];
  const nombre = `ajuste-${id}`;
  const explicacionId = `${nombre}-explicacion`;
  const tono = TONO[actual];

  return (
    <BottomSheet abierta onCerrar={onCerrar} titulo={def.titulo} subtitulo="Tu elección se guarda sola.">
      <fieldset aria-describedby={explicacionId}>
        <legend className="sr-only">{def.titulo}</legend>
        <div className="divide-y divide-noche-line">
          {def.opciones.map((op, i) => {
            const marcado = actual === i;
            return (
              <label
                key={op.etiqueta}
                className={[
                  "flex min-h-[68px] cursor-pointer items-center gap-3 px-4 py-3 transition-colors",
                  // El radio está oculto a la vista: el anillo de foco se dibuja en toda la fila
                  "has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-offset-[-3px] has-[:focus-visible]:outline-cian",
                  marcado ? "bg-noche-elev" : "hover:bg-noche-elev/60",
                ].join(" ")}
              >
                <input
                  type="radio"
                  name={nombre}
                  value={i}
                  checked={marcado}
                  onChange={() => acciones.setOpcion(id, i as OpcionIndex)}
                  className="sr-only"
                />
                <span className="min-w-0 flex-1">
                  <span className={["block text-base leading-snug text-fg", marcado ? "font-bold" : "font-semibold"].join(" ")}>
                    {op.etiqueta}
                  </span>
                  <span className="mt-0.5 block text-sm leading-snug text-fg-muted">{op.detalle}</span>
                </span>
                {/* Palomita solo visual: el estado "marcado" lo anuncia el radio nativo */}
                <span className="grid h-8 w-8 shrink-0 place-items-center" aria-hidden="true">
                  {marcado && <Icon name="check" className="h-6 w-6 text-cian" grosor={3} />}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Explicación persistente de la opción ACTUAL (cambia al elegir otra) */}
      <div id={explicacionId} className="mx-4 mt-4 rounded-lg bg-noche p-4">
        <p className="flex items-center gap-2 text-sm font-bold">
          <Icon name={tono.icono} className={`h-5 w-5 shrink-0 ${tono.clase}`} grosor={2.4} />
          <span className={tono.clase}>{tono.palabra}</span>
          <span className="text-fg-muted" aria-hidden="true">
            ·
          </span>
          <span className="min-w-0 truncate text-fg-muted">Ahora: {def.opciones[actual].etiqueta}</span>
        </p>
        <p className="mt-2 text-[15px] leading-snug text-fg">{def.opciones[actual].retro}</p>
      </div>
    </BottomSheet>
  );
}

/* ------------------------------------------------------------------ */
/*  Datos personales visibles (5 interruptores)                        */
/* ------------------------------------------------------------------ */

function HojaDatos({ onCerrar }: { onCerrar: () => void }) {
  const { estado, acciones } = useSimulador();
  const visibles = AJUSTE_DATOS.datos.filter((d) => estado.ajustes.datos[d.id]);
  const total = AJUSTE_DATOS.datos.length;

  return (
    <BottomSheet
      abierta
      onCerrar={onCerrar}
      titulo={AJUSTE_DATOS.titulo}
      subtitulo={`${visibles.length} de ${total} visibles en tu perfil`}
    >
      <fieldset>
        <legend className="sr-only">{AJUSTE_DATOS.titulo}</legend>
        <ul className="divide-y divide-noche-line">
          {AJUSTE_DATOS.datos.map((d) => {
            const visible = estado.ajustes.datos[d.id];
            const inputId = `dato-${d.id}`;
            return (
              <li key={d.id}>
                <label htmlFor={inputId} className="flex min-h-[60px] cursor-pointer items-center gap-3 px-4 py-2">
                  <Icon name={ICONO_DATO[d.id]} className="h-6 w-6 shrink-0 text-fg" />
                  <span className="min-w-0 flex-1 text-[15px] font-medium leading-snug text-fg">
                    Mostrar {d.etiqueta.toLowerCase()} en mi perfil
                  </span>
                  {/* Texto del estado: no dependemos solo del color del interruptor */}
                  <span aria-hidden="true" className="w-14 shrink-0 text-right text-sm font-semibold text-fg-muted">
                    {visible ? "Visible" : "Oculto"}
                  </span>
                  <span className="relative inline-flex shrink-0">
                    <input
                      id={inputId}
                      type="checkbox"
                      role="switch"
                      checked={visible}
                      onChange={(e) => acciones.setDato(d.id, e.target.checked)}
                      className="peer sr-only"
                    />
                    {/* Riel: gris #71717a apagado (≥ 3:1 sobre #121212), cian encendido */}
                    <span
                      aria-hidden="true"
                      className="h-8 w-[52px] rounded-full bg-[#71717a] transition-colors peer-checked:bg-cian peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cian"
                    />
                    {/* Perilla: blanca sobre gris, negra sobre cian (alto contraste en ambos) */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1 top-1 h-6 w-6 rounded-full bg-white transition-transform peer-checked:translate-x-5 peer-checked:bg-black"
                    />
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>

      {/* Explicación persistente de cada dato que sigue a la vista */}
      <div className="mx-4 mt-4">
        {visibles.length === 0 ? (
          <p className="flex items-start gap-3 rounded-lg bg-noche p-4">
            <Icon name="shieldCheck" className="h-6 w-6 shrink-0 text-seguro" grosor={2.4} />
            <span>
              <span className="block font-bold text-seguro">Todos tus datos están ocultos</span>
              <span className="mt-0.5 block text-sm leading-snug text-fg-muted">
                Nadie puede ver tu edad, teléfono, escuela, ciudad ni correo en tu perfil.
              </span>
            </span>
          </p>
        ) : (
          <div className="rounded-lg bg-noche p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <Icon name="alert" className="h-5 w-5 shrink-0 text-alerta" grosor={2.4} />
              <span className="text-alerta">Riesgo</span>
              <span className="text-fg-muted">
                · {visibles.length === 1 ? "1 dato a la vista" : `${visibles.length} datos a la vista`}
              </span>
            </h3>
            <ul className="mt-3 space-y-3">
              {visibles.map((d) => (
                <li key={d.id} className="flex items-start gap-3">
                  <Icon name={ICONO_DATO[d.id]} className="mt-0.5 h-5 w-5 shrink-0 text-fg-muted" />
                  <span className="text-[15px] leading-snug text-fg">
                    <strong className="font-bold">{d.etiqueta}:</strong> {d.retroVisible}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </BottomSheet>
  );
}
