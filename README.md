# PymeActiva

Sitio comercial y demo de **PymeActiva**, un servicio de landings de matrícula para academias en Lima, Perú.

## Qué incluye

- `index.html`: página de venta del servicio **Landing Matrícula Enero** (S/ 690 + IGV).
- `demo/academia-ritmo/`: demo funcional de una landing de academia (marca y datos ficticios).
- Flujo de consulta de la demo: disciplina → edad → horario → nombre → vista previa del mensaje de WhatsApp.
- Formulario de contacto del sitio: prepara un mensaje y envía un aviso a `johanerson@gmail.com` mediante FormSubmit; no tiene backend propio.

## Ver en local

```powershell
python -m http.server 8080 --directory pymeactiva
```

Abrir `http://127.0.0.1:8080/` y `http://127.0.0.1:8080/demo/academia-ritmo/`.

## Configurar contacto

Editar `assets/js/config.js`:

```js
window.PYMEACTIVA_CONFIG = {
  whatsapp: "51999888777", // número real de atención, sin + ni espacios
  email: "johanerson@gmail.com",
  formEndpoint: "https://formsubmit.co/ajax/johanerson@gmail.com",
  // ...
};
```

Si ambos campos están vacíos, el formulario muestra el mensaje listo para copiar y enviar por el canal desde el que llegó el visitante.

## Publicación

El sitio es estático y se publica con GitHub Pages desde la rama `main`, carpeta raíz. No usa cookies, analítica ni servicios de terceros.

## Datos y privacidad

- La demo no envía mensajes reales ni guarda datos.
- El formulario del sitio no tiene backend propio: construye un texto en el navegador y, si se envía, reenvía la consulta por FormSubmit al correo configurado. FormSubmit es un servicio de terceros.
- Las marcas, precios, horarios y testimonios de la demo son ficticios y se identifican como tales.
- Las fotografías de la demo provienen de Unsplash y se usan como imágenes de ejemplo.

## Estado

Proyecto en fase de lanzamiento. No hay clientes reales ni ingresos todavía; cualquier actualización de resultados se lleva en el expediente interno del reto.
