"use client";

/**
 * Pantalla "Buscar" de PixelGram (tema oscuro, formato vertical).
 *
 * - Buscador precargado con el @usuario del alumno: así "alguien te está buscando".
 * - Tendencias: lista corta de hashtags que se filtra al escribir.
 * - "Así te encuentra alguien que te busca": la vista del perfil tal como la ve
 *   un desconocido (<ExposurePreview embebido />). En celular es donde el
 *   alumno ve ese panel; en escritorio también está en el panel lateral.
 */
import { useId, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { ExposurePreview } from "@/components/vista/ExposurePreview";
import { usuarioDesdeNombre } from "@/lib/perfil";
import { useSimulador } from "@/lib/store";

/** Hashtags en tendencia (ficticios). */
const TENDENCIAS: { tag: string; videos: string }[] = [
  { tag: "gamer", videos: "48.2 mil videos" },
  { tag: "kpop", videos: "36.9 mil videos" },
  { tag: "anime", videos: "29.1 mil videos" },
  { tag: "tacos", videos: "12.7 mil videos" },
  { tag: "privacidad", videos: "8.4 mil videos" },
];

export function BuscarView() {
  const { estado } = useSimulador();
  const usuario = usuarioDesdeNombre(estado.alumno.nombre);
  const [consulta, setConsulta] = useState(`@${usuario}`);
  const inputId = useId();
  const tendenciasId = useId();

  // Si se busca una cuenta (@...) se muestran todas las tendencias; si no, se filtran por texto.
  const limpia = consulta.trim();
  const buscaCuenta = limpia.startsWith("@") || limpia === "";
  const termino = limpia.replace(/^[@#]+/, "").toLowerCase();
  const tendencias = buscaCuenta ? TENDENCIAS : TENDENCIAS.filter((t) => t.tag.includes(termino));

  return (
    <div className="sin-barra h-full overflow-y-auto overscroll-contain bg-noche">
      <h1 className="sr-only">Buscar</h1>

      {/* Barra de búsqueda fija arriba */}
      <div className="sticky top-0 z-10 border-b border-noche-line bg-noche px-3 py-2">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
          <label htmlFor={inputId} className="sr-only">
            Buscar cuentas y hashtags en PixelGram
          </label>
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-fg-muted"
          />
          <input
            id={inputId}
            type="search"
            value={consulta}
            onChange={(e) => setConsulta(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            className="h-11 w-full rounded-md bg-noche-elev pl-10 pr-3 text-base font-medium text-fg placeholder:text-fg-muted focus-visible:outline-cian"
            placeholder="Buscar"
          />
        </form>
      </div>

      <div className="space-y-6 px-4 pb-8 pt-4">
        {/* Tendencias */}
        <section aria-labelledby={tendenciasId}>
          <h2 id={tendenciasId} className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <Icon name="trendingUp" className="h-5 w-5 text-magenta" grosor={2.4} />
            Tendencias
          </h2>
          {tendencias.length === 0 ? (
            <p className="mt-3 text-sm text-fg-muted">Sin resultados para «{limpia}».</p>
          ) : (
            <ul className="mt-2 divide-y divide-noche-line">
              {tendencias.map((t) => (
                <li key={t.tag}>
                  {/* Tocar un hashtag lo pone en el buscador */}
                  <button
                    type="button"
                    onClick={() => setConsulta(`#${t.tag}`)}
                    className="flex min-h-[56px] w-full items-center gap-3 py-2 text-left transition-colors hover:bg-noche-surface"
                  >
                    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-noche-elev text-fg">
                      <Icon name="hash" className="h-5 w-5" grosor={2.4} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-fg">#{t.tag}</span>
                      <span className="block text-sm text-fg-muted">{t.videos}</span>
                    </span>
                    <Icon name="chevronRight" className="h-5 w-5 shrink-0 text-fg-muted" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Resultado: tu propio perfil visto por quien te busca */}
        <section aria-label="Así te encuentra alguien que te busca" className="space-y-3">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-cian">
            <Icon name="eye" className="h-4 w-4" grosor={2.4} />
            Así te encuentra alguien que te busca
          </p>
          <ExposurePreview embebido />
        </section>
      </div>
    </div>
  );
}
