"use client";

/**
 * CAPA DE AVISOS (hija directa del marco del teléfono en AppShell)
 *
 * Cubre todo el marco (absolute inset-0) sin bloquear clics: solo las
 * tarjetas reciben el puntero.
 *  - Arriba (debajo del medidor): notificación de "caso" con forma de mensaje directo.
 *  - Abajo (encima de la barra de navegación): aviso de subida de nivel y,
 *    debajo, el toast educativo tras cada cambio de ajuste.
 *  - Centro: tarjeta de la insignia "Experto en privacidad" (con fondo y foco).
 *
 * Accesibilidad: UNA sola región <p role="status"> con texto plano anuncia lo
 * nuevo; las tarjetas visuales NO son regiones vivas. Sin sonidos.
 */
import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
import { Avatar } from "@/components/pixelgram/Avatar";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ICONO_NIVEL } from "@/components/ui/iconos-app";
import { useSimulador } from "@/lib/store";
import type { CasoActivo, Retro, SubidaNivel } from "@/lib/types";

const DURACION_RETRO_MS = 6000;
const DURACION_SUBIDA_MS = 5000;
const DURACION_CASO_MS = 5000;
/** Duración del desvanecido de salida antes de quitar el aviso. */
const SALIDA_MS = 250;

/* ------------------------------------------------------------------ */
/*  Cierre automático con pausa (mouse encima o foco dentro)            */
/* ------------------------------------------------------------------ */

/**
 * Tras `ms` milisegundos marca el aviso como "saliendo" (se desvanece) y luego lo cierra.
 * En pausa el reloj se detiene y después sigue con el tiempo restante.
 * Cada aviso nuevo se monta con otra `key`, así que el reloj empieza de cero.
 */
function useAutoCierre(ms: number | null, cerrar: () => void, pausado: boolean) {
  const restante = useRef(ms ?? 0);
  const cerrarRef = useRef(cerrar);
  const [saliendo, setSaliendo] = useState(false);
  useEffect(() => {
    cerrarRef.current = cerrar;
  }, [cerrar]);

  useEffect(() => {
    if (ms === null || pausado || saliendo) return;
    const inicio = Date.now();
    const t = window.setTimeout(() => setSaliendo(true), restante.current);
    return () => {
      window.clearTimeout(t);
      restante.current = Math.max(1000, restante.current - (Date.now() - inicio));
    };
  }, [ms, pausado, saliendo]);

  useEffect(() => {
    if (!saliendo) return;
    const t = window.setTimeout(() => cerrarRef.current(), SALIDA_MS);
    return () => window.clearTimeout(t);
  }, [saliendo]);

  return saliendo;
}

/**
 * Pausa mientras el foco está dentro del aviso o el MOUSE está encima.
 * Los toques en pantalla táctil no congelan el aviso (pointerType !== "mouse").
 */
function usePausa() {
  const [encima, setEncima] = useState(false);
  const [foco, setFoco] = useState(false);
  return {
    pausado: encima || foco,
    manejadores: {
      onPointerEnter: (e: PointerEvent<HTMLElement>) => {
        if (e.pointerType === "mouse") setEncima(true);
      },
      onPointerLeave: (e: PointerEvent<HTMLElement>) => {
        if (e.pointerType === "mouse") setEncima(false);
      },
      onFocus: () => setFoco(true),
      onBlur: (e: FocusEvent<HTMLElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFoco(false);
      },
    },
  };
}

/** Escape cierra el aviso cuando el foco está dentro. */
function alEscape(cerrar: () => void) {
  return (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      cerrar();
    }
  };
}

function BotonCerrar({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Cerrar"
      className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-fg-muted transition-colors hover:bg-noche-line hover:text-fg"
    >
      <Icon name="x" className="h-5 w-5" grosor={2.4} />
    </button>
  );
}

/** Barra fina de tiempo restante (se congela en pausa). Decorativa. */
function BarraTiempo({ ms, pausado, color }: { ms: number; pausado: boolean; color: string }) {
  return (
    <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-white/5">
      <div
        className={`h-full origin-left ${color}`}
        style={{
          animationName: "ps-cuenta",
          animationDuration: `${ms}ms`,
          animationTimingFunction: "linear",
          animationFillMode: "forwards",
          animationPlayState: pausado ? "paused" : "running",
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Toast educativo                                                     */
/* ------------------------------------------------------------------ */

const TONO: Record<Retro["tono"], { icono: IconName; palabra: string; chip: string }> = {
  riesgo: { icono: "alert", palabra: "Riesgo", chip: "bg-alerta text-black" },
  medio: { icono: "alert", palabra: "Regular", chip: "bg-aviso text-black" },
  bien: { icono: "shieldCheck", palabra: "Seguro", chip: "bg-seguro text-black" },
};

function RetroToast({ retro, cerrar }: { retro: Retro; cerrar: () => void }) {
  const { pausado, manejadores } = usePausa();
  const saliendo = useAutoCierre(DURACION_RETRO_MS, cerrar, pausado);
  const t = TONO[retro.tono];

  return (
    <div
      {...manejadores}
      onKeyDown={alEscape(cerrar)}
      className={[
        "pointer-events-auto relative w-full max-w-[22rem] animate-slide-up overflow-hidden rounded-lg border-l-[3px] border-cian bg-noche-elev/95 backdrop-blur-sm transition-opacity duration-200",
        saliendo ? "opacity-0" : "opacity-100",
      ].join(" ")}
    >
      <div className="flex items-start gap-2 py-3 pl-3 pr-1">
        <div className="min-w-0 flex-1">
          <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-extrabold uppercase tracking-wide ${t.chip}`}>
            <Icon name={t.icono} className="h-3.5 w-3.5" grosor={2.6} />
            {t.palabra}
          </span>
          <p className="mt-1.5 font-bold leading-snug tracking-tight text-fg">{retro.titulo}</p>
          <p className="mt-0.5 line-clamp-2 text-sm leading-snug text-fg-muted">{retro.texto}</p>
        </div>
        <BotonCerrar onClick={cerrar} />
      </div>
      <BarraTiempo ms={DURACION_RETRO_MS} pausado={pausado} color="bg-cian" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Subida de nivel                                                     */
/* ------------------------------------------------------------------ */

function SubidaBanner({ subida, cerrar }: { subida: SubidaNivel; cerrar: () => void }) {
  const { pausado, manejadores } = usePausa();
  const saliendo = useAutoCierre(DURACION_SUBIDA_MS, cerrar, pausado);

  return (
    <div
      {...manejadores}
      onKeyDown={alEscape(cerrar)}
      className={[
        "pointer-events-auto relative flex w-full max-w-[22rem] animate-pop items-center gap-3 overflow-hidden rounded-lg bg-noche-elev py-2 pl-2 pr-1 transition-opacity duration-200",
        saliendo ? "opacity-0" : "opacity-100",
      ].join(" ")}
    >
      <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-cian text-black">
        <Icon name={ICONO_NIVEL[subida.nivel]} className="h-6 w-6" grosor={2.4} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-extrabold leading-tight tracking-tight text-fg">Subiste a nivel {subida.nivel}</p>
        <p className="text-sm leading-snug text-fg-muted">{subida.mensaje}</p>
      </div>
      <BotonCerrar onClick={cerrar} />
      <BarraTiempo ms={DURACION_SUBIDA_MS} pausado={pausado} color="bg-magenta" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Insignia "Experto en privacidad"                                    */
/* ------------------------------------------------------------------ */

/** Confeti ligero con formas CSS (posiciones fijas: igual en cada render). */
const COLORES_CONFETI = ["#22D3EE", "#F43F5E", "#FFFFFF", "#F59E0B", "#22C55E"];
const CONFETI = Array.from({ length: 22 }, (_, i) => ({
  izquierda: (i * 4.7 + 2) % 98,
  color: COLORES_CONFETI[i % COLORES_CONFETI.length],
  ancho: i % 3 === 0 ? 6 : 8,
  alto: i % 3 === 0 ? 6 : i % 2 === 0 ? 12 : 4,
  redondo: i % 4 === 0,
  duracion: 2.2 + (i % 5) * 0.3,
  retraso: (i % 6) * 0.15,
}));

function Confeti() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {CONFETI.map((c, i) => (
        <span
          key={i}
          className={`absolute -top-4 block ${c.redondo ? "rounded-full" : "rounded-sm"}`}
          style={{
            left: `${c.izquierda}%`,
            width: c.ancho,
            height: c.alto,
            backgroundColor: c.color,
            animationName: "ps-confeti",
            animationDuration: `${c.duracion}s`,
            animationDelay: `${c.retraso}s`,
            animationTimingFunction: "ease-in",
            animationFillMode: "both",
          }}
        />
      ))}
    </div>
  );
}

function InsigniaCard({ subida, cerrar }: { subida: SubidaNivel; cerrar: () => void }) {
  const boton = useRef<HTMLButtonElement>(null);

  // Guarda el elemento con foco, lo pasa al botón y lo regresa al cerrar.
  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null;
    boton.current?.focus();
    return () => {
      if (previo && document.contains(previo)) previo.focus({ preventScroll: true });
    };
  }, []);

  // Escape cierra; Tab se queda en el único botón (es una tarjeta modal).
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      cerrar();
    } else if (e.key === "Tab") {
      e.preventDefault();
      boton.current?.focus();
    }
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-10 grid place-items-center p-6">
      <div className="absolute inset-0 animate-fade-in bg-black/75" aria-hidden="true" onClick={cerrar} />
      <Confeti />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="insignia-titulo"
        aria-describedby="insignia-texto"
        onKeyDown={onKeyDown}
        className="relative w-full max-w-[20rem] animate-pop rounded-lg bg-noche-surface px-5 pb-5 pt-6 text-center"
      >
        <span aria-hidden="true" className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-cian/15 text-cian">
          <Icon name="verified" className="h-16 w-16" grosor={1.8} />
        </span>
        <p className="mt-4 text-xs font-extrabold uppercase tracking-widest text-cian">Insignia desbloqueada</p>
        <h2 id="insignia-titulo" className="mt-1 text-2xl font-extrabold leading-tight tracking-tight text-fg">
          Experto en privacidad
        </h2>
        <p id="insignia-texto" className="mt-2 text-base leading-snug text-fg-muted">
          {subida.mensaje}
        </p>
        <p className="mt-1 text-sm font-bold text-fg">Nivel {subida.nivel} · 100 de 100</p>
        <button
          ref={boton}
          type="button"
          onClick={cerrar}
          className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center rounded-md bg-cian px-8 text-base font-extrabold text-black transition-colors hover:bg-white"
        >
          ¡Genial!
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Caso emergente (notificación de mensaje directo)                    */
/* ------------------------------------------------------------------ */

function CasoBanner({ caso, abrir, cerrar }: { caso: CasoActivo; abrir: () => void; cerrar: () => void }) {
  const { pausado, manejadores } = usePausa();
  const saliendo = useAutoCierre(DURACION_CASO_MS, cerrar, pausado);

  return (
    <div
      {...manejadores}
      onKeyDown={alEscape(cerrar)}
      className={[
        "pointer-events-auto relative mx-auto flex w-full max-w-[24rem] animate-slide-down items-center overflow-hidden rounded-lg bg-noche-elev/95 backdrop-blur-sm transition-opacity duration-200",
        saliendo ? "opacity-0" : "opacity-100",
      ].join(" ")}
    >
      {/* Tocar la notificación abre Mensajes */}
      <button
        type="button"
        onClick={abrir}
        className="flex min-h-[64px] min-w-0 flex-1 items-center gap-3 py-2.5 pl-3 text-left"
      >
        <span className="relative shrink-0">
          <Avatar nombre={caso.cuenta} size={44} />
          <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full bg-magenta text-white ring-2 ring-noche-elev">
            <Icon name="message" className="h-3 w-3" grosor={3} />
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-fg-muted">
            PixelGram <span aria-hidden="true">·</span> ahora
          </span>
          <span className="block truncate font-bold leading-snug text-fg">Nuevo mensaje de {caso.cuenta}</span>
          <span className="block truncate text-sm text-fg-muted">{caso.titulo}</span>
        </span>
      </button>
      <BotonCerrar onClick={cerrar} />
      <BarraTiempo ms={DURACION_CASO_MS} pausado={pausado} color="bg-magenta" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Capa completa                                                      */
/* ------------------------------------------------------------------ */

export function FeedbackLayer() {
  const { retro, caso, subida, acciones } = useSimulador();
  const [anuncio, setAnuncio] = useState("");

  // Referencias a lo más reciente para armar el anuncio sin depender de todo el estado.
  // (este efecto se declara antes que el del toast, así corre primero en el mismo render).
  const subidaRef = useRef(subida);
  useEffect(() => {
    subidaRef.current = subida;
  }, [subida]);

  // Anuncio único (texto plano) cuando llega un toast nuevo: incluye la subida de nivel si la hubo.
  useEffect(() => {
    if (!retro) return;
    const t = TONO[retro.tono];
    const s = subidaRef.current;
    let texto = `${t.palabra}. ${retro.titulo}. ${retro.texto}`;
    if (s && !s.insignia) texto += ` Subiste a nivel ${s.nivel}.`;
    setAnuncio(texto);
  }, [retro]);

  // Anuncio cortés cuando llega un caso nuevo.
  useEffect(() => {
    if (caso) setAnuncio(`Nuevo mensaje de ${caso.cuenta}. ${caso.titulo}.`);
  }, [caso]);

  const abrirCaso = () => {
    acciones.irA("mensajes");
    acciones.cerrarCaso();
  };

  return (
    <div className="no-print pointer-events-none absolute inset-0 z-30">
      {/* Animaciones de un solo uso de esta capa */}
      <style>{`
        @keyframes ps-cuenta { from { transform: scaleX(1); } to { transform: scaleX(0); } }
        @keyframes ps-confeti {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translateY(950px) rotate(540deg); opacity: 0; }
        }
      `}</style>

      {/* Única región que anuncian los lectores de pantalla */}
      <p role="status" className="sr-only">
        {anuncio}
      </p>

      {/* Arriba: caso emergente, justo debajo del medidor */}
      {caso && (
        <div className="absolute inset-x-3 top-[52px]">
          <CasoBanner key={caso.id} caso={caso} abrir={abrirCaso} cerrar={acciones.cerrarCaso} />
        </div>
      )}

      {/* Abajo, encima de la barra de navegación: subida de nivel + toast */}
      <div className="absolute inset-x-0 bottom-[calc(76px_+_env(safe-area-inset-bottom))] flex flex-col items-center gap-2 px-3">
        {subida && !subida.insignia && <SubidaBanner key={subida.id} subida={subida} cerrar={acciones.cerrarSubida} />}
        {retro && <RetroToast key={retro.id} retro={retro} cerrar={acciones.cerrarRetro} />}
      </div>

      {/* Centro: insignia (sin cierre automático) */}
      {subida?.insignia && <InsigniaCard key={subida.id} subida={subida} cerrar={acciones.cerrarSubida} />}
    </div>
  );
}
