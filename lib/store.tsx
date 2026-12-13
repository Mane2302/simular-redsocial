"use client";

/**
 * ESTADO GLOBAL DE PERFIL SEGURO
 *
 * - Todo el estado vive en React (useReducer) y se guarda en localStorage
 *   con la clave "perfil-seguro-v1". No hay backend.
 * - El reducer es puro: recibe la hora ("ahora") dentro de cada acción.
 * - Lo efímero (tarjeta de retroalimentación, caso emergente, aviso de
 *   subida de nivel) vive en useState y NO se guarda.
 *
 * Uso en componentes:
 *   const { estado, puntaje, nivel, acciones } = useSimulador();
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CASOS, casoPorId, ESPERA_CASO_MS } from "./casos";
import { calcularPuntaje, indiceNivel, MENSAJE_NIVEL, nivelDePuntaje } from "./scoring";
import { AJUSTES_INICIALES, ORDEN_AJUSTES, retroDato, retroOpcion, SECCIONES } from "./settings-data";
import { PESTANAS_VALIDAS } from "./types";
import type {
  CasoActivo,
  DatoId,
  EstadoPersistido,
  Nivel,
  OpcionIndex,
  Pestana,
  Retro,
  SeccionId,
  SettingId,
  SettingOpcionId,
  SubidaNivel,
} from "./types";

export const CLAVE_STORAGE = "perfil-seguro-v1";

/** Tiempo mínimo entre un caso emergente y el siguiente. */
const SEPARACION_CASOS_MS = 45_000;

/** Estado de un alumno nuevo: todo inseguro, sin respuestas. */
export function estadoInicial(): EstadoPersistido {
  return {
    version: 1,
    alumno: { nombre: "", grupo: "" },
    iniciadoEn: null,
    vista: "inicio",
    pestana: "feed",
    ajustes: { ...AJUSTES_INICIALES, datos: { ...AJUSTES_INICIALES.datos } },
    ultimoCambio: {},
    navegacion: { seccion: "raiz", clics: 0 },
    descubrimiento: {},
    casosMostrados: [],
    casosLeidos: [],
    insignia: false,
    actividad4: {},
    actividad6: { justificaciones: {}, facilDificil: "", mejoras: "" },
  };
}

/* ------------------------------------------------------------------ */
/*  Reducer                                                            */
/* ------------------------------------------------------------------ */

type Accion =
  | { tipo: "cargar"; estado: EstadoPersistido }
  | { tipo: "alumno"; nombre: string; grupo: string }
  | { tipo: "entrar"; ahora: number }
  | { tipo: "pestana"; pestana: Pestana }
  | { tipo: "navegar"; seccion: SeccionId; ahora: number }
  | { tipo: "contarClic" }
  | { tipo: "opcion"; id: SettingOpcionId; valor: OpcionIndex; ahora: number }
  | { tipo: "dato"; dato: DatoId; visible: boolean; ahora: number }
  | { tipo: "actividad4"; id: SettingId; texto: string }
  | { tipo: "justificacion"; id: SettingId; texto: string }
  | { tipo: "facilDificil"; texto: string }
  | { tipo: "mejoras"; texto: string }
  | { tipo: "casoMostrado"; id: string }
  | { tipo: "leerCaso"; id: string }
  | { tipo: "reiniciar" };

/**
 * Registra la PRIMERA vez que el alumno llega a la pantalla de cada ajuste,
 * con el número de clics que llevaba dentro de Configuración.
 * Esto alimenta la pregunta de la Actividad 6: "¿cuál fue más fácil y cuál más difícil de encontrar?".
 */
function registrarDescubrimientos(
  estado: EstadoPersistido,
  seccion: SeccionId,
  clics: number,
  ahora: number,
): EstadoPersistido["descubrimiento"] {
  const nuevo = { ...estado.descubrimiento };
  for (const id of SECCIONES[seccion].ajustes) {
    if (!nuevo[id]) nuevo[id] = { clics, en: ahora };
  }
  return nuevo;
}

/** Tras cualquier cambio de ajuste: si el puntaje llega a 100 se gana la insignia (y no se pierde). */
function conInsignia(estado: EstadoPersistido): EstadoPersistido {
  if (estado.insignia) return estado;
  return calcularPuntaje(estado.ajustes) === 100 ? { ...estado, insignia: true } : estado;
}

function reducer(estado: EstadoPersistido, accion: Accion): EstadoPersistido {
  switch (accion.tipo) {
    case "cargar":
      return accion.estado;

    case "alumno":
      return { ...estado, alumno: { nombre: accion.nombre, grupo: accion.grupo } };

    case "entrar":
      return {
        ...estado,
        vista: "app",
        pestana: "feed",
        iniciadoEn: estado.iniciadoEn ?? accion.ahora,
      };

    case "pestana": {
      // Al ABRIR Configuración (desde otra pestaña) se vuelve a la raíz del menú
      // y el contador de clics empieza de cero, como al abrir el menú en una app real.
      const abriendoConfig = accion.pestana === "config" && estado.pestana !== "config";
      return {
        ...estado,
        pestana: accion.pestana,
        navegacion: abriendoConfig ? { seccion: "raiz", clics: 0 } : estado.navegacion,
      };
    }

    case "navegar": {
      // Cada clic dentro del menú cuenta (también los de "atrás": perderse cuesta clics).
      const clics = estado.navegacion.clics + 1;
      return {
        ...estado,
        navegacion: { seccion: accion.seccion, clics },
        descubrimiento: registrarDescubrimientos(estado, accion.seccion, clics, accion.ahora),
      };
    }

    case "contarClic":
      // Clic en una opción "distractora" del menú (no lleva a ningún ajuste de privacidad).
      return { ...estado, navegacion: { ...estado.navegacion, clics: estado.navegacion.clics + 1 } };

    case "opcion": {
      if (estado.ajustes[accion.id] === accion.valor) return estado;
      return conInsignia({
        ...estado,
        ajustes: { ...estado.ajustes, [accion.id]: accion.valor },
        ultimoCambio: { ...estado.ultimoCambio, [accion.id]: accion.ahora },
      });
    }

    case "dato": {
      if (estado.ajustes.datos[accion.dato] === accion.visible) return estado;
      return conInsignia({
        ...estado,
        ajustes: {
          ...estado.ajustes,
          datos: { ...estado.ajustes.datos, [accion.dato]: accion.visible },
        },
        ultimoCambio: { ...estado.ultimoCambio, datos: accion.ahora },
      });
    }

    case "actividad4":
      return { ...estado, actividad4: { ...estado.actividad4, [accion.id]: accion.texto } };

    case "justificacion":
      return {
        ...estado,
        actividad6: {
          ...estado.actividad6,
          justificaciones: { ...estado.actividad6.justificaciones, [accion.id]: accion.texto },
        },
      };

    case "facilDificil":
      return { ...estado, actividad6: { ...estado.actividad6, facilDificil: accion.texto } };

    case "mejoras":
      return { ...estado, actividad6: { ...estado.actividad6, mejoras: accion.texto } };

    case "casoMostrado":
      if (estado.casosMostrados.includes(accion.id)) return estado;
      return { ...estado, casosMostrados: [...estado.casosMostrados, accion.id] };

    case "leerCaso":
      if (estado.casosLeidos.includes(accion.id)) return estado;
      return { ...estado, casosLeidos: [...estado.casosLeidos, accion.id] };

    case "reiniciar":
      return estadoInicial();
  }
}

/* ------------------------------------------------------------------ */
/*  Persistencia                                                       */
/* ------------------------------------------------------------------ */

/* Validadores: cualquier valor raro en localStorage se reemplaza por el valor por defecto. */
const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const esOpcion = (v: unknown): v is OpcionIndex => v === 0 || v === 1 || v === 2;
const esTexto = (v: unknown): v is string => typeof v === "string";
const listaDeTextos = (v: unknown): string[] => (Array.isArray(v) ? v.filter(esTexto) : []);
const esSettingId = (k: string): k is SettingId => (ORDEN_AJUSTES as string[]).includes(k);

/** Copia solo las entradas válidas de un objeto indexado por SettingId. */
function porAjuste<T>(v: unknown, valido: (x: unknown) => x is T): Partial<Record<SettingId, T>> {
  const out: Partial<Record<SettingId, T>> = {};
  if (!esObjeto(v)) return out;
  for (const [k, x] of Object.entries(v)) if (esSettingId(k) && valido(x)) out[k] = x;
  return out;
}

/**
 * Lee localStorage y VALIDA campo por campo (tolera datos viejos, incompletos o editados a mano).
 * Así un valor corrupto nunca deja la app en blanco en una computadora compartida.
 */
function leerGuardado(): EstadoPersistido | null {
  try {
    const crudo = window.localStorage.getItem(CLAVE_STORAGE);
    if (!crudo) return null;
    const g: unknown = JSON.parse(crudo);
    if (!esObjeto(g) || g.version !== 1) return null;
    const base = estadoInicial();

    const alumno = esObjeto(g.alumno) ? g.alumno : {};
    const aj = esObjeto(g.ajustes) ? g.ajustes : {};
    const datosG = esObjeto(aj.datos) ? aj.datos : {};
    const opcion = (k: keyof typeof base.ajustes) => (esOpcion(aj[k]) ? (aj[k] as OpcionIndex) : (base.ajustes[k] as OpcionIndex));
    const dato = (k: DatoId) => (typeof datosG[k] === "boolean" ? (datosG[k] as boolean) : base.ajustes.datos[k]);
    const nav = esObjeto(g.navegacion) ? g.navegacion : {};
    const a6 = esObjeto(g.actividad6) ? g.actividad6 : {};
    const esNumero = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
    const esDescubrimiento = (x: unknown): x is { clics: number; en: number } =>
      esObjeto(x) && esNumero(x.clics) && esNumero(x.en);

    return {
      version: 1,
      alumno: {
        nombre: esTexto(alumno.nombre) ? alumno.nombre : "",
        grupo: esTexto(alumno.grupo) ? alumno.grupo : "",
      },
      iniciadoEn: esNumero(g.iniciadoEn) ? g.iniciadoEn : null,
      vista: g.vista === "app" ? "app" : "inicio",
      pestana: (PESTANAS_VALIDAS as unknown[]).includes(g.pestana) ? (g.pestana as Pestana) : base.pestana,
      ajustes: {
        perfil: opcion("perfil"),
        publicaciones: opcion("publicaciones"),
        mensajes: opcion("mensajes"),
        ubicacion: opcion("ubicacion"),
        camara: opcion("camara"),
        comentarios: opcion("comentarios"),
        etiquetas: opcion("etiquetas"),
        datos: {
          edad: dato("edad"),
          telefono: dato("telefono"),
          escuela: dato("escuela"),
          ciudad: dato("ciudad"),
          correo: dato("correo"),
        },
      },
      ultimoCambio: porAjuste(g.ultimoCambio, esNumero),
      navegacion: {
        seccion: esTexto(nav.seccion) && nav.seccion in SECCIONES ? (nav.seccion as SeccionId) : "raiz",
        clics: esNumero(nav.clics) ? nav.clics : 0,
      },
      descubrimiento: porAjuste(g.descubrimiento, esDescubrimiento),
      casosMostrados: listaDeTextos(g.casosMostrados),
      casosLeidos: listaDeTextos(g.casosLeidos),
      insignia: g.insignia === true,
      actividad4: porAjuste(g.actividad4, esTexto),
      actividad6: {
        justificaciones: porAjuste(a6.justificaciones, esTexto),
        facilDificil: esTexto(a6.facilDificil) ? a6.facilDificil : "",
        mejoras: esTexto(a6.mejoras) ? a6.mejoras : "",
      },
    };
  } catch {
    return null;
  }
}

function guardar(estado: EstadoPersistido) {
  try {
    window.localStorage.setItem(CLAVE_STORAGE, JSON.stringify(estado));
  } catch {
    // Modo incógnito o almacenamiento lleno: la app sigue funcionando sin guardar.
  }
}

/* ------------------------------------------------------------------ */
/*  Contexto                                                           */
/* ------------------------------------------------------------------ */

export interface Acciones {
  setAlumno: (nombre: string, grupo: string) => void;
  entrar: () => void;
  irA: (pestana: Pestana) => void;
  /** Navegar dentro del menú de Configuración (cuenta 1 clic) */
  navegar: (seccion: SeccionId) => void;
  /** Suma 1 clic sin cambiar de pantalla (opciones distractoras del menú) */
  contarClic: () => void;
  setOpcion: (id: SettingOpcionId, valor: OpcionIndex) => void;
  setDato: (dato: DatoId, visible: boolean) => void;
  setActividad4: (id: SettingId, texto: string) => void;
  setJustificacion: (id: SettingId, texto: string) => void;
  setFacilDificil: (texto: string) => void;
  setMejoras: (texto: string) => void;
  /** Marca como leído el chat de un caso (quita el badge rojo de Mensajes) */
  leerCaso: (id: string) => void;
  /** Borra todo (la confirmación la pide la UI antes de llamar) */
  reiniciar: () => void;
  cerrarRetro: () => void;
  cerrarCaso: () => void;
  cerrarSubida: () => void;
}

export interface SimuladorCtx {
  estado: EstadoPersistido;
  /** false durante el primer render (aún no se lee localStorage) */
  hidratado: boolean;
  puntaje: number;
  nivel: Nivel;
  retro: Retro | null;
  caso: CasoActivo | null;
  subida: SubidaNivel | null;
  acciones: Acciones;
}

const Contexto = createContext<SimuladorCtx | null>(null);

let subidaSeq = 0;

export function SimuladorProvider({ children }: { children: ReactNode }) {
  const [estado, dispatch] = useReducer(reducer, undefined, estadoInicial);
  const [hidratado, setHidratado] = useState(false);
  const [retro, setRetro] = useState<Retro | null>(null);
  const [caso, setCaso] = useState<CasoActivo | null>(null);
  const [subida, setSubida] = useState<SubidaNivel | null>(null);

  // Referencia al estado más reciente para las acciones (evita cierres obsoletos).
  const estadoRef = useRef(estado);
  useEffect(() => {
    estadoRef.current = estado;
  }, [estado]);

  // 1) Cargar lo guardado al montar (solo en el navegador).
  useEffect(() => {
    const guardado = leerGuardado();
    if (guardado) {
      estadoRef.current = guardado;
      dispatch({ tipo: "cargar", estado: guardado });
    }
    setHidratado(true);
  }, []);

  // 2) Guardar cada cambio (después de hidratar, para no pisar lo guardado).
  useEffect(() => {
    if (hidratado) guardar(estado);
  }, [estado, hidratado]);

  // Momento en que se disparó el último caso: deja aire entre uno y otro (no llegan los 3 juntos).
  const ultimoCasoEn = useRef(0);

  // 3) Casos emergentes: revisa cada 2 s si algún ajuste lleva más de 30 s inseguro.
  useEffect(() => {
    if (!hidratado || estado.vista !== "app" || caso) return;
    const revisar = () => {
      const e = estadoRef.current;
      if (e.iniciadoEn === null) return;
      // No interrumpir mientras el alumno escribe su reporte.
      if (e.pestana === "reporte") return;
      const ahora = Date.now();
      if (ahora - ultimoCasoEn.current < SEPARACION_CASOS_MS) return;
      for (const c of CASOS) {
        if (e.casosMostrados.includes(c.id) || !c.inseguro(e.ajustes)) continue;
        // El reloj corre desde que entró a la app o desde el último cambio de los ajustes involucrados.
        const desde = Math.max(e.iniciadoEn, ...c.dependeDe.map((id) => e.ultimoCambio[id] ?? 0));
        if (ahora - desde >= ESPERA_CASO_MS) {
          const publico = casoPorId(c.id);
          if (!publico) continue;
          ultimoCasoEn.current = ahora;
          setCaso(publico);
          dispatch({ tipo: "casoMostrado", id: c.id });
          return;
        }
      }
    };
    const t = window.setInterval(revisar, 2000);
    return () => window.clearInterval(t);
  }, [hidratado, estado.vista, caso]);

  /** Compara el nivel antes/después de un cambio y lanza el aviso si subió. */
  const avisarSubida = useCallback((antes: number, despues: number, yaTeniaInsignia: boolean) => {
    const nAntes = nivelDePuntaje(antes);
    const nDespues = nivelDePuntaje(despues);
    if (despues === 100 && !yaTeniaInsignia) {
      subidaSeq += 1;
      setSubida({
        id: subidaSeq,
        nivel: "Blindado",
        mensaje: "¡Desbloqueaste la insignia «Experto en privacidad»!",
        insignia: true,
      });
    } else if (indiceNivel(nDespues) > indiceNivel(nAntes)) {
      subidaSeq += 1;
      setSubida({ id: subidaSeq, nivel: nDespues, mensaje: MENSAJE_NIVEL[nDespues] });
    }
  }, []);

  const acciones = useMemo<Acciones>(
    () => ({
      setAlumno: (nombre, grupo) => dispatch({ tipo: "alumno", nombre, grupo }),
      entrar: () => dispatch({ tipo: "entrar", ahora: Date.now() }),
      irA: (pestana) => dispatch({ tipo: "pestana", pestana }),
      navegar: (seccion) => dispatch({ tipo: "navegar", seccion, ahora: Date.now() }),
      contarClic: () => dispatch({ tipo: "contarClic" }),
      setOpcion: (id, valor) => {
        const e = estadoRef.current;
        if (e.ajustes[id] === valor) return;
        const antes = calcularPuntaje(e.ajustes);
        const despues = calcularPuntaje({ ...e.ajustes, [id]: valor });
        dispatch({ tipo: "opcion", id, valor, ahora: Date.now() });
        setRetro(retroOpcion(id, valor));
        avisarSubida(antes, despues, e.insignia);
      },
      setDato: (dato, visible) => {
        const e = estadoRef.current;
        if (e.ajustes.datos[dato] === visible) return;
        const antes = calcularPuntaje(e.ajustes);
        const despues = calcularPuntaje({ ...e.ajustes, datos: { ...e.ajustes.datos, [dato]: visible } });
        dispatch({ tipo: "dato", dato, visible, ahora: Date.now() });
        setRetro(retroDato(dato, visible));
        avisarSubida(antes, despues, e.insignia);
      },
      setActividad4: (id, texto) => dispatch({ tipo: "actividad4", id, texto }),
      setJustificacion: (id, texto) => dispatch({ tipo: "justificacion", id, texto }),
      setFacilDificil: (texto) => dispatch({ tipo: "facilDificil", texto }),
      setMejoras: (texto) => dispatch({ tipo: "mejoras", texto }),
      leerCaso: (id) => dispatch({ tipo: "leerCaso", id }),
      reiniciar: () => {
        try {
          window.localStorage.removeItem(CLAVE_STORAGE);
        } catch {
          /* sin acceso a localStorage */
        }
        setRetro(null);
        setCaso(null);
        setSubida(null);
        dispatch({ tipo: "reiniciar" });
      },
      cerrarRetro: () => setRetro(null),
      cerrarCaso: () => setCaso(null),
      cerrarSubida: () => setSubida(null),
    }),
    [avisarSubida],
  );

  const puntaje = calcularPuntaje(estado.ajustes);
  const valor: SimuladorCtx = {
    estado,
    hidratado,
    puntaje,
    nivel: nivelDePuntaje(puntaje),
    retro,
    caso,
    subida,
    acciones,
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSimulador(): SimuladorCtx {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("useSimulador debe usarse dentro de <SimuladorProvider>");
  return ctx;
}
