import Image from "next/image";
import { negocio } from "@/datos";
import logo from "@/assets/logo.png";
import { IconoInstagram } from "./iconos";

export function PiePagina() {
  return (
    <footer className="mt-16 border-t border-borde">
      {/* pb grande: la barra del pedido no tapa el final de la página */}
      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 pt-10 pb-32 text-center">
        <Image src={logo} alt="" width={56} height={56} className="size-14 rounded-full ring-1 ring-white/15" />
        <p className="neon-marca mt-3 font-marca text-3xl">{negocio.nombre}</p>
        <p className="text-xs font-semibold tracking-[0.4em] text-suave uppercase">{negocio.marca}</p>

        {negocio.instagram && (
          <a
            href={`https://www.instagram.com/${negocio.instagram}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-borde px-4 text-sm font-semibold text-texto transition-colors hover:border-rosa/60 hover:text-rosa"
          >
            <IconoInstagram className="size-5" />@{negocio.instagram}
            <span className="sr-only"> (se abre en otra pestaña)</span>
          </a>
        )}

        {/* Leyendas para la venta y publicidad de bebidas alcohólicas en Colombia. */}
        <div className="mt-8 max-w-xl space-y-1 text-xs leading-relaxed text-suave">
          <p>El exceso de alcohol es perjudicial para la salud. Ley 30 de 1986.</p>
          <p>Prohíbase el expendio de bebidas embriagantes a menores de edad. Ley 124 de 1994.</p>
        </div>

        {negocio.esMaqueta && (
          <p className="mt-6 max-w-md rounded-2xl border border-dashed border-violeta/60 px-4 py-2.5 text-xs leading-relaxed text-suave">
            <strong className="text-texto">Maqueta de demostración.</strong> Los precios y productos son los del
            negocio; el número de WhatsApp es de prueba y la cantidad de mesas es de ejemplo.
          </p>
        )}
      </div>
    </footer>
  );
}
