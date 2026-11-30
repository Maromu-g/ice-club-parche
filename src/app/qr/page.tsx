import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import logo from "@/assets/logo.png";
import { BotonImprimir } from "@/components/boton-imprimir";
import { CodigoQR } from "@/components/codigo-qr";
import { negocio } from "@/datos";
import { urlDelSitio } from "@/lib/url-sitio";

/**
 * /qr — Tarjetas con el código QR de cada mesa, listas para imprimir en una hoja A4 y recortar.
 * No aparece en el menú ni en Google: es una herramienta para el negocio.
 */
export const metadata: Metadata = {
  title: `QR de las mesas · ${negocio.nombre}`,
  robots: { index: false, follow: false },
};

const MESAS = Array.from({ length: negocio.mesas }, (_, i) => i + 1);

export default function PaginaQR() {
  return (
    <main className="qr-pagina mx-auto max-w-5xl px-4 py-8">
      <div className="no-imprimir mb-8">
        <h1 className="neon-titulo font-marca text-4xl">QR de las mesas</h1>
        <p className="mt-3 max-w-2xl text-suave">
          Cada código abre el menú con su número de mesa, y ese número sale en el mensaje de WhatsApp. Imprime esta
          página en una hoja A4 (caben {Math.min(6, negocio.mesas)} tarjetas por hoja) y recorta por la línea punteada.
        </p>
        <Suspense fallback={null}>
          <AvisoDireccion />
        </Suspense>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <BotonImprimir />
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-suave">
            <input id="ahorro-tinta" type="checkbox" className="size-5 accent-cian" />
            Fondo blanco (gasta menos tinta)
          </label>
        </div>
      </div>

      <Suspense fallback={<p className="text-suave">Generando códigos…</p>}>
        <Tarjetas />
      </Suspense>
    </main>
  );
}

async function AvisoDireccion() {
  const base = await urlDelSitio();
  const esPrueba = base.startsWith("http://");
  return (
    <p
      className={
        "mt-4 max-w-2xl rounded-2xl border border-dashed px-4 py-3 text-sm " +
        (esPrueba ? "border-rosa/60 text-texto" : "border-borde text-suave")
      }
    >
      Los códigos apuntan a <strong className="break-all text-cian">{base}</strong>.
      {esPrueba && (
        <>
          {" "}
          Esta dirección es de <strong>prueba</strong>: solo funciona con un celular conectado al mismo WiFi que este
          PC. Cuando el sitio esté publicado, imprime los definitivos desde la dirección pública.
        </>
      )}
    </p>
  );
}

async function Tarjetas() {
  const base = await urlDelSitio();
  return (
    <div className="hoja-qr grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
      {MESAS.map((n) => {
        const url = `${base}/mesa/${n}`;
        return (
          <article key={n} className="tarjeta-qr">
            <div className="flex items-center gap-2.5">
              <Image src={logo} alt="" width={40} height={40} className="size-10 rounded-full" />
              <div className="text-left leading-none">
                <p className="neon-marca qr-marca font-marca text-[1.7rem]">{negocio.nombre}</p>
                <p className="qr-suave mt-1 text-[0.6rem] font-semibold tracking-[0.35em] uppercase">
                  {negocio.marca}
                </p>
              </div>
            </div>

            <p className="qr-mesa mt-3 font-extrabold tracking-[0.3em] uppercase">
              Mesa <span className="qr-numero font-marca">{n}</span>
            </p>

            <CodigoQR texto={url} className="mt-2 w-[58%] max-w-56 rounded-lg" />

            <p className="mt-3 text-sm leading-snug font-semibold">
              Escanea, arma tu pedido
              <br />y envíalo por WhatsApp
            </p>
            <p className="qr-suave mt-1.5 text-[0.65rem] break-all">{url.replace(/^https?:\/\//, "")}</p>
          </article>
        );
      })}
    </div>
  );
}
