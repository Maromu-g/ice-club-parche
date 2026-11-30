/**
 * ════════════════════════════════════════════════════════════════════════
 *  TODO EL CONTENIDO DEL MENÚ ESTÁ EN ESTE ARCHIVO.
 *  Para cambiar un precio, un sabor, el WhatsApp o las mesas, solo se edita aquí.
 * ════════════════════════════════════════════════════════════════════════
 *
 * Datos REALES (tomados de las artes del negocio): nombres, ingredientes, tamaños, precios,
 * botella recargable, sodas, polas e Instagram.
 * Datos DE PRUEBA / DE EJEMPLO (maqueta): número de WhatsApp y cantidad de mesas.
 *
 * Las fotos salen de material-original/ con `npm run imagenes` y se guardan en public/menu/
 * con el nombre del producto (ej. "Mero Tote" → public/menu/granizados/mero-tote.webp).
 */
import type { Colores, Granizado, Negocio, Pola, SaborSoda } from "@/lib/tipos";

// ─────────────────────────────── NEGOCIO ───────────────────────────────
export const negocio = {
  nombre: "Ice Club",
  marca: "Parche Eterno",
  descripcion:
    "Granizados con licor, sodas frutales y polas bien frías. Arma tu pedido desde la mesa y envíalo por WhatsApp.",
  esMaqueta: true,
  whatsapp: {
    // DE PRUEBA: número del desarrollador para mostrar la maqueta. Cambiar por el del negocio.
    numero: "573125936036",
    saludo: "¡Hola Ice Club!",
  },
  // DE EJEMPLO: aún no se sabe cuántas mesas hay.
  mesas: 6,
  instagram: "iceclub_parche_eterno",
} satisfies Negocio;

// ─────────────────────────────── COLORES ───────────────────────────────
// Sacados del lugar: el letrero neón (rosa y cian) y el vaso iluminado en azul.
export const colores = {
  fondo: "#07060d",
  tarjeta: "#110f1c",
  borde: "#272240",
  texto: "#f6f4ff",
  textoSuave: "#aba5c9",
  rosa: "#ff3fa4",
  cian: "#2ee6ff",
  violeta: "#8b5cff",
  dorado: "#f2c45a",
  whatsapp: "#25d366",
} satisfies Colores;

// ────────────────────────────── GRANIZADOS ─────────────────────────────
// Todos vienen en estos 5 tamaños y en botella recargable.
export const tamanosGranizado = ["9 oz", "12 oz", "14 oz", "16 oz", "22 oz"] as const;

export const botellaRecargable = {
  primeraVez: 29000,
  recarga: 14500,
};

const CLASICO = [12000, 14000, 16000, 18000, 24000] as const;
const ESPECIAL = [13000, 15000, 17000, 19000, 25000] as const;

export const granizados: readonly Granizado[] = [
  { nombre: "Paradixe", lleva: ["Tequila", "Limón", "Lulo"], color: "#c8f43a", precios: CLASICO },
  { nombre: "Sornero", lleva: ["Coñac", "Vodka", "Mora azul"], color: "#2ed3ff", precios: CLASICO },
  { nombre: "Tamarindo", lleva: ["Tamarindo", "Vodka"], color: "#ffa62e", precios: CLASICO },
  { nombre: "Mero Tote", lleva: ["Vodka", "Tequila", "Uva"], color: "#c06bff", precios: CLASICO },
  { nombre: "Ojo del Diablo", lleva: ["Tequila", "Vodka", "Cereza", "Fresa"], color: "#ff3b4a", precios: CLASICO },
  { nombre: "Yogurcito", lleva: ["Vodka", "Fresa", "Yogurt"], color: "#ff9fd0", precios: ESPECIAL },
  { nombre: "Hibiki", lleva: ["Maracuyá", "Mango", "Whisky", "Ginebra"], color: "#ffd23a", precios: ESPECIAL },
];

/** La frase del letrero neón del lugar, escondida entre los granizados (después de este número de sabores). */
export const letreroNeon = {
  lineas: ["Pórtate mal", "Pásalo bien", "Niégalo todo"] as const,
  despuesDe: 4,
};

// ──────────────────────────────── SODAS ────────────────────────────────
export const sodas = {
  nombre: "Soda frutal",
  lema: "Refrescantes, llenas de sabor",
  precio: 18000,
  sabores: [
    { nombre: "Frutos amarillos", color: "#ffb52e" },
    { nombre: "Frutos rojos", color: "#ff4d7a" },
  ] satisfies SaborSoda[],
};

// ──────────────────────────────── POLAS ────────────────────────────────
export const polas = {
  nota: "Cada cubetazo incluye una botella de agua.",
  marcas: [
    { nombre: "Redd's Rosé", unidad: 5000, cubetazo: 50000 },
    { nombre: "Coronita", unidad: 5000, cubetazo: 50000 },
    { nombre: "Club Colombia Dorada", unidad: 4500, cubetazo: 45000 },
    { nombre: "Costeña Bacana", unidad: 4000, cubetazo: 40000 },
    { nombre: "Águila Original", unidad: 4000, cubetazo: 40000 },
  ] satisfies Pola[],
};
