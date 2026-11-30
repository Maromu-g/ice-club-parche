import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Menu } from "@/components/menu";
import { negocio } from "@/datos";

/**
 * Cada QR abre /mesa/<número>. Las mesas de src/datos.ts se dejan listas de antemano (carga rápida);
 * cualquier otro número muestra "esta mesa no existe".
 */
/**
 * A esta página se llega escaneando el QR (carga completa, ya prerenderizada para cada mesa), nunca con un
 * enlace interno del sitio; por eso no hace falta validar la "navegación instantánea" leyendo `params`.
 */
export const instant = false;

export function generateStaticParams() {
  return Array.from({ length: negocio.mesas }, (_, i) => ({ numero: String(i + 1) }));
}

/** "3" → 3. Solo números de mesa que existen (nada de "03", "3a" ni "99"). */
function mesaValida(numero: string) {
  if (!/^[1-9]\d{0,2}$/.test(numero)) return null;
  const n = Number(numero);
  return n <= negocio.mesas ? n : null;
}

export async function generateMetadata({ params }: PageProps<"/mesa/[numero]">): Promise<Metadata> {
  const mesa = mesaValida((await params).numero);
  if (mesa === null) return {};
  return {
    title: `Mesa ${mesa} · ${negocio.nombre} | Menú y pedidos`,
    // Las páginas de mesa no se muestran en Google: la principal es "/".
    robots: { index: false, follow: false },
    alternates: { canonical: "/" },
  };
}

export default async function MenuDeMesa({ params }: PageProps<"/mesa/[numero]">) {
  const mesa = mesaValida((await params).numero);
  if (mesa === null) notFound();
  return <Menu mesa={mesa} />;
}
