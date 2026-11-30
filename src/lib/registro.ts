/** Resultado de guardar el pedido en la hoja (solo se le muestra al cliente en la maqueta). */
export type EstadoRegistro = "guardando" | "guardado" | "sin-hoja" | "error";

export type DatosRegistro = {
  codigo: string;
  mesa: number;
  lineas: { clave: string; cantidad: number }[];
  nota: string;
  reemplaza: string | null;
};

/**
 * Manda el pedido a /api/pedidos (que lo guarda en Google Sheets).
 * `keepalive`: la petición termina aunque el celular cambie a WhatsApp o cierre la pestaña.
 * Si falla, el pedido igual llegó por WhatsApp: la hoja es una ayuda para las cuentas.
 */
export async function registrarPedido(datos: DatosRegistro): Promise<EstadoRegistro> {
  try {
    const r = await fetch("/api/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
      keepalive: true,
    });
    if (r.ok) return "guardado";
    return r.status === 503 ? "sin-hoja" : "error";
  } catch {
    return "error";
  }
}
