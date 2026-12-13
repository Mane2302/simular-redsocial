"use client";

/**
 * Área de texto obligatoria del reporte, con etiqueta visible y aviso de
 * "falta tu respuesta" (texto + ícono, no solo color). El aviso y
 * aria-invalid solo aparecen después de que el alumno salió del campo
 * o intentó descargar el reporte.
 */
import { forwardRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

interface CampoTextoProps {
  id: string;
  etiqueta: ReactNode;
  valor: string;
  onCambio: (texto: string) => void;
  /** true cuando el alumno ya intentó descargar (muestra todos los errores) */
  validar: boolean;
  placeholder?: string;
  filas?: number;
  /** Texto de ayuda debajo de la etiqueta */
  ayuda?: ReactNode;
  /** Clases extra para la etiqueta */
  claseEtiqueta?: string;
}

export const CampoTexto = forwardRef<HTMLTextAreaElement, CampoTextoProps>(function CampoTexto(
  { id, etiqueta, valor, onCambio, validar, placeholder, filas = 3, ayuda, claseEtiqueta },
  ref,
) {
  const [tocado, setTocado] = useState(false);
  const vacio = valor.trim().length === 0;
  const mostrarError = vacio && (tocado || validar);
  const idError = `${id}-error`;
  const idAyuda = `${id}-ayuda`;
  const describedBy = [ayuda ? idAyuda : null, mostrarError ? idError : null].filter(Boolean).join(" ");

  return (
    <div className="grid gap-2">
      <label htmlFor={id} className={claseEtiqueta ?? "text-lg font-bold text-ink"}>
        {etiqueta} <span className="text-base font-semibold text-ink-soft">(obligatorio)</span>
      </label>
      {ayuda && (
        <p id={idAyuda} className="text-base text-ink-soft">
          {ayuda}
        </p>
      )}
      <textarea
        ref={ref}
        id={id}
        rows={filas}
        required
        aria-required="true"
        aria-invalid={mostrarError ? true : undefined}
        aria-describedby={describedBy || undefined}
        value={valor}
        placeholder={placeholder}
        onChange={(e) => onCambio(e.target.value)}
        onBlur={() => setTocado(true)}
        className={[
          "min-h-[104px] w-full resize-y rounded-xl border-2 bg-white px-4 py-3 text-lg leading-relaxed text-ink",
          "placeholder:italic placeholder:text-ink-soft",
          mostrarError ? "border-risk bg-risk-bg/40" : // Borde gris violáceo (≈4:1 sobre blanco): el campo se distingue sin depender del foco.
          "border-ink-soft/70 hover:border-ink-soft focus:border-pixel-600",
        ].join(" ")}
      />
      {mostrarError && (
        <p id={idError} className="flex items-center gap-1.5 text-base font-bold text-risk">
          <Icon name="alert" className="h-5 w-5 shrink-0" /> Falta tu respuesta.
        </p>
      )}
    </div>
  );
});
