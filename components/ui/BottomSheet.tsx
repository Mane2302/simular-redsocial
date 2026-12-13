"use client";

/**
 * Hoja que sube desde abajo (bottom sheet), compartida por:
 * selectores de Configuración, comentarios, "Crear" y el desglose del medidor.
 *
 * - Se dibuja DENTRO del marco del teléfono (position: absolute), por eso el
 *   contenedor padre debe ser `relative` (lo es el marco de AppShell).
 * - Accesible: role="dialog" + aria-modal, foco inicial dentro, Tab atrapado,
 *   Escape o tocar el fondo para cerrar, y el foco regresa al botón que la abrió.
 */
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "./Icon";

interface BottomSheetProps {
  abierta: boolean;
  onCerrar: () => void;
  titulo: string;
  /** Texto pequeño bajo el título (opcional) */
  subtitulo?: string;
  children: ReactNode;
  /** Clases extra para la hoja */
  className?: string;
}

const ENFOCABLES =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function BottomSheet({ abierta, onCerrar, titulo, subtitulo, children, className }: BottomSheetProps) {
  const tituloId = useId();
  const hoja = useRef<HTMLDivElement>(null);
  const cerrarRef = useRef(onCerrar);
  useEffect(() => {
    cerrarRef.current = onCerrar;
  }, [onCerrar]);

  useEffect(() => {
    if (!abierta) return;
    const previo = document.activeElement as HTMLElement | null;
    // Foco inicial: el control marcado (radio elegido) o el primero dentro de la hoja
    const marcado = hoja.current?.querySelector<HTMLElement>("input:checked");
    const primero = hoja.current?.querySelector<HTMLElement>(ENFOCABLES);
    (marcado ?? primero ?? hoja.current)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cerrarRef.current();
        return;
      }
      if (e.key !== "Tab" || !hoja.current) return;
      const items = [...hoja.current.querySelectorAll<HTMLElement>(ENFOCABLES)];
      if (items.length === 0) return;
      const [a, z] = [items[0], items[items.length - 1]];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      if (previo && document.contains(previo)) previo.focus();
    };
  }, [abierta]);

  if (!abierta) return null;

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      {/* Fondo oscuro: tocarlo cierra */}
      <div className="absolute inset-0 animate-fade-in bg-black/60" onClick={onCerrar} aria-hidden="true" />
      <div
        ref={hoja}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        tabIndex={-1}
        className={[
          "relative flex max-h-[85%] animate-sheet-up flex-col rounded-t-2xl border-t border-noche-line bg-noche-surface text-fg outline-none",
          className ?? "",
        ].join(" ")}
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-noche-line" aria-hidden="true" />
        <div className="flex shrink-0 items-start gap-2 border-b border-noche-line px-4 pb-3 pt-2">
          <div className="w-11 shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1 pt-2 text-center">
            <h2 id={tituloId} className="text-base font-bold">
              {titulo}
            </h2>
            {subtitulo && <p className="mt-0.5 text-sm text-fg-muted">{subtitulo}</p>}
          </div>
          <button
            type="button"
            onClick={onCerrar}
            aria-label="Cerrar"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-fg-muted hover:text-fg"
          >
            <Icon name="x" className="h-6 w-6" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[max(1rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>
  );
}
