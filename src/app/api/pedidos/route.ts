import type { NextRequest } from "next/server";
import { validarPedido } from "@/lib/validar-pedido";

/**
 * POST /api/pedidos — guarda el pedido en la hoja de Google Sheets (a través del Apps Script).
 *
 * El navegador nunca habla directo con Google: la dirección del Apps Script y su clave viven solo aquí
 * (variables SHEETS_URL y SHEETS_SECRETO en .env.local o en Vercel). Así nadie puede llenar la hoja
 * con pedidos falsos ni con precios inventados (los precios se recalculan con el menú).
 *
 * Respuestas: 200 guardado · 400 pedido inválido · 403 otro sitio · 413 muy grande · 429 demasiados
 * pedidos seguidos · 502 Google no respondió bien · 503 la hoja no está configurada.
 */

const MAX_BYTES = 8_000;
const VENTANA_MS = 10 * 60_000;
const MAX_POR_IP = 30;
const MAX_IPS = 5_000;
const intentos = new Map<string, number[]>();

const responder = (estado: number, cuerpo: Record<string, unknown>) =>
  Response.json(cuerpo, { status: estado, headers: { "Cache-Control": "no-store" } });

/** Límite sencillo por IP (en memoria): frena a quien intente llenar la hoja a la fuerza. */
function demasiados(ip: string) {
  const ahora = Date.now();
  const recientes = (intentos.get(ip) ?? []).filter((t) => ahora - t < VENTANA_MS);
  if (recientes.length >= MAX_POR_IP) {
    intentos.set(ip, recientes);
    return true;
  }
  recientes.push(ahora);
  intentos.delete(ip); // reinsertar = queda de último (el más reciente)
  intentos.set(ip, recientes);
  if (intentos.size > MAX_IPS) intentos.delete(intentos.keys().next().value!);
  return false;
}

export async function POST(req: NextRequest) {
  // Solo pedidos hechos desde esta misma página (no desde otros sitios).
  const origen = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origen) {
    let hostOrigen = "";
    try {
      hostOrigen = new URL(origen).host;
    } catch {
      /* origen inválido */
    }
    if (hostOrigen !== host) return responder(403, { ok: false, error: "origen" });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (demasiados(ip)) return responder(429, { ok: false, error: "demasiados" });

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES) {
    return responder(413, { ok: false, error: "tamano" });
  }
  const texto = await req.text();
  if (texto.length > MAX_BYTES) return responder(413, { ok: false, error: "tamano" });

  let cuerpo: unknown;
  try {
    cuerpo = JSON.parse(texto);
  } catch {
    return responder(400, { ok: false, error: "json" });
  }
  const r = validarPedido(cuerpo);
  if (!r.ok) return responder(400, { ok: false, error: r.error });

  const url = process.env.SHEETS_URL;
  const secreto = process.env.SHEETS_SECRETO;
  if (!url || !secreto) return responder(503, { ok: false, error: "hoja-no-configurada" });

  try {
    // Google responde con una redirección a la respuesta del script: fetch la sigue sola.
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secreto, ...r.pedido }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    const datos: unknown = await res.json().catch(() => null);
    const ok = typeof datos === "object" && datos !== null && (datos as { ok?: unknown }).ok === true;
    if (!res.ok || !ok) {
      console.error("[pedidos] la hoja respondió con error", res.status, JSON.stringify(datos)?.slice(0, 300));
      return responder(502, { ok: false, error: "hoja" });
    }
    return responder(200, { ok: true });
  } catch (e) {
    console.error("[pedidos] no se pudo contactar la hoja:", e instanceof Error ? e.message : e);
    return responder(502, { ok: false, error: "hoja" });
  }
}
