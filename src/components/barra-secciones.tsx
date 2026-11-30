"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { secciones } from "@/lib/menu";
import { IconoDeSeccion } from "./iconos";

/**
 * Pestañas fijas arriba: Granizados / Sodas / Bebidas.
 * Funcionan sin JavaScript (son enlaces a #seccion); con JavaScript además resaltan la sección que se está viendo.
 */
export function BarraSecciones() {
  const [activa, setActiva] = useState<string>(secciones[0].id);
  const barra = useRef<HTMLElement>(null);
  // Tras tocar una pestaña, ignorar el resaltado por scroll hasta que termine el desplazamiento.
  const bloqueo = useRef(0);

  useEffect(() => {
    let cuadro = 0;
    const calcular = () => {
      cuadro = 0;
      if (Date.now() < bloqueo.current) return;
      const limite = (barra.current?.offsetHeight ?? 64) + 40;
      let actual: string = secciones[0].id;
      for (const { id } of secciones) {
        const s = document.getElementById(id);
        if (s && s.getBoundingClientRect().top <= limite) actual = id;
      }
      // Al llegar al final de la página, la última sección.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        actual = secciones[secciones.length - 1].id;
      }
      setActiva(actual);
    };
    const alDesplazar = () => {
      if (!cuadro) cuadro = requestAnimationFrame(calcular);
    };
    alDesplazar();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    window.addEventListener("resize", alDesplazar);
    return () => {
      window.removeEventListener("scroll", alDesplazar);
      window.removeEventListener("resize", alDesplazar);
      cancelAnimationFrame(cuadro);
    };
  }, []);

  return (
    <nav
      ref={barra}
      aria-label="Secciones del menú"
      className="sticky top-0 z-20 border-b border-borde bg-fondo/85 backdrop-blur-md"
    >
      <ul className="mx-auto grid max-w-5xl grid-cols-3 gap-1.5 px-3 py-2 sm:gap-3 sm:px-4">
        {secciones.map((s) => {
          const esActiva = s.id === activa;
          return (
            <li key={s.id} style={{ "--c": s.color } as CSSProperties}>
              <a
                href={`#${s.id}`}
                aria-current={esActiva ? "true" : undefined}
                onClick={() => {
                  setActiva(s.id);
                  bloqueo.current = Date.now() + 900;
                }}
                className={
                  "relative flex h-12 items-center justify-center gap-1 rounded-xl border px-1 text-sm font-bold transition-colors min-[390px]:gap-1.5 min-[390px]:text-[0.95rem] sm:text-base " +
                  (esActiva
                    ? "border-(--c) bg-(--c)/12 text-(--c) shadow-[0_0_18px_-6px_var(--c),inset_0_0_12px_-6px_var(--c)]"
                    : "border-borde bg-tarjeta/60 text-suave hover:border-(--c)/50 hover:text-texto")
                }
              >
                <IconoDeSeccion id={s.id} className="size-4.5 shrink-0 min-[390px]:size-5" />
                {s.nombre}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
