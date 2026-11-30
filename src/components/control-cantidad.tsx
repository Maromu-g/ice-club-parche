"use client";

import { agregar, cambiarCantidad, usePedido } from "@/lib/pedido";
import { IconoMas, IconoMenos } from "./iconos";

/**
 * Botón para agregar al pedido que, cuando el producto ya está, se convierte en [ − 2 + ].
 * Usa el color de neón del producto (variable CSS --c; por defecto, cian).
 * - `compacto`: solo un "+" redondo (para filas con poco espacio).
 */
export function ControlCantidad({
  clave,
  nombre,
  compacto = false,
}: {
  clave: string;
  nombre: string;
  compacto?: boolean;
}) {
  const pedido = usePedido();
  const cantidad = pedido[clave] ?? 0;

  if (cantidad === 0) {
    return (
      <button
        type="button"
        onClick={() => agregar(clave)}
        aria-label={`Agregar ${nombre} al pedido`}
        className={
          "inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full border-2 border-(--c) font-semibold text-(--c) transition-colors hover:bg-(--c) hover:text-fondo active:scale-[0.96] " +
          (compacto ? "w-11" : "px-4 text-sm")
        }
      >
        <IconoMas className="size-4" />
        {!compacto && "Agregar"}
      </button>
    );
  }

  return (
    <div className="inline-flex h-11 w-[7.25rem] shrink-0 items-center justify-between rounded-full bg-(--c) text-fondo shadow-[0_0_18px_-4px_var(--c)]">
      <button
        type="button"
        onClick={() => cambiarCantidad(clave, cantidad - 1)}
        aria-label={`Quitar una unidad de ${nombre}`}
        className="flex size-11 items-center justify-center rounded-full transition-colors hover:bg-black/10"
      >
        <IconoMenos className="size-4" />
      </button>
      <span className="text-lg font-extrabold tabular-nums">
        {cantidad}
        <span className="sr-only"> en el pedido</span>
      </span>
      <button
        type="button"
        onClick={() => agregar(clave)}
        aria-label={`Agregar una unidad más de ${nombre}`}
        className="flex size-11 items-center justify-center rounded-full transition-colors hover:bg-black/10"
      >
        <IconoMas className="size-4" />
      </button>
    </div>
  );
}
