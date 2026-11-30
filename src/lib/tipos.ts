/** Tipos del archivo de datos (src/datos.ts). No hace falta tocar este archivo para cambiar el menú. */

export type Negocio = {
  /** Nombre que se muestra en grande y con el que se saluda por WhatsApp. */
  nombre: string;
  /** Marca que acompaña al nombre (va arriba, en pequeño). */
  marca: string;
  /** Frase corta para Google y al compartir el enlace. */
  descripcion: string;
  /** true = maqueta: muestra avisos de "demostración" y le pide a Google no indexarla. */
  esMaqueta: boolean;
  whatsapp: {
    /** Código de país + número, solo dígitos. Ej.: "573001234567". */
    numero: string;
    /** Primera línea de todos los mensajes. */
    saludo: string;
  };
  /** Cantidad de mesas. Cada una tiene su QR con la dirección /mesa/1, /mesa/2… */
  mesas: number;
  /** Usuario de Instagram sin @ (o null si no tiene). */
  instagram: string | null;
};

export type Colores = {
  fondo: string;
  tarjeta: string;
  borde: string;
  texto: string;
  textoSuave: string;
  rosa: string;
  cian: string;
  violeta: string;
  dorado: string;
  whatsapp: string;
};

/** Precios de un granizado en el mismo orden que `tamanos`. */
export type PreciosGranizado = readonly [number, number, number, number, number];

export type Granizado = {
  nombre: string;
  /** Lo que lleva, como en el arte (licores y frutas). */
  lleva: readonly string[];
  /** Color de neón de la tarjeta (el del arte del granizado). */
  color: string;
  precios: PreciosGranizado;
};

export type SaborSoda = { nombre: string; color: string };

export type Pola = {
  nombre: string;
  unidad: number;
  cubetazo: number;
};
