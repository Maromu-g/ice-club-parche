import Image from "next/image";
import type { CSSProperties } from "react";
import { sodas } from "@/datos";
import { listaSodas, precioCOP } from "@/lib/menu";
import { ControlCantidad } from "./control-cantidad";

/** Las sodas van juntas, como en su arte: una tarjeta grande con los dos sabores. */
export function Sodas() {
  return (
    <div className="mt-5 grid overflow-hidden rounded-3xl border border-borde bg-tarjeta md:grid-cols-[1.1fr_1fr]">
      <div className="relative">
        <Image
          src="/menu/sodas.webp"
          alt={`Sodas frutales: ${sodas.lema.toLowerCase()}. Soda de frutos amarillos y soda de frutos rojos.`}
          width={960}
          height={1001}
          sizes="(min-width: 1024px) 540px, (min-width: 768px) 50vw, 100vw"
          className="h-full max-h-[30rem] w-full object-cover object-top md:max-h-none"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-tarjeta to-transparent md:hidden" />
      </div>

      <div className="flex flex-col justify-center gap-4 p-5 sm:p-7">
        <div>
          {/* El arte ya dice "Refrescantes, llenas de sabor": aquí va la indicación para pedir. */}
          <p className="neon-titulo font-marca text-3xl" style={{ "--c": "var(--rosa)" } as CSSProperties}>
            Elige tu sabor
          </p>
          <p className="mt-2 text-suave">
            Cualquiera de las dos a{" "}
            <span className="text-xl font-extrabold text-texto tabular-nums">{precioCOP(sodas.precio)}</span>
          </p>
        </div>

        <ul className="grid gap-3">
          {listaSodas.map((s) => (
            <li
              key={s.clave}
              style={{ "--c": s.color } as CSSProperties}
              className="flex items-center gap-3 rounded-2xl border border-borde bg-fondo/60 p-3 pl-4"
            >
              <span className="size-3 shrink-0 rounded-full bg-(--c) shadow-[0_0_12px_var(--c)]" aria-hidden="true" />
              <span className="min-w-0 flex-1 leading-tight font-semibold">{s.nombre}</span>
              <ControlCantidad clave={s.clave} nombre={s.enPedido} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
