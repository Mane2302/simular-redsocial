"use client";

/**
 * Pantalla "Mensajes" de PixelGram (tema oscuro).
 *
 * Bandeja:
 *  1. Hilos de "casos" (cuentas desconocidas que escribieron por un ajuste inseguro),
 *     del más nuevo al más viejo, con punto rojo si aún no se abren.
 *  2. Mensajes normales según "¿Quién puede enviarte mensajes?":
 *     0 Cualquiera        → los desconocidos llegan a la bandeja principal (marcados)
 *     1 Amigos de amigos  → quedan en "Solicitudes de mensaje"
 *     2 Solo amigos       → no llegan: solo se avisa cuántos se bloquearon
 *     Los mensajes de amigos siempre llegan.
 *
 * Al tocar un hilo se abre el chat dentro de la misma pantalla. Solo hay un h1:
 * "Mensajes" en la bandeja, o el nombre de la cuenta en el chat.
 */
import { useEffect, useRef, useState, type RefObject } from "react";
import { Avatar } from "@/components/pixelgram/Avatar";
import { Icon } from "@/components/ui/Icon";
import { casoPorId } from "@/lib/casos";
import { MENSAJES, type MensajeDirecto } from "@/lib/perfil";
import { useSimulador } from "@/lib/store";
import type { CasoActivo } from "@/lib/types";

/** Hilo abierto: un caso o un mensaje directo normal. */
type Hilo = { tipo: "caso"; caso: CasoActivo } | { tipo: "mensaje"; mensaje: MensajeDirecto };

/** Clave estable de cada hilo (sirve para regresar el foco a su fila). */
function claveHilo(h: Hilo) {
  return h.tipo === "caso" ? `caso:${h.caso.id}` : `msg:${h.mensaje.id}`;
}

/** Bloquear / reportar: solo estado local (no cambia la lógica del simulador). */
type AccionSeguridad = "bloqueada" | "reportada";

function PillDesconocida() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded bg-aviso px-1.5 py-0.5 text-[11px] font-extrabold text-black">
      <Icon name="alert" className="h-3 w-3" grosor={2.8} />
      Cuenta desconocida
    </span>
  );
}

export function MensajesView() {
  const { estado, acciones } = useSimulador();
  const [abierto, setAbierto] = useState<Hilo | null>(null);
  const [seguridad, setSeguridad] = useState<Record<string, AccionSeguridad[]>>({});
  // true al regresar de un chat: la bandeja entra deslizándose desde la izquierda.
  const [regreso, setRegreso] = useState(false);

  // Foco: al abrir un chat va a su título; al regresar, vuelve a la fila del hilo.
  const ultimaClave = useRef<string | null>(null);
  const tituloChat = useRef<HTMLHeadingElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const primerRender = useRef(true);

  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false;
      return;
    }
    if (abierto) {
      tituloChat.current?.focus({ preventScroll: true });
    } else if (ultimaClave.current) {
      const fila = lista.current?.querySelector<HTMLElement>(`[data-hilo="${ultimaClave.current}"]`);
      fila?.focus();
    }
  }, [abierto]);

  const abrir = (h: Hilo) => {
    ultimaClave.current = claveHilo(h);
    if (h.tipo === "caso") acciones.leerCaso(h.caso.id);
    setAbierto(h);
  };

  const marcar = (clave: string, accion: AccionSeguridad) =>
    setSeguridad((s) => ({ ...s, [clave]: [...(s[clave] ?? []).filter((a) => a !== accion), accion] }));

  if (abierto) {
    const clave = claveHilo(abierto);
    return (
      <Chat
        hilo={abierto}
        tituloRef={tituloChat}
        acciones={seguridad[clave] ?? []}
        onAccion={(a) => marcar(clave, a)}
        onVolver={() => {
          setRegreso(true);
          setAbierto(null);
        }}
        onConfig={() => acciones.irA("config")}
      />
    );
  }

  /* ---------------- Bandeja ---------------- */
  const modo = estado.ajustes.mensajes;
  const casos = [...estado.casosMostrados]
    .reverse()
    .map((id) => casoPorId(id))
    .filter((c): c is CasoActivo => Boolean(c));
  const amigos = MENSAJES.filter((m) => !m.desconocido);
  const desconocidos = MENSAJES.filter((m) => m.desconocido);
  // Bandeja principal: amigos siempre; desconocidos solo con "Cualquiera".
  const principales = modo === 0 ? MENSAJES : amigos;

  return (
    <div className={`flex h-full flex-col bg-noche ${regreso ? "animate-slide-in-left" : "animate-fade-in"}`}>
      <div className="flex h-14 shrink-0 items-center border-b border-noche-line px-4">
        <h1 className="text-xl font-extrabold tracking-tight outline-none">Mensajes</h1>
      </div>

      <div ref={lista} className="sin-barra min-h-0 flex-1 overflow-y-auto overscroll-contain pb-6">
        <ul aria-label="Chats">
          {casos.map((c) => {
            const noLeido = !estado.casosLeidos.includes(c.id);
            return (
              <FilaHilo
                key={c.id}
                clave={`caso:${c.id}`}
                cuenta={c.cuenta}
                vistaPrevia={c.mensajes[c.mensajes.length - 1] ?? c.titulo}
                hace="ahora"
                desconocida
                noLeido={noLeido}
                onAbrir={() => abrir({ tipo: "caso", caso: c })}
              />
            );
          })}
          {principales.map((m) => (
            <FilaHilo
              key={m.id}
              clave={`msg:${m.id}`}
              cuenta={m.usuario}
              vistaPrevia={m.texto}
              hace={m.hace}
              nota={m.desconocido ? "No sigues a esta cuenta" : undefined}
              onAbrir={() => abrir({ tipo: "mensaje", mensaje: m })}
            />
          ))}
        </ul>

        {/* Amigos de amigos: los desconocidos quedan en solicitudes */}
        {modo === 1 && desconocidos.length > 0 && (
          <section aria-labelledby="solicitudes-titulo" className="mt-4 border-t border-noche-line pt-3">
            <h2 id="solicitudes-titulo" className="flex items-center gap-2 px-4 text-base font-extrabold tracking-tight">
              <Icon name="userPlus" className="h-5 w-5 text-aviso" />
              Solicitudes de mensaje ({desconocidos.length})
            </h2>
            <p className="mt-1 px-4 text-sm text-fg-muted">
              Cuentas con amigos en común. No sabrán que viste su mensaje hasta que lo aceptes.
            </p>
            <ul className="mt-1">
              {desconocidos.map((m) => (
                <FilaHilo
                  key={m.id}
                  clave={`msg:${m.id}`}
                  cuenta={m.usuario}
                  vistaPrevia={m.texto}
                  hace={m.hace}
                  nota="Solicitud de mensaje"
                  onAbrir={() => abrir({ tipo: "mensaje", mensaje: m })}
                />
              ))}
            </ul>
          </section>
        )}

        {/* Solo amigos: los mensajes de desconocidos ni siquiera llegan */}
        {modo === 2 && desconocidos.length > 0 && (
          <p className="mx-4 mt-4 flex items-center gap-3 rounded-lg border-l-[3px] border-seguro bg-noche-surface p-3 text-sm font-semibold text-fg">
            <Icon name="lock" className="h-5 w-5 shrink-0 text-seguro" grosor={2.4} />
            {desconocidos.length} mensajes de desconocidos fueron bloqueados
          </p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Fila de la bandeja                                                  */
/* ------------------------------------------------------------------ */

function FilaHilo({
  clave,
  cuenta,
  vistaPrevia,
  hace,
  desconocida = false,
  noLeido = false,
  nota,
  onAbrir,
}: {
  clave: string;
  cuenta: string;
  vistaPrevia: string;
  hace: string;
  desconocida?: boolean;
  noLeido?: boolean;
  nota?: string;
  onAbrir: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        data-hilo={clave}
        onClick={onAbrir}
        className="flex min-h-[72px] w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-noche-surface"
      >
        <Avatar nombre={cuenta} size={52} className="shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-2">
            <span className={`truncate ${noLeido ? "font-extrabold text-fg" : "font-semibold text-fg"}`}>{cuenta}</span>
            {desconocida && <PillDesconocida />}
          </span>
          <span className={`mt-0.5 block truncate text-sm ${noLeido ? "font-semibold text-fg" : "text-fg-muted"}`}>
            {noLeido && <span className="sr-only">Sin leer. </span>}
            {vistaPrevia}
          </span>
          {nota && (
            <span className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-aviso">
              <Icon name="eyeOff" className="h-3.5 w-3.5" />
              {nota}
            </span>
          )}
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1.5 self-start pt-1">
          <span className="text-xs text-fg-muted">{hace}</span>
          {noLeido && <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-alerta" />}
        </span>
      </button>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/*  Vista de chat                                                       */
/* ------------------------------------------------------------------ */

function Chat({
  hilo,
  tituloRef,
  acciones,
  onAccion,
  onVolver,
  onConfig,
}: {
  hilo: Hilo;
  tituloRef: RefObject<HTMLHeadingElement | null>;
  acciones: AccionSeguridad[];
  onAccion: (a: AccionSeguridad) => void;
  onVolver: () => void;
  onConfig: () => void;
}) {
  const cuenta = hilo.tipo === "caso" ? hilo.caso.cuenta : hilo.mensaje.usuario;
  const desconocida = hilo.tipo === "caso" || hilo.mensaje.desconocido;
  const burbujas = hilo.tipo === "caso" ? hilo.caso.mensajes : [hilo.mensaje.texto];
  const hace = hilo.tipo === "caso" ? "Hoy" : hilo.mensaje.hace;
  const bloqueada = acciones.includes("bloqueada");
  const reportada = acciones.includes("reportada");
  const ultima = acciones[acciones.length - 1];

  const confirmacion =
    ultima === "bloqueada"
      ? `Bloqueaste a ${cuenta}. Ya no podrá escribirte ni ver tu perfil.`
      : ultima === "reportada"
        ? `Reportaste a ${cuenta}. Gracias, PixelGram revisará la cuenta.`
        : "";

  return (
    <div className="flex h-full animate-slide-in-right flex-col bg-noche">
      {/* Barra superior del chat */}
      <div className="flex min-h-14 shrink-0 items-center gap-2 border-b border-noche-line py-1 pl-1 pr-3">
        <button
          type="button"
          onClick={onVolver}
          aria-label="Volver a Mensajes"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-md text-fg hover:bg-noche-elev"
        >
          <Icon name="chevronLeft" className="h-7 w-7" grosor={2.4} />
        </button>
        <Avatar nombre={cuenta} size={36} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <h1 ref={tituloRef} tabIndex={-1} className="truncate text-base font-extrabold leading-tight tracking-tight outline-none">
            <span className="sr-only">Chat con </span>
            {cuenta}
          </h1>
          {desconocida && (
            <div className="mt-0.5">
              <PillDesconocida />
            </div>
          )}
        </div>
      </div>

      {/* Conversación */}
      <div className="sin-barra min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
        {/* Inicio del chat: quién es la cuenta */}
        <div className="flex flex-col items-center pb-5 pt-2 text-center">
          <Avatar nombre={cuenta} size={72} />
          <p className="mt-2 font-extrabold tracking-tight">{cuenta}</p>
          <p className="text-sm text-fg-muted">
            {desconocida ? "No sigues a esta cuenta" : "Se siguen mutuamente"}
          </p>
        </div>

        <p className="mb-3 text-center text-xs font-semibold text-fg-muted">{hace}</p>

        <ul aria-label={`Mensajes de ${cuenta}`} className="space-y-2">
          {burbujas.map((b, i) => (
            <li key={i} className="flex items-end gap-2">
              <span className={i === burbujas.length - 1 ? "" : "invisible"} aria-hidden="true">
                <Avatar nombre={cuenta} size={28} />
              </span>
              <p className="max-w-[78%] rounded-lg rounded-bl-sm bg-noche-line px-3 py-2 text-[15px] leading-snug text-fg">{b}</p>
            </li>
          ))}
        </ul>

        {/* Nota del sistema: por qué pasó esto */}
        {desconocida && (
          <section aria-labelledby="nota-sistema" className="mt-6 rounded-lg border-l-[3px] border-cian bg-noche-surface p-4">
            <h2 id="nota-sistema" className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-cian">
              <Icon name="info" className="h-4 w-4" grosor={2.4} />
              Por qué te llegó este mensaje
            </h2>
            {hilo.tipo === "caso" ? (
              <>
                <p className="mt-2 text-[15px] leading-snug text-fg">{hilo.caso.explicacion}</p>
                <p className="mt-2 text-sm font-semibold leading-snug text-fg-muted">{hilo.caso.pista}</p>
              </>
            ) : (
              <p className="mt-2 text-[15px] leading-snug text-fg">
                Esta cuenta no te sigue y tú no la sigues. Tú decides quién puede escribirte en Configuración.
              </p>
            )}
            <button
              type="button"
              onClick={onConfig}
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-md bg-cian px-4 text-sm font-extrabold text-black transition-colors hover:bg-white"
            >
              <Icon name="settings" className="h-4 w-4" grosor={2.4} />
              Abrir Configuración
            </button>
          </section>
        )}
      </div>

      {/* Barra de respuesta (desactivada a propósito) */}
      <div className="shrink-0 border-t border-noche-line bg-noche px-3 pb-3 pt-2">
        {desconocida ? (
          <>
            <p className="flex items-center gap-2 text-sm font-semibold text-aviso">
              <Icon name="shieldAlert" className="h-4 w-4 shrink-0" grosor={2.4} />
              Mejor no respondas a cuentas que no conoces
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onAccion("bloqueada")}
                disabled={bloqueada}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-alerta px-3 text-sm font-extrabold text-black transition-colors hover:bg-white disabled:bg-noche-elev disabled:text-fg-muted"
              >
                <Icon name="ban" className="h-4 w-4" grosor={2.6} />
                {bloqueada ? "Bloqueada" : "Bloquear"}
              </button>
              <button
                type="button"
                onClick={() => onAccion("reportada")}
                disabled={reportada}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-noche-elev px-3 text-sm font-extrabold text-fg transition-colors hover:bg-noche-line disabled:text-fg-muted"
              >
                <Icon name="alert" className="h-4 w-4" grosor={2.6} />
                {reportada ? "Reportada" : "Reportar"}
              </button>
            </div>
          </>
        ) : null}
        {/* Confirmación local de bloquear / reportar */}
        <p role="status" className={confirmacion ? "mt-2 flex items-center gap-1.5 text-sm font-semibold text-seguro" : "sr-only"}>
          {confirmacion && <Icon name="checkCircle" className="h-4 w-4 shrink-0" grosor={2.4} />}
          {confirmacion}
        </p>
        <label className={desconocida ? "mt-2 block" : "block"}>
          <span className="sr-only">Escribe un mensaje (desactivado en el simulador)</span>
          <input
            type="text"
            disabled
            placeholder={desconocida ? "No puedes responder desde aquí" : "En este simulador no se envían mensajes"}
            className="h-11 w-full cursor-not-allowed rounded-md bg-noche-surface px-3 text-sm text-fg-muted placeholder:text-fg-muted"
          />
        </label>
      </div>
    </div>
  );
}
