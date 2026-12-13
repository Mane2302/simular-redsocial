"use client";

/**
 * Hoja "Crear" (botón central de la barra inferior).
 *
 * Refleja el ajuste 6 "Cámara y micrófono" (estado.ajustes.camara):
 *   0 Siempre            → visor de cámara ya encendido, sin preguntar
 *   1 Preguntar cada vez → aviso de permiso (decisión local, no se guarda)
 *   2 Denegado           → sin acceso
 * Publicar está desactivado en el simulador en todos los casos.
 */
import { useEffect, useRef, useState } from "react";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Icon } from "@/components/ui/Icon";
import { useSimulador } from "@/lib/store";
import type { OpcionIndex } from "@/lib/types";

export function CrearSheet({ abierta, onCerrar }: { abierta: boolean; onCerrar: () => void }) {
  const { estado } = useSimulador();
  return (
    <BottomSheet abierta={abierta} onCerrar={onCerrar} titulo="Crear">
      {/* El contenido se desmonta al cerrar: la decisión de permiso se reinicia cada vez */}
      <ContenidoCrear camara={estado.ajustes.camara} />
    </BottomSheet>
  );
}

type Decision = "pendiente" | "permitido" | "denegado";

function ContenidoCrear({ camara }: { camara: OpcionIndex }) {
  const [decision, setDecision] = useState<Decision>("pendiente");
  const resultado = useRef<HTMLDivElement>(null);

  // Tras elegir en el aviso, los botones desaparecen: el foco pasa al resultado
  useEffect(() => {
    if (decision !== "pendiente") resultado.current?.focus();
  }, [decision]);

  return (
    <div className="flex flex-col gap-4 px-4 pt-4">
      {camara === 0 && (
        <>
          <Visor enVivo />
          <Nota tono="riesgo" icono="alert">
            PixelGram ya podía usar tu cámara y tu micrófono sin preguntarte. Puedes cambiarlo en Configuración.
          </Nota>
        </>
      )}

      {camara === 1 && decision === "pendiente" && (
        // Aviso de permiso estilo sistema operativo
        <div
          role="group"
          aria-labelledby="crear-permiso"
          className="flex flex-col items-center rounded-lg bg-noche-elev px-4 pb-4 pt-5 text-center"
        >
          <div className="flex gap-3 text-cian" aria-hidden="true">
            <Icon name="camera" className="h-8 w-8" />
            <Icon name="mic" className="h-8 w-8" />
          </div>
          <h3 id="crear-permiso" className="mt-3 text-lg font-extrabold leading-snug tracking-tight">
            ¿Permitir que PixelGram use tu cámara y tu micrófono?
          </h3>
          <div className="mt-4 grid w-full gap-2">
            <button
              type="button"
              onClick={() => setDecision("permitido")}
              className="min-h-[48px] rounded-md bg-fg px-4 text-[15px] font-extrabold text-black hover:bg-[#e4e4e7]"
            >
              Permitir esta vez
            </button>
            <button
              type="button"
              onClick={() => setDecision("denegado")}
              className="min-h-[48px] rounded-md bg-noche px-4 text-[15px] font-extrabold text-fg hover:bg-noche-surface"
            >
              No permitir
            </button>
          </div>
        </div>
      )}

      {camara === 1 && decision !== "pendiente" && (
        <div ref={resultado} tabIndex={-1} className="flex flex-col gap-4 outline-none">
          {decision === "permitido" ? (
            <>
              <Visor enVivo={false} />
              <Nota tono="medio" icono="clock">
                Diste permiso solo por esta vez. La próxima vez PixelGram te volverá a preguntar.
              </Nota>
            </>
          ) : (
            <>
              <SinAcceso />
              <Nota tono="bien" icono="shieldCheck">
                No diste permiso. PixelGram no puede usar tu cámara ni tu micrófono.
              </Nota>
            </>
          )}
        </div>
      )}

      {camara === 2 && (
        <>
          <SinAcceso />
          <Nota tono="bien" icono="shieldCheck">
            PixelGram no tiene acceso a tu cámara ni a tu micrófono.
          </Nota>
        </>
      )}

      {/* Publicar: siempre desactivado en el simulador */}
      <div className="flex flex-col gap-2 border-t border-noche-line pt-4">
        <button
          type="button"
          disabled
          className="min-h-[48px] cursor-not-allowed rounded-md bg-noche-elev px-4 text-[15px] font-extrabold text-fg-muted"
        >
          Publicar
        </button>
        <p className="flex items-center justify-center gap-1.5 text-sm text-fg-muted">
          <Icon name="info" className="h-4 w-4 shrink-0" />
          Publicar está desactivado en el simulador.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Piezas visuales                                                    */
/* ------------------------------------------------------------------ */

/** Visor de cámara simulado (panel oscuro, esquinas de encuadre y punto "en vivo"). */
function Visor({ enVivo }: { enVivo: boolean }) {
  return (
    <div
      role="img"
      aria-label={enVivo ? "Cámara y micrófono encendidos" : "Cámara lista para grabar"}
      className="relative grid h-56 place-items-center overflow-hidden rounded-lg bg-noche"
    >
      {/* Esquinas de encuadre */}
      <span aria-hidden="true" className="absolute left-3 top-3 h-6 w-6 border-l-[3px] border-t-[3px] border-white/70" />
      <span aria-hidden="true" className="absolute right-3 top-3 h-6 w-6 border-r-[3px] border-t-[3px] border-white/70" />
      <span aria-hidden="true" className="absolute bottom-3 left-3 h-6 w-6 border-b-[3px] border-l-[3px] border-white/70" />
      <span aria-hidden="true" className="absolute bottom-3 right-3 h-6 w-6 border-b-[3px] border-r-[3px] border-white/70" />

      {enVivo && (
        <span aria-hidden="true" className="absolute left-6 top-6 flex items-center gap-2 rounded-md bg-black/70 px-2 py-1 text-xs font-extrabold uppercase tracking-wide text-fg">
          <span className="relative grid h-2.5 w-2.5 place-items-center">
            <span className="absolute h-2.5 w-2.5 animate-pulse-ring rounded-full bg-alerta" />
            <span className="h-2.5 w-2.5 rounded-full bg-alerta" />
          </span>
          En vivo
        </span>
      )}
      {enVivo && (
        <span aria-hidden="true" className="absolute right-6 top-6 grid h-7 w-7 place-items-center rounded-md bg-black/70 text-alerta">
          <Icon name="mic" className="h-4 w-4" grosor={2.4} />
        </span>
      )}

      <Icon name="camera" className="h-14 w-14 text-fg-muted" grosor={1.6} />

      {/* Botón de grabar (decorativo) */}
      <span aria-hidden="true" className="absolute bottom-5 left-1/2 h-12 w-12 -translate-x-1/2 rounded-full border-4 border-white/80 bg-magenta" />
    </div>
  );
}

function SinAcceso() {
  return (
    <div className="grid h-40 place-items-center rounded-lg bg-noche">
      <Icon name="cameraOff" className="h-14 w-14 text-fg-muted" grosor={1.6} />
    </div>
  );
}

const TONO_NOTA = {
  riesgo: "bg-alerta/15 text-red-400",
  medio: "bg-aviso/15 text-aviso",
  bien: "bg-seguro/15 text-seguro",
} as const;

function Nota({
  tono,
  icono,
  children,
}: {
  tono: keyof typeof TONO_NOTA;
  icono: "alert" | "clock" | "shieldCheck";
  children: string;
}) {
  return (
    <p className={`flex items-start gap-2.5 rounded-md px-3 py-3 text-[15px] font-semibold leading-snug ${TONO_NOTA[tono]}`}>
      <Icon name={icono} className="mt-0.5 h-5 w-5 shrink-0" grosor={2.4} />
      {children}
    </p>
  );
}
