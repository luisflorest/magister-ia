# Laboratorios guiados por datos

Desde esta carpeta, genera la sección con `node make-lab.mjs datos.json > salida.html`.
Pega la sección en la página y carga `labs/engine.js` una vez con `defer`.

## Campos comunes

- `id`, `type`, `title`, `kicker` y `prompt` son obligatorios. Cada `id` de laboratorio debe ser único, con letras minúsculas, números y guiones.
- Cada elemento del ejercicio y cada alternativa necesita un `id` único dentro de su lista, con el mismo formato.
- Las respuestas y la última revisión se guardan por `id` en `magister-ia:labs:engine:v1`.

## `escenarios-eleccion`

- `scenarios` contiene `{ id, title, prompt, options, correct, control? }`.
- Cada opción contiene `{ id, label, explanation, nuance?, policy? }`. `policy` reemplaza la etiqueta en el resumen. `nuance` agrega un detalle a la explicación.
- `control` admite `select` (predeterminado) y `radio`. Se elige una opción por escenario. `correct` lista uno o más IDs igualmente aceptados.

## `clasificar-riesgos`

- `items` contiene `{ id, label, risk, explanation }`. Usa `risk: true` para lo que corresponde marcar y `false` para lo que se debe dejar sin marcar.
- **Revisar respuestas** evalúa las casillas marcadas y las que se dejaron sin marcar.

## `mapeo-campos`

- `source` es el objeto o arreglo JSON ficticio que ve quien realiza el ejercicio.
- `fields` contiene `{ id, label, hint?, accepted, explanation }`. Usa un texto o una lista de textos en `accepted`.
- La validación compara el texto exacto, incluidos los espacios. Las rutas y expresiones se comparan como texto.
