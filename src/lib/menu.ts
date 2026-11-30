import { botellaRecargable, colores, granizados, polas, sodas, tamanosGranizado } from "@/datos";

/** 15000 → "$15.000" (igual que en las artes del negocio). */
export function precioCOP(valor: number) {
  return "$" + String(Math.round(valor)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/**
 * "Ojo del Diablo" → "ojo-del-diablo", "Redd's Rosé" → "redds-rose"
 * (sin tildes, apóstrofos ni espacios: sirve para enlaces y nombres de archivo).
 */
export function slug(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export type Opcion = {
  /** Clave única en el pedido, ej. "paradixe/16-oz". */
  clave: string;
  /** Texto corto en el menú: "16 oz", "Unidad", "Primera vez"… */
  nombre: string;
  /** Cómo aparece en el mensaje de WhatsApp: "Paradixe (16 oz)". */
  enPedido: string;
  /** Para la hoja de cálculo: producto y presentación por separado ("Paradixe" / "16 oz"). */
  producto: string;
  presentacion: string;
  precio: number;
};

export type GranizadoMenu = {
  id: string;
  nombre: string;
  lleva: readonly string[];
  color: string;
  foto: string;
  arte: string;
  desde: number;
  vasos: Opcion[];
  botella: Opcion[];
};

export type PolaMenu = { id: string; nombre: string; foto: string; opciones: Opcion[] };
export type SodaMenu = { color: string } & Opcion;

export const listaGranizados: GranizadoMenu[] = granizados.map((g) => {
  const id = slug(g.nombre);
  return {
    id,
    nombre: g.nombre,
    lleva: g.lleva,
    color: g.color,
    foto: `/menu/granizados/${id}.webp`,
    arte: `/menu/granizados/${id}-arte.webp`,
    desde: Math.min(...g.precios),
    vasos: tamanosGranizado.map((t, i) => ({
      clave: `${id}/${slug(t)}`,
      nombre: t,
      enPedido: `${g.nombre} (${t})`,
      producto: g.nombre,
      presentacion: t,
      precio: g.precios[i],
    })),
    botella: [
      {
        clave: `${id}/botella-primera-vez`,
        nombre: "Primera vez",
        enPedido: `${g.nombre} (botella recargable, primera vez)`,
        producto: g.nombre,
        presentacion: "Botella (primera vez)",
        precio: botellaRecargable.primeraVez,
      },
      {
        clave: `${id}/botella-recarga`,
        nombre: "Recarga",
        enPedido: `${g.nombre} (recarga de botella)`,
        producto: g.nombre,
        presentacion: "Botella (recarga)",
        precio: botellaRecargable.recarga,
      },
    ],
  };
});

export const listaSodas: SodaMenu[] = sodas.sabores.map((s) => ({
  clave: `soda/${slug(s.nombre)}`,
  nombre: `Soda de ${s.nombre.toLowerCase()}`,
  enPedido: `Soda de ${s.nombre.toLowerCase()}`,
  producto: sodas.nombre,
  presentacion: s.nombre,
  precio: sodas.precio,
  color: s.color,
}));

export const listaPolas: PolaMenu[] = polas.marcas.map((p) => {
  const id = slug(p.nombre);
  return {
    id,
    nombre: p.nombre,
    foto: `/menu/polas/${id}.webp`,
    opciones: [
      {
        clave: `${id}/unidad`,
        nombre: "Unidad",
        enPedido: `${p.nombre} (unidad)`,
        producto: p.nombre,
        presentacion: "Unidad",
        precio: p.unidad,
      },
      {
        clave: `${id}/cubetazo`,
        nombre: "Cubetazo",
        enPedido: `${p.nombre} (cubetazo)`,
        producto: p.nombre,
        presentacion: "Cubetazo",
        precio: p.cubetazo,
      },
    ],
  };
});

/** Las 3 secciones del menú (pestañas de arriba). */
export const secciones = [
  { id: "granizados", nombre: "Granizados", color: colores.cian },
  { id: "sodas", nombre: "Sodas", color: colores.rosa },
  { id: "bebidas", nombre: "Bebidas", color: colores.dorado },
] as const;

export type IdSeccion = (typeof secciones)[number]["id"];

/** Todas las opciones que se pueden pedir, por clave (si el menú cambió y ya no existe → undefined). */
const porClave = new Map<string, Opcion>(
  [
    ...listaGranizados.flatMap((g) => [...g.vasos, ...g.botella]),
    ...listaSodas,
    ...listaPolas.flatMap((p) => p.opciones),
  ].map((o) => [o.clave, o])
);

export function buscarOpcion(clave: string) {
  return porClave.get(clave);
}
