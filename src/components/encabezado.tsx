import Image from "next/image";
import { negocio } from "@/datos";
import logo from "@/assets/logo.png";
import { IconoMesa } from "./iconos";

/**
 * Portada corta: el menú tiene que verse apenas se abre la página (la gente ya está en la mesa).
 * Fondo: foto del lugar (vaso iluminado en azul) con luces de neón rosa y cian.
 */
export function Encabezado({ mesa }: { mesa: number | null }) {
  return (
    <header className="relative isolate overflow-hidden">
      {/* Foto del lugar a la derecha, fundida con el fondo */}
      <div className="foto-portada absolute inset-y-0 right-0 -z-10 w-full sm:w-3/5">
        <Image
          src="/menu/lugar-vaso-neon.webp"
          alt=""
          fill
          priority
          sizes="(min-width: 640px) 60vw, 100vw"
          className="object-cover object-[60%_45%] opacity-55 sm:opacity-75"
        />
      </div>
      <div className="luces-portada absolute inset-0 -z-10" />

      <div className="mx-auto max-w-5xl px-4 pt-5 pb-7 sm:pt-8 sm:pb-12">
        <div className="flex items-center justify-between gap-3">
          <Image
            src={logo}
            alt={`Logo de ${negocio.marca}`}
            width={52}
            height={52}
            priority
            className="size-13 rounded-full shadow-[0_0_24px_-4px_var(--cian)] ring-1 ring-white/15"
          />
          {mesa !== null && (
            <p className="inline-flex items-center gap-2 rounded-full border border-cian/60 bg-fondo/70 px-3.5 py-1.5 text-sm font-semibold text-cian shadow-[0_0_18px_-6px_var(--cian)] backdrop-blur">
              <IconoMesa className="size-4.5" />
              Estás en la Mesa {mesa}
            </p>
          )}
        </div>

        <h1 className="mt-6 sm:mt-10">
          <span className="block text-xs font-semibold tracking-[0.45em] text-texto/80 uppercase sm:text-sm">
            {negocio.marca}
          </span>
          <span className="neon-marca mt-1 block font-marca text-[3.6rem] leading-none sm:text-7xl">
            {negocio.nombre}
          </span>
        </h1>
        <p className="mt-3 max-w-md text-[1.05rem] leading-snug text-texto/90">
          Granizados con licor, sodas frutales y polas bien frías.
        </p>
        <p className="mt-1 max-w-md text-[0.95rem] text-suave">
          Arma tu pedido aquí y envíalo por WhatsApp
          {mesa !== null ? ` desde la Mesa ${mesa}.` : " desde tu mesa."}
        </p>
      </div>
    </header>
  );
}
