"use client";

import { useSyncExternalStore } from "react";
import { negocio } from "@/datos";

/**
 * Mesa del cliente durante la visita (sessionStorage: se olvida al cerrar la pestaña).
 * - Si entró por el QR de una mesa (/mesa/3), queda elegida esa mesa.
 * - Si entró sin QR, la elige al confirmar el pedido (nunca se le pregunta al abrir la página).
 */
const CLAVE = "iceclub-mesa";

let mesa: number | null = null;
let cargada = false;
const oyentes = new Set<() => void>();

export function esMesaValida(n: unknown): n is number {
  return typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= negocio.mesas;
}

function cargar() {
  if (cargada) return;
  cargada = true;
  try {
    const n = Number(sessionStorage.getItem(CLAVE));
    mesa = esMesaValida(n) ? n : null;
  } catch {
    mesa = null;
  }
}

export function elegirMesa(n: number) {
  if (!esMesaValida(n)) return;
  cargada = true;
  if (mesa === n) return;
  mesa = n;
  try {
    sessionStorage.setItem(CLAVE, String(n));
  } catch {
    /* sin almacenamiento: la mesa vale mientras la página esté abierta */
  }
  oyentes.forEach((f) => f());
}

function suscribir(f: () => void) {
  oyentes.add(f);
  return () => {
    oyentes.delete(f);
  };
}

/** Mesa elegida (o null). En el servidor siempre null. */
export function useMesa() {
  return useSyncExternalStore(
    suscribir,
    () => {
      cargar();
      return mesa;
    },
    () => null
  );
}
