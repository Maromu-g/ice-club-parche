"use client";

import { useEffect, useId, useRef, useState } from "react";
import { negocio } from "@/datos";
import { elegirMesa, useMesa } from "@/lib/mesa";
import { precioCOP } from "@/lib/menu";
import { lineasDe, resumen, usePedido, vaciar } from "@/lib/pedido";
import { registrarPedido, type EstadoRegistro } from "@/lib/registro";
import { enlaceWhatsApp, mensajeGeneral, mensajePedido, nuevoCodigo } from "@/lib/whatsapp";
import { ControlCantidad } from "./control-cantidad";
import { IconoCerrar, IconoCheck, IconoGranizado, IconoWhatsApp } from "./iconos";

const MESAS = Array.from({ length: negocio.mesas }, (_, i) => i + 1);

type Enviado = { codigo: string; mesa: number; enlace: string };

/**
 * - Sin productos: botón flotante de WhatsApp (para preguntas).
 * - Con productos: barra inferior "Ver pedido · total" que abre el resumen.
 * - La mesa se pide AL CONFIRMAR (si llegó por el QR ya viene elegida) y va de primeras en el mensaje.
 */
export function Pedido({ mesaDelQR }: { mesaDelQR: number | null }) {
  const pedido = usePedido();
  const lineas = lineasDe(pedido);
  const { cantidad, total } = resumen(lineas);
  const mesa = useMesa();

  const dialogo = useRef<HTMLDialogElement>(null);
  const mesasRef = useRef<HTMLFieldSetElement>(null);
  const tituloId = useId();
  const notaId = useId();
  const errorMesaId = useId();
  const [nota, setNota] = useState("");
  const [faltaMesa, setFaltaMesa] = useState(false);
  const [enviado, setEnviado] = useState<Enviado | null>(null);
  const [registro, setRegistro] = useState<EstadoRegistro | null>(null);
  // Si el cliente volvió a su pedido después de enviarlo, el siguiente envío reemplaza al anterior en la hoja.
  const [anterior, setAnterior] = useState<string | null>(null);

  // Si entró por el QR de una mesa, esa queda elegida (la puede cambiar al confirmar).
  useEffect(() => {
    if (mesaDelQR) elegirMesa(mesaDelQR);
  }, [mesaDelQR]);

  const abrir = () => dialogo.current?.showModal();
  const cerrar = () => dialogo.current?.close();

  const enviar = () => {
    if (!mesa) {
      setFaltaMesa(true);
      mesasRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
      mesasRef.current?.querySelector("input")?.focus({ preventScroll: true });
      return;
    }
    const codigo = nuevoCodigo();
    const enlace = enlaceWhatsApp(
      mensajePedido({
        codigo,
        mesa,
        lineas: lineas.map((l) => ({ nombre: l.nombre, precio: l.precio, cantidad: l.cantidad })),
        nota,
      })
    );
    // Se abre dentro del clic (si no, el navegador lo bloquea como ventana emergente).
    window.open(enlace, "_blank", "noopener,noreferrer");
    setEnviado({ codigo, mesa, enlace });

    // Al mismo tiempo, guardarlo en la hoja de cálculo (sin hacer esperar al cliente).
    setRegistro("guardando");
    registrarPedido({
      codigo,
      mesa,
      lineas: lineas.map((l) => ({ clave: l.clave, cantidad: l.cantidad })),
      nota,
      reemplaza: anterior,
    }).then(setRegistro);
    setAnterior(null);
  };

  const hacerOtro = () => {
    vaciar();
    setNota("");
    setEnviado(null);
    setRegistro(null);
    setAnterior(null);
    cerrar();
  };

  const volverAlPedido = () => {
    if (enviado) setAnterior(enviado.codigo);
    setEnviado(null);
    setRegistro(null);
  };

  return (
    <>
      {/* Anuncio para lectores de pantalla cada vez que cambia el pedido */}
      <p className="sr-only" aria-live="polite">
        {cantidad > 0 ? `Pedido: ${cantidad} productos, total ${precioCOP(total)}` : ""}
      </p>

      {cantidad > 0 ? (
        <div className="fixed inset-x-0 bottom-0 z-30 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={abrir}
            className="barra-pedido mx-auto flex h-15 w-full max-w-md items-center justify-between gap-3 rounded-2xl px-4 text-fondo transition-transform active:scale-[0.98]"
          >
            <span className="flex items-center gap-2.5 font-bold">
              <span key={cantidad} className="rebote relative">
                <IconoGranizado className="size-7" />
                <span className="absolute -top-1.5 -right-2 flex size-5 items-center justify-center rounded-full bg-fondo text-[0.7rem] font-extrabold text-cian">
                  {cantidad}
                </span>
              </span>
              Ver mi pedido
            </span>
            <span className="text-xl font-extrabold tabular-nums">{precioCOP(total)}</span>
          </button>
        </div>
      ) : (
        <a
          href={enlaceWhatsApp(mensajeGeneral(mesa))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Escríbenos por WhatsApp (se abre en otra pestaña)"
          // En celular va a la izquierda: a la derecha tapaba los botones "+" de los productos.
          className="fixed bottom-4 left-4 z-30 flex items-center gap-2 rounded-full bg-whatsapp p-3.5 text-fondo shadow-[0_8px_30px_rgba(37,211,102,0.4)] transition-transform hover:scale-105 sm:right-6 sm:bottom-6 sm:left-auto"
        >
          <IconoWhatsApp className="size-7" />
          <span className="hidden pr-1 text-sm font-semibold lg:inline">¿Preguntas? Escríbenos</span>
        </a>
      )}

      <dialog
        ref={dialogo}
        aria-labelledby={tituloId}
        className="hoja"
        onClick={(e) => {
          if (e.target === e.currentTarget) cerrar(); // clic en el fondo oscuro
        }}
      >
        <div className="flex max-h-[90dvh] flex-col">
          <div className="flex items-center justify-between border-b border-borde px-5 py-3">
            <h2 id={tituloId} className="neon-titulo font-marca text-[1.7rem]">
              {enviado ? "¡Pedido listo!" : "Tu pedido"}
            </h2>
            <button
              type="button"
              onClick={cerrar}
              aria-label="Cerrar"
              className="flex size-11 items-center justify-center rounded-full text-suave transition-colors hover:bg-white/5 hover:text-texto"
            >
              <IconoCerrar className="size-5" />
            </button>
          </div>

          {enviado ? (
            <div className="overflow-y-auto px-6 py-7 text-center">
              <span className="mx-auto flex size-16 items-center justify-center rounded-full border-2 border-whatsapp text-whatsapp shadow-[0_0_24px_-4px_var(--whatsapp)]">
                <IconoCheck className="size-8" />
              </span>
              <p className="mt-4 text-lg leading-snug">
                Se abrió WhatsApp con tu pedido <strong className="text-cian">#{enviado.codigo}</strong> para la{" "}
                <strong className="text-cian">Mesa {enviado.mesa}</strong>.
              </p>
              <p className="mt-2 text-suave">Solo falta tocar «Enviar» en WhatsApp y te lo llevamos a la mesa.</p>

              <button
                type="button"
                onClick={hacerOtro}
                className="mt-6 h-12 w-full rounded-full bg-cian font-bold text-fondo shadow-[0_8px_26px_-8px_var(--cian)] transition-transform active:scale-[0.98]"
              >
                Ya lo envié · Hacer otro pedido
              </button>
              <a
                href={enviado.enlace}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 flex h-12 items-center justify-center gap-2 rounded-full border border-whatsapp/70 font-semibold text-whatsapp transition-colors hover:bg-whatsapp/10"
              >
                <IconoWhatsApp className="size-5" />
                ¿No se abrió? Abrir WhatsApp
              </a>
              <button
                type="button"
                onClick={volverAlPedido}
                className="mx-auto mt-2 block min-h-11 px-4 text-sm text-suave underline-offset-4 hover:text-texto hover:underline"
              >
                Volver a mi pedido
              </button>
              {negocio.esMaqueta && registro && <AvisoRegistro estado={registro} />}
            </div>
          ) : lineas.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-suave">Tu pedido está vacío.</p>
              <button
                type="button"
                onClick={cerrar}
                className="mt-4 h-11 rounded-full border border-cian/70 px-5 font-semibold text-cian"
              >
                Ver el menú
              </button>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-2">
                <ul className="divide-y divide-borde">
                  {lineas.map((l) => (
                    <li key={l.clave} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="leading-snug font-medium">{l.nombre}</p>
                        <p className="text-sm text-suave tabular-nums">
                          {precioCOP(l.precio)}
                          {l.cantidad > 1 && (
                            <>
                              {" "}
                              · <span className="text-cian">{precioCOP(l.precio * l.cantidad)}</span>
                            </>
                          )}
                        </p>
                      </div>
                      <ControlCantidad clave={l.clave} nombre={l.nombre} />
                    </li>
                  ))}
                </ul>

                <fieldset
                  ref={mesasRef}
                  aria-describedby={faltaMesa && !mesa ? errorMesaId : undefined}
                  className="mt-3 rounded-2xl border border-borde bg-fondo/50 p-3.5"
                >
                  {/* float + w-full: el legend queda dentro del recuadro y no encima del borde */}
                  <legend className="float-left mb-2.5 flex w-full flex-wrap items-baseline justify-between gap-x-2 text-sm font-semibold">
                    ¿En qué mesa estás?
                    {mesaDelQR !== null && mesa === mesaDelQR && (
                      <span className="text-xs font-normal text-suave">La tomamos del QR de tu mesa</span>
                    )}
                  </legend>
                  <div className="clear-both grid grid-cols-6 gap-1.5">
                    {MESAS.map((n) => (
                      <label
                        key={n}
                        className="flex h-12 cursor-pointer items-center justify-center rounded-xl border border-borde bg-tarjeta text-lg font-extrabold text-suave transition-colors hover:border-cian/60 has-[:checked]:border-cian has-[:checked]:bg-cian has-[:checked]:text-fondo has-[:checked]:shadow-[0_0_18px_-4px_var(--cian)] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-violeta"
                      >
                        <input
                          type="radio"
                          name="mesa"
                          value={n}
                          checked={mesa === n}
                          onChange={() => {
                            elegirMesa(n);
                            setFaltaMesa(false);
                          }}
                          aria-label={`Mesa ${n}`}
                          className="sr-only"
                        />
                        {n}
                      </label>
                    ))}
                  </div>
                  {faltaMesa && !mesa && (
                    <p id={errorMesaId} role="alert" className="mt-2.5 text-sm font-semibold text-rosa">
                      Elige tu mesa para poder enviar el pedido.
                    </p>
                  )}
                </fieldset>

                <label htmlFor={notaId} className="mt-4 mb-1.5 block text-sm font-medium text-suave">
                  Indicaciones (opcional)
                </label>
                <textarea
                  id={notaId}
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  rows={2}
                  maxLength={200}
                  placeholder="Ej.: uno sin gomitas"
                  className="w-full resize-none rounded-xl border border-borde bg-fondo px-3 py-2.5 text-base text-texto placeholder:text-suave/70 focus:border-cian focus:outline-none"
                />
              </div>

              <div className="border-t border-borde px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <div className="flex items-baseline justify-between">
                  <span className="text-suave">
                    Total ({cantidad} {cantidad === 1 ? "producto" : "productos"})
                  </span>
                  <span className="text-3xl font-extrabold text-cian tabular-nums">{precioCOP(total)}</span>
                </div>
                <button
                  type="button"
                  onClick={enviar}
                  className="mt-3 flex h-13 w-full items-center justify-center gap-2.5 rounded-full bg-whatsapp text-base font-bold text-fondo shadow-[0_8px_28px_-6px_rgba(37,211,102,0.55)] transition-transform active:scale-[0.98]"
                >
                  <IconoWhatsApp className="size-6" />
                  {mesa ? `Enviar pedido · Mesa ${mesa}` : "Enviar pedido por WhatsApp"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    vaciar();
                    setNota("");
                    cerrar();
                  }}
                  className="mx-auto mt-1.5 block min-h-11 px-4 text-sm text-suave underline-offset-4 hover:text-texto hover:underline"
                >
                  Vaciar pedido
                </button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}

const TEXTOS_REGISTRO: Record<EstadoRegistro, string> = {
  guardando: "Guardando en la hoja de pedidos…",
  guardado: "✓ Guardado en la hoja de pedidos (Google Sheets).",
  "sin-hoja": "La hoja de pedidos todavía no está conectada (falta configurar Google Sheets).",
  error: "No se pudo guardar en la hoja; el pedido igual sale por WhatsApp.",
};

/** Solo en la maqueta: muestra si el pedido quedó guardado en la hoja (para la demostración). */
function AvisoRegistro({ estado }: { estado: EstadoRegistro }) {
  return (
    <p
      role="status"
      className={
        "mt-4 rounded-xl border border-dashed px-3 py-2 text-xs " +
        (estado === "guardado" ? "border-whatsapp/50 text-whatsapp" : "border-violeta/50 text-suave")
      }
    >
      <span className="font-semibold">Demo · </span>
      {TEXTOS_REGISTRO[estado]}
    </p>
  );
}
