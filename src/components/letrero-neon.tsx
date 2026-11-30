import { letreroNeon } from "@/datos";

/**
 * El letrero neón del lugar ("Pórtate mal / Pásalo bien / Niégalo todo"), hecho solo con CSS:
 * letra a mano angosta, líneas rosadas y la del medio cian, sobre una placa de acrílico en la pared.
 * Va escondido entre los granizados, del mismo tamaño que una tarjeta.
 */
export function LetreroNeon() {
  const [primera, segunda, tercera] = letreroNeon.lineas;
  return (
    <figure className="letrero @container relative flex h-full min-h-52 items-center justify-center overflow-hidden rounded-2xl border border-borde">
      <div className="placa relative -rotate-6 px-[7cqw] py-[6cqw]">
        <p className="text-center font-neon text-[length:17cqw] leading-[0.92] font-bold uppercase">
          <span className="neon-rosa block">{primera}</span>
          <span className="neon-cian parpadeo block">{segunda}</span>
          <span className="neon-rosa block">{tercera}</span>
        </p>
      </div>
    </figure>
  );
}
