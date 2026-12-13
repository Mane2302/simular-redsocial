"use client";

/**
 * MEDIDOR DE PRIVACIDAD (primera fila del marco del teléfono)
 *
 * - Barra delgada tipo "carga" de 5 px a todo lo ancho, llena al `puntaje`% con
 *   color rojo → ámbar → verde (colorPuntaje) y transición suave.
 * - Toda la fila es UN botón (mín. 44 px de alto) con una línea compacta:
 *   escudo + "Privacidad" + puntaje/100 + nivel con ícono + flecha.
 * - Al tocarlo se despliega un panel (absoluto, dentro del marco) con el puntaje
 *   grande, la escala de 4 niveles y el desglose de los 8 ajustes.
 *   Se cierra con el botón X, con Escape o tocando otra vez la barra.
 * - Al subir de nivel, la barra brilla un momento (sin sonidos).
 *
 * Nota de accesibilidad: un role="meter" dentro de un botón quedaría oculto
 * (los hijos de un botón son presentacionales), por eso el valor va en el
 * nombre accesible del botón.
 */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { ICONO_AJUSTE, ICONO_NIVEL } from "@/components/ui/iconos-app";
import { colorPuntaje, MENSAJE_NIVEL, ORDEN_NIVELES, puntosAjuste, puntosMaximosAjuste } from "@/lib/scoring";
import { nombreElemento, ORDEN_AJUSTES } from "@/lib/settings-data";
import { useSimulador } from "@/lib/store";
import type { Nivel } from "@/lib/types";

/** Color del ícono de cada nivel (no dependemos solo del color: siempre va con palabra). */
const COLOR_NIVEL: Record<Nivel, string> = {
  Expuesto: "text-alerta",
  Riesgoso: "text-aviso",
  Aceptable: "text-seguro",
  Blindado: "text-seguro",
};

const RANGO_NIVEL: Record<Nivel, string> = {
  Expuesto: "0–39",
  Riesgoso: "40–69",
  Aceptable: "70–89",
  Blindado: "90–100",
};

export function PrivacyMeter() {
  const { estado, puntaje, nivel, subida } = useSimulador();
  const [abierto, setAbierto] = useState(false);
  const panelId = useId();
  const botonRef = useRef<HTMLButtonElement>(null);
  const relleno = useRef<HTMLSpanElement>(null);
  const color = colorPuntaje(puntaje);

  /** Cierra el panel y devuelve el foco al botón de la barra. */
  const cerrar = useCallback(() => {
    setAbierto(false);
    botonRef.current?.focus();
  }, []);

  // Escape cierra el panel mientras está abierto.
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cerrar();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [abierto, cerrar]);

  // Subida de nivel: brillo breve en la barra (Web Animations; se omite con "menos movimiento").
  const subidaId = subida?.id;
  useEffect(() => {
    if (subidaId === undefined || !relleno.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const brillo = `0 0 14px 3px ${colorPuntaje(puntaje)}`;
    relleno.current.animate(
      [{ boxShadow: "0 0 0 0 transparent" }, { boxShadow: brillo, offset: 0.3 }, { boxShadow: "0 0 0 0 transparent" }],
      { duration: 1400, easing: "ease-out" },
    );
    // Solo corre cuando llega un aviso nuevo de subida (el color se lee en ese momento)
  }, [subidaId]); // eslint-disable-line react-hooks/exhaustive-deps

  const etiqueta = `Medidor de privacidad: ${puntaje} de 100, nivel ${nivel}${
    estado.insignia ? ", insignia Experto en privacidad" : ""
  }. ${abierto ? "Ocultar desglose" : "Ver desglose"}`;

  return (
    <div className="relative z-30 shrink-0 bg-noche">
      <button
        ref={botonRef}
        type="button"
        onClick={() => (abierto ? cerrar() : setAbierto(true))}
        aria-expanded={abierto}
        aria-controls={panelId}
        aria-label={etiqueta}
        className="flex min-h-[44px] w-full flex-col bg-noche text-left outline-offset-[-3px]"
      >
        {/* Riel de 5 px a todo lo ancho */}
        <span aria-hidden="true" className="block h-[5px] w-full bg-noche-line">
          <span
            ref={relleno}
            className="block h-full transition-[width,background-color] duration-700 ease-out"
            style={{ width: `${Math.max(puntaje, 1)}%`, backgroundColor: color }}
          />
        </span>

        {/* Línea compacta bajo la barra (solo visual: el nombre accesible está en aria-label) */}
        <span aria-hidden="true" className="flex w-full flex-1 items-center gap-1.5 px-3 text-[13px] leading-none">
          <span className="shrink-0" style={{ color }}>
            <Icon name="shield" className="h-4 w-4" grosor={2.4} />
          </span>
          <span className="font-medium text-fg-muted">Privacidad</span>
          <span className="font-bold tabular-nums text-fg">
            {puntaje}
            <span className="font-medium text-fg-muted">/100</span>
          </span>
          <span className="text-fg-muted">·</span>
          {/* La "key" cambia con cada subida: el nivel se vuelve a montar y repite la animación */}
          <span key={subidaId ?? "base"} className={`inline-flex items-center gap-1 ${subida ? "animate-pop" : ""}`}>
            <Icon name={ICONO_NIVEL[nivel]} className={`h-4 w-4 shrink-0 ${COLOR_NIVEL[nivel]}`} grosor={2.4} />
            <span className="font-semibold text-fg">{nivel}</span>
          </span>
          {estado.insignia && <Icon name="verified" className="h-4 w-4 shrink-0 text-cian" grosor={2.2} />}
          <Icon
            name="chevronDown"
            className={`ml-auto h-4 w-4 shrink-0 text-fg-muted transition-transform duration-200 ${abierto ? "rotate-180" : ""}`}
            grosor={2.4}
          />
        </span>
      </button>

      {abierto && (
        <>
          {/* Fondo: tocar fuera del panel lo cierra */}
          <div
            aria-hidden="true"
            onClick={cerrar}
            className="absolute left-0 right-0 top-full h-[100dvh] animate-fade-in bg-black/60"
          />
          <PanelDesglose id={panelId} onCerrar={cerrar} />
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Panel desplegable con el desglose                                  */
/* ------------------------------------------------------------------ */

function PanelDesglose({ id, onCerrar }: { id: string; onCerrar: () => void }) {
  const { estado, puntaje, nivel } = useSimulador();
  const tituloId = `${id}-titulo`;

  return (
    <section
      id={id}
      aria-labelledby={tituloId}
      className="absolute left-0 right-0 top-full max-h-[min(72dvh,620px)] animate-slide-down overflow-y-auto overscroll-contain border-b border-noche-line bg-noche-surface"
    >
      {/* Encabezado: puntaje grande y nivel */}
      <div className="flex items-start gap-3 px-4 pb-3 pt-4">
        <div className="min-w-0 flex-1">
          <h2 id={tituloId} className="text-[13px] font-semibold text-fg-muted">
            Tu privacidad
          </h2>
          <p className="mt-1 flex items-baseline gap-1">
            <span className="text-5xl font-extrabold leading-none tracking-tight tabular-nums text-fg">{puntaje}</span>
            <span className="text-lg font-semibold text-fg-muted">/100</span>
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-base font-bold">
            <Icon name={ICONO_NIVEL[nivel]} className={`h-5 w-5 shrink-0 ${COLOR_NIVEL[nivel]}`} grosor={2.4} />
            <span className="text-fg">Nivel {nivel}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar desglose"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-fg-muted hover:bg-noche-elev hover:text-fg"
        >
          <Icon name="x" className="h-6 w-6" />
        </button>
      </div>

      <p className="px-4 text-sm leading-snug text-fg-muted">{MENSAJE_NIVEL[nivel]}</p>

      {/* Escala de 4 niveles con el actual resaltado */}
      <ol className="mx-4 mt-4 grid grid-cols-4 gap-1" aria-label="Escala de niveles">
        {ORDEN_NIVELES.map((n) => {
          const actual = n === nivel;
          return (
            <li
              key={n}
              aria-current={actual ? "step" : undefined}
              className={["rounded-md px-1.5 pb-2 pt-0 text-center", actual ? "bg-noche-elev" : ""].join(" ")}
            >
              <span
                aria-hidden="true"
                className={["mb-2 block h-1 rounded-sm", actual ? "" : "bg-noche-line"].join(" ")}
                style={actual ? { backgroundColor: colorPuntaje(puntaje) } : undefined}
              />
              <span className={["block text-xs font-bold", actual ? "text-fg" : "text-fg-muted"].join(" ")}>{n}</span>
              <span className="block text-[11px] tabular-nums text-fg-muted">{RANGO_NIVEL[n]}</span>
            </li>
          );
        })}
      </ol>

      {/* Insignia "Experto en privacidad" */}
      <p className="mx-4 mt-4 flex items-center gap-3 rounded-lg bg-noche px-3 py-3">
        <Icon
          name="verified"
          className={`h-6 w-6 shrink-0 ${estado.insignia ? "text-cian" : "text-fg-muted"}`}
          grosor={2.2}
        />
        <span className="text-sm leading-snug">
          {estado.insignia ? (
            <>
              <strong className="block font-bold text-fg">Insignia «Experto en privacidad»</strong>
              <span className="text-fg-muted">¡La desbloqueaste! Tu cuenta llegó a 100.</span>
            </>
          ) : (
            <>
              <strong className="block font-bold text-fg">Insignia bloqueada</strong>
              <span className="text-fg-muted">Llega a 100 para ganar «Experto en privacidad».</span>
            </>
          )}
        </span>
      </p>

      {/* Desglose por ajuste */}
      <h3 className="px-4 pb-1 pt-5 text-[13px] font-semibold text-fg-muted">Puntos por ajuste</h3>
      <ul className="divide-y divide-noche-line pb-3">
        {ORDEN_AJUSTES.map((ajuste) => {
          const puntos = puntosAjuste(ajuste, estado.ajustes);
          const maximo = puntosMaximosAjuste(ajuste);
          const pct = maximo > 0 ? Math.round((puntos / maximo) * 100) : 0;
          return (
            <li key={ajuste} className="flex items-center gap-3 px-4 py-2.5">
              <Icon name={ICONO_AJUSTE[ajuste]} className="h-5 w-5 shrink-0 text-fg" />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-medium text-fg">{nombreElemento(ajuste)}</span>
                  <span className="shrink-0 text-sm font-bold tabular-nums text-fg">
                    {puntos}
                    <span className="font-medium text-fg-muted">/{maximo}</span>
                  </span>
                </span>
                <span aria-hidden="true" className="mt-1.5 block h-1 w-full rounded-sm bg-noche-line">
                  <span
                    className="block h-full rounded-sm transition-[width,background-color] duration-500"
                    style={{ width: `${pct}%`, backgroundColor: colorPuntaje(pct) }}
                  />
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
