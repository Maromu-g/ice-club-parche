import QRCode from "qrcode";

/**
 * Código QR dibujado como SVG (nítido a cualquier tamaño, ideal para imprimir).
 * Se genera en el servidor: al navegador no le llega la librería, solo el dibujo.
 * Negro sobre blanco y con margen ("zona silenciosa"): así lo lee cualquier cámara.
 */
export function CodigoQR({ texto, className }: { texto: string; className?: string }) {
  // Nivel de corrección "Q": sigue leyéndose aunque la tarjeta se ensucie o raye un poco.
  const qr = QRCode.create(texto, { errorCorrectionLevel: "Q" });
  const n = qr.modules.size;
  const modulos = qr.modules.data;
  const margen = 3;

  // Une los cuadritos negros seguidos de cada fila en un solo rectángulo (dibujo más liviano).
  let trazo = "";
  for (let y = 0; y < n; y++) {
    let x = 0;
    while (x < n) {
      if (!modulos[y * n + x]) {
        x++;
        continue;
      }
      const inicio = x;
      while (x < n && modulos[y * n + x]) x++;
      trazo += `M${inicio} ${y}h${x - inicio}v1h-${x - inicio}z`;
    }
  }

  const lado = n + margen * 2;
  return (
    <svg
      viewBox={`${-margen} ${-margen} ${lado} ${lado}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`Código QR que abre ${texto}`}
      className={className}
    >
      <rect x={-margen} y={-margen} width={lado} height={lado} fill="#fff" />
      <path d={trazo} fill="#000" />
    </svg>
  );
}
