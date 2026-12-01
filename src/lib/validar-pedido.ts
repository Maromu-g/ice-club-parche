import { negocio } from "@/datos";
import { buscarOpcion } from "./menu";

/**
 * Revisa un pedido que llega del navegador antes de guardarlo en la hoja de cálculo.
 * Nunca se confía en precios ni nombres del navegador: solo se aceptan claves del menú y cantidades,
 * y todo lo demás (producto, precio, total) se toma de src/datos.ts.
 */

export const FORMATO_CODIGO = /^[A-HJ-NP-Z2-9]{4}$/;
const MAX_LINEAS = 40;
const MAX_POR_LINEA = 20;
const MAX_NOTA = 200;

export type LineaHoja = {
  producto: string;
  presentacion: string;
  cantidad: number;
  precio: number;
  subtotal: number;
};

export type PedidoHoja = {
  codigo: string;
  mesa: number;
  lineas: LineaHoja[];
  /** Un producto por línea (columna "Productos" de la hoja): "2 × Ojo del Diablo (16 oz)" y debajo "1 × Coronita (unidad)". */
  resumen: string;
  unidades: number;
  total: number;
  nota: string;
  /** Código de un pedido anterior que este reemplaza (el cliente volvió y lo cambió), o null. */
  reemplaza: string | null;
};

type Resultado = { ok: true; pedido: PedidoHoja } | { ok: false; error: string };

const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Texto libre del cliente: sin caracteres de control, espacios normales y largo máximo. */
function limpiarTexto(v: unknown, max: number) {
  if (typeof v !== "string") return "";
  return v
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function validarPedido(cuerpo: unknown): Resultado {
  if (!esObjeto(cuerpo)) return { ok: false, error: "formato" };

  const { codigo, mesa, lineas, nota, reemplaza } = cuerpo;
  if (typeof codigo !== "string" || !FORMATO_CODIGO.test(codigo)) return { ok: false, error: "codigo" };
  if (typeof mesa !== "number" || !Number.isInteger(mesa) || mesa < 1 || mesa > negocio.mesas) {
    return { ok: false, error: "mesa" };
  }
  if (!Array.isArray(lineas) || lineas.length === 0 || lineas.length > MAX_LINEAS) {
    return { ok: false, error: "lineas" };
  }

  // Juntar claves repetidas y comprobar que cada una existe en el menú.
  const cantidades = new Map<string, number>();
  for (const l of lineas) {
    if (!esObjeto(l) || typeof l.clave !== "string" || l.clave.length > 80) return { ok: false, error: "linea" };
    const n = l.cantidad;
    if (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > MAX_POR_LINEA) {
      return { ok: false, error: "cantidad" };
    }
    if (!buscarOpcion(l.clave)) return { ok: false, error: "producto" };
    cantidades.set(l.clave, Math.min((cantidades.get(l.clave) ?? 0) + n, MAX_POR_LINEA));
  }

  const lineasHoja: LineaHoja[] = [];
  const partes: string[] = [];
  for (const [clave, cantidad] of cantidades) {
    const o = buscarOpcion(clave)!;
    lineasHoja.push({
      producto: o.producto,
      presentacion: o.presentacion,
      cantidad,
      precio: o.precio,
      subtotal: o.precio * cantidad,
    });
    partes.push(`${cantidad} × ${o.enPedido}`);
  }

  let anterior: string | null = null;
  if (reemplaza !== undefined && reemplaza !== null) {
    if (typeof reemplaza !== "string" || !FORMATO_CODIGO.test(reemplaza) || reemplaza === codigo) {
      return { ok: false, error: "reemplaza" };
    }
    anterior = reemplaza;
  }

  return {
    ok: true,
    pedido: {
      codigo,
      mesa,
      lineas: lineasHoja,
      resumen: partes.join("\n"),
      unidades: lineasHoja.reduce((s, l) => s + l.cantidad, 0),
      total: lineasHoja.reduce((s, l) => s + l.subtotal, 0),
      nota: limpiarTexto(nota, MAX_NOTA),
      reemplaza: anterior,
    },
  };
}
