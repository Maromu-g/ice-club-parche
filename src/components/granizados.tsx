"use client";

import Image from "next/image";
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { letreroNeon } from "@/datos";
import { listaGranizados, precioCOP, type GranizadoMenu, type Opcion } from "@/lib/menu";
import { unidadesDe, usePedido } from "@/lib/pedido";
import { ControlCantidad } from "./control-cantidad";
import { IconoBotella, IconoCerrar, IconoGranizado, IconoMas } from "./iconos";

const conColor = (color: string) => ({ "--c": color }) as CSSProperties;

/** Tamaño de la foto en la tarjeta (se reutiliza en la ventana para que salga del caché). */
const TAMANOS_TARJETA = "(min-width: 1024px) 240px, (min-width: 640px) 31vw, 46vw";

/**
 * Cuadrícula de granizados (con el letrero neón escondido entre ellos).
 * Al tocar un sabor se abre una ventana con su arte y todos los tamaños para agregar al pedido.
 */
export function Granizados({ letrero }: { letrero: ReactNode }) {
  const pedido = usePedido();
  const [elegido, setElegido] = useState<GranizadoMenu | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const tituloId = useId();

  const abrir = (g: GranizadoMenu) => {
    setElegido(g);
    dialogo.current?.showModal();
  };
  const cerrar = () => dialogo.current?.close();

  const tarjetas = listaGranizados.map((g) => (
    <li key={g.id} style={conColor(g.color)}>
      <TarjetaGranizado granizado={g} unidades={unidadesDe(pedido, g.id)} alAbrir={() => abrir(g)} />
    </li>
  ));
  tarjetas.splice(letreroNeon.despuesDe, 0, <li key="letrero">{letrero}</li>);

  const unidadesElegido = elegido ? unidadesDe(pedido, elegido.id) : 0;

  return (
    <>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{tarjetas}</ul>

      <dialog
        ref={dialogo}
        aria-labelledby={tituloId}
        className="hoja"
        onClick={(e) => {
          if (e.target === e.currentTarget) cerrar(); // clic en el fondo oscuro
        }}
      >
        {elegido && (
          <div key={elegido.id} className="flex max-h-[90dvh] flex-col" style={conColor(elegido.color)}>
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <div className="relative aspect-[960/799] max-h-[38dvh] w-full overflow-hidden bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--c)_25%,transparent),transparent)]">
                {/* Mientras llega el arte se ve el vaso de la tarjeta (ya está cargado: mismo archivo y tamaño). */}
                <Image src={elegido.foto} alt="" fill sizes={TAMANOS_TARJETA} className="object-contain" />
                <Image
                  src={elegido.arte}
                  alt={`Arte del granizado ${elegido.nombre}`}
                  fill
                  loading="eager"
                  sizes="(min-width: 640px) 480px, 100vw"
                  className="object-cover object-[50%_35%]"
                />
                <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-tarjeta to-transparent" />
                <button
                  type="button"
                  onClick={cerrar}
                  aria-label="Cerrar"
                  className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-fondo/75 text-texto backdrop-blur transition-colors hover:bg-fondo"
                >
                  <IconoCerrar className="size-5" />
                </button>
              </div>

              <div className="px-5 pb-4">
                <h2 id={tituloId} className="neon-titulo font-marca text-[2rem] leading-tight">
                  {elegido.nombre}
                </h2>
                <p className="mt-0.5 text-sm text-suave">{elegido.lleva.join(" · ")}</p>

                <h3 className="mt-5 text-xs font-semibold tracking-[0.2em] text-suave uppercase">Elige el tamaño</h3>
                <ul className="mt-1 divide-y divide-borde">
                  {elegido.vasos.map((o) => (
                    <FilaOpcion
                      key={o.clave}
                      opcion={o}
                      icono={
                        <IconoGranizado
                          className="text-(--c)"
                          style={{ width: 28, height: 14 + (parseInt(o.nombre) - 9) * 1.15 }}
                        />
                      }
                    />
                  ))}
                </ul>

                <h3 className="mt-5 text-xs font-semibold tracking-[0.2em] text-suave uppercase">Botella recargable</h3>
                <ul className="mt-1 divide-y divide-borde">
                  {elegido.botella.map((o) => (
                    <FilaOpcion
                      key={o.clave}
                      opcion={o}
                      icono={<IconoBotella className="text-(--c)" style={{ width: 28, height: 26 }} />}
                    />
                  ))}
                </ul>
              </div>
            </div>

            <div className="border-t border-borde px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={cerrar}
                className="h-12 w-full rounded-full bg-(--c) font-bold text-fondo shadow-[0_8px_26px_-8px_var(--c)] transition-transform active:scale-[0.98]"
              >
                {unidadesElegido > 0
                  ? `Listo · ${unidadesElegido} ${elegido.nombre} en tu pedido`
                  : "Volver al menú"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}

function TarjetaGranizado({
  granizado: g,
  unidades,
  alAbrir,
}: {
  granizado: GranizadoMenu;
  unidades: number;
  alAbrir: () => void;
}) {
  return (
    <button
      type="button"
      onClick={alAbrir}
      aria-label={`${g.nombre}: ${g.lleva.join(", ")}. Desde ${precioCOP(g.desde)}. Elegir tamaño${
        unidades ? `. ${unidades} en tu pedido` : ""
      }`}
      className="tarjeta-neon group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-borde bg-tarjeta text-left"
    >
      <span className="relative block aspect-square overflow-hidden">
        <Image
          src={g.foto}
          alt=""
          fill
          sizes={TAMANOS_TARJETA}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-tarjeta to-transparent" />
        {unidades > 0 && (
          <span className="absolute top-2 right-2 rounded-full bg-(--c) px-2.5 py-1 text-xs font-bold text-fondo shadow-[0_0_14px_var(--c)]">
            {unidades} en tu pedido
          </span>
        )}
      </span>

      <span className="-mt-3 flex flex-1 flex-col px-3 pb-3">
        <span className="neon-titulo relative font-marca text-[1.35rem] leading-[1.15] sm:text-2xl">{g.nombre}</span>
        <span className="mt-1 text-xs leading-snug text-suave sm:text-[0.8rem]">{g.lleva.join(" · ")}</span>
        <span className="mt-auto flex items-end justify-between gap-2 pt-3">
          <span className="leading-none">
            <span className="block text-[0.65rem] tracking-wider text-suave uppercase">desde</span>
            <span className="text-lg font-extrabold tabular-nums">{precioCOP(g.desde)}</span>
          </span>
          <span className="flex size-10 items-center justify-center rounded-full bg-(--c) text-fondo shadow-[0_0_16px_-3px_var(--c)] transition-transform group-hover:scale-110">
            <IconoMas className="size-5" />
          </span>
        </span>
      </span>
    </button>
  );
}

function FilaOpcion({ opcion, icono }: { opcion: Opcion; icono: ReactNode }) {
  return (
    <li className="flex min-h-16 items-center gap-3 py-2">
      <span className="flex w-8 shrink-0 items-end justify-center">{icono}</span>
      <span className="min-w-0 flex-1 leading-tight sm:flex sm:items-baseline sm:justify-between sm:gap-3">
        <span className="block font-semibold">{opcion.nombre}</span>
        <span className="block font-extrabold text-(--c) tabular-nums">{precioCOP(opcion.precio)}</span>
      </span>
      {/* Ancho fijo: el precio no se corre cuando el "+" se convierte en [ − 1 + ]. */}
      <span className="flex w-[7.25rem] shrink-0 justify-end">
        <ControlCantidad clave={opcion.clave} nombre={opcion.enPedido} compacto />
      </span>
    </li>
  );
}
