"use client";

/**
 * Armazón de la app con formato de teléfono vertical (tema oscuro).
 *
 * - Celular: el "teléfono" ocupa toda la pantalla.
 * - Escritorio (md+): marco de 420 px con esquinas redondeadas sobre fondo
 *   gris oscuro; en lg+ el panel "Así te ven los demás" queda al lado
 *   (ideal para proyectar en clase).
 * - Dentro del marco: medidor delgado arriba, pantalla actual en medio
 *   (cada pantalla maneja su propio scroll) y barra inferior de 5 íconos.
 * - "Mi reporte" rompe el estilo a propósito: documento blanco a pantalla completa.
 * - Para imprimir, solo se muestra <ReporteImpresion /> (desde cualquier pestaña).
 */
import { useEffect, useRef, useState } from "react";
import { BuscarView } from "@/components/buscar/BuscarView";
import { FeedbackLayer } from "@/components/feedback/FeedbackLayer";
import { InicioView } from "@/components/inicio/InicioView";
import { MensajesView } from "@/components/mensajes/MensajesView";
import { PrivacyMeter } from "@/components/meter/PrivacyMeter";
import { CrearSheet } from "@/components/pixelgram/CrearSheet";
import { FeedView } from "@/components/pixelgram/FeedView";
import { PerfilView } from "@/components/pixelgram/PerfilView";
import { ReporteImpresion } from "@/components/reporte/ReporteImpresion";
import { ReporteView } from "@/components/reporte/ReporteView";
import { SettingsView } from "@/components/settings/SettingsView";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ExposurePreview } from "@/components/vista/ExposurePreview";
import { useSimulador } from "@/lib/store";
import type { Pestana } from "@/lib/types";

/** Pestaña de la barra inferior que se marca como activa en cada pantalla. */
const ACTIVA_EN_BARRA: Record<Pestana, Pestana> = {
  feed: "feed",
  buscar: "buscar",
  mensajes: "mensajes",
  perfil: "perfil",
  config: "perfil", // Configuración se abre desde el perfil
  vista: "perfil",
  reporte: "perfil",
};

export function AppShell() {
  const { estado, hidratado, acciones } = useSimulador();
  const [crearAbierto, setCrearAbierto] = useState(false);

  // Al cambiar de pantalla, el foco pasa al título (h1) visible de la nueva vista,
  // para que quien usa teclado o lector de pantalla no pierda su lugar.
  // No se ejecuta en la carga inicial (respeta la posición que restaura el navegador).
  const pestanaPrevia = useRef<Pestana | null>(null);
  useEffect(() => {
    if (!hidratado) return;
    if (pestanaPrevia.current === null || pestanaPrevia.current === estado.pestana) {
      pestanaPrevia.current = estado.pestana;
      return;
    }
    pestanaPrevia.current = estado.pestana;
    const titulo = [...document.querySelectorAll<HTMLElement>("#contenido h1")].find((el) => el.offsetParent);
    if (titulo) {
      if (!titulo.hasAttribute("tabindex")) titulo.setAttribute("tabindex", "-1");
      titulo.focus({ preventScroll: true });
    } else {
      document.getElementById("contenido")?.focus({ preventScroll: true });
    }
  }, [estado.pestana, hidratado]);

  if (!hidratado) {
    return (
      <div className="alto-pantalla grid place-items-center bg-noche" aria-busy="true" aria-live="polite">
        <p className="text-lg font-semibold text-fg-muted">Cargando Perfil Seguro…</p>
        <noscript>
          <p className="px-6 text-center text-fg">Activa JavaScript o abre este enlace en Chrome o Safari actualizados.</p>
        </noscript>
      </div>
    );
  }

  if (estado.vista === "inicio") return <InicioView />;

  const { pestana } = estado;

  // "Mi reporte": documento escolar blanco, fuera del marco del teléfono.
  if (pestana === "reporte") {
    return (
      <>
        <div className="min-h-screen bg-white text-ink print:hidden">
          <main id="contenido" tabIndex={-1} className="outline-none">
            <ReporteView />
          </main>
        </div>
        <ReporteImpresion />
      </>
    );
  }

  const pantalla =
    pestana === "feed" ? (
      <FeedView />
    ) : pestana === "buscar" ? (
      <BuscarView />
    ) : pestana === "mensajes" ? (
      <MensajesView />
    ) : pestana === "perfil" ? (
      <PerfilView />
    ) : pestana === "config" ? (
      <SettingsView />
    ) : (
      <ExposurePreview />
    );

  const noLeidos = estado.casosMostrados.filter((id) => !estado.casosLeidos.includes(id)).length;
  const activa = ACTIVA_EN_BARRA[pestana];

  return (
    <>
      <div className="md:flex md:min-h-screen md:items-center md:justify-center md:gap-8 md:p-6 print:hidden">
        <a
          href="#contenido"
          className="sr-only-focusable fixed left-2 top-2 z-[60] rounded-lg bg-white px-4 py-2 font-bold text-black"
        >
          Saltar al contenido
        </a>

        {/* ---------- Marco del teléfono ---------- */}
        <div
          className={[
            "alto-pantalla relative mx-auto flex w-full flex-col overflow-hidden bg-noche text-fg",
            "md:mx-0 md:h-[min(880px,calc(100dvh-3rem))] md:max-w-[420px] md:rounded-[2.5rem] md:border-[6px] md:border-[#27272a]",
          ].join(" ")}
        >
          <PrivacyMeter />

          <main id="contenido" tabIndex={-1} className="relative min-h-0 flex-1 overflow-hidden outline-none">
            {pantalla}
          </main>

          {/* Barra de navegación inferior: 5 íconos */}
          <nav aria-label="Navegación principal" className="shrink-0 border-t border-noche-line bg-noche pb-[env(safe-area-inset-bottom)]">
            <ul className="grid grid-cols-5">
              <BotonBarra icono="home" etiqueta="Inicio" activa={activa === "feed"} onClick={() => acciones.irA("feed")} />
              <BotonBarra icono="search" etiqueta="Buscar" activa={activa === "buscar"} onClick={() => acciones.irA("buscar")} />
              <li className="grid place-items-center">
                {/* Botón central destacado con doble borde cian / magenta */}
                <button
                  type="button"
                  onClick={() => setCrearAbierto(true)}
                  aria-label="Crear publicación"
                  aria-haspopup="dialog"
                  className="relative grid h-11 w-14 place-items-center"
                >
                  <span aria-hidden="true" className="absolute inset-y-1.5 left-1 right-2.5 rounded-lg bg-cian" />
                  <span aria-hidden="true" className="absolute inset-y-1.5 left-2.5 right-1 rounded-lg bg-magenta" />
                  <span aria-hidden="true" className="absolute inset-y-1.5 left-[7px] right-[7px] grid place-items-center rounded-lg bg-white text-black">
                    <Icon name="plus" className="h-5 w-5" grosor={3} />
                  </span>
                </button>
              </li>
              <BotonBarra
                icono="message"
                etiqueta="Mensajes"
                activa={activa === "mensajes"}
                onClick={() => acciones.irA("mensajes")}
                badge={noLeidos}
              />
              <BotonBarra icono="user" etiqueta="Perfil" activa={activa === "perfil"} onClick={() => acciones.irA("perfil")} />
            </ul>
          </nav>

          <CrearSheet abierta={crearAbierto} onCerrar={() => setCrearAbierto(false)} />
          <FeedbackLayer />
        </div>

        {/* ---------- Panel lateral para proyector (lg+) ---------- */}
        <aside
          aria-label="Así te ven los demás"
          className="hidden h-[min(880px,calc(100dvh-3rem))] w-[400px] shrink-0 overflow-hidden rounded-3xl border border-noche-line bg-noche-surface lg:block"
        >
          <ExposurePreview compact />
        </aside>
      </div>

      <ReporteImpresion />
    </>
  );
}

function BotonBarra({
  icono,
  etiqueta,
  activa,
  onClick,
  badge = 0,
}: {
  icono: IconName;
  etiqueta: string;
  activa: boolean;
  onClick: () => void;
  badge?: number;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-current={activa ? "page" : undefined}
        aria-label={badge > 0 ? `${etiqueta}, ${badge} sin leer` : undefined}
        className={[
          "relative flex min-h-[56px] w-full flex-col items-center justify-center gap-0.5 text-[11px] font-semibold",
          activa ? "text-fg" : "text-fg-muted hover:text-fg",
        ].join(" ")}
      >
        <span className="relative">
          <Icon name={icono} className="h-6 w-6" grosor={activa ? 2.4 : 2} relleno={activa && icono === "home"} />
          {badge > 0 && (
            <span
              aria-hidden="true"
              className="absolute -right-2.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-alerta px-1 text-[11px] font-bold leading-none text-white"
            >
              {badge}
            </span>
          )}
        </span>
        <span aria-hidden={badge > 0 ? true : undefined}>{etiqueta}</span>
      </button>
    </li>
  );
}
