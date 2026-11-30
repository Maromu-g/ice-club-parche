/**
 * Prepara las imágenes del sitio a partir del material original (material-original/, no se sube a GitHub).
 *
 *   npm run imagenes
 *
 * - public/menu/granizados/<id>.webp       → vaso recortado del arte (tarjeta del menú).
 * - public/menu/granizados/<id>-arte.webp  → parte de arriba del arte (título + vaso), para la ventana de tamaños.
 * - public/menu/sodas.webp                 → arte de las sodas sin el precio.
 * - public/menu/polas/<id>.webp            → cada lata separada del arte de "Polas".
 * - public/menu/lugar-vaso-neon.webp       → foto del lugar para la portada (sin la interfaz de Instagram).
 * - src/assets/logo.png                    → logo "P" en círculo con fondo transparente.
 * - src/app/icon.png / apple-icon.png      → íconos del navegador y del celular.
 *
 * Las coordenadas [x, y, ancho, alto] están medidas sobre las imágenes originales de WhatsApp.
 * Si el negocio manda artes nuevas, basta con cambiar el archivo y ajustar su recorte aquí.
 */
import sharp from "sharp";
import { existsSync, mkdirSync } from "node:fs";

const ORIGEN = "material-original/WhatsApp Image 2026-11-29 at ";
const archivo = (nombre) => `${ORIGEN}${nombre}.jpeg`;

const GRANIZADOS = {
  // id: [archivo, x, y, lado del cuadrado]
  paradixe: ["4.30.09 PM", 245, 310, 650],
  sornero: ["4.30.09 PM (1)", 245, 314, 650],
  tamarindo: ["4.30.10 PM", 245, 315, 650],
  "mero-tote": ["4.30.10 PM (1)", 245, 316, 650],
  "ojo-del-diablo": ["4.30.10 PM (2)", 270, 380, 590],
  yogurcito: ["4.30.10 PM (3)", 245, 305, 650],
  hibiki: ["4.30.10 PM (5)", 245, 314, 650],
};
/** Alto del "arte" (desde arriba hasta antes de los ingredientes y precios). */
const ALTO_ARTE = 962;

const POLAS = {
  // id: [x, y, ancho, alto] dentro del arte de polas
  "redds-rose": [115, 378, 140, 208],
  coronita: [115, 594, 140, 200],
  "club-colombia-dorada": [115, 795, 140, 170],
  "costena-bacana": [115, 965, 140, 180],
  "aguila-original": [115, 1140, 140, 205],
};

const faltan = [...Object.values(GRANIZADOS).map(([f]) => f), "4.30.10 PM (4)", "4.30.10 PM (6)", "4.30.08 PM", "4.40.57 PM"]
  .map(archivo)
  .filter((f) => !existsSync(f));
if (faltan.length) {
  console.error("Faltan imágenes en material-original/:\n" + faltan.join("\n"));
  process.exit(1);
}

for (const d of ["public/menu/granizados", "public/menu/polas", "src/assets", "src/app"]) mkdirSync(d, { recursive: true });

const webp = { quality: 80, effort: 6 };

// ── Granizados: vaso (tarjeta) + arte (ventana de tamaños) ──────────────
for (const [id, [f, x, y, lado]] of Object.entries(GRANIZADOS)) {
  await sharp(archivo(f))
    .extract({ left: x, top: y, width: lado, height: lado })
    .resize(600, 600)
    .webp(webp)
    .toFile(`public/menu/granizados/${id}.webp`);
  await sharp(archivo(f))
    .extract({ left: 0, top: 0, width: 1156, height: ALTO_ARTE })
    .resize(960)
    .webp(webp)
    .toFile(`public/menu/granizados/${id}-arte.webp`);
}

// ── Sodas: el arte completo sin la franja del precio ────────────────────
await sharp(archivo("4.30.10 PM (6)"))
  .extract({ left: 0, top: 120, width: 1156, height: 1205 })
  .resize(960)
  .webp(webp)
  .toFile("public/menu/sodas.webp");

// ── Polas: cada lata por separado ────────────────────────────────────────
for (const [id, [x, y, w, h]] of Object.entries(POLAS)) {
  await sharp(archivo("4.30.10 PM (4)"))
    .extract({ left: x, top: y, width: w, height: h })
    .webp({ ...webp, quality: 85 })
    .toFile(`public/menu/polas/${id}.webp`);
}

// ── Foto del lugar (historia de Instagram): solo la foto, sin sticker ni barras ──
await sharp(archivo("4.30.08 PM"))
  .extract({ left: 0, top: 585, width: 736, height: 775 })
  .webp({ ...webp, quality: 75 })
  .toFile("public/menu/lugar-vaso-neon.webp");

// ── Logo "P": círculo con fondo transparente ─────────────────────────────
const LADO_LOGO = 512;
const circulo = Buffer.from(
  `<svg width="${LADO_LOGO}" height="${LADO_LOGO}"><circle cx="${LADO_LOGO / 2}" cy="${LADO_LOGO / 2}" r="${LADO_LOGO / 2 - 4}" fill="#fff"/></svg>`
);
const logo = await sharp(archivo("4.40.57 PM"))
  .extract({ left: 0, top: 2, width: 757, height: 757 })
  .resize(LADO_LOGO, LADO_LOGO)
  .composite([{ input: circulo, blend: "dest-in" }])
  .png()
  .toBuffer();

await sharp(logo).resize(256).png({ compressionLevel: 9 }).toFile("src/assets/logo.png");
await sharp(logo).resize(64).png({ compressionLevel: 9 }).toFile("src/app/icon.png");
// En iPhone el ícono no admite transparencia: fondo del sitio detrás del círculo.
await sharp({ create: { width: 180, height: 180, channels: 4, background: "#07060d" } })
  .composite([{ input: await sharp(logo).resize(164).png().toBuffer(), left: 8, top: 8 }])
  .png({ compressionLevel: 9 })
  .toFile("src/app/apple-icon.png");

console.log("Imágenes listas en public/menu/ y src/assets/.");
