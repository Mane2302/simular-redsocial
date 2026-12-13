"use client";

/**
 * PESTAÑA "MI REPORTE"
 *
 * Rompe el estilo de PixelGram a propósito: es un documento escolar blanco,
 * con letra grande y mucho espacio, para leer, contestar y entregar.
 * Reúne las respuestas de la Actividad 4 y la Actividad 6 del libro.
 * - Esta vista es solo para pantalla (AppShell la envuelve en print:hidden).
 * - La versión impresa es <ReporteImpresion />, que AppShell monta UNA vez,
 *   de forma global; aquí ya no se renderiza.
 * Todo se lee y se escribe en el store global (useSimulador), que lo guarda
 * en localStorage.
 */
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { ICONO_NIVEL } from "@/components/ui/iconos-app";
import { useSimulador } from "@/lib/store";
import type { Nivel } from "@/lib/types";
import { calcularAvance, fechaHoy, seleccionarCambiosA6 } from "./datos-reporte";
import { DialogoConfirmar } from "./DialogoConfirmar";
import { SeccionActividad4 } from "./SeccionActividad4";
import { SeccionActividad6 } from "./SeccionActividad6";

const CLASE_NIVEL: Record<Nivel, string> = {
  Expuesto: "bg-risk-bg text-risk",
  Riesgoso: "bg-caution-bg text-caution",
  Aceptable: "bg-safe-bg text-safe",
  Blindado: "bg-safe text-white",
};

/** Tiempo de espera para saber si el navegador abrió la ventana de impresión. */
const ESPERA_IMPRESION_MS = 1000;

type EstadoCopia = "inicial" | "copiado" | "manual";

export function ReporteView() {
  const { estado, puntaje, nivel, acciones } = useSimulador();

  /** true después del primer intento de descarga: muestra todos los campos vacíos como error */
  const [validar, setValidar] = useState(false);
  const [mostrarAviso, setMostrarAviso] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  /** El navegador ignoró window.print() (navegadores dentro de apps de mensajería o redes) */
  const [sinImpresion, setSinImpresion] = useState(false);
  const [copia, setCopia] = useState<EstadoCopia>("inicial");
  const avisoRef = useRef<HTMLDivElement>(null);
  const sinImpresionRef = useRef<HTMLDivElement>(null);

  const fecha = fechaHoy();
  const seleccion = seleccionarCambiosA6(estado);
  const avance = calcularAvance(estado, seleccion.cambios);

  /* ---------- Detección de navegadores que ignoran window.print() ---------- */
  const imprimioRef = useRef(false);
  const temporizadorRef = useRef<number | null>(null);

  useEffect(() => {
    const marcar = () => {
      imprimioRef.current = true;
    };
    window.addEventListener("beforeprint", marcar);
    // Señal adicional: algunos navegadores cambian la media query "print" sin disparar beforeprint.
    const mq = typeof window.matchMedia === "function" ? window.matchMedia("print") : null;
    const alCambiarMedia = (e: MediaQueryListEvent) => {
      if (e.matches) marcar();
    };
    mq?.addEventListener?.("change", alCambiarMedia);
    return () => {
      window.removeEventListener("beforeprint", marcar);
      mq?.removeEventListener?.("change", alCambiarMedia);
      if (temporizadorRef.current !== null) window.clearTimeout(temporizadorRef.current);
    };
  }, []);

  function imprimir() {
    imprimioRef.current = false;
    setSinImpresion(false);
    setCopia("inicial");
    window.print();
    // En Chrome/Safari "beforeprint" llega antes de abrir la ventana. Si después
    // de ~1 s no llegó, el navegador la ignoró en silencio: lo explicamos.
    if (temporizadorRef.current !== null) window.clearTimeout(temporizadorRef.current);
    temporizadorRef.current = window.setTimeout(() => {
      temporizadorRef.current = null;
      if (!imprimioRef.current) {
        setSinImpresion(true);
        requestAnimationFrame(() => sinImpresionRef.current?.focus());
      }
    }, ESPERA_IMPRESION_MS);
  }

  async function copiarEnlace() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("sin portapapeles");
      await navigator.clipboard.writeText(window.location.href);
      setCopia("copiado");
    } catch {
      setCopia("manual");
    }
  }

  // Si falta algo, primero avisamos (sin bloquear: se puede descargar de todos modos).
  function descargar() {
    setValidar(true);
    if (avance.completo) {
      setMostrarAviso(false);
      imprimir();
      return;
    }
    setMostrarAviso(true);
    requestAnimationFrame(() => avisoRef.current?.focus());
  }

  // Saltar desde el aviso al campo pendiente (foco + scroll suave si se permite movimiento).
  function irACampo(e: MouseEvent<HTMLAnchorElement>, campo: string) {
    const el = document.getElementById(campo);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({
      block: "center",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    el.focus({ preventScroll: true });
  }

  const checklist = [
    {
      grupo: "Actividad 4",
      items: [
        {
          texto: `Respondiste los 5 «¿por qué?» (${avance.a4Respondidas}/${avance.a4Total})`,
          listo: avance.a4Respondidas === avance.a4Total,
        },
      ],
    },
    {
      grupo: "Actividad 6",
      items: [
        {
          texto: `Justificaste 3 cambios importantes (${Math.min(avance.justificados, 3)}/3)`,
          listo: avance.cambios >= 3 && avance.justificados >= 3,
        },
        { texto: "Pregunta 1: más fácil y más difícil de encontrar", listo: avance.facilDificil },
        { texto: "Pregunta 2: qué mejorarías", listo: avance.mejoras },
      ],
    },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl px-5 pb-16 pt-6 text-lg leading-relaxed text-ink sm:px-8 sm:pt-8">
      {/* ---------- Volver a la app ---------- */}
      <button
        type="button"
        onClick={() => acciones.irA("perfil")}
        className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-ink/15 bg-white px-4 py-2 text-base font-bold text-ink transition hover:border-ink/40 hover:bg-paper active:scale-[.98]"
      >
        <Icon name="arrowLeft" className="h-5 w-5" />
        Volver a PixelGram
      </button>

      {/* ---------- Encabezado del documento ---------- */}
      <header className="mt-8">
        <p className="text-base font-bold uppercase tracking-wider text-pixel-700">
          Perfil Seguro · Tecnología · Actividades 4 y 6
        </p>
        <h1 className="mt-1 text-4xl font-black tracking-tight text-ink sm:text-5xl">Mi reporte</h1>

        <dl className="mt-6 grid gap-x-8 gap-y-3 border-y border-paper-line py-5 sm:grid-cols-3">
          <div>
            <dt className="text-sm font-bold uppercase tracking-wide text-ink-soft">Nombre</dt>
            <dd className="text-xl font-bold text-ink">{estado.alumno.nombre || "Sin nombre"}</dd>
          </div>
          <div>
            <dt className="text-sm font-bold uppercase tracking-wide text-ink-soft">Grupo</dt>
            <dd className="text-xl font-bold text-ink">{estado.alumno.grupo || "Sin grupo"}</dd>
          </div>
          <div>
            <dt className="text-sm font-bold uppercase tracking-wide text-ink-soft">Fecha</dt>
            <dd className="text-xl font-bold text-ink">{fecha}</dd>
          </div>
        </dl>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <p className="text-5xl font-black leading-none text-ink">
            {puntaje}
            <span className="text-2xl font-bold text-ink-soft">/100</span>
            <span className="sr-only"> puntos de privacidad</span>
          </p>
          <span className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-base font-black ${CLASE_NIVEL[nivel]}`}>
            <Icon name={ICONO_NIVEL[nivel]} className="h-5 w-5" />
            Nivel: {nivel}
          </span>
          {estado.insignia && (
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-pixel-600 bg-pixel-50 px-4 py-1.5 text-base font-black text-pixel-800">
              <Icon name="verified" className="h-5 w-5 text-pixel-600" />
              <span>
                <span className="sr-only">Insignia: </span>Experto en privacidad
              </span>
            </span>
          )}
        </div>
      </header>

      <div className="mt-12 grid gap-14">
        <SeccionActividad4 validar={validar} />
        <SeccionActividad6 validar={validar} seleccion={seleccion} />

        {/* ---------- Lista de verificación ---------- */}
        <section aria-labelledby="titulo-check" className="rounded-2xl bg-paper p-5 sm:p-7">
          <h2 id="titulo-check" className="text-2xl font-black text-ink">
            ¿Ya terminaste?
          </h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            {checklist.map((g) => (
              <div key={g.grupo}>
                <h3 className="text-base font-bold uppercase tracking-wider text-pixel-700">{g.grupo}</h3>
                <ul className="mt-2 grid gap-2.5">
                  {g.items.map((it) => (
                    <li key={it.texto} className="flex items-start gap-3 text-lg">
                      {it.listo ? (
                        <Icon name="checkCircle" className="mt-1 h-5 w-5 shrink-0 text-safe" />
                      ) : (
                        <span aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 rounded-full border-2 border-ink-soft" />
                      )}
                      <span className={it.listo ? "text-ink" : "text-ink-soft"}>
                        <span className="sr-only">{it.listo ? "Listo: " : "Falta: "}</span>
                        {it.texto}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Entrega ---------- */}
        <section aria-labelledby="titulo-entrega" className="no-print print:hidden">
          <h2 id="titulo-entrega" className="text-2xl font-black text-ink">
            Entrega tu reporte
          </h2>
          <p className="mt-2 flex items-start gap-2 text-lg text-ink-soft">
            <Icon name="info" className="mt-1 h-5 w-5 shrink-0 text-pixel-700" />
            <span>
              En la ventana de impresión elige <strong className="text-ink">«Guardar como PDF»</strong>.
            </span>
          </p>

          <button type="button" className="btn-primary mt-5 w-full text-lg sm:w-auto" onClick={descargar}>
            <Icon name="download" className="h-5 w-5" /> Descargar mi reporte
          </button>

          {mostrarAviso && !avance.completo && (
            <div
              ref={avisoRef}
              tabIndex={-1}
              role="alert"
              className="mt-5 animate-slide-up rounded-2xl border-2 border-caution bg-caution-bg p-5 outline-none"
            >
              <p className="flex items-center gap-2 text-lg font-black text-ink">
                <Icon name="alert" className="h-5 w-5 shrink-0 text-caution" />
                Te falta completar {avance.pendientes.length} {avance.pendientes.length === 1 ? "cosa" : "cosas"}:
              </p>
              <ul className="mt-3 grid list-disc gap-1.5 pl-7 text-lg text-ink">
                {avance.pendientes.map((p) => (
                  <li key={p.texto}>
                    {p.campo ? (
                      <a
                        href={`#${p.campo}`}
                        onClick={(e) => irACampo(e, p.campo!)}
                        className="font-semibold text-pixel-700 underline underline-offset-2 hover:text-pixel-900"
                      >
                        {p.texto}
                      </a>
                    ) : (
                      p.texto
                    )}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-base text-ink-soft">
                Las respuestas vacías saldrán como renglones en blanco para llenarlas a mano.
              </p>
              <button type="button" className="btn-secondary mt-4" onClick={imprimir}>
                Descargar de todos modos
              </button>
            </div>
          )}

          {/* Navegadores dentro de apps (mensajería, redes) ignoran window.print() */}
          {sinImpresion && (
            <div
              ref={sinImpresionRef}
              tabIndex={-1}
              role="alert"
              className="mt-5 rounded-2xl border-2 border-risk bg-risk-bg p-5 outline-none"
            >
              <p className="flex items-start gap-2 text-lg font-black text-ink">
                <Icon name="smartphone" className="mt-1 h-5 w-5 shrink-0 text-risk" />
                Tu navegador no puede guardar el PDF. Abre este enlace en Chrome o Safari.
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button type="button" className="btn-secondary" onClick={copiarEnlace}>
                  <Icon name="share" className="h-5 w-5" /> Copiar enlace
                </button>
                <p className="text-base text-ink" aria-live="polite">
                  {copia === "copiado" && "Enlace copiado. Pégalo en Chrome o Safari."}
                  {copia === "manual" && "No se pudo copiar. Selecciona el enlace de abajo y cópialo a mano."}
                </p>
              </div>
              {copia === "manual" && (
                <p className="mt-3 select-all break-all rounded-lg border border-paper-line bg-white px-3 py-2 font-mono text-base text-ink">
                  {typeof window !== "undefined" ? window.location.href : ""}
                </p>
              )}
            </div>
          )}

          <hr className="my-10 border-paper-line" />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-base text-ink-soft">¿Terminaste y le toca a otra persona usar este dispositivo?</p>
            <button
              type="button"
              onClick={() => setConfirmando(true)}
              aria-haspopup="dialog"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 border-risk/50 bg-white px-5 py-3 text-base font-bold text-risk transition hover:border-risk hover:bg-risk-bg active:scale-[.98]"
            >
              <Icon name="refresh" className="h-5 w-5" /> Reiniciar simulador
            </button>
          </div>
        </section>
      </div>

      <DialogoConfirmar
        abierto={confirmando}
        titulo="¿Reiniciar el simulador?"
        texto="Se borrarán tu nombre, tus ajustes y tus respuestas para que otra persona empiece desde cero. ¿Seguro?"
        textoConfirmar="Sí, borrar todo"
        onCancelar={() => setConfirmando(false)}
        onConfirmar={() => {
          setConfirmando(false);
          acciones.reiniciar();
        }}
      />
    </div>
  );
}
