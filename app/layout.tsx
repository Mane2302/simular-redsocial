import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./print.css";

export const metadata: Metadata = {
  title: "Perfil Seguro · Simulador de privacidad",
  description:
    "Simulador educativo para aprender a configurar la privacidad en redes sociales. Para 1° y 2° de secundaria.",
  robots: { index: false, follow: false },
  icons: {
    // Escudo dibujado en SVG (sin emojis)
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='6' fill='%23000'/%3E%3Cpath d='M12 4l6 2.3v4.6c0 3.8-2.6 6.4-6 7.1-3.4-.7-6-3.3-6-7.1V6.3z' fill='none' stroke='%2322D3EE' stroke-width='2' stroke-linejoin='round'/%3E%3Cpath d='m9.2 11.6 2 2 3.6-3.8' fill='none' stroke='%23F43F5E' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX">
      <body>{children}</body>
    </html>
  );
}
