"use client";

/**
 * PANTALLA DE INICIO DE PERFIL SEGURO (tema oscuro de PixelGram)
 *
 * Columna centrada de máx. 420 px sobre negro; en escritorio (md+) se ve
 * dentro de un marco de teléfono sobre fondo gris oscuro, igual que la app.
 * Explica en pocas líneas qué es la privacidad digital y qué hará el alumno,
 * y pide su nombre y grupo (necesarios para el reporte). Si el alumno ya
 * había entrado antes en este dispositivo, los campos aparecen prellenados.
 */
import { useId, useState, type FormEvent } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { useSimulador } from "@/lib/store";

const PASOS: { icono: IconName; color: string; titulo: string; texto: string }[] = [
  { icono: "search", color: "text-cian", titulo: "Explora", texto: "Revisa tu cuenta y descubre qué tan expuesta está." },
  { icono: "sliders", color: "text-fg", titulo: "Configura", texto: "Encuentra y corrige los 8 ajustes de privacidad." },
  { icono: "fileText", color: "text-magenta", titulo: "Reporta", texto: "Llena tu reporte y descárgalo en PDF." },
];

/** Cuadrícula de 3×3 "píxeles" que forma el logotipo (solo decorativo). */
const PIXELES = [
  "bg-cian", "bg-white", "bg-magenta",
  "bg-white", "bg-transparent", "bg-white",
  "bg-magenta", "bg-white", "bg-cian",
];

/** Clases compartidas de los campos: borde gris visible (≥3:1 sobre negro) y foco cian. */
const CLASE_CAMPO =
  "min-h-[52px] w-full rounded-xl border-2 border-zinc-500 bg-noche-surface px-4 text-lg text-fg placeholder:text-fg-muted hover:border-zinc-400 focus:border-cian";

function MarcaPixelGram() {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="grid h-11 w-11 grid-cols-3 grid-rows-3 gap-[3px] rounded-xl bg-noche-elev p-2">
        {PIXELES.map((c, i) => (
          <span key={i} className={`rounded-[2px] ${c}`} />
        ))}
      </span>
      <span className="text-2xl font-black tracking-tight text-fg">
        Pixel<span className="text-cian">Gram</span>
      </span>
      <span className="ml-auto rounded-full border border-noche-line bg-noche-surface px-3 py-1 text-xs font-semibold text-fg-muted">
        Red social ficticia
      </span>
    </div>
  );
}

export function InicioView() {
  const { estado, acciones } = useSimulador();

  // Prellenado para alumnos que regresan (AppShell solo nos muestra ya hidratados).
  const [nombre, setNombre] = useState(estado.alumno.nombre);
  const [grupo, setGrupo] = useState(estado.alumno.grupo);

  const idNombre = useId();
  const idGrupo = useId();
  const idAyuda = useId();
  const idEstado = useId();

  const listo = nombre.trim().length > 0 && grupo.trim().length > 0;
  const regresa = estado.iniciadoEn !== null && estado.alumno.nombre.trim() !== "";

  function entrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!listo) return;
    acciones.setAlumno(nombre.trim(), grupo.trim());
    acciones.entrar();
  }

  return (
    <div className="min-h-dvh bg-noche text-fg md:flex md:items-center md:justify-center md:bg-noche-marco md:p-6">
      <main
        id="contenido"
        className={[
          "relative mx-auto w-full max-w-[420px] overflow-hidden bg-noche",
          "md:h-[min(880px,calc(100dvh-3rem))] md:rounded-[2.5rem] md:border-[6px] md:border-[#27272a]",
        ].join(" ")}
      >
        {/* Brillo de fondo cian / magenta (decorativo) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(70%_60%_at_15%_0%,rgba(34,211,238,.16),transparent),radial-gradient(60%_55%_at_95%_8%,rgba(244,63,94,.14),transparent)]"
        />

        <div className="relative px-6 pb-10 pt-[max(1.75rem,env(safe-area-inset-top))] md:h-full md:overflow-y-auto md:[scrollbar-color:#3f3f46_transparent] md:[scrollbar-width:thin]">
          <MarcaPixelGram />

          {/* ---------- Presentación ---------- */}
          <section aria-labelledby="titulo-inicio" className="mt-10 animate-fade-in">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-cian">
              <Icon name="shieldCheck" className="h-4 w-4" />
              Simulador de privacidad · Tecnología
            </p>
            <h1 id="titulo-inicio" className="mt-2 text-[2.5rem] font-black leading-[1.05] tracking-tight text-fg">
              Perfil Seguro
            </h1>
            <p className="mt-4 text-[17px] leading-relaxed text-fg">
              La <strong>privacidad digital</strong> es decidir quién puede ver lo que publicas, quién puede
              escribirte y qué datos tuyos están a la vista. Vas a practicar con una cuenta de{" "}
              <strong>PixelGram</strong> muy mal configurada: tu misión es encontrar y corregir{" "}
              <strong className="text-cian">8 ajustes</strong> y después llenar tu reporte.
            </p>

            <ol className="mt-7 grid gap-2.5" aria-label="Lo que vas a hacer">
              {PASOS.map((p, i) => (
                <li key={p.titulo} className="flex items-center gap-4 rounded-2xl border border-noche-line bg-noche-surface p-3.5">
                  <span aria-hidden="true" className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-noche-elev ${p.color}`}>
                    <Icon name={p.icono} className="h-6 w-6" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-base font-bold text-fg">
                      {i + 1}. {p.titulo}
                    </span>
                    <span className="block text-[15px] leading-snug text-fg-muted">{p.texto}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {/* ---------- Formulario ---------- */}
          <section aria-labelledby="titulo-form" className="mt-9 animate-slide-up">
            <h2 id="titulo-form" className="text-xl font-black text-fg">
              {regresa ? "¡Qué bueno que regresas!" : "Antes de empezar"}
            </h2>
            <p id={idAyuda} className="mt-1 text-base text-fg-muted">
              {regresa
                ? "Revisa que tus datos sean correctos y sigue donde te quedaste."
                : "Escribe tus datos para que aparezcan en tu reporte."}
            </p>

            <form onSubmit={entrar} className="mt-5 grid gap-5" aria-describedby={idAyuda} noValidate>
              <div className="grid gap-2">
                <label htmlFor={idNombre} className="text-base font-semibold text-fg">
                  Nombre del alumno
                </label>
                <input
                  id={idNombre}
                  name="nombre"
                  type="text"
                  required
                  aria-required="true"
                  autoComplete="off"
                  autoCapitalize="words"
                  maxLength={60}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre y apellido"
                  className={CLASE_CAMPO}
                />
              </div>

              <div className="grid gap-2">
                <label htmlFor={idGrupo} className="text-base font-semibold text-fg">
                  Grupo
                </label>
                <input
                  id={idGrupo}
                  name="grupo"
                  type="text"
                  required
                  aria-required="true"
                  autoComplete="off"
                  autoCapitalize="characters"
                  maxLength={12}
                  value={grupo}
                  onChange={(e) => setGrupo(e.target.value)}
                  placeholder="1° A"
                  className={CLASE_CAMPO}
                />
              </div>

              <div className="grid gap-2">
                <button
                  type="submit"
                  disabled={!listo}
                  aria-describedby={idEstado}
                  className={[
                    "inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl px-5 text-lg font-bold transition",
                    "bg-white text-black hover:bg-zinc-200 active:scale-[.98]",
                    "disabled:cursor-not-allowed disabled:bg-noche-elev disabled:text-fg-muted disabled:active:scale-100",
                  ].join(" ")}
                >
                  Entrar a mi cuenta de PixelGram
                  <Icon name="chevronRight" className="h-5 w-5" grosor={2.5} />
                </button>
                {/* Región viva siempre presente: así el cambio de mensaje sí se anuncia */}
                <p id={idEstado} aria-live="polite" className="min-h-[1.5rem] text-center text-sm text-fg-muted">
                  {listo ? "" : "Escribe tu nombre y tu grupo para continuar."}
                </p>
              </div>
            </form>

            <p className="mt-4 flex gap-3 rounded-2xl border border-noche-line bg-noche-surface p-4 text-sm leading-snug text-fg-muted">
              <Icon name="lock" className="mt-0.5 h-5 w-5 shrink-0 text-cian" />
              <span>
                PixelGram es una red social <strong className="text-fg">ficticia</strong>: no necesitas ninguna cuenta
                real. Tus respuestas se guardan solo en este dispositivo.
              </span>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
