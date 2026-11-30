/**
 * ICE CLUB · Registro de pedidos en Google Sheets
 * ─────────────────────────────────────────────────────────────────────────────
 * Este código va DENTRO de la hoja de cálculo (Extensiones → Apps Script).
 * Recibe cada pedido que se envía desde el menú y lo anota en la hoja.
 * Instalación paso a paso: LEEME.md (en esta misma carpeta).
 *
 * Pestañas que crea solo:
 *   - Pedidos: una fila por pedido. La columna "Estado" la cambia el personal
 *              (Pendiente → Entregado → Pagado, o Cancelado).
 *   - Detalle: una fila por producto (para saber qué se vende más).
 *   - Resumen: cuentas del día, lo más pedido y ventas por mesa (fórmulas).
 */

const ZONA_HORARIA = "America/Bogota";
const ESTADOS = ["Pendiente", "Entregado", "Pagado", "Cancelado"];
const COLOR_ESTADO = { Pendiente: "#fff1b8", Entregado: "#cfe8ff", Pagado: "#c8f5d2", Cancelado: "#e6e6e6" };
const FILAS_INICIALES = 3000;
const FORMATO_PESOS = '"$"#,##0';

const PEDIDOS = {
  nombre: "Pedidos",
  columnas: ["Fecha", "Hora", "Código", "Mesa", "Productos", "Unidades", "Total", "Estado", "Nota"],
  anchos: [95, 60, 75, 55, 420, 80, 95, 110, 260],
  formatos: ["dd/mm/yyyy", "@", "@", "0", "@", "0", FORMATO_PESOS, "@", "@"],
};
const DETALLE = {
  nombre: "Detalle",
  columnas: ["Fecha", "Hora", "Código", "Mesa", "Producto", "Presentación", "Cantidad", "Precio", "Subtotal", "Estado del pedido"],
  anchos: [95, 60, 75, 55, 170, 170, 80, 95, 95, 140],
  formatos: ["dd/mm/yyyy", "@", "@", "0", "@", "@", "0", FORMATO_PESOS, FORMATO_PESOS],
};
const RESUMEN = "Resumen";

// ═════════════════════════════ Funciones para ejecutar a mano ═════════════════════════════

/** Ejecutar UNA vez desde el editor: crea las pestañas y la clave secreta (sale en el registro). */
function configurar() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  libro.setSpreadsheetTimeZone(ZONA_HORARIA);
  prepararHojas(libro);
  const props = PropertiesService.getScriptProperties();
  let secreto = props.getProperty("SECRETO");
  if (!secreto) {
    secreto = nuevaClave();
    props.setProperty("SECRETO", secreto);
  }
  Logger.log("Listo. Copia esta clave en SHEETS_SECRETO (archivo .env.local del sitio):\n\n" + secreto);
}

/** Si la clave se llegó a compartir por error: crea una nueva (hay que ponerla también en el sitio). */
function cambiarClave() {
  const secreto = nuevaClave();
  PropertiesService.getScriptProperties().setProperty("SECRETO", secreto);
  Logger.log("Clave nueva (cámbiala también en SHEETS_SECRETO del sitio):\n\n" + secreto);
}

/** Anota un pedido de prueba, como si llegara del menú. */
function probar() {
  const secreto = PropertiesService.getScriptProperties().getProperty("SECRETO");
  const respuesta = doPost({
    postData: {
      contents: JSON.stringify({
        secreto: secreto,
        codigo: "P" + Utilities.getUuid().replace(/[^A-Z0-9]/gi, "").slice(0, 3).toUpperCase(),
        mesa: 1,
        resumen: "1 × Paradixe (9 oz)",
        unidades: 1,
        total: 12000,
        nota: "Pedido de prueba desde el editor",
        reemplaza: null,
        lineas: [{ producto: "Paradixe", presentacion: "9 oz", cantidad: 1, precio: 12000, subtotal: 12000 }],
      }),
    },
  });
  Logger.log(respuesta.getContent());
}

// ═════════════════════════════ Lo que llama el sitio ═════════════════════════════

/** Recibe los pedidos del sitio (los manda /api/pedidos, nunca el navegador del cliente). */
function doPost(e) {
  let candado = null;
  try {
    const datos = JSON.parse(e.postData.contents);
    const secreto = PropertiesService.getScriptProperties().getProperty("SECRETO");
    if (!secreto || datos.secreto !== secreto) return responder({ ok: false, error: "no-autorizado" });
    if (!esPedidoValido(datos)) return responder({ ok: false, error: "pedido-invalido" });

    candado = LockService.getScriptLock();
    candado.waitLock(20000); // si llegan dos pedidos al mismo tiempo, uno espera al otro

    const libro = SpreadsheetApp.getActiveSpreadsheet();
    const hojas = prepararHojas(libro);
    const pedidos = hojas.pedidos;
    const detalle = hojas.detalle;

    // Si el mismo pedido llega dos veces (reintento), no se repite.
    if (buscarFila(pedidos, datos.codigo)) return responder({ ok: true, repetido: true });

    const ahora = new Date();
    const fecha = fechaDeHoy(ahora);
    const hora = Utilities.formatDate(ahora, ZONA_HORARIA, "HH:mm");
    const codigo = String(datos.codigo);
    const mesa = Number(datos.mesa);

    escribirFilas(pedidos, PEDIDOS, [
      [fecha, hora, codigo, mesa, texto(datos.resumen), Number(datos.unidades), Number(datos.total), "Pendiente", texto(datos.nota)],
    ]);

    const filas = datos.lineas.map(function (l) {
      return [fecha, hora, codigo, mesa, texto(l.producto), texto(l.presentacion), Number(l.cantidad), Number(l.precio), Number(l.subtotal)];
    });
    const primera = escribirFilas(detalle, DETALLE, filas);
    // "Estado del pedido": se copia solo de la pestaña Pedidos (así el Resumen descuenta los cancelados).
    detalle
      .getRange(primera, 10, filas.length, 1)
      .setFormulaR1C1('=IFERROR(VLOOKUP(RC3,Pedidos!C3:C8,6,FALSE),"")');

    if (datos.reemplaza) marcarReemplazado(pedidos, String(datos.reemplaza), codigo);
    return responder({ ok: true });
  } catch (err) {
    return responder({ ok: false, error: String(err) });
  } finally {
    if (candado) candado.releaseLock();
  }
}

/** Al abrir la dirección /exec en el navegador: confirma que está funcionando. */
function doGet() {
  return ContentService.createTextOutput("El registro de pedidos de Ice Club está activo.");
}

// ═════════════════════════════ Ayudantes ═════════════════════════════

function esPedidoValido(d) {
  return (
    d &&
    typeof d.codigo === "string" &&
    /^[A-Z0-9]{3,8}$/.test(d.codigo) &&
    Number.isInteger(d.mesa) &&
    Array.isArray(d.lineas) &&
    d.lineas.length > 0 &&
    d.lineas.length <= 40
  );
}

/** Escribe filas al final de la hoja con su formato. Devuelve el número de la primera fila escrita. */
function escribirFilas(hoja, def, filas) {
  const primera = hoja.getLastRow() + 1;
  asegurarEspacio(hoja, primera + filas.length);
  const rango = hoja.getRange(primera, 1, filas.length, def.formatos.length);
  // Primero el formato: así un código como "2E34" queda como texto y no como número.
  rango.setNumberFormats(filas.map(function () { return def.formatos; }));
  rango.setValues(filas);
  return primera;
}

/** Agrega filas ANTES de la última: así las listas y colores de la columna Estado también se extienden. */
function asegurarEspacio(hoja, filaNecesaria) {
  if (hoja.getMaxRows() < filaNecesaria) hoja.insertRowsBefore(hoja.getMaxRows(), 1000);
}

function buscarFila(hoja, codigo) {
  const ultima = hoja.getLastRow();
  if (ultima < 2) return 0;
  const celda = hoja
    .getRange(2, 3, ultima - 1, 1)
    .createTextFinder(String(codigo))
    .matchCase(true)
    .matchEntireCell(true)
    .findNext();
  return celda ? celda.getRow() : 0;
}

/** El cliente cambió su pedido: el anterior queda "Cancelado" (si nadie lo había atendido todavía). */
function marcarReemplazado(pedidos, codigoViejo, codigoNuevo) {
  const fila = buscarFila(pedidos, codigoViejo);
  if (!fila) return;
  const estado = pedidos.getRange(fila, 8);
  if (estado.getValue() !== "Pendiente") return;
  estado.setValue("Cancelado");
  const nota = pedidos.getRange(fila, 9);
  const anterior = String(nota.getValue() || "");
  nota.setValue("Reemplazado por el pedido " + codigoNuevo + (anterior ? " · " + anterior : ""));
}

/** Fecha de hoy en Colombia como número de fecha de Sheets (no depende de la zona horaria del script). */
function fechaDeHoy(ahora) {
  const partes = Utilities.formatDate(ahora, ZONA_HORARIA, "yyyy-MM-dd").split("-").map(Number);
  return (Date.UTC(partes[0], partes[1] - 1, partes[2]) - Date.UTC(1899, 11, 30)) / 86400000;
}

/** Texto del cliente: si empieza con = + - @ se le antepone ' para que Sheets no lo tome como fórmula. */
function texto(v) {
  const s = v === null || v === undefined ? "" : String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function nuevaClave() {
  return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
}

function responder(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

// ═════════════════════════════ Creación de las pestañas ═════════════════════════════

function prepararHojas(libro) {
  const pedidos = libro.getSheetByName(PEDIDOS.nombre) || crearPedidos(libro);
  const detalle = libro.getSheetByName(DETALLE.nombre) || crearHoja(libro, DETALLE);
  if (!libro.getSheetByName(RESUMEN)) crearResumen(libro);
  return { pedidos: pedidos, detalle: detalle };
}

function crearHoja(libro, def) {
  // En una hoja nueva se reutiliza la pestaña vacía que trae ("Hoja 1").
  const hojas = libro.getSheets();
  const vacia = hojas.length === 1 && hojas[0].getLastRow() === 0 && hojas[0].getLastColumn() === 0;
  const hoja = vacia ? hojas[0].setName(def.nombre) : libro.insertSheet(def.nombre);

  hoja
    .getRange(1, 1, 1, def.columnas.length)
    .setValues([def.columnas])
    .setFontWeight("bold")
    .setBackground("#1b1730")
    .setFontColor("#ffffff");
  hoja.setFrozenRows(1);
  def.anchos.forEach(function (ancho, i) {
    hoja.setColumnWidth(i + 1, ancho);
  });
  if (hoja.getMaxRows() < FILAS_INICIALES) hoja.insertRowsAfter(hoja.getMaxRows(), FILAS_INICIALES - hoja.getMaxRows());
  return hoja;
}

function crearPedidos(libro) {
  const hoja = crearHoja(libro, PEDIDOS);
  const estados = hoja.getRange(2, 8, hoja.getMaxRows() - 1, 1);
  estados.setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build()
  );
  hoja.setConditionalFormatRules(
    ESTADOS.map(function (estado) {
      return SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo(estado)
        .setBackground(COLOR_ESTADO[estado])
        .setRanges([estados])
        .build();
    })
  );
  return hoja;
}

function crearResumen(libro) {
  const hoja = libro.insertSheet(RESUMEN);
  const hoy = 'TEXT(TODAY(),"yyyy-mm-dd")';
  hoja.getRange("A1").setValue("RESUMEN DE VENTAS").setFontWeight("bold").setFontSize(14);
  hoja.getRange("A2").setFormula('="Hoy: "&TEXT(TODAY(),"dd/mm/yyyy")');

  const filas = [
    ["Pedidos de hoy (sin cancelados)", '=COUNTIFS(Pedidos!A2:A,TODAY(),Pedidos!H2:H,"<>Cancelado",Pedidos!C2:C,"<>")'],
    ["Cobrado hoy (Pagado)", '=SUMIFS(Pedidos!G2:G,Pedidos!A2:A,TODAY(),Pedidos!H2:H,"Pagado")'],
    [
      "Por cobrar hoy (Pendiente + Entregado)",
      '=SUMIFS(Pedidos!G2:G,Pedidos!A2:A,TODAY(),Pedidos!H2:H,"Pendiente")+SUMIFS(Pedidos!G2:G,Pedidos!A2:A,TODAY(),Pedidos!H2:H,"Entregado")',
    ],
    ["Pedidos pendientes (todos los días)", '=COUNTIF(Pedidos!H2:H,"Pendiente")'],
    ["Total cobrado (desde el inicio)", '=SUMIF(Pedidos!H2:H,"Pagado",Pedidos!G2:G)'],
  ];
  hoja.getRange(4, 1, filas.length, 1).setValues(filas.map(function (f) { return [f[0]]; }));
  hoja.getRange(4, 2, filas.length, 1).setFormulas(filas.map(function (f) { return [f[1]]; }));
  hoja.getRange("B5:B6").setNumberFormat(FORMATO_PESOS);
  hoja.getRange("B8").setNumberFormat(FORMATO_PESOS);
  hoja.getRange("B4:B8").setFontWeight("bold");

  hoja.getRange("A10").setValue("LO MÁS PEDIDO HOY").setFontWeight("bold");
  hoja
    .getRange("A11")
    .setFormula(
      '=IFERROR(QUERY(Detalle!A2:J,"select E, sum(G), sum(I) where A = date \'"&' + hoy +
        '&"\' and J <> \'Cancelado\' group by E order by sum(G) desc label E \'Producto\', sum(G) \'Unidades\', sum(I) \'Total\'",0),"Todavía no hay pedidos hoy")'
    );
  hoja.getRange("E10").setValue("POR MESA HOY").setFontWeight("bold");
  hoja
    .getRange("E11")
    .setFormula(
      '=IFERROR(QUERY(Pedidos!A2:H,"select D, count(C), sum(G) where A = date \'"&' + hoy +
        '&"\' and H <> \'Cancelado\' group by D order by D label D \'Mesa\', count(C) \'Pedidos\', sum(G) \'Total\'",0),"")'
    );
  hoja.getRange("C12:C60").setNumberFormat(FORMATO_PESOS);
  hoja.getRange("G12:G60").setNumberFormat(FORMATO_PESOS);
  hoja.setColumnWidth(1, 290);
  hoja.setColumnWidth(2, 110);
  hoja.setColumnWidth(5, 70);
  return hoja;
}
