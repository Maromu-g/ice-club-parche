import type { CSSProperties, ReactNode } from "react";
import { negocio } from "@/datos";
import { secciones, type IdSeccion } from "@/lib/menu";
import { BarraSecciones } from "./barra-secciones";
import { Encabezado } from "./encabezado";
import { Granizados } from "./granizados";
import { IconoDeSeccion } from "./iconos";
import { LetreroNeon } from "./letrero-neon";
import { Pedido } from "./pedido";
import { PiePagina } from "./pie-pagina";
import { Polas } from "./polas";
import { Sodas } from "./sodas";

/** La página completa del menú. `mesa` viene del QR (/mesa/3) o es null si se abrió sin QR. */
export function Menu({ mesa }: { mesa: number | null }) {
  return (
    <>
      {negocio.esMaqueta && (
        <p className="border-b border-violeta/30 bg-violeta/12 px-4 py-1.5 text-center text-xs text-suave">
          Maqueta de demostración · los pedidos llegan a un WhatsApp de prueba
        </p>
      )}
      <Encabezado mesa={mesa} />
      <BarraSecciones />

      <main id="menu">
        <Seccion id="granizados" nota="Elige tu sabor y luego el tamaño: de 9 a 22 oz o en botella recargable.">
          <Granizados letrero={<LetreroNeon />} />
        </Seccion>
        <Seccion id="sodas" nota="Dos sabores, mismo precio.">
          <Sodas />
        </Seccion>
        <Seccion id="bebidas" nota="Polas por unidad o en cubetazo.">
          <Polas />
        </Seccion>
      </main>

      <PiePagina />
      <Pedido mesaDelQR={mesa} />
    </>
  );
}

function Seccion({ id, nota, children }: { id: IdSeccion; nota: string; children: ReactNode }) {
  const { nombre, color } = secciones.find((s) => s.id === id)!;
  return (
    <section
      id={id}
      aria-labelledby={`t-${id}`}
      className="mx-auto max-w-5xl px-4 pt-10 sm:pt-14"
      style={{ "--c": color } as CSSProperties}
    >
      <div className="flex items-center gap-3">
        <IconoDeSeccion id={id} className="size-9 text-(--c) drop-shadow-[0_0_8px_var(--c)]" />
        <h2 id={`t-${id}`} className="neon-titulo font-marca text-4xl sm:text-5xl">
          {nombre}
        </h2>
      </div>
      <div className="linea-neon mt-2 w-28" />
      <p className="mt-3 text-suave">{nota}</p>
      {children}
    </section>
  );
}
