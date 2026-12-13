import type { Config } from "tailwindcss";

/**
 * Tokens de diseño de Perfil Seguro.
 *
 * 1) PixelGram (tema oscuro, formato de videos verticales):
 *    noche (fondos), fg (texto), cian y magenta (acentos propios de la app),
 *    alerta (rojo), seguro (verde), aviso (ámbar).
 * 2) Documento escolar (Mi reporte e impresión, fondo blanco):
 *    ink, paper, pixel, risk, caution, safe.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        /* ---------- PixelGram (oscuro) ---------- */
        noche: {
          DEFAULT: "#000000", // fondo de la app
          surface: "#121212", // superficies (hojas, filas, tarjetas)
          elev: "#1F1F1F", // superficies elevadas (toasts, chips)
          line: "#262626", // divisores de 1 px
          marco: "#18181b", // fondo gris oscuro detrás del teléfono en escritorio
        },
        fg: {
          DEFAULT: "#FFFFFF", // texto principal
          muted: "#A1A1AA", // texto secundario (mínimo permitido sobre negro: AA)
        },
        cian: "#22D3EE", // acento 1 de PixelGram
        magenta: "#F43F5E", // acento 2 de PixelGram
        alerta: "#EF4444", // rojo: dato expuesto / riesgo
        seguro: "#22C55E", // verde: protegido
        aviso: "#F59E0B", // ámbar: exposición parcial

        /* ---------- Documento escolar (blanco) ---------- */
        ink: {
          DEFAULT: "#1a1033",
          soft: "#4a3f66",
        },
        paper: {
          DEFAULT: "#f7f5ff",
          card: "#ffffff",
          line: "#e3defa",
        },
        pixel: {
          50: "#f3efff",
          100: "#e6ddff",
          200: "#cdbcff",
          300: "#ad92ff",
          400: "#8d63ff",
          500: "#7440f5",
          600: "#5f2ad9",
          700: "#4c1fb3",
          800: "#3b188a",
          900: "#2a1263",
        },
        sky: {
          500: "#2f6bff",
          600: "#1f55e0",
        },
        risk: { bg: "#fff0f0", DEFAULT: "#c81e1e" },
        caution: { bg: "#fff7e6", DEFAULT: "#a35a00" },
        safe: { bg: "#ebfbf1", DEFAULT: "#11733b" },
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          "\"Segoe UI\"",
          "Roboto",
          "\"Helvetica Neue\"",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(26,16,51,.06), 0 4px 16px rgba(26,16,51,.06)",
      },
      keyframes: {
        /* Navegación lateral de Configuración */
        "slide-in-right": { from: { transform: "translateX(100%)" }, to: { transform: "translateX(0)" } },
        "slide-in-left": { from: { transform: "translateX(-30%)", opacity: ".4" }, to: { transform: "translateX(0)", opacity: "1" } },
        /* Hojas inferiores (bottom sheet) */
        "sheet-up": { from: { transform: "translateY(100%)" }, to: { transform: "translateY(0)" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "slide-up": {
          from: { transform: "translateY(12px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        "slide-down": {
          from: { transform: "translateY(-12px)", opacity: "0" },
          to: { transform: "translateY(0)", opacity: "1" },
        },
        /* Disco del sonido y marquesina */
        "spin-slow": { to: { transform: "rotate(360deg)" } },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        /* Fondo animado de los "videos" */
        "gradient-pan": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        pop: {
          "0%": { transform: "scale(.85)", opacity: "0" },
          "60%": { transform: "scale(1.06)", opacity: "1" },
          "100%": { transform: "scale(1)" },
        },
        "pin-drop": {
          "0%": { transform: "translateY(-12px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        pulse_ring: {
          "0%": { transform: "scale(.6)", opacity: ".7" },
          "100%": { transform: "scale(2.2)", opacity: "0" },
        },
      },
      animation: {
        "slide-in-right": "slide-in-right .2s ease-out both",
        "slide-in-left": "slide-in-left .2s ease-out both",
        "sheet-up": "sheet-up .22s ease-out both",
        "fade-in": "fade-in .2s ease-out both",
        "slide-up": "slide-up .25s ease-out both",
        "slide-down": "slide-down .25s ease-out both",
        "spin-slow": "spin-slow 6s linear infinite",
        marquee: "marquee 10s linear infinite",
        "gradient-pan": "gradient-pan 12s ease-in-out infinite",
        pop: "pop .45s cubic-bezier(.2,.9,.3,1.2) both",
        "pin-drop": "pin-drop .4s ease-out both",
        "pulse-ring": "pulse_ring 1.6s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
