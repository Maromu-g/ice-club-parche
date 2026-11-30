"use client";

export function BotonImprimir() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-12 items-center rounded-full bg-cian px-6 font-bold text-fondo shadow-[0_8px_26px_-8px_var(--cian)] transition-transform active:scale-[0.98]"
    >
      Imprimir tarjetas
    </button>
  );
}
