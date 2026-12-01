# Conectar los pedidos con Google Sheets

Cada vez que un cliente toca **Enviar pedido**, el menú abre WhatsApp y, al mismo tiempo, anota el pedido en una
hoja de Google Sheets. Así el negocio lleva las cuentas sin escribir nada a mano.

Se hace una sola vez y toma unos 10 minutos.

> Para la maqueta, la hoja puede ir en tu cuenta de Google. Cuando el negocio lo compre, lo ideal es crearla en
> **la cuenta del negocio**: así los datos de sus ventas quedan en su poder.

## 1. Crear la hoja

1. Entra a <https://sheets.new> con la cuenta de Google donde quieres guardar los pedidos.
2. Ponle nombre arriba a la izquierda, por ejemplo **Ice Club · Pedidos**.

## 2. Pegar el código

1. En la hoja: menú **Extensiones → Apps Script**. Se abre el editor en otra pestaña.
2. Borra todo lo que haya en `Código.gs` y pega **todo** el contenido de [`Codigo.gs`](Codigo.gs)
   (está en esta misma carpeta).
3. Guarda con el ícono del disquete (o `Ctrl + S`).

## 3. Preparar la hoja y crear la clave

1. Arriba, junto al botón **Ejecutar**, hay una lista de funciones: elige **`configurar`** y toca **Ejecutar**.
2. Google pide permisos (la primera vez):
   **Revisar permisos** → elige tu cuenta → **Configuración avanzada** → **Ir a … (no seguro)** → **Permitir**.
   El aviso sale porque el script es tuyo y Google no lo ha "verificado"; solo puede tocar esta hoja.
3. Abajo, en el **Registro de ejecución**, aparece una clave larga (letras y números). **Cópiala.**
4. Vuelve a la pestaña de la hoja: ya aparecen las pestañas **Pedidos**, **Detalle** y **Resumen**.

## 4. Publicar el script como "aplicación web"

1. En el editor: **Implementar → Nueva implementación**.
2. En el engranaje de "Seleccionar tipo", elige **Aplicación web**.
3. Llena así:
   - Descripción: `Pedidos Ice Club`
   - Ejecutar como: **Yo** (tu correo)
   - Quién tiene acceso: **Cualquier usuario**
     (es necesario para que el sitio pueda escribir; la clave del paso 3 evita que otros lo hagan)
4. **Implementar** y copia la **URL de la aplicación web** (termina en `/exec`).

Si abres esa URL en el navegador debe decir: *"El registro de pedidos de Ice Club está activo."*

## 5. Darle los datos al sitio

1. En la carpeta `ice-club-parche/`, copia el archivo `.env.example` con el nombre **`.env.local`**.
2. Llena las dos líneas:
   ```
   SHEETS_URL=https://script.google.com/macros/s/……/exec
   SHEETS_SECRETO=la-clave-del-paso-3
   ```
3. Reinicia el servidor (en la terminal: `Ctrl + C` y luego `npm run dev`).

`.env.local` **no se sube a GitHub** (está en `.gitignore`). Cuando el sitio se publique en Vercel, estas mismas dos
variables se cargan en el panel de Vercel (Settings → Environment Variables).

## 6. Probar

Haz un pedido desde el menú. En la confirmación (solo en la maqueta) sale
*"Demo · ✓ Guardado en la hoja de pedidos"*, y en la pestaña **Pedidos** aparece la fila nueva.

También puedes probar desde el editor: elige la función **`probar`** y toca **Ejecutar**.

---

## Cómo se usa en el día a día

| Pestaña | Qué tiene |
|---|---|
| **Pedidos** | Una fila por pedido: fecha, hora, código interno (K7Q2; el cliente no lo ve, para encontrar el pedido use mesa + hora), mesa, productos, total, **Estado** y nota. |
| **Detalle** | Una fila por producto, para saber qué se vende más. Se llena sola. |
| **Resumen** | Pedidos de hoy, lo cobrado hoy, lo que falta por cobrar, lo más pedido y las ventas por mesa. |

- La columna **Estado** la cambia el personal con la lista: **Pendiente → Entregado → Pagado** (o **Cancelado**).
  El resumen solo cuenta como "cobrado" lo que está en **Pagado**.
- La hoja no puede saber si el cliente de verdad tocó "Enviar" en WhatsApp. Si llega una fila sin su mensaje,
  se marca **Cancelado**.
- Si el cliente vuelve a su pedido y lo cambia, el anterior se marca **Cancelado** solo
  ("Reemplazado por el pedido …"), siempre que nadie lo haya atendido todavía.
- Para tenerlo en Excel: **Archivo → Descargar → Microsoft Excel (.xlsx)**.

## Si algo cambia

- **Quiero el diseño nuevo en una hoja que ya tenía creada:** pega el `Codigo.gs` actualizado, elige la función
  **`aplicarDiseno`** y toca **Ejecutar**. Cambia solo el aspecto (colores, tarjetas, gráficas, filtros) y rehace el
  Resumen; **no borra ningún pedido**. No hace falta publicar de nuevo. Se puede ejecutar las veces que quieras.
- **Cambié el código del script:** **Implementar → Administrar implementaciones → ✏️ (editar) → Versión: Nueva
  versión → Implementar**. La URL sigue siendo la misma.
- **La clave se compartió por error:** ejecuta la función **`cambiarClave`** y pon la nueva en `SHEETS_SECRETO`.
- **No se guardan los pedidos:** revisa que `SHEETS_URL` termine en `/exec`, que la clave sea idéntica en los dos
  lados y que en el paso 4 hayas elegido **Cualquier usuario**. En el editor, **Ejecuciones** (menú de la izquierda)
  muestra los errores.
