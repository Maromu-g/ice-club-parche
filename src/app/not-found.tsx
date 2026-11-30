import Link from "next/link";
import { negocio } from "@/datos";

export default function NoEncontrada() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="neon-marca font-marca text-7xl">404</p>
      <h1 className="mt-4 text-2xl font-bold">Esta mesa (o página) no existe</h1>
      <p className="mt-2 max-w-sm text-suave">
        Si escaneaste un código QR, pídele ayuda al personal. Igual puedes ver el menú y elegir tu mesa al pedir.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex h-12 items-center rounded-full bg-cian px-6 font-bold text-fondo shadow-[0_8px_26px_-8px_var(--cian)]"
      >
        Ver el menú de {negocio.nombre}
      </Link>
    </main>
  );
}
