"use client";

/**
 * Pantalla de error de último recurso.
 * Si algo falla (por ejemplo, datos guardados dañados en una computadora
 * compartida), permite borrar el progreso y empezar de nuevo sin ayuda técnica.
 */
import { CLAVE_STORAGE } from "@/lib/store";

export default function ErrorPantalla({ reset }: { error: Error; reset: () => void }) {
  const reiniciar = () => {
    try {
      window.localStorage.removeItem(CLAVE_STORAGE);
    } catch {
      /* sin acceso a localStorage */
    }
    window.location.reload();
  };

  return (
    <main className="alto-pantalla grid place-items-center bg-noche px-6 text-fg">
      <div className="max-w-sm text-center">
        <h1 className="text-2xl font-extrabold">Algo salió mal</h1>
        <p className="mt-3 text-fg-muted">
          El simulador no pudo cargar. Puedes intentarlo otra vez o reiniciarlo desde cero (se borra el progreso
          guardado en este dispositivo).
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <button type="button" onClick={reset} className="min-h-[48px] rounded-lg bg-white px-5 font-bold text-black">
            Intentar de nuevo
          </button>
          <button
            type="button"
            onClick={reiniciar}
            className="min-h-[48px] rounded-lg border border-noche-line px-5 font-bold text-fg"
          >
            Reiniciar simulador
          </button>
        </div>
      </div>
    </main>
  );
}
