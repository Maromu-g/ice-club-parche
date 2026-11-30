import type { SVGProps } from "react";
import type { IdSeccion } from "@/lib/menu";

type P = SVGProps<SVGSVGElement>;

/** Base para íconos de línea (trazo redondeado, color del texto). */
function Linea({ children, ...props }: P) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

// ── Secciones ────────────────────────────────────────────────
/** Vaso de granizado con tapa de domo y pitillo. */
export function IconoGranizado(p: P) {
  return (
    <Linea {...p}>
      <path d="M6 10.5a6 6 0 0 1 12 0" />
      <path d="M4.8 10.5h14.4" />
      <path d="m6.3 10.5 1.4 9.7a1 1 0 0 0 1 .8h6.6a1 1 0 0 0 1-.8l1.4-9.7" />
      <path d="m12.5 10.5 2.6-8" />
      <path d="M9.5 14.5h.01M13 16.5h.01M11 18.5h.01" />
    </Linea>
  );
}

/** Vaso alto con burbujas y pitillo. */
export function IconoSoda(p: P) {
  return (
    <Linea {...p}>
      <path d="M6.5 6h11l-1.6 14.1a1 1 0 0 1-1 .9H9.1a1 1 0 0 1-1-.9L6.5 6Z" />
      <path d="m14 6 2-4" />
      <circle cx="10.5" cy="12" r=".9" />
      <circle cx="13.2" cy="15.2" r=".9" />
      <circle cx="11" cy="17.8" r=".9" />
    </Linea>
  );
}

/** Lata de cerveza. */
export function IconoPola(p: P) {
  return (
    <Linea {...p}>
      <ellipse cx="12" cy="4.8" rx="5" ry="1.8" />
      <path d="M7 4.8v14.4c0 1 2.2 1.8 5 1.8s5-.8 5-1.8V4.8" />
      <path d="M7 9.5c1.5.8 3.2 1.2 5 1.2s3.5-.4 5-1.2M7 15c1.5.8 3.2 1.2 5 1.2s3.5-.4 5-1.2" />
    </Linea>
  );
}

/** Botella recargable. */
export function IconoBotella(p: P) {
  return (
    <Linea {...p}>
      <path d="M10 2.5h4M10.5 2.5v3.3L8.4 8.7a2 2 0 0 0-.4 1.2V20a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V9.9a2 2 0 0 0-.4-1.2l-2.1-2.9V2.5" />
      <path d="M8 13h8" />
    </Linea>
  );
}

export function IconoDeSeccion({ id, ...p }: P & { id: IdSeccion }) {
  if (id === "granizados") return <IconoGranizado {...p} />;
  if (id === "sodas") return <IconoSoda {...p} />;
  return <IconoPola {...p} />;
}

// ── Interfaz ─────────────────────────────────────────────────
export function IconoMas(p: P) {
  return (
    <Linea strokeWidth={2.4} {...p}>
      <path d="M12 5v14M5 12h14" />
    </Linea>
  );
}

export function IconoMenos(p: P) {
  return (
    <Linea strokeWidth={2.4} {...p}>
      <path d="M5 12h14" />
    </Linea>
  );
}

export function IconoCerrar(p: P) {
  return (
    <Linea strokeWidth={2.2} {...p}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Linea>
  );
}

export function IconoCheck(p: P) {
  return (
    <Linea strokeWidth={2.2} {...p}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Linea>
  );
}

/** Mesa vista de lado. */
export function IconoMesa(p: P) {
  return (
    <Linea {...p}>
      <path d="M3 9.5h18" />
      <path d="M5.5 9.5 4 20M18.5 9.5 20 20M8 9.5l-.6 5h9.2l-.6-5" />
    </Linea>
  );
}

export function IconoInstagram(p: P) {
  return (
    <Linea {...p}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </Linea>
  );
}

export function IconoWhatsApp(p: P) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.05 21.5h-.01a9.5 9.5 0 0 1-4.84-1.33l-.35-.21-3.6.94.96-3.5-.23-.36a9.46 9.46 0 0 1-1.45-5.05c0-5.24 4.27-9.5 9.52-9.5 2.54 0 4.93.99 6.72 2.79a9.43 9.43 0 0 1 2.78 6.72c0 5.24-4.27 9.5-9.5 9.5Zm8.09-17.6A11.36 11.36 0 0 0 12.05.55C5.73.55.6 5.68.6 12c0 2.02.53 3.99 1.53 5.72L.5 23.5l5.92-1.55a11.4 11.4 0 0 0 5.62 1.43h.01c6.31 0 11.45-5.13 11.45-11.45 0-3.06-1.19-5.93-3.36-8.1Z" />
    </svg>
  );
}
