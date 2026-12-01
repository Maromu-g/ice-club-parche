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

const VERSION = "3 (filas con varios productos)"; // si el registro no muestra esto, se pegó un código viejo
const ZONA_HORARIA = "America/Bogota";
const ESTADOS = ["Pendiente", "Entregado", "Pagado", "Cancelado"];
// [fondo, letra] de cada estado en la columna Estado.
const COLOR_ESTADO = {
  Pendiente: ["#ffe08a", "#6b4e00"],
  Entregado: ["#bfe3ff", "#0b4a7a"],
  Pagado: ["#b7f0c6", "#0d5a2a"],
  Cancelado: ["#e3e3e3", "#6b6b6b"],
};
const FILAS_INICIALES = 3000;
const FORMATO_PESOS = '"$"#,##0';

// Colores de la paleta del menú (neón sobre fondo oscuro).
const DISENO = {
  fondo: "#1b1730",
  cian: "#2ee6ff",
  rosa: "#ff3fa4",
  violeta: "#8b5cff",
  dorado: "#f2c45a",
  verde: "#3ddc84",
  suave: "#a9a5c9",
  linea: "#e4e0f5",
  banda: "#f1eefc",
};

const PEDIDOS = {
  nombre: "Pedidos",
  columnas: ["Fecha", "Hora", "Código", "Mesa", "Productos", "Unidades", "Total", "Estado", "Nota"],
  anchos: [100, 65, 80, 70, 300, 95, 100, 115, 260],
  formatos: ["dd/mm/yyyy", "@", "@", "0", "@", "0", FORMATO_PESOS, "@", "@"],
  alineacion: ["center", "center", "center", "center", "left", "center", "right", "center", "left"],
  ajuste: [5, 9], // columnas donde el texto baja de línea (y la fila crece sola)
  color: DISENO.cian,
};
const DETALLE = {
  nombre: "Detalle",
  columnas: ["Fecha", "Hora", "Código", "Mesa", "Producto", "Presentación", "Cantidad", "Precio", "Subtotal", "Estado del pedido"],
  anchos: [100, 65, 80, 70, 170, 170, 90, 100, 100, 140],
  formatos: ["dd/mm/yyyy", "@", "@", "0", "@", "@", "0", FORMATO_PESOS, FORMATO_PESOS],
  alineacion: ["center", "center", "center", "center", "left", "left", "center", "right", "right", "center"],
  ajuste: [5, 6],
  color: DISENO.violeta,
};
const RESUMEN = "Resumen";

// ═════════════════════════════ Funciones para ejecutar a mano ═════════════════════════════

/** Ejecutar UNA vez desde el editor: crea las pestañas y la clave secreta (sale en el registro). */
function configurar() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  libro.setSpreadsheetTimeZone(ZONA_HORARIA);
  prepararHojas(libro);
  ordenarPestanas(libro);
  const props = PropertiesService.getScriptProperties();
  let secreto = props.getProperty("SECRETO");
  if (!secreto) {
    secreto = nuevaClave();
    props.setProperty("SECRETO", secreto);
  }
  Logger.log("Listo. Copia esta clave en SHEETS_SECRETO (archivo .env.local del sitio):\n\n" + secreto);
}

/**
 * Vuelve a aplicar el diseño (colores, tarjetas, gráficas) a una hoja que YA existe.
 * No toca ni borra los pedidos: solo cambia el aspecto. La pestaña Resumen se arma de nuevo.
 * Se puede ejecutar las veces que quieras.
 */
function aplicarDiseno() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const fallos = [];
  // Cada paso va por separado: si uno falla se anota el motivo y se sigue con los demás.
  function paso(nombre, accion) {
    try {
      accion();
      Logger.log("✓ " + nombre);
    } catch (err) {
      fallos.push(nombre);
      Logger.log("✗ " + nombre + " → " + err);
    }
  }

  Logger.log("Código versión " + VERSION);
  const hojas = prepararHojas(libro);
  paso("Pedidos: columnas, colores y filtros", function () {
    estilarTabla(hojas.pedidos, PEDIDOS);
  });
  paso("Pedidos: estados con colores", function () {
    estilarPedidos(hojas.pedidos);
  });
  paso("Pedidos: un producto por línea", function () {
    separarProductosEnLineas(hojas.pedidos);
  });
  paso("Detalle: columnas, colores y filtros", function () {
    estilarTabla(hojas.detalle, DETALLE);
  });
  paso("Resumen: tablero nuevo", function () {
    const viejo = libro.getSheetByName(RESUMEN);
    if (viejo) libro.deleteSheet(viejo);
    crearResumen(libro);
  });
  paso("Orden de las pestañas", function () {
    ordenarPestanas(libro);
  });

  Logger.log(
    fallos.length === 0
      ? "Listo: el diseño nuevo ya está aplicado. Tus pedidos siguen intactos."
      : "Terminó con " + fallos.length + " paso(s) con error (arriba dice cuál y por qué). Tus pedidos siguen intactos."
  );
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
  try {
    hoja.autoResizeRows(primera, filas.length); // la fila se ajusta a su contenido (varios productos = varias líneas)
  } catch (err) {
    /* si Google no lo permite, la fila se ajusta sola al mostrarse */
  }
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

/** Deja las pestañas en este orden: Resumen, Pedidos, Detalle. */
function ordenarPestanas(libro) {
  [RESUMEN, PEDIDOS.nombre, DETALLE.nombre].forEach(function (nombre, i) {
    const hoja = libro.getSheetByName(nombre);
    if (!hoja) return;
    libro.setActiveSheet(hoja);
    libro.moveActiveSheet(i + 1);
  });
  libro.setActiveSheet(libro.getSheetByName(RESUMEN));
}

function crearHoja(libro, def) {
  // En una hoja nueva se reutiliza la pestaña vacía que trae ("Hoja 1").
  const hojas = libro.getSheets();
  const vacia = hojas.length === 1 && hojas[0].getLastRow() === 0 && hojas[0].getLastColumn() === 0;
  const hoja = vacia ? hojas[0].setName(def.nombre) : libro.insertSheet(def.nombre);

  if (hoja.getMaxRows() < FILAS_INICIALES) hoja.insertRowsAfter(hoja.getMaxRows(), FILAS_INICIALES - hoja.getMaxRows());
  estilarTabla(hoja, def);
  return hoja;
}

/** Aspecto de una tabla de registro: encabezado oscuro, filas alternadas, filtros y columnas alineadas. */
function estilarTabla(hoja, def) {
  const columnas = def.columnas.length;
  const filas = hoja.getMaxRows();

  hoja.setTabColor(def.color);
  hoja.setHiddenGridlines(true);
  hoja.setFrozenRows(1);
  hoja.setRowHeight(1, 36);
  def.anchos.forEach(function (ancho, i) {
    hoja.setColumnWidth(i + 1, ancho);
  });

  hoja
    .getRange(1, 1, 1, columnas)
    .setValues([def.columnas])
    .setFontWeight("bold")
    .setFontSize(10)
    .setFontColor(DISENO.cian)
    .setBackground(DISENO.fondo)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true);

  const cuerpo = hoja.getRange(2, 1, filas - 1, columnas);
  cuerpo.setFontSize(10).setVerticalAlignment("middle");
  def.alineacion.forEach(function (alineacion, i) {
    hoja.getRange(2, i + 1, filas - 1, 1).setHorizontalAlignment(alineacion);
  });
  // Texto largo: baja de línea dentro de la celda y la fila se alarga sola (sin ensanchar la columna).
  def.ajuste.forEach(function (columna) {
    hoja.getRange(2, columna, filas - 1, 1).setWrap(true);
  });

  // Filas alternadas (blanco / lila muy suave).
  hoja.getBandings().forEach(function (b) {
    b.remove();
  });
  cuerpo
    .applyRowBanding(SpreadsheetApp.BandingTheme.LIGHT_GREY, false, false)
    .setFirstRowColor("#ffffff")
    .setSecondRowColor(DISENO.banda);

  // Botones de filtro en el encabezado (por mesa, por estado, por fecha…).
  const filtro = hoja.getFilter();
  if (filtro) filtro.remove();
  hoja.getRange(1, 1, filas, columnas).createFilter();
}

function crearPedidos(libro) {
  const hoja = crearHoja(libro, PEDIDOS);
  estilarPedidos(hoja);
  return hoja;
}

/** Pedidos viejos traían los productos separados por "; ": pasa cada producto a su propia línea. */
function separarProductosEnLineas(hoja) {
  const ultima = hoja.getLastRow();
  if (ultima < 2) return;
  const rango = hoja.getRange(2, 5, ultima - 1, 1);
  rango.setValues(
    rango.getValues().map(function (fila) {
      return [String(fila[0]).replace(/; /g, "\n")];
    })
  );
}

/** Lo propio de la pestaña Pedidos: lista de estados con colores y resaltes. */
function estilarPedidos(hoja) {
  const filas = hoja.getMaxRows() - 1;
  const estados = hoja.getRange(2, 8, filas, 1);

  estados.setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build()
  );
  hoja.getRange(2, 3, filas, 1).setFontWeight("bold"); // código
  hoja.getRange(2, 7, filas, 1).setFontWeight("bold"); // total

  // Un pedido cancelado se ve tachado y en gris (menos la celda Estado, que lleva su propio color).
  const cancelado = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=$H2="Cancelado"')
    .setFontColor("#9a9a9a")
    .setStrikethrough(true)
    .setRanges([hoja.getRange(2, 1, filas, 7), hoja.getRange(2, 9, filas, 1)])
    .build();

  const colores = ESTADOS.map(function (estado) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(estado)
      .setBackground(COLOR_ESTADO[estado][0])
      .setFontColor(COLOR_ESTADO[estado][1])
      .setBold(true)
      .setRanges([estados])
      .build();
  });
  hoja.setConditionalFormatRules([cancelado].concat(colores));
}

// ═════════════════════════════ Pestaña Resumen (tablero) ═════════════════════════════

function crearResumen(libro) {
  const hoja = libro.insertSheet(RESUMEN);
  hoja.setTabColor(DISENO.dorado);
  hoja.setHiddenGridlines(true);
  if (hoja.getMaxColumns() > 8) hoja.deleteColumns(9, hoja.getMaxColumns() - 8);
  [170, 70, 120, 120, 120, 120, 120, 120].forEach(function (ancho, i) {
    hoja.setColumnWidth(i + 1, ancho);
  });

  // Banner
  hoja.setRowHeight(1, 56);
  hoja
    .getRange("A1:H1")
    .merge()
    .setValue("ICE CLUB  ·  RESUMEN DE VENTAS")
    .setFontSize(20)
    .setFontWeight("bold")
    .setFontColor(DISENO.cian)
    .setBackground(DISENO.fondo)
    .setHorizontalAlignment("left")
    .setVerticalAlignment("middle");
  hoja
    .getRange("A2:H2")
    .merge()
    .setFormula('="Hoy: "&TEXT(TODAY(),"dd/mm/yyyy")&"   ·   Cambia el Estado en la pestaña Pedidos y estas cuentas se actualizan solas"')
    .setFontSize(10)
    .setFontColor(DISENO.suave)
    .setBackground(DISENO.fondo)
    .setHorizontalAlignment("left")
    .setVerticalAlignment("middle");
  hoja.setRowHeight(3, 14);

  // Tarjetas (fila 1 de tarjetas: filas 4-5; fila 2: filas 7-8)
  const hoy = "Pedidos!A2:A,TODAY()";
  tarjeta(hoja, 4, 1, "PEDIDOS DE HOY", '=COUNTIFS(' + hoy + ',Pedidos!H2:H,"<>Cancelado")', "0", DISENO.cian);
  tarjeta(hoja, 4, 3, "COBRADO HOY", '=SUMIFS(Pedidos!G2:G,' + hoy + ',Pedidos!H2:H,"Pagado")', FORMATO_PESOS, DISENO.verde);
  tarjeta(
    hoja, 4, 5, "POR COBRAR HOY",
    '=SUMIFS(Pedidos!G2:G,' + hoy + ',Pedidos!H2:H,"Pendiente")+SUMIFS(Pedidos!G2:G,' + hoy + ',Pedidos!H2:H,"Entregado")',
    FORMATO_PESOS, DISENO.dorado
  );
  tarjeta(hoja, 4, 7, "PEDIDOS PENDIENTES", '=COUNTIF(Pedidos!H2:H,"Pendiente")', "0", DISENO.rosa);
  hoja.setRowHeight(6, 8);
  tarjeta(hoja, 7, 1, "TOTAL COBRADO (DESDE EL INICIO)", '=SUMIF(Pedidos!H2:H,"Pagado",Pedidos!G2:G)', FORMATO_PESOS, DISENO.violeta);
  tarjeta(hoja, 7, 3, "UNIDADES VENDIDAS HOY", '=SUMIFS(Pedidos!F2:F,' + hoy + ',Pedidos!H2:H,"<>Cancelado")', "0", DISENO.cian);
  tarjeta(hoja, 7, 5, "TICKET PROMEDIO HOY", "=IFERROR(ROUND((C5+E5)/A5),0)", FORMATO_PESOS, DISENO.dorado);
  tarjeta(hoja, 7, 7, "CANCELADOS HOY", '=COUNTIFS(' + hoy + ',Pedidos!H2:H,"Cancelado")', "0", DISENO.suave);
  hoja.setRowHeight(9, 16);

  // Tablas: lo más pedido y ventas por mesa (de hoy, sin contar los cancelados)
  hoja.setRowHeight(10, 30);
  titulo(hoja, "A10:C10", "🏆  LO MÁS PEDIDO HOY", DISENO.violeta);
  titulo(hoja, "E10:G10", "🪑  VENTAS POR MESA HOY", DISENO.rosa);
  const fecha = "TEXT(TODAY(),\"yyyy-mm-dd\")";
  hoja
    .getRange("A11")
    .setFormula(
      "=IFERROR(QUERY(Detalle!A2:J,\"select E, sum(G), sum(I) where A = date '\"&" + fecha +
        "&\"' and J <> 'Cancelado' group by E order by sum(G) desc limit 8 label E 'Producto', sum(G) 'Unidades', sum(I) 'Total'\",0),\"Todavía no hay pedidos hoy\")"
    );
  hoja
    .getRange("E11")
    .setFormula(
      "=IFERROR(QUERY({ARRAYFORMULA(\"Mesa \"&Pedidos!D2:D),Pedidos!A2:A,Pedidos!G2:G,Pedidos!H2:H},\"select Col1, count(Col3), sum(Col3) where Col2 = date '\"&" + fecha +
        "&\"' and Col4 <> 'Cancelado' and Col1 <> 'Mesa ' group by Col1 order by sum(Col3) desc limit 10 label Col1 'Mesa', count(Col3) 'Pedidos', sum(Col3) 'Total'\",0),\"\")"
    );
  [["A11:C11", "A12:C19"], ["E11:G11", "E12:G21"]].forEach(function (par) {
    hoja.getRange(par[0]).setFontWeight("bold").setFontColor(DISENO.fondo).setBackground("#ece7ff").setFontSize(10);
    hoja
      .getRange(par[1])
      .setFontSize(10)
      .setBorder(false, false, true, false, false, true, DISENO.linea, SpreadsheetApp.BorderStyle.SOLID);
  });
  hoja.getRange("B11:B19").setHorizontalAlignment("center");
  hoja.getRange("F11:F21").setHorizontalAlignment("center");
  hoja.getRange("C12:C19").setNumberFormat(FORMATO_PESOS).setFontWeight("bold");
  hoja.getRange("G12:G21").setNumberFormat(FORMATO_PESOS).setFontWeight("bold");

  agregarGraficas(hoja);
  return hoja;
}

/** Tarjeta de una cifra: un rótulo pequeño arriba y la cifra grande abajo (ocupa 2 columnas y 2 filas). */
function tarjeta(hoja, fila, columna, rotulo, formula, formato, color) {
  hoja
    .getRange(fila, columna, 1, 2)
    .merge()
    .setValue(rotulo)
    .setFontSize(9)
    .setFontWeight("bold")
    .setFontColor(DISENO.suave)
    .setBackground(DISENO.fondo)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("bottom");
  hoja
    .getRange(fila + 1, columna, 1, 2)
    .merge()
    .setFormula(formula)
    .setNumberFormat(formato)
    .setFontSize(26)
    .setFontWeight("bold")
    .setFontColor(color)
    .setBackground(DISENO.fondo)
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle");
  hoja.setRowHeight(fila, 26);
  hoja.setRowHeight(fila + 1, 56);
  // Borde blanco y grueso alrededor: separa las tarjetas entre sí.
  hoja
    .getRange(fila, columna, 2, 2)
    .setBorder(true, true, true, true, false, false, "#ffffff", SpreadsheetApp.BorderStyle.SOLID_THICK);
}

function titulo(hoja, rango, texto, color) {
  hoja
    .getRange(rango)
    .merge()
    .setValue(texto)
    .setFontSize(11)
    .setFontWeight("bold")
    .setFontColor("#ffffff")
    .setBackground(color)
    .setHorizontalAlignment("left")
    .setVerticalAlignment("middle");
}

/** Dos gráficas bajo las tablas. Si Google no deja crearlas, el resto del tablero sigue funcionando. */
function agregarGraficas(hoja) {
  try {
    hoja.getCharts().forEach(function (g) {
      hoja.removeChart(g);
    });
    const productos = hoja
      .newChart()
      .setChartType(Charts.ChartType.BAR)
      .addRange(hoja.getRange("A11:B19"))
      .setNumHeaders(1)
      .setPosition(22, 1, 0, 0)
      .setOption("title", "Lo más pedido hoy (unidades)")
      .setOption("legend", { position: "none" })
      .setOption("colors", [DISENO.cian])
      .setOption("width", 480)
      .setOption("height", 300)
      .build();
    hoja.insertChart(productos);

    const mesas = hoja
      .newChart()
      .setChartType(Charts.ChartType.COLUMN)
      .addRange(hoja.getRange("E11:E21"))
      .addRange(hoja.getRange("G11:G21"))
      .setNumHeaders(1)
      .setPosition(22, 5, 0, 0)
      .setOption("title", "Ventas por mesa hoy ($)")
      .setOption("legend", { position: "none" })
      .setOption("colors", [DISENO.rosa])
      .setOption("width", 480)
      .setOption("height", 300)
      .build();
    hoja.insertChart(mesas);
  } catch (err) {
    Logger.log("No se pudieron crear las gráficas (el resto del resumen sí): " + err);
  }
}
