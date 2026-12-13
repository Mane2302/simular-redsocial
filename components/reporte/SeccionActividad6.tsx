"use client";

/**
 * ACTIVIDAD 6 · "¡Configura como un experto!"
 * - Los 3 cambios más importantes + justificación. La lista viene de
 *   seleccionarCambiosA6(): un ajuste ya justificado no desaparece si el
 *   alumno hace otro cambio después (y si deja de sumar puntos, se avisa).
 * - Pregunta 1 con pistas tomadas de los clics que registró el simulador.
 * - Pregunta 2 abierta.
 */
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { ICONO_AJUSTE } from "@/components/ui/iconos-app";
import { useSimulador } from "@/lib/store";
import { AJUSTES_INICIALES, describirValor, nombreElemento } from "@/lib/settings-data";
import { CampoTexto } from "./CampoTexto";
import { borradorFacilDificil, CAMPO, ordenarDescubrimiento, textoClics, type SeleccionA6 } from "./datos-reporte";

interface Props {
  validar: boolean;
  seleccion: SeleccionA6;
}

export function SeccionActividad6({ validar, seleccion }: Props) {
  const { estado, acciones } = useSimulador();
  const facilRef = useRef<HTMLTextAreaElement>(null);
  const [avisoBorrador, setAvisoBorrador] = useState("");
  const { cambios, fuera } = seleccion;

  const filas = ordenarDescubrimiento(estado);
  const borrador = borradorFacilDificil(filas);
  const facilVacio = estado.actividad6.facilDificil.trim() === "";

  // Inserta el borrador SOLO si el campo está vacío (nunca borra lo que escribió el alumno).
  function usarBorrador() {
    if (!borrador) return;
    if (!facilVacio) {
      setAvisoBorrador("Tu respuesta ya tiene texto. Bórrala si quieres empezar con el borrador.");
      return;
    }
    acciones.setFacilDificil(borrador);
    setAvisoBorrador("Listo: completa la frase después de «porque…».");
    // Lleva el foco al campo con el cursor al final para que siga escribiendo.
    requestAnimationFrame(() => {
      const t = facilRef.current;
      if (!t) return;
      t.focus();
      t.setSelectionRange(t.value.length, t.value.length);
    });
  }

  return (
    <section aria-labelledby="titulo-a6" className="border-t-2 border-ink pt-8">
      <p className="text-base font-bold uppercase tracking-wider text-pixel-700">Actividad 6</p>
      <h2 id="titulo-a6" className="mt-1 text-2xl font-black text-ink sm:text-3xl">
        ¡Configura como un experto!
      </h2>

      {/* --- Los 3 cambios más importantes --- */}
      <h3 className="mt-8 text-xl font-black text-ink">Tus 3 cambios más importantes</h3>
      <p className="mt-1 text-lg text-ink-soft">Son los ajustes que más puntos de privacidad te dieron.</p>

      {/* Aviso: justificaciones guardadas cuyo ajuste ya no está en la lista */}
      {fuera.length > 0 && (
        <ul className="mt-4 grid gap-2">
          {fuera.map((id) => (
            <li key={id} className="flex items-start gap-3 rounded-xl border-2 border-caution/40 bg-caution-bg p-4 text-base text-ink">
              <Icon name="info" className="mt-0.5 h-5 w-5 shrink-0 text-caution" />
              <span>
                Tu respuesta sobre «{nombreElemento(id)}» quedó guardada, pero ese ajuste ya no está entre tus cambios.
              </span>
            </li>
          ))}
        </ul>
      )}

      {cambios.length > 0 && (
        <ol className="mt-5 grid gap-5">
          {cambios.map((c, i) => (
            <li key={c.id} className="rounded-2xl border border-paper-line bg-white p-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-ink text-base font-black text-white">
                  {i + 1}
                </span>
                <span className="flex items-center gap-2 text-xl font-black text-ink">
                  <span className="sr-only">Cambio {i + 1}: </span>
                  <Icon name={ICONO_AJUSTE[c.id]} className="h-5 w-5 text-pixel-700" />
                  {nombreElemento(c.id)}
                </span>
                <span className="rounded-full bg-safe-bg px-3 py-0.5 text-base font-black text-safe">+{c.ganados} puntos</span>
              </div>
              <p className="mt-3 text-base text-ink-soft">
                <span className="font-bold text-ink">Antes:</span>{" "}
                <span className="text-risk">{describirValor(c.id, AJUSTES_INICIALES)}</span>
                <span aria-hidden="true"> → </span>
                <span className="sr-only">, </span>
                <span className="font-bold text-ink">Ahora:</span>{" "}
                <span className="font-semibold text-safe">{describirValor(c.id, estado.ajustes)}</span>
              </p>
              <div className="mt-4">
                <CampoTexto
                  id={CAMPO.justificacion(c.id)}
                  etiqueta={
                    <>
                      ¿Por qué es importante este cambio?
                      <span className="sr-only"> ({nombreElemento(c.id)})</span>
                    </>
                  }
                  claseEtiqueta="text-base font-bold text-ink"
                  valor={estado.actividad6.justificaciones[c.id] ?? ""}
                  onCambio={(t) => acciones.setJustificacion(c.id, t)}
                  validar={validar}
                  filas={2}
                  placeholder="Es importante porque…"
                />
              </div>
            </li>
          ))}
        </ol>
      )}

      {cambios.length < 3 && (
        <div className="mt-5 flex flex-col gap-4 rounded-2xl border-2 border-dashed border-pixel-300 bg-pixel-50 p-5 sm:flex-row sm:items-center">
          <p className="flex-1 text-lg text-ink">
            {cambios.length === 0
              ? "Todavía no has cambiado ningún ajuste. "
              : `Llevas ${cambios.length} ${cambios.length === 1 ? "cambio" : "cambios"}. `}
            Necesitas al menos 3 para esta actividad: regresa a Configuración y protege tu cuenta.
          </p>
          <button type="button" className="btn-primary shrink-0" onClick={() => acciones.irA("config")}>
            <Icon name="settings" className="h-5 w-5" /> Ir a Configuración
          </button>
        </div>
      )}

      {/* --- Pregunta 1 --- */}
      <h3 className="mt-10 text-xl font-black text-ink">Pregunta 1</h3>
      <div className="mt-3 rounded-2xl border border-pixel-200 bg-pixel-50 p-5">
        <p className="flex items-center gap-2 text-lg font-bold text-ink">
          <Icon name="activity" className="h-5 w-5 shrink-0 text-pixel-700" />
          Tus datos: clics que te tomó encontrar cada ajuste
        </p>
        <p className="mt-1 text-base text-ink-soft">
          Ordenados del más fácil al más difícil. La ruta corta es el camino directo en el menú.
        </p>
        <ol className="mt-4 grid gap-2">
          {filas.map((f) => (
            <li key={f.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-white px-4 py-3">
              <span className="flex items-center gap-2 text-base font-bold text-ink">
                <Icon name={ICONO_AJUSTE[f.id]} className="h-4 w-4 shrink-0 text-pixel-700" />
                {f.nombre}
              </span>
              <span
                className={[
                  "rounded-full px-2.5 py-0.5 text-sm font-black",
                  f.clics === null ? "bg-caution-bg text-caution" : "bg-pixel-100 text-pixel-800",
                ].join(" ")}
              >
                {f.clics === null ? "No lo encontraste" : textoClics(f.clics)}
              </span>
              <span className="w-full text-sm text-ink-soft">
                Ruta: {f.ruta} (ruta corta: {textoClics(f.profundidad)})
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="button"
            className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
            onClick={usarBorrador}
            disabled={!borrador}
          >
            <Icon name="pencil" className="h-5 w-5" /> Usar mis datos como punto de partida
          </button>
          <p className="text-base text-ink-soft" aria-live="polite">
            {!borrador ? "Aún no hay datos: explora el menú de Configuración." : avisoBorrador}
          </p>
        </div>
      </div>
      <div className="mt-5">
        <CampoTexto
          ref={facilRef}
          id={CAMPO.facilDificil}
          etiqueta="¿Qué configuración fue más fácil de encontrar y cuál más difícil?"
          valor={estado.actividad6.facilDificil}
          onCambio={acciones.setFacilDificil}
          validar={validar}
          filas={3}
          placeholder="La más fácil fue… y la más difícil fue… porque…"
        />
      </div>

      {/* --- Pregunta 2 --- */}
      <h3 className="mt-10 text-xl font-black text-ink">Pregunta 2</h3>
      <div className="mt-3">
        <CampoTexto
          id={CAMPO.mejoras}
          etiqueta="¿Qué te gustaría que mejoraran estas plataformas para protegerte mejor?"
          valor={estado.actividad6.mejoras}
          onCambio={acciones.setMejoras}
          validar={validar}
          filas={3}
          placeholder="Me gustaría que…"
        />
      </div>
    </section>
  );
}
