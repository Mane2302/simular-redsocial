"use client";

/**
 * Diálogo de confirmación accesible con <dialog> nativo:
 * - showModal() atrapa el foco y bloquea el resto de la página.
 * - Escape (evento "cancel") cancela.
 * - El foco inicial va a "Cancelar" (la opción segura) y al cerrar
 *   regresa al botón que abrió el diálogo.
 * - Respaldo: iOS 15.0–15.3 no tiene showModal(); ahí se usa window.confirm.
 */
import { useEffect, useId, useRef } from "react";
import { Icon } from "@/components/ui/Icon";

interface DialogoConfirmarProps {
  abierto: boolean;
  titulo: string;
  texto: string;
  textoConfirmar: string;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export function DialogoConfirmar({
  abierto,
  titulo,
  texto,
  textoConfirmar,
  onConfirmar,
  onCancelar,
}: DialogoConfirmarProps) {
  const dialogoRef = useRef<HTMLDialogElement>(null);
  const cancelarRef = useRef<HTMLButtonElement>(null);
  const previoRef = useRef<HTMLElement | null>(null);
  const idTitulo = useId();
  const idTexto = useId();

  useEffect(() => {
    const d = dialogoRef.current;
    if (!d) return;
    if (abierto && !d.open) {
      // Navegadores sin <dialog> modal: confirmación nativa del sistema.
      if (typeof d.showModal !== "function") {
        if (window.confirm(`${titulo}\n\n${texto}`)) onConfirmar();
        else onCancelar();
        return;
      }
      previoRef.current = document.activeElement as HTMLElement | null;
      d.showModal();
      cancelarRef.current?.focus();
    } else if (!abierto && d.open) {
      d.close();
    }
    // Solo reacciona a abrir/cerrar; las funciones y textos se leen en ese momento.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto]);

  // Al cerrarse (por Escape o por código) se devuelve el foco a quien lo abrió.
  function alCerrar() {
    previoRef.current?.focus?.();
    if (abierto) onCancelar();
  }

  return (
    <dialog
      ref={dialogoRef}
      aria-labelledby={idTitulo}
      aria-describedby={idTexto}
      onClose={alCerrar}
      onCancel={(e) => {
        // Escape: cerramos nosotros para mantener el estado sincronizado.
        e.preventDefault();
        onCancelar();
      }}
      onClick={(e) => {
        // Clic en el fondo oscuro (fuera de la tarjeta) = cancelar.
        if (e.target === e.currentTarget) onCancelar();
      }}
      className="no-print m-auto w-[min(92vw,30rem)] rounded-2xl border border-paper-line bg-white p-0 text-ink shadow-2xl backdrop:bg-ink/60 open:animate-pop"
    >
      <div className="p-6">
        <div className="flex items-start gap-4">
          <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-risk-bg text-risk">
            <Icon name="alert" className="h-6 w-6" />
          </span>
          <div>
            <h2 id={idTitulo} className="text-xl font-black">
              {titulo}
            </h2>
            <p id={idTexto} className="mt-2 text-lg leading-relaxed text-ink-soft">
              {texto}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button ref={cancelarRef} type="button" className="btn-secondary" onClick={onCancelar}>
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-risk px-5 py-3 text-base font-bold text-white transition hover:brightness-110 active:scale-[.98]"
          >
            <Icon name="refresh" className="h-5 w-5" />
            {textoConfirmar}
          </button>
        </div>
      </div>
    </dialog>
  );
}
