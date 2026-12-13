"use client";

/**
 * ACTIVIDAD 6 · "¡Configura como un experto!"
 * Solo las dos preguntas de reflexión (los cambios ya quedan documentados
 * en la tabla de la Actividad 4):
 * - Pregunta 1 con pistas tomadas de los clics que registró el simulador.
 * - Pregunta 2 abierta.
 */
import { useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { ICONO_AJUSTE } from "@/components/ui/iconos-app";
import { useSimulador } from "@/lib/store";
import { CampoTexto } from "./CampoTexto";
import { borradorFacilDificil, CAMPO, ordenarDescubrimiento, textoClics } from "./datos-reporte";

interface Props {
  validar: boolean;
}

export function SeccionActividad6({ validar }: Props) {
  const { estado, acciones } = useSimulador();
  const facilRef = useRef<HTMLTextAreaElement>(null);
  const [avisoBorrador, setAvisoBorrador] = useState("");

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

      {/* --- Pregunta 1 --- */}
      <h3 className="mt-8 text-xl font-black text-ink">Pregunta 1</h3>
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
