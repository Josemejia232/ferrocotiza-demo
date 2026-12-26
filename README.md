# FerroCotiza · Demo de solicitud de materiales

Página pública para demostrar una solicitud de cotización desde el celular:

1. Registrar nombre y WhatsApp.
2. Seleccionar materiales y cantidades sin ver precios.
3. Preparar una solicitud para WhatsApp.

El transporte no se cotiza ni se incluye.

## Alcance de esta demo

GitHub Pages sirve únicamente archivos estáticos. El registro de clientes y solicitudes se guarda en el navegador de cada visitante; no hay base de datos compartida, verificación del teléfono ni sincronización con la ferretería. No proporciona autenticación ni controles antifraude de producción. Las alertas locales pueden eludirse borrando datos o cambiando de navegador.

Esta versión no genera ni envía automáticamente un PDF al chat. Ese flujo necesita un backend y una integración oficial con WhatsApp.

No contiene el panel interno de la ferretería, sus precios ni registros reales de clientes. Los datos ingresados solo se incluyen en WhatsApp cuando el visitante confirma el envío. Sin un teléfono de negocio configurado, WhatsApp permite elegir destinatario.

## Diseño

Diseño original minimalista, con azul oscuro, gris y amarillo. La ilustración de materiales está incluida localmente. No se utilizan logos ni imágenes de Tesla.

## Publicación

GitHub Pages desde la rama `main`, carpeta raíz. El archivo `.nojekyll` deshabilita el procesamiento de Jekyll.

Demo: https://josemejia232.github.io/ferrocotiza-demo/
