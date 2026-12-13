"use client";

/**
 * VERSIÓN IMPRESA DEL REPORTE (window.print() → «Guardar como PDF»).
 *
 * AppShell la monta UNA sola vez, fuera de la interfaz de pantalla (que va en
 * print:hidden), así que se puede imprimir desde cualquier pestaña.
 * Es autosuficiente: lee el store y calcula fecha, puntaje y nivel.
 * Oculta en pantalla (hidden) y visible solo al imprimir (print:block).
 * Documento limpio, sin menús, botones ni íconos: los estilos en puntos (pt)
 * están en app/print.css bajo las clases "ri-*".
 * Las respuestas vacías se imprimen como renglones para llenar a mano.
 */
import { useSimulador } from "@/lib/store";
import {
  AJUSTES_INICIALES,
  cambioDesdeInicio,
  describirValor,
  ELEMENTOS_ACTIVIDAD_4,
  nombreElemento,
} from "@/lib/settings-data";
import { fechaHoy } from "./datos-reporte";

/** Respuesta del alumno o renglones en blanco para escribir a mano. */
function Respuesta({ texto, renglones = 2 }: { texto: string | undefined; renglones?: number }) {
  if (texto && texto.trim()) return <p className="ri-respuesta">{texto.trim()}</p>;
  return (
    <div className="ri-renglones">
      {Array.from({ length: renglones }, (_, i) => (
        <span key={i} className="ri-renglon" />
      ))}
    </div>
  );
}

export function ReporteImpresion() {
  const { estado, puntaje, nivel } = useSimulador();
  const { alumno, actividad4, actividad6 } = estado;
  const fecha = fechaHoy();

  return (
    <article className="reporte-impreso hidden print:block">
      <header className="ri-encabezado">
        <h1 className="ri-titulo">Perfil Seguro — Reporte de privacidad</h1>
        <table className="ri-datos">
          <tbody>
            <tr>
              <th scope="row">Nombre:</th>
              <td>{alumno.nombre || " "}</td>
              <th scope="row">Grupo:</th>
              <td>{alumno.grupo || " "}</td>
            </tr>
            <tr>
              <th scope="row">Fecha:</th>
              <td>{fecha}</td>
              <th scope="row">Puntaje:</th>
              <td>
                {puntaje}/100 · Nivel: {nivel}
                {estado.insignia && <> · Insignia: Experto en privacidad</>}
              </td>
            </tr>
          </tbody>
        </table>
      </header>

      <section className="ri-seccion">
        <h2 className="ri-h2">Actividad 4 · ¿Cómo configuro mi privacidad?</h2>
        <table className="ri-tabla">
          <thead>
            <tr>
              <th scope="col" style={{ width: "24%" }}>
                Elemento revisado
              </th>
              <th scope="col" style={{ width: "24%" }}>
                ¿Cómo estaba configurado?
              </th>
              <th scope="col">¿Lo cambiaste? ¿Por qué?</th>
            </tr>
          </thead>
          <tbody>
            {ELEMENTOS_ACTIVIDAD_4.map((id) => {
              const cambio = cambioDesdeInicio(id, estado.ajustes);
              return (
                <tr key={id}>
                  <th scope="row">{nombreElemento(id)}</th>
                  <td>{describirValor(id, AJUSTES_INICIALES)}</td>
                  <td>
                    <p className="ri-auto">
                      {cambio ? `Sí → ahora: ${describirValor(id, estado.ajustes)}` : "No, sigue igual"}
                    </p>
                    <p className="ri-etiqueta">¿Por qué?</p>
                    <Respuesta texto={actividad4[id]} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="ri-seccion">
        <h2 className="ri-h2">Actividad 6 · ¡Configura como un experto!</h2>

        <div className="ri-bloque">
          <h3 className="ri-h3">1. ¿Qué configuración fue más fácil de encontrar y cuál más difícil?</h3>
          <Respuesta texto={actividad6.facilDificil} renglones={3} />
        </div>

        <div className="ri-bloque">
          <h3 className="ri-h3">2. ¿Qué te gustaría que mejoraran estas plataformas para protegerte mejor?</h3>
          <Respuesta texto={actividad6.mejoras} renglones={3} />
        </div>
      </section>

      <footer className="ri-pie">Simulador educativo · PixelGram es una red social ficticia</footer>
    </article>
  );
}
