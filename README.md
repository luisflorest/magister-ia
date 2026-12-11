# Magíster IA autodidacta

Programa autodidacta de inteligencia artificial aplicada a banca, de nivel diplomado: 20 semanas, unas 5 horas por semana, con Claude y ChatGPT como tutores y un cuaderno de estudio web desplegado en Vercel (`https://magister-ia.vercel.app/`).

Versión 1.3 · 04 de diciembre de 2026 · Luis Alberto Flores

## Estructura del repositorio

| Ruta | Para qué sirve |
| --- | --- |
| `programa.md` | Malla de 20 semanas (v1.1 con Paso 0 de apunte semanal), metodología, rúbrica, proyecto final y herramientas |
| `plantilla-apunte-semanal.md` | Estructura obligatoria y reglas de bibliografía verificada para cada apunte semanal |
| `memoria.md` | Memoria compartida del estudiante (hechos y decisiones con fecha) |
| `bitacora.md` | Registro semanal de avance, brechas, condiciones previas, notas y errores del tutor |
| `registro-cambios.md` | Historial de cambios y sincronización entre herramientas |
| `tutor/` | Instrucciones de los proyectos de Claude y ChatGPT (v1.1), prompt del evaluador externo y prompts de uso |
| `portafolio/` | Entregables de cada semana con evidencia, revisión de riesgos y nota del evaluador |
| `cuaderno/` | Cuaderno de estudio web estático publicado en Vercel (`index.html`, 20 semanas, `bitacora.html`, `busqueda.json`, core `cuaderno.js` y laboratorios modulares en `cuaderno/labs/`) |
| `scripts/` | **Fuente**: generador, datos por semana, autoría en Markdown (`author/`), laboratorios (`labs-html/` manuales y `labs-engine/` generados por datos), validador (`validate/`) y contratos de diseño (`docs/`). `cuaderno/` es la **salida generada**: se versiona porque Vercel no compila |
| `scripts/build-cuaderno.mjs` | Generador Node.js sin dependencias externas que construye `cuaderno/` de forma autocontenida desde `scripts/data/` (`base-sections.json` y `weeks/semana-NN.json`) |

## Regenerar el cuaderno web

```bash
node scripts/build-cuaderno.mjs
```

Por defecto se construye de forma autocontenida desde el snapshot versionado en `scripts/data/` (no requiere los `.docx` externos). Para reimportar apuntes actualizados desde Word (`04 Apuntes del Curso`) y actualizar `scripts/data/base-sections.json`, ejecuta:

```bash
node scripts/build-cuaderno.mjs --source "D:\Plugin\Magister IA Autodidacta"
```

El repaso espaciado lee `cuaderno/repaso.json`, que sale de las páginas ya generadas: tras regenerar el cuaderno, ejecuta `node scripts/build-repaso.mjs`.

## Reglas

- Nunca se suben datos de clientes, información interna del banco ni credenciales.
- Los entregables y casos usan solo datos ficticios o públicos.
- Nota de visibilidad: verificar en GitHub Settings si deseas mantener el repositorio público o cambiarlo a privado.
