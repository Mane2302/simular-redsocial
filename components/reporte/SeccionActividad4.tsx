"use client";

/**
 * ACTIVIDAD 4 · "¿Cómo configuro mi privacidad?"
 * Réplica de la tabla del libro: Elemento revisado | ¿Cómo estaba configurado? | ¿Lo cambiaste? ¿Por qué?
 *
 * Una sola estructura <table> que en celular se ve como tarjetas apiladas
 * (display:block) y en md+ como tabla real. Los roles ARIA explícitos
 * conservan la semántica de tabla aunque cambie el display.
 */
import { Icon } from "@/components/ui/Icon";
import { ICONO_AJUSTE } from "@/components/ui/iconos-app";
import { useSimulador } from "@/lib/store";
import {
  AJUSTES_INICIALES,
  cambioDesdeInicio,
  describirValor,
  ELEMENTOS_ACTIVIDAD_4,
  nombreElemento,
} from "@/lib/settings-data";
import { CampoTexto } from "./CampoTexto";
import { CAMPO } from "./datos-reporte";

const CLASE_TH =
  "border-b-2 border-ink/80 bg-paper px-4 py-3 text-left text-base font-black text-ink";

export function SeccionActividad4({ validar }: { validar: boolean }) {
  const { estado, acciones } = useSimulador();

  return (
    <section aria-labelledby="titulo-a4" className="border-t-2 border-ink pt-8">
      <p className="text-base font-bold uppercase tracking-wider text-pixel-700">Actividad 4</p>
      <h2 id="titulo-a4" className="mt-1 text-2xl font-black text-ink sm:text-3xl">
        ¿Cómo configuro mi privacidad?
      </h2>
      <p className="mt-3 max-w-prose text-lg leading-relaxed text-ink-soft">
        Las dos primeras columnas se llenan solas con lo que hiciste en PixelGram. Tú explica{" "}
        <strong className="text-ink">por qué</strong> lo cambiaste (o por qué no).
      </p>

      <table role="table" className="mt-6 block w-full border-collapse text-left md:table md:border md:border-paper-line">
        <caption className="sr-only">Tabla de la Actividad 4: elementos revisados en PixelGram</caption>
        <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
          <tr role="row" className="md:table-row">
            <th role="columnheader" scope="col" className={`${CLASE_TH} md:w-[24%]`}>
              Elemento revisado
            </th>
            <th role="columnheader" scope="col" className={`${CLASE_TH} md:w-[26%]`}>
              ¿Cómo estaba configurado?
            </th>
            <th role="columnheader" scope="col" className={CLASE_TH}>
              ¿Lo cambiaste? ¿Por qué?
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="grid gap-4 md:table-row-group">
          {ELEMENTOS_ACTIVIDAD_4.map((id) => {
            const cambio = cambioDesdeInicio(id, estado.ajustes);
            const nombre = nombreElemento(id);
            return (
              <tr
                key={id}
                role="row"
                className="block rounded-2xl border border-paper-line bg-white p-4 md:table-row md:rounded-none md:border-0 md:border-b md:p-0"
              >
                <th role="rowheader" scope="row" className="block pb-3 align-top text-lg font-bold text-ink md:table-cell md:px-4 md:py-4">
                  <span className="flex items-center gap-3">
                    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-pixel-50 text-pixel-700">
                      <Icon name={ICONO_AJUSTE[id]} className="h-5 w-5" />
                    </span>
                    {nombre}
                  </span>
                </th>
                <td role="cell" className="block pb-4 align-top md:table-cell md:px-4 md:py-4">
                  <span aria-hidden="true" className="mb-1.5 block text-sm font-bold uppercase tracking-wide text-ink-soft md:hidden">
                    ¿Cómo estaba configurado?
                  </span>
                  <span className="inline-flex items-start gap-2 rounded-lg bg-risk-bg px-2.5 py-1.5 text-base font-semibold text-risk">
                    <Icon name="unlock" className="mt-0.5 h-4 w-4 shrink-0" />
                    {describirValor(id, AJUSTES_INICIALES)}
                  </span>
                </td>
                <td role="cell" className="block align-top md:table-cell md:px-4 md:py-4">
                  <span aria-hidden="true" className="mb-1.5 block text-sm font-bold uppercase tracking-wide text-ink-soft md:hidden">
                    ¿Lo cambiaste? ¿Por qué?
                  </span>
                  <p
                    className={[
                      "mb-3 inline-flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-base font-bold",
                      cambio ? "bg-safe-bg text-safe" : "bg-caution-bg text-caution",
                    ].join(" ")}
                  >
                    <Icon name={cambio ? "checkCircle" : "alert"} className="mt-0.5 h-4 w-4 shrink-0" />
                    {cambio ? `Sí → ahora: ${describirValor(id, estado.ajustes)}` : "No, sigue igual"}
                  </p>
                  <CampoTexto
                    id={CAMPO.a4(id)}
                    etiqueta={
                      <>
                        ¿Por qué?<span className="sr-only"> ({nombre})</span>
                      </>
                    }
                    claseEtiqueta="text-base font-bold text-ink"
                    valor={estado.actividad4[id] ?? ""}
                    onCambio={(t) => acciones.setActividad4(id, t)}
                    validar={validar}
                    filas={2}
                    placeholder={cambio ? "Lo cambié porque…" : "No lo cambié porque…"}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
