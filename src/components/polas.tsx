import Image from "next/image";
import { polas } from "@/datos";
import { listaPolas, precioCOP } from "@/lib/menu";
import { ControlCantidad } from "./control-cantidad";

/** Polas: cada lata con su precio por unidad y por cubetazo (como en su arte). */
export function Polas() {
  return (
    <>
      <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-dorado/40 bg-dorado/10 px-3.5 py-1.5 text-sm text-dorado">
        {polas.nota}
      </p>
      <ul className="mt-5 grid gap-3 md:grid-cols-2">
        {listaPolas.map((p) => (
          <li key={p.id} className="flex gap-3 rounded-2xl border border-borde bg-tarjeta p-3 sm:gap-4 sm:p-4">
            {/* "Vitrina" del mismo negro del arte original: el recorte de la lata no deja un recuadro visible. */}
            <div className="relative h-28 w-18 shrink-0 self-center overflow-hidden rounded-xl bg-[#0f0f0f] shadow-[0_8px_22px_-12px_var(--dorado)] ring-1 ring-white/5">
              <Image src={p.foto} alt={p.nombre} fill sizes="72px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[1.05rem] leading-tight font-extrabold tracking-wide uppercase">{p.nombre}</h3>
              <ul className="mt-1.5 divide-y divide-borde">
                {p.opciones.map((o) => (
                  <li key={o.clave} className="flex items-center gap-2 py-1.5">
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block text-xs tracking-wider text-suave uppercase">{o.nombre}</span>
                      <span className="block font-extrabold tabular-nums">{precioCOP(o.precio)}</span>
                    </span>
                    <span className="flex w-[7.25rem] shrink-0 justify-end">
                      <ControlCantidad clave={o.clave} nombre={o.enPedido} compacto />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
