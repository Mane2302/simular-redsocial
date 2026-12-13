"use client";

/**
 * Perfil de PixelGram (lo que el alumno ve de sí mismo).
 *
 * La pieza clave es la lista de datos personales: cada dato lleva un chip
 * GRANDE que dice si un desconocido lo ve (Expuesto / Amigos de amigos /
 * Protegido). Se calcula con vistaDesconocido() y cambia en vivo con la
 * Configuración. Debe leerse de un vistazo en el proyector del salón.
 *
 * Desde aquí se llega a Configuración (engrane), a "Así te ven los demás"
 * y a "Mi reporte" (el reporte SOLO se abre desde esta pantalla).
 */
import { useState } from "react";
import { Avatar } from "@/components/pixelgram/Avatar";
import { Icon, type IconName } from "@/components/ui/Icon";
import { ESTILO_TEMA, ICONO_DATO } from "@/components/ui/iconos-app";
import { vistaDesconocido, type Exposicion } from "@/lib/exposicion";
import { correoDesdeNombre, DATOS_PERFIL, formatoCorto, PUBLICACIONES, usuarioDesdeNombre } from "@/lib/perfil";
import { AJUSTE_DATOS } from "@/lib/settings-data";
import { useSimulador } from "@/lib/store";
import type { DatoId } from "@/lib/types";

/* ------------------------------------------------------------------ */
/*  Chips de exposición: color + ícono + palabra (nunca solo color)     */
/* ------------------------------------------------------------------ */

const CHIP: Record<Exposicion, { icono: IconName; texto: string; chip: string; fila: string; icoFila: string }> = {
  visible: {
    icono: "alert",
    texto: "Expuesto",
    chip: "bg-red-600 text-white",
    fila: "border-alerta bg-alerta/10",
    icoFila: "bg-alerta/20 text-red-400",
  },
  parcial: {
    icono: "users",
    texto: "Amigos de amigos",
    chip: "bg-aviso text-black",
    fila: "border-aviso bg-aviso/10",
    icoFila: "bg-aviso/20 text-aviso",
  },
  oculto: {
    icono: "lock",
    texto: "Protegido",
    chip: "bg-noche-elev text-fg-muted",
    fila: "border-transparent bg-noche-surface",
    icoFila: "bg-noche-elev text-fg-muted",
  },
};

export function PerfilView() {
  const { estado, acciones } = useSimulador();
  const [nota, setNota] = useState<string | null>(null);

  const usuario = `@${usuarioDesdeNombre(estado.alumno.nombre)}`;
  const vista = vistaDesconocido(estado.ajustes);

  const valores: Record<DatoId, string> = {
    edad: DATOS_PERFIL.edad,
    telefono: DATOS_PERFIL.telefono,
    escuela: DATOS_PERFIL.escuela,
    ciudad: DATOS_PERFIL.ciudad,
    correo: correoDesdeNombre(estado.alumno.nombre),
  };

  const ids = AJUSTE_DATOS.datos.map((d) => d.id);
  const expuestos = ids.filter((id) => vista.datos[id] === "visible").length;
  const parciales = ids.filter((id) => vista.datos[id] === "parcial").length;

  return (
    <div className="sin-barra h-full overflow-y-auto bg-noche">
      {/* Barra superior con el @usuario */}
      <header className="sticky top-0 z-10 flex h-12 items-center justify-center border-b border-noche-line bg-noche px-14">
        <h1 className="truncate text-[17px] font-extrabold tracking-tight">{usuario}</h1>
      </header>

      {/* Cabecera del perfil */}
      <section aria-label="Resumen del perfil" className="flex flex-col items-center px-4 pt-5">
        <Avatar nombre={estado.alumno.nombre || usuario} size={96} etiqueta={`Foto de perfil de ${usuario}`} />

        <p className="mt-3 flex items-center gap-1.5 text-lg font-extrabold tracking-tight">
          {usuario}
          {estado.insignia && <InsigniaVerificada />}
        </p>

        {/* Contadores */}
        <dl className="mt-4 grid w-full max-w-xs grid-cols-3 divide-x divide-noche-line text-center">
          <Contador valor={DATOS_PERFIL.siguiendo} etiqueta="Siguiendo" />
          <Contador valor={DATOS_PERFIL.seguidores} etiqueta="Seguidores" />
          <Contador valor={DATOS_PERFIL.meGusta} etiqueta="Me gusta" />
        </dl>

        {/* Editar perfil + engrane */}
        <div className="mt-5 flex w-full gap-2">
          <button
            type="button"
            onClick={() => setNota("Esta opción no está disponible en el simulador.")}
            className="min-h-[44px] flex-1 rounded-md bg-noche-elev px-4 text-[15px] font-bold text-fg hover:bg-[#2a2a2a]"
          >
            Editar perfil
          </button>
          <button
            type="button"
            onClick={() => acciones.irA("config")}
            aria-label="Abrir configuración"
            className="grid h-11 w-12 shrink-0 place-items-center rounded-md bg-noche-elev text-fg hover:bg-[#2a2a2a]"
          >
            <Icon name="settings" className="h-6 w-6" />
          </button>
        </div>
        <div role="status" aria-live="polite" className="w-full">
          {nota && (
            <p className="mt-2 flex animate-fade-in items-center gap-2 rounded-md bg-noche-surface px-3 py-2 text-sm text-fg-muted">
              <Icon name="info" className="h-4 w-4 shrink-0 text-cian" />
              {nota}
            </p>
          )}
        </div>

        {/* Accesos principales del simulador */}
        <div className="mt-2 grid w-full grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => acciones.irA("vista")}
            className="flex min-h-[52px] items-center gap-2 rounded-md bg-cian px-3 text-left text-sm font-extrabold leading-tight text-black hover:bg-[#67e8f9]"
          >
            <Icon name="eye" className="h-5 w-5 shrink-0" grosor={2.4} />
            Ver mi perfil como desconocido
          </button>
          <button
            type="button"
            onClick={() => acciones.irA("reporte")}
            className="flex min-h-[52px] items-center gap-2 rounded-md bg-noche-elev px-3 text-left text-sm font-extrabold leading-tight text-fg hover:bg-[#2a2a2a]"
          >
            <Icon name="fileText" className="h-5 w-5 shrink-0 text-cian" grosor={2.4} />
            Mi reporte
          </button>
        </div>

        {/* Biografía */}
        <p className="mt-5 max-w-xs text-center text-[15px] leading-snug text-fg">{DATOS_PERFIL.bio}</p>
      </section>

      {/* Datos personales: la señal visual más importante de la app */}
      <section aria-labelledby="titulo-datos" className="mt-6 px-4">
        <div className="flex items-end justify-between gap-2">
          <h2 id="titulo-datos" className="text-base font-extrabold tracking-tight">
            Tus datos personales
          </h2>
          <span className="text-xs font-semibold text-fg-muted">Así los ve un desconocido</span>
        </div>

        <ResumenDatos expuestos={expuestos} parciales={parciales} total={ids.length} />

        <ul className="mt-3 flex flex-col gap-2">
          {AJUSTE_DATOS.datos.map((d) => {
            const exp = vista.datos[d.id];
            const estilo = CHIP[exp];
            const enPerfil = estado.ajustes.datos[d.id];
            return (
              <li
                key={d.id}
                className={`flex items-center gap-3 rounded-md border-l-4 py-2.5 pl-2.5 pr-2 transition-colors duration-300 ${estilo.fila}`}
              >
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-md ${estilo.icoFila}`}>
                  <Icon name={ICONO_DATO[d.id]} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-wide text-fg-muted">{d.etiqueta}</p>
                  <p
                    className={[
                      "break-words text-[15px] font-bold leading-tight",
                      enPerfil ? "text-fg" : "text-fg-muted",
                    ].join(" ")}
                  >
                    {enPerfil ? valores[d.id] : "Oculto en tu perfil"}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1.5 text-[13px] font-extrabold leading-none ${estilo.chip}`}
                >
                  <Icon name={estilo.icono} className="h-4 w-4" grosor={2.6} />
                  {estilo.texto}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Aviso de etiquetas (ajuste "Etiquetas") */}
      <AvisoEtiquetas valor={estado.ajustes.etiquetas} />

      {/* Cuadrícula de videos */}
      <section aria-labelledby="titulo-videos" className="mt-6 pb-4">
        <h2
          id="titulo-videos"
          className="flex items-center justify-center gap-2 border-b border-noche-line pb-2 text-sm font-bold"
        >
          <Icon name="grid" className="h-5 w-5" />
          Videos
          <span className="sr-only">({PUBLICACIONES.length})</span>
        </h2>
        <ul className="grid grid-cols-3 gap-0.5 pt-0.5">
          {PUBLICACIONES.map((p) => {
            const tema = ESTILO_TEMA[p.tema];
            return (
              <li
                key={p.id}
                className={`relative aspect-[3/4] overflow-hidden bg-gradient-to-br ${tema.degradado}`}
              >
                <span className="sr-only">{`${tema.etiqueta}: ${p.texto}. ${formatoCorto(p.vistas)} vistas.`}</span>
                <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
                  <Icon name={tema.icono} className="h-10 w-10 text-white/85" grosor={1.6} />
                </div>
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 flex items-center gap-1 bg-gradient-to-t from-black/80 to-transparent px-1.5 pb-1 pt-4 text-xs font-bold text-fg">
                  <Icon name="play" className="h-3.5 w-3.5" relleno />
                  {formatoCorto(p.vistas)}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Piezas pequeñas                                                    */
/* ------------------------------------------------------------------ */

function Contador({ valor, etiqueta }: { valor: number; etiqueta: string }) {
  return (
    <div className="flex flex-col-reverse px-2">
      <dt className="text-[13px] font-semibold text-fg-muted">{etiqueta}</dt>
      <dd className="text-lg font-extrabold leading-tight">{formatoCorto(valor)}</dd>
    </div>
  );
}

/** Insignia "Experto en privacidad": sello cian relleno con palomita negra. */
function InsigniaVerificada() {
  return (
    <span className="relative inline-grid h-6 w-6 place-items-center">
      <Icon name="verified" relleno className="h-6 w-6 text-cian" titulo="Insignia Experto en privacidad" />
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="pointer-events-none absolute inset-0 h-6 w-6"
        fill="none"
        stroke="#000"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m8.5 12 2.5 2.5 4.5-5" />
      </svg>
    </span>
  );
}

/** Banda de resumen: cuántos datos ve un desconocido. */
function ResumenDatos({ expuestos, parciales, total }: { expuestos: number; parciales: number; total: number }) {
  if (expuestos > 0) {
    return (
      <p className="mt-2 flex items-center gap-2 rounded-md bg-red-600 px-3 py-2.5 text-[15px] font-extrabold text-white">
        <Icon name="alert" className="h-5 w-5 shrink-0" grosor={2.6} />
        {expuestos} de {total} datos expuestos a cualquier persona
      </p>
    );
  }
  if (parciales > 0) {
    return (
      <p className="mt-2 flex items-center gap-2 rounded-md bg-aviso px-3 py-2.5 text-[15px] font-extrabold text-black">
        <Icon name="users" className="h-5 w-5 shrink-0" grosor={2.6} />
        {parciales} de {total} datos los ven amigos de tus amigos
      </p>
    );
  }
  return (
    <p className="mt-2 flex items-center gap-2 rounded-md bg-seguro/15 px-3 py-2.5 text-[15px] font-extrabold text-seguro">
      <Icon name="shieldCheck" className="h-5 w-5 shrink-0" grosor={2.6} />
      Tus datos están protegidos
    </p>
  );
}

function AvisoEtiquetas({ valor }: { valor: 0 | 1 | 2 }) {
  if (valor === 2) return null;
  const automatica = valor === 0;
  return (
    <p
      className={[
        "mx-4 mt-4 flex items-start gap-2.5 rounded-md px-3 py-2.5 text-sm font-semibold leading-snug",
        automatica ? "bg-alerta/15 text-red-400" : "bg-aviso/15 text-aviso",
      ].join(" ")}
    >
      <Icon name="tag" className="mt-0.5 h-5 w-5 shrink-0" />
      {automatica
        ? "@cuenta_x te etiquetó en una foto y ya aparece en tu perfil"
        : "1 etiqueta esperando tu revisión"}
    </p>
  );
}
