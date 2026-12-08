# Autoría semanal del cuaderno

Guarda el apunte en `scripts/author/semanas/semana-NN.md` y ejecuta
`node scripts/author/convert.mjs scripts/author/semanas/semana-NN.md`.
El comando reemplaza la semana en `scripts/data/base-sections.json` y escribe su edición en
`scripts/data/weeks/semana-NN.json`. Desde la raíz, `node scripts/build-cuaderno.mjs` genera el cuaderno.

- Entre líneas `---`, escribe `title`, `subtitle`, `wordTitle`, `date` y `verifiedDate`.
  Con dos espacios de sangría, agrega `info` (FECHA, BLOQUE, LECTURA, USO),
  `heroArt` (file, width, height, alt), `labScripts` (viñetas con rutas desde `cuaderno/`)
  y `bibliography` (source, routeTitle, intro, sourceSuffix). Puedes usar comillas dobles JSON.
- Usa `# N. Título` para capítulos y `## N.M Título` para subsecciones.
  Separa párrafos con una línea vacía. Usa `**negrita**`, `*cursiva*` y `[texto](https://…)`.
  Las listas usan `-` o `1.` en líneas consecutivas. Indenta dos espacios por nivel.
- Usa tablas con barras verticales, encabezado y fila de guiones. Pon `Tabla N. Título` junto a la tabla.
  El capítulo **Glosario** usa una tabla de término y definición. Dentro de celdas, `\p`
  separa párrafos y `@2 ` al inicio ocupa dos columnas. Escribe `\|` para una barra literal.
- Abre cajas con `:::aviso TÍTULO`, `:::caso TÍTULO` o `:::recordar TÍTULO` y cierra con `:::`.
  Si falta `:::aviso VERSIÓN PRELIMINAR` en el capítulo 1 desde la semana 04, se agrega el aviso.
  El capítulo **Cómo usar este apunte con el tutor** usa `:::aviso PROMPT PARA LA SESIÓN`.
  `:::nota` conserva el formato de nota breve. Antes del primer capítulo, `:::esquema`
  acepta viñetas y `:::caso` y `:::recordar` aceptan texto para los recuadros generales.
- En una subsección, usa `:::video id=… title="…" duration="…" description="…" inBibliography=true`,
  `:::figure file=… alt="…" caption="…"` o `:::lab id=nombre`. Las figuras buscan el SVG
  en `cuaderno/assets/semana-NN/`. Los laboratorios cargan `scripts/author/labs-html/nombre.html`.
  Declara `:::salto anchor=… label="…"` antes del primer capítulo para enlazar un recurso desde el capítulo 1.
- En el capítulo correspondiente, agrega `:::pista Texto` para la «Pregunta de control».
  En **Autoevaluación**, escribe al menos diez preguntas numeradas. Después de cada pregunta,
  puedes agregar `:::guia anchor=capitulo-1-1 label="Subsección" | criterio 1 | criterio 2`.
- Antes de los capítulos, `:::actualizacion id=… title="…" dateLabel="…"` abre el banner.
  Dentro, escribe viñetas `- texto | etiqueta | URL` y cierra con `:::`.
- En **Bibliografía**, abre `:::ruta-minima TÍTULO` con viñetas `- indicación | URL Etiqueta | URL`.
  Para cada categoría, abre `:::fuentes Nombre` con viñetas `- título | nota | URL`.
  Cierra cada bloque con `:::`.

## Ejemplo mínimo

```md
---
title: Automatización
bibliography:
  routeTitle: Ruta mínima de la semana
---

# 1. Cómo usar este apunte

## 1.1 Propósito

Revisa el **objetivo** antes de responder.

Tabla 1. Evidencia
| Resultado | Evidencia |
| --- | --- |
| Flujo | Registro de prueba |
```

`node scripts/author/export-md.mjs` vuelve a exportar la semana 11 y sus fragmentos HTML.
Para ensayar la ida y vuelta, ejecuta exportación, conversión y build en una copia temporal.
