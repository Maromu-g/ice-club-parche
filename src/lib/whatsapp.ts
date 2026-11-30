import { negocio } from "@/datos";
import { precioCOP } from "./menu";

/** Enlace a WhatsApp con el mensaje ya escrito. */
export function enlaceWhatsApp(mensaje: string) {
  return `https://wa.me/${negocio.whatsapp.numero}?text=${encodeURIComponent(mensaje)}`;
}

/** Mensaje para preguntas (botón flotante cuando el pedido está vacío). */
export function mensajeGeneral(mesa: number | null) {
  return mesa
    ? `${negocio.whatsapp.saludo} Estoy en la *Mesa ${mesa}* y tengo una pregunta.`
    : `${negocio.whatsapp.saludo} Tengo una pregunta.`;
}

export type LineaMensaje = { nombre: string; precio: number; cantidad: number };

/**
 * Mensaje del pedido. La mesa va de primeras y en negrita para que el personal la vea de una.
 * El código (#K7Q2) sirve para encontrar el pedido en la hoja de cálculo.
 */
export function mensajePedido({
  codigo,
  mesa,
  lineas,
  nota,
}: {
  codigo: string;
  mesa: number;
  lineas: LineaMensaje[];
  nota: string;
}) {
  const total = lineas.reduce((s, l) => s + l.precio * l.cantidad, 0);
  const partes = [
    negocio.whatsapp.saludo,
    `*MESA ${mesa}* · Pedido #${codigo}`,
    "",
    ...lineas.map((l) => `• ${l.cantidad} × ${l.nombre} — ${precioCOP(l.precio * l.cantidad)}`),
    "",
    `*Total: ${precioCOP(total)}*`,
  ];
  const notaLimpia = nota.trim().replace(/\s+/g, " ");
  if (notaLimpia) partes.push(`Nota: ${notaLimpia}`);
  return partes.join("\n");
}

/** Código corto del pedido, sin letras que se confundan (sin I, O, 0, 1). */
export function nuevoCodigo() {
  const letras = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const azar = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(azar, (n) => letras[n % letras.length]).join("");
}
