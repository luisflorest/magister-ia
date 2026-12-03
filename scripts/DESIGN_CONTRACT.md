# Design & Integration Contract — Cuaderno de Estudio (`cuaderno/`)

Shared contract between **Design Agent (`cuaderno/estilos.css`, `cuaderno/cuaderno.js`)** and **Build Agent (`scripts/build-cuaderno.mjs` -> `cuaderno/*.html`, `cuaderno/busqueda.json`)**.

Every HTML page in `cuaderno/` MUST conform strictly to these Modern Web Guidance patterns, selectors, IDs, classes, and data attributes.

---

## 1. `<head>` & FOUC-Free Theme Boot (EVERY HTML page)

```html
<!doctype html>
<html lang="es-CL">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <script>
    try {
      const s = localStorage.getItem("color-scheme");
      if (s === "light" || s === "dark") {
        document.querySelector('meta[name="color-scheme"]').content = s;
      }
    } catch {}
  </script>
  <meta name="description" content="...">
  <title>... · Magíster IA autodidacta</title>
  <link rel="stylesheet" href="estilos.css">
  <script src="cuaderno.js" defer></script>
</head>
```

- `data-page="index" | "bitacora" | "semana"` and (for weeks) `data-week="01".."20"` on `<body>`.

---

## 2. Top-of-Body Landmarks, Scroll Progress & Single-Tree Responsive Navbar

```html
<body data-page="semana" data-week="01">
  <div id="reading-progress" class="reading-progress" aria-hidden="true"></div>
  <a class="skip" href="#contenido">Saltar al contenido</a>

  <header class="site-header">
    <div class="wrap header-inner">
      <a class="site-logo" href="index.html">Magíster IA autodidacta</a>

      <nav class="site-nav" aria-label="Principal">
        <button
          class="menu-button"
          type="button"
          popovertarget="site-menu"
          popovertargetaction="toggle"
          aria-controls="site-menu"
        >
          <span class="icon-menu" aria-hidden="true"></span>
          <span>Menú</span>
        </button>

        <ul id="site-menu" class="site-menu" popover="auto">
          <li><a href="index.html" aria-current="page">Malla</a></li> <!-- aria-current only on current page -->
          <li><a href="semana-01.html">Semana actual</a></li>
          <li><a href="bitacora.html">Bitácora y progreso</a></li>
          <li>
            <button type="button" class="nav-action" id="open-search" command="show-modal" commandfor="buscar-dialog">
              <span class="icon-search" aria-hidden="true"></span>
              <span>Buscar</span>
              <kbd class="kbd-hint" aria-hidden="true">Ctrl K</kbd>
            </button>
          </li>
          <li>
            <button type="button" class="nav-action theme-toggle" id="theme-toggle">
              <span class="theme-option theme-to-dark">
                <span class="icon-moon" aria-hidden="true"></span>
                <span class="sr-only">Cambiar a tema oscuro</span>
              </span>
              <span class="theme-option theme-to-light">
                <span class="icon-sun" aria-hidden="true"></span>
                <span class="sr-only">Cambiar a tema claro</span>
              </span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  </header>
```

---

## 3. Native Global Search Modal `<dialog>` (included before `</footer>` on EVERY page)

Follows `dialog` guide strictly (no `role="dialog"`, no `aria-modal`, `closedby="any"`, `autofocus` on input, `<form method="dialog">` close button, `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop`, Safari fallback in `cuaderno.js`):

```html
  <dialog id="buscar-dialog" class="search-dialog" closedby="any" aria-labelledby="buscar-title">
    <div class="search-dialog-head">
      <h1 id="buscar-title">Buscar en el cuaderno</h1>
      <form method="dialog">
        <button class="dialog-close" value="close" aria-label="Cerrar buscador">Cerrar</button>
      </form>
    </div>
    <div class="search-dialog-body">
      <label class="sr-only" for="buscar-input">Buscar semanas, temas o términos del glosario</label>
      <input id="buscar-input" class="search-input" type="search" placeholder="Ej. RAG, Ley 21.719, temperatura, n8n, Copilot…" autocomplete="off" autofocus>
      <div class="search-filters" role="group" aria-label="Filtrar resultados">
        <button type="button" class="filter-chip" data-filter="all" aria-pressed="true">Todo</button>
        <button type="button" class="filter-chip" data-filter="week" aria-pressed="false">Semanas</button>
        <button type="button" class="filter-chip" data-filter="glossary" aria-pressed="false">Glosario</button>
        <button type="button" class="filter-chip" data-filter="chapter" aria-pressed="false">Secciones</button>
      </div>
      <p id="buscar-status" class="search-status" role="status" aria-live="polite">Escribe para buscar en las 20 semanas y el glosario global.</p>
      <ul id="buscar-results" class="search-results"></ul>
    </div>
  </dialog>
```

### `cuaderno/busqueda.json` schema

```json
{
  "generatedAt": "2026-12-03",
  "items": [
    {
      "type": "week" | "chapter" | "glossary",
      "week": "01",
      "weekTitle": "Fundamentos I",
      "title": "Token",
      "snippet": "Fragmento de texto con el que trabaja el modelo; unidad de límites y de cobro",
      "url": "semana-01.html#capitulo-7"
    }
  ]
}
```

---

## 4. `index.html` Specific Structures

- Hero with CTA `Abrir semana 1` (`semana-01.html`) + secondary link `Ver bitácora y brechas` (`bitacora.html`).
- **Global Study Progress Panel** inside `<section class="progress-panel" aria-labelledby="progreso-global-title">`:
  - `<h2 id="progreso-global-title">Avance del programa</h2>`
  - Native `<progress id="global-progress" max="120" value="0" aria-labelledby="progreso-global-title"></progress>` (20 weeks × 6 steps = 120 steps)
  - `<p id="global-progress-text" class="progress-meta" role="status" aria-live="polite">0 de 20 semanas completadas (0 de 120 hitos)</p>`
- Each `<li data-week-card="01">` inside `.week-list` has:
  - `<a href="semana-01.html">`
  - `<span class="week-num">Semana 1</span>`
  - `<strong class="week-title">Cómo funciona un LLM<small class="week-status-line">Apunte completo · 17-11-2026</small></strong>`
  - `<span class="week-badge badge-complete">Completo</span>` OR `<span class="week-badge badge-prelim">Preliminar</span>`
  - `<span class="week-progress-pill" data-week-progress="01" aria-label="Progreso semana 1">0/6</span>`

---

## 5. `semana-NN.html` Specific Structures

### 5.1 Hero & Preliminary Banner
- `<header class="hero">` with `.eyebrow`, `<h1>`, lead `<p>`, and `.hero-badges` (`.badge-complete` or `.badge-prelim`, reading time, date).
- For Weeks 4–20 (preliminary): `<div class="prelim-banner" role="note">...</div>` explaining it's a preliminary study guide generated 22-11-2026 and must be reverified with the tutor when starting that week.
- For Week 3: `<div class="update-banner" role="note">...</div>` noting the official verification on **03-12-2026** of **Ley N° 21.855** (published 23-11-2026, postponing Ley 21.719 to **15-10-2027**).

### 5.2 Layout & Sidebar
- `<div class="wrap lesson-layout">` with `<aside class="sidebar">` (sticky on desktop, horizontal wrap on mobile) and `<article class="reading">`.
- `.lesson-layout` MUST use `minmax(0, 1fr)` on ALL breakpoints (including mobile `<= 780px`) so nothing ever causes horizontal overflow!

### 5.3 Responsive Data Tables (`responsive-table` guide)
- Every table wrapped in:
```html
<div class="study-table table-wrapper" role="region" tabindex="0" aria-labelledby="tbl-w01-1">
  <table style="--label-1:'Concepto';--label-2:'Qué es';--label-3:'Ejemplo en banca';">
    <caption id="tbl-w01-1">Tabla 1. De lo general a lo particular</caption>
    <thead>
      <tr>
        <th scope="col">Concepto</th>
        <th scope="col">Qué es</th>
        <th scope="col">Ejemplo en banca</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">Inteligencia artificial</th>
        <td>Sistemas que realizan tareas que normalmente requieren inteligencia humana</td>
        <td>Cualquiera de los de abajo</td>
      </tr>
    </tbody>
  </table>
</div>
```
- **NO bold wrapper on every `<td>`!** Only `<th scope="row">` for the first column and normal weight `<td>` for data cells (preserving genuine inline `<strong>` only when part of a phrase).
- Up to `--label-1`..`--label-6` set inline on `<table>` so `@container (width < 600px)` renders clean stacked cards with `td:nth-child(N)::before { content: var(--label-N) ": "; }`!

### 5.4 Interactive Visual Figures (`week-visual`)
- All `.week-visual` styles live in `estilos.css` (NO inline `<style>` tags in any HTML!).
- Uses `light-dark()` tokens so every diagram (`.viz-card`, `.viz-token-line`, `.viz-lane`, `.viz-embedding-map`, `.viz-context`, `.viz-prompt`, `<details>`) looks crisp in BOTH light and dark mode!

### 5.5 Control Questions (`<details class="control-question">`)
- At the end of content sections where the `.docx` has "Pregunta de control":
```html
<details class="control-question">
  <summary>Pregunta de control aplicada a banca</summary>
  <div class="details-body">
    <p>...</p>
  </div>
</details>
```

### 5.6 Self-Assessment Accordion (`<section class="study-chapter accordion" id="autoevaluacion">`)
- Follows `accordion` guide: non-exclusive `<details>` items (so user can review multiple), optional Expand/Collapse All button with `commandfor="autoeval-accordion" command="--toggle-all" aria-expanded="false"` (+ `cuaderno.js` fallback for browsers without Invoker Commands):
```html
<section class="study-chapter accordion" id="autoevaluacion" aria-labelledby="autoeval-heading">
  <div class="section-head-row">
    <h2 id="autoeval-heading">Autoevaluación</h2>
    <button type="button" class="btn-secondary" commandfor="autoevaluacion" command="--toggle-all" aria-expanded="false">
      <span class="expand">Abrir todas</span>
      <span class="collapse">Cerrar todas</span>
    </button>
  </div>
  <p class="study-caption">Responde sin mirar el apunte (idealmente en voz alta) y marca cada pregunta que domines.</p>
  <details class="quiz-item" data-quiz-id="w01-q1">
    <summary>Pregunta 1: ...</summary>
    <div class="details-body">
      <label class="self-check">
        <input type="checkbox" data-check-key="w01-q1">
        <span>La respondí con precisión sin mirar el apunte</span>
      </label>
    </div>
  </details>
</section>
```

### 5.7 Tutor Prompt Box (`#tutor`)
```html
<section class="study-chapter tutor-box" id="tutor" aria-labelledby="tutor-heading">
  <div class="section-head-row">
    <h2 id="tutor-heading">Cómo usar este apunte con el tutor</h2>
    <button type="button" class="btn-primary copy-prompt-btn" data-copy-target="prompt-w01">Copiar prompt</button>
  </div>
  <pre id="prompt-w01" class="prompt-pre"><code>...</code></pre>
  <p class="copy-status sr-only" role="status" aria-live="polite"></p>
</section>
```

### 5.8 Weekly Cycle Checklist (`#ciclo`)
- Persisted in `localStorage` under key `magister-ia:progress:v1`:
```html
<section class="study-chapter cycle-panel" id="ciclo" aria-labelledby="ciclo-heading" data-week-checklist="01">
  <h2 id="ciclo-heading">Seguimiento de la semana 1</h2>
  <progress class="week-progress-bar" max="6" value="0" aria-labelledby="ciclo-heading"></progress>
  <p class="progress-meta" data-week-progress-label role="status" aria-live="polite">0 de 6 pasos completados</p>
  <ul class="cycle-list">
    <li><label><input type="checkbox" data-step="lectura"> 1. Lectura del apunte y ruta mínima (1 h)</label></li>
    <li><label><input type="checkbox" data-step="preguntas"> 2. Sesión de preguntas y autoevaluación con tutor (45 min)</label></li>
    <li><label><input type="checkbox" data-step="practica"> 3. Práctica guiada en herramienta real (1,5 h)</label></li>
    <li><label><input type="checkbox" data-step="entregable"> 4. Entregable + evidencia + revisión de riesgos (1,25 h)</label></li>
    <li><label><input type="checkbox" data-step="quiz"> 5. Quiz de 6 preguntas y cierre en bitácora (30 min)</label></li>
    <li><label><input type="checkbox" data-step="evaluador"> 6. Nota del evaluador externo (chat separado, mínimo 5,0)</label></li>
  </ul>
</section>
```

---

## 6. `bitacora.html` Specific Structures

Renders Luis's live status from `bitacora.md`:
- Global `<progress id="global-progress" max="120" value="0">` + live counts from `localStorage` + button to export/import progress JSON (`#export-progress`, `#reset-progress` via native confirm `<dialog>`).
- Current week focus card (**Semana 1 en curso**): actionable guide to finish Semana 1 (Q&A session, *Mapa de brechas* deliverable checklist, quiz, external evaluator) without writing the deliverable for him.
- The **11 diagnostic gaps** rendered as interactive trackable pills/list.
- **Condiciones previas** (4 items), **Notas por bloque** (responsive table), **Errores del tutor** (responsive table), and **Registro semanal** (including the 03-12-2026 verified update on Ley N° 21.855).
