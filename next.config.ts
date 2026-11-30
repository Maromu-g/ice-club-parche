import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

/**
 * IPs de este PC en la red local (ej. 192.168.18.154). En desarrollo, Next solo atiende a "localhost";
 * con esto también se puede abrir la maqueta desde un celular conectado al mismo WiFi
 * (http://<IP>:3003). Se calcula al arrancar, así que sigue funcionando si el router cambia la IP.
 */
const ipsLocales = Object.values(networkInterfaces())
  .flat()
  .filter((r) => r && r.family === "IPv4" && !r.internal)
  .map((r) => r!.address);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  allowedDevOrigins: ipsLocales,
  // Oculta el botón "N" de Next en desarrollo (tapaba la barra del pedido). Los errores se siguen mostrando.
  devIndicators: false,
  images: {
    // Next convierte las imágenes a AVIF/WebP automáticamente según el navegador.
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
