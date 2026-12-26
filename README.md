# FerroCotiza · Demo de cotización con PDF

Demo: **https://josemejia232.github.io/ferrocotiza-demo/**

## Cómo probarla desde el celular

1. Registra nombre y WhatsApp.
2. Selecciona materiales y cantidades; el catálogo no muestra precios.
3. Pulsa **Crear cotización y descargar PDF**.
4. Se genera un PDF con precios de ejemplo y el total de productos y se intenta iniciar la descarga. Si el navegador la bloquea o abre una vista previa, usa **Descargar mi cotización PDF** para guardarlo.

El transporte no se cotiza ni se incluye. El documento lo indica expresamente.

## Catálogo editable en Google Sheets

La demo consulta la primera pestaña (`gid=0`) de https://docs.google.com/spreadsheets/d/1TkKmkMvbSwnz9FncLT_EEcB1a0U9PbkNj0_UldNVNS4/edit al abrirse y automáticamente antes de cada PDF. Pulsa **Actualizar catálogo y precios** para consultar cambios adicionales; no es sincronización continua y Google puede tardar en reflejarlos.

Encabezados: **Código, Producto, Unidad, Precio, Disponible**. Usa códigos únicos, precios como `32000` o `32.000,50` y Disponible Sí/No. Precio vacío significa pendiente, nunca una tarifa inventada. Si falla la carga, la app avisa y no permite generar cotizaciones con precios antiguos. El PDF usa la instantánea recién consultada; si no se pueden verificar los precios no se genera. Si cambian las unidades o disponibilidad, se pide revisar la selección. Actualizar no cambia documentos ya descargados.

La hoja debe compartirse como **Cualquier persona con el enlace: Lector**, no Editor. Todo su contenido es público: no incluyas costos, márgenes ni datos personales en ninguna pestaña de ese archivo. La consulta no utiliza credenciales ni envía los datos del cliente a Sheets. El listado no muestra precios, pero esto no los vuelve secretos.

## Precios de demostración

Los precios del PDF son **ilustrativos y públicos**, independientes de las tarifas del panel interno. No constituyen una oferta comercial. Los materiales con precio vacío en Sheets aparecen como **Pendiente**, sin inventarles un valor; en ese caso el subtotal es parcial.

GitHub Pages solo sirve archivos estáticos: no puede proteger tarifas reales incluidas en JavaScript. Para usarlas de manera privada, centralizar clientes o verificar teléfonos hace falta un backend. No publiques precios comerciales confidenciales en este repositorio.

## Numeración de cotizaciones

Cada WhatsApp tiene su consecutivo **COT-0001, COT-0002…**. Se reserva al registrar una nueva solicitud; regenerar su PDF mantiene el número. El UUID queda solo como identificador interno. Los registros anteriores se numeran según el orden guardado.

El contador es local al navegador y a esta ferretería, no se comparte entre dispositivos ni garantiza concurrencia entre pestañas. Borrar los datos lo reinicia. No es numeración fiscal; para un contador compartido hace falta un backend transaccional.

## Datos y límites

- El registro y el historial se guardan en el navegador del visitante, sin base de datos compartida ni sincronización con la ferretería.
- No hay autenticación, verificación del teléfono ni controles antifraude de producción. Las alertas locales se pueden eludir borrando los datos.
- No se envían el nombre, el teléfono ni la cotización a un servidor para generar el archivo: el PDF se crea en el navegador.
- Generar el documento no confirma existencias, no reserva productos y no envía el archivo por WhatsApp.
- Las cotizaciones tienen vigencia ilustrativa de 7 días, totales en COP redondeados al peso y no calculan impuestos adicionales.
- Editar cantidades o notas invalida el enlace al PDF anterior; vuelve a generarlo con los cambios.

## Recursos y licencia

Diseño original minimalista con azul oscuro, gris y amarillo e ilustración propia. Sin logos ni imágenes de Tesla.

El generador utiliza **pdf-lib 1.17.1**, incluido localmente bajo licencia MIT. Véase `vendor/pdf-lib-LICENSE.md`.

Publicación en GitHub Pages desde la rama `main`, carpeta raíz; `.nojekyll` deshabilita Jekyll.
