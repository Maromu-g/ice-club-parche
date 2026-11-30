import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Amatic_SC, Outfit, Permanent_Marker } from "next/font/google";
import { colores, negocio } from "@/datos";
import "./globals.css";

// Outfit: textos y precios (moderna y muy legible). Permanent Marker: títulos a brocha, como las artes.
// Amatic SC: solo para el letrero neón (letra a mano angosta, parecida a la del letrero del lugar).
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"] });
const marker = Permanent_Marker({ variable: "--font-marker", weight: "400", subsets: ["latin"] });
const amatic = Amatic_SC({ variable: "--font-amatic", weight: "700", subsets: ["latin"], preload: false });

export const metadata: Metadata = {
  title: `${negocio.nombre} · ${negocio.marca} | Menú de granizados y pedidos por WhatsApp`,
  description: negocio.descripcion,
  applicationName: negocio.nombre,
  // Mientras sea maqueta, que Google no la muestre.
  robots: negocio.esMaqueta ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = {
  themeColor: colores.fondo,
  colorScheme: "dark",
};

/** Paleta de src/datos.ts → variables CSS (las usa globals.css). */
const paleta = {
  "--fondo": colores.fondo,
  "--tarjeta": colores.tarjeta,
  "--borde": colores.borde,
  "--texto": colores.texto,
  "--texto-suave": colores.textoSuave,
  "--rosa": colores.rosa,
  "--cian": colores.cian,
  "--violeta": colores.violeta,
  "--dorado": colores.dorado,
  "--whatsapp": colores.whatsapp,
} as CSSProperties;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-CO"
      style={paleta}
      className={`${outfit.variable} ${marker.variable} ${amatic.variable} antialiased`}
    >
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
