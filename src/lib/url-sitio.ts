import { headers } from "next/headers";
import { networkInterfaces } from "node:os";

/**
 * Dirección base del sitio para los códigos QR (sin "/" al final).
 * 1. Si existe la variable SITIO_URL (ej. https://ice-club.vercel.app), se usa esa.
 * 2. Si no, la dirección con la que se abrió la página (en Vercel ya es la pública).
 * 3. Si se abrió como "localhost" en el PC, se cambia por la IP de la red WiFi: así el QR
 *    funciona al escanearlo con un celular conectado a la misma red (solo para probar).
 */
export async function urlDelSitio() {
  const fija = process.env.SITIO_URL?.trim();
  if (fija) return fija.replace(/\/+$/, "");

  const h = await headers();
  let host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3003";
  const proto = h.get("x-forwarded-proto") ?? (esLocal(host) || /^\d/.test(host) ? "http" : "https");

  if (esLocal(host)) {
    const ip = ipDeLaRed();
    if (ip) host = host.replace(/^(localhost|127\.0\.0\.1|\[::1\])/, ip);
  }
  return `${proto}://${host}`;
}

function esLocal(host: string) {
  return /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
}

function ipDeLaRed() {
  const ips = Object.values(networkInterfaces())
    .flat()
    .filter((r) => r && r.family === "IPv4" && !r.internal)
    .map((r) => r!.address);
  // Preferir las direcciones típicas de un WiFi de casa o negocio.
  return ips.find((ip) => ip.startsWith("192.168.")) ?? ips[0] ?? null;
}
