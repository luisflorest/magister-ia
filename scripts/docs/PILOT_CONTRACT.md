# Pilot Contract — Stripe Press × Brilliant.org Redesign (`index.html` + `semana-01.html`)

Extends `scripts/docs/DESIGN_CONTRACT.md` without breaking `bitacora.html` or `semana-02.html`..`semana-20.html`.

---

## 1. Visual Direction & Anti-Fatigue Reading System (`estilos.css`)

- **Editorial Palette (Light & Dark via `light-dark()` + `@media (prefers-color-scheme: dark)` fallback):**
  - Light: warm ivory paper `--bg-canvas-light: #f6f2ea`, elevated card `--bg-surface-light: #fffdf8`, subtle sand tint `--bg-tint-light: #efeae0`, deep ink `--ink-primary-light: #142236`, muted slate `--ink-secondary-light: #4a5b6f`, primary teal `--accent-light: #0d736f`, warm terracotta highlight `--warm-light: #c25e28`.
  - Dark: warm charcoal `--bg-canvas-dark: #13171e`, surface `--bg-surface-dark: #1b212b`, tint `--bg-tint-dark: #232b37`, soft cream ink `--ink-primary-dark: #ece6da`, muted `--ink-secondary-dark: #aeb8c4`, bright teal `--accent-dark: #4fd1c5`, warm amber `--warm-dark: #e6955c`.
- **Typography (`improve-text-layout-and-legibility`):**
  - Headings (`h1, h2, .editorial-title`): `"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif` with `text-wrap: balance`.
  - Reading body (`p, li, blockquote`): `"Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif` with `text-wrap: pretty`, generous line-height (`1.72`), and `--reading-font-size` controlled by `html[data-font-scale="sm"|"md"|"lg"]` (`0.95rem`, `1.04rem`, `1.16rem`).
- **Block Accent Tokens (6 blocks on `index.html`):**
  - `.block[data-block="fundamentos"]` (`--block-accent: #0d736f`), `agentes` (`#2d5b88`), `automatizacion` (`#c25e28`), `empresa` (`#2b7a52`), `estrategia` (`#7c4d8a`), `proyecto` (`#a6761d`) — adapted nicely in dark mode!

---

## 2. Portada (`index.html`) — Escritorio de Estudio + Clear Status Separation

### 2.1 Active Study Desk (`.study-desk`) inside `<header class="desk-hero">`
- Two-column asymmetric editorial header (`grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.95fr)` on desktop, single column on mobile):
  - **Left (`.desk-main`):**
    - Eyebrow: `PROGRAMA AUTODIDACTA · 20 SEMANAS`
    - `<h1>IA aplicada a banca</h1>`
    - Crisp subtitle: `Tu escritorio de estudio: apuntes interactivos, práctica guiada y seguimiento real semana a semana.`
    - **Active Week Callout (`.active-week-card`):**
      - `Semana 1 en curso · Fundamentos I`
      - Dynamic next step `<p id="desk-next-step" data-next-step>Siguiente paso: 1. Lectura del apunte y ruta mínima (1 h)</p>` (updated live by `cuaderno.js` based on first unchecked step of Semana 1!)
      - Actions: `<a class="btn-primary" href="semana-01.html">Continuar Semana 1</a>` + `<a class="btn-secondary" href="bitacora.html">Bitácora y brechas</a>`
  - **Right (`.desk-progress-card`):**
    - `<h2>Tu avance real</h2>`
    - Native `<progress id="global-progress" max="120" value="0" aria-labelledby="progreso-global-title"></progress>`
    - `<p id="global-progress-text" class="progress-meta" role="status" aria-live="polite">0 de 20 semanas logradas · 0 de 120 hitos</p>`
    - Compact 3-stat row (`.desk-stats`):
      - `[data-stat-weeks]` (`0/20` Semanas logradas)
      - `[data-stat-steps]` (`0/120` Hitos completados)
      - `[data-stat-gaps]` (`0/11` Brechas cerradas)

### 2.2 Week Cards (`index.html`) — Unambiguous Study Progress vs. Draft Note Tag
- **NEVER show a green "Completo" badge next to `0/6`!**
- Each `<li data-week-card="NN">` inside `.week-list` has:
  ```html
  <li data-week-card="01" data-study-state="idle">
    <a href="semana-01.html" class="week-card-link">
      <span class="week-num">Sem. 01</span>
      <span class="week-info">
        <strong class="week-title">Cómo funciona un LLM</strong>
        <span class="week-meta-row">
          <span class="week-date">Apunte 17-11-2026</span>
          <!-- ONLY for Weeks 4-20 (drafts): <span class="draft-tag">Borrador</span> -->
          <!-- ONLY for Week 1 pilot: <span class="pilot-tag">Edición interactiva</span> -->
        </span>
      </span>
      <span class="week-study-col">
        <span class="study-state-badge" data-week-state="01">Sin iniciar</span>
        <span class="week-progress-pill" data-week-progress="01" aria-label="Progreso semana 1">0/6</span>
        <span class="mini-bar" aria-hidden="true"><span class="mini-bar-fill" data-week-bar="01"></span></span>
      </span>
    </a>
  </li>
  ```
- `cuaderno.js` updates `data-study-state` (`idle` | `active` | `done`), `[data-week-state="NN"]` (`Sin iniciar` | `En curso` | `Lograda`), `[data-week-progress="NN"]` (`N/6`), and `[data-week-bar="NN"]` (`style.width = (n/6*100)%`)!

---

## 3. Semana 1 Pilot (`semana-01.html`) — Reading Comfort, Multimedia & 4 Micro-Interactions

### 3.1 Editorial Hero with Nano Banana Illustration
- `.lesson-hero-editorial`: 2-column split on desktop (left: eyebrow, serif `<h1>`, lead `<p>`, badges; right: `<figure class="hero-art"><img src="assets/semana-01/hero-llm.jpg" alt="..." width="1408" height="768" fetchpriority="high" decoding="async"></figure>`).
- Keep hero crisp and grounded on warm ivory/subtle card frame in light mode, clean framed border in dark mode (so the warm ivory illustration sits intentionally like a printed art plate!).

### 3.2 Reading Comfort Bar (`.comfort-bar`) at top of `.reading`
```html
<div class="comfort-bar" role="region" aria-label="Preferencias de lectura">
  <div class="comfort-group" role="group" aria-label="Tamaño de letra">
    <span class="comfort-label">Texto</span>
    <button type="button" class="comfort-btn" data-font-scale-btn="sm" aria-pressed="false" aria-label="Texto compacto">A−</button>
    <button type="button" class="comfort-btn" data-font-scale-btn="md" aria-pressed="true" aria-label="Texto estándar">A</button>
    <button type="button" class="comfort-btn" data-font-scale-btn="lg" aria-pressed="false" aria-label="Texto grande">A+</button>
  </div>
  <button type="button" class="comfort-btn" id="focus-mode-toggle" aria-pressed="false">Modo foco</button>
  <span class="comfort-progress" id="chapter-read-summary" role="status" aria-live="polite">0 de 7 secciones leídas</span>
</div>
```

### 3.3 Embedded Editorial SVG Artworks (in Semana 1 chapters)
- Cap. 2: `<figure class="editorial-figure"><img src="assets/semana-01/jerarquia-ia.svg" alt="..." loading="lazy" decoding="async"><figcaption>...</figcaption></figure>`
- Cap. 3.7: `<figure class="editorial-figure"><img src="assets/semana-01/alucinacion-vs-evidencia.svg" alt="..." loading="lazy" decoding="async"><figcaption>...</figcaption></figure>`
- Cap. 4.2: `<figure class="editorial-figure"><img src="assets/semana-01/cuatro-ecosistemas.svg" alt="..." loading="lazy" decoding="async"><figcaption>...</figcaption></figure>`

### 3.4 YouTube Facade Video Cards (`.yt-grid` / `.yt-facade`)
Placed inside Cap. 3 (Karpathy Spanish `eiJUl90Qw38` + 3Blue1Brown Transformers `wjZofJX0v4M`) and Cap. 3.4 (3Blue1Brown Attention `eMlx5fFNoYc`):
```html
<div class="yt-facade" data-yt-id="eiJUl90Qw38" data-yt-title="Andrej Karpathy · Introducción a los LLM (español)">
  <button type="button" class="yt-trigger" aria-label="Reproducir video: Andrej Karpathy · Introducción a los LLM (español)">
    <img src="https://i.ytimg.com/vi/eiJUl90Qw38/hqdefault.jpg" alt="" loading="lazy" decoding="async" width="480" height="360">
    <span class="yt-play" aria-hidden="true"></span>
    <span class="yt-duration">59:47 · Español</span>
  </button>
  <div class="yt-meta">
    <strong>Andrej Karpathy · Introducción a los LLM (español)</strong>
    <p>Complementa secciones 2 y 3 · Ruta mínima esencial.</p>
  </div>
</div>
```
- On click, `cuaderno.js` replaces `.yt-trigger` with `<div class="yt-embed"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" title="${title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`.

### 3.5 Micro-Interaction 1 — Temperature & Next-Token Simulator (`[data-sim="temperature"]`) in Cap. 3.6
```html
<section class="interactive-lab" data-sim="temperature" aria-labelledby="sim-temp-title">
  <span class="lab-kicker">Laboratorio interactivo · Predicción y temperatura</span>
  <h4 id="sim-temp-title">Cómo cambia la elección del siguiente token</h4>
  <p class="lab-prompt">Contexto bancario: <q>El cliente reportó un cargo desconocido y el ejecutivo…</q></p>
  <div class="lab-controls">
    <label for="temp-slider">Temperatura: <strong data-temp-value>0.3</strong></label>
    <input id="temp-slider" type="range" min="0" max="1.2" step="0.1" value="0.3" data-temp-slider>
    <button type="button" class="btn-primary" data-temp-sample>Muestrear siguiente token</button>
  </div>
  <ul class="prob-bars" data-prob-bars aria-live="polite"></ul>
  <p class="lab-output" data-temp-output role="status" aria-live="polite"></p>
</section>
```

### 3.6 Micro-Interaction 2 — 7-Piece Prompt Lab (`[data-sim="prompt-lab"]`) in Cap. 5.3
```html
<section class="interactive-lab" data-sim="prompt-lab" aria-labelledby="sim-prompt-title">
  <span class="lab-kicker">Laboratorio interactivo · Anatomía de un prompt</span>
  <h4 id="sim-prompt-title">Activa las 7 piezas y observa cómo cambia la calidad</h4>
  <div class="prompt-toggles" role="group" aria-label="Componentes del prompt">
    <label class="toggle-chip"><input type="checkbox" data-piece="rol" checked><span>1. Rol</span></label>
    <label class="toggle-chip"><input type="checkbox" data-piece="contexto" checked><span>2. Contexto</span></label>
    <label class="toggle-chip"><input type="checkbox" data-piece="tarea" checked><span>3. Tarea</span></label>
    <label class="toggle-chip"><input type="checkbox" data-piece="insumo"><span>4. Insumo delimitado</span></label>
    <label class="toggle-chip"><input type="checkbox" data-piece="formato"><span>5. Formato</span></label>
    <label class="toggle-chip"><input type="checkbox" data-piece="restricciones"><span>6. Restricciones</span></label>
    <label class="toggle-chip"><input type="checkbox" data-piece="ejemplos"><span>7. Ejemplo</span></label>
  </div>
  <div class="prompt-score-row">
    <span class="prompt-score-label" data-prompt-score>3 de 7 piezas activas</span>
    <progress class="prompt-score-bar" max="7" value="3" data-prompt-meter aria-label="Nivel de completitud del prompt"></progress>
    <button type="button" class="btn-secondary" data-prompt-copy>Copiar prompt armado</button>
  </div>
  <pre class="prompt-preview" data-prompt-preview></pre>
  <p class="lab-feedback" data-prompt-feedback role="status" aria-live="polite"></p>
</section>
```

### 3.7 Micro-Interaction 3 — Glossary Table / Flashcards Mode (`[data-flashcards]`) in Cap. 7
- Wrapped inside `#capitulo-7` (Glosario):
  - Mode switcher: `<div class="view-switch" role="group" aria-label="Vista del glosario"><button type="button" class="switch-btn" data-glossary-mode="table" aria-pressed="true">Tabla</button><button type="button" class="switch-btn" data-glossary-mode="cards" aria-pressed="false">Flashcards (11)</button></div>`
  - Original responsive `.table-wrapper` (`data-glossary-table`) + interactive `.flashcard-deck` (`data-flashcards`, initially `hidden`):
    - `<button type="button" class="flashcard" data-flashcard-flip aria-pressed="false">` showing `.flashcard-front` (term) and `.flashcard-back` (definition)
    - Controls: Anterior (`data-fc-prev`), Siguiente (`data-fc-next`), counter (`data-fc-counter`), and `"Lo domino"` checkbox (`data-fc-known`) persisted in `localStorage`!

### 3.8 Micro-Interaction 4 — Chapter Read Toggle + Guided Hint in Control Questions
- At the footer of each main chapter `<section class="study-chapter concept" id="capitulo-N">` in Semana 1:
  ```html
  <div class="chapter-footer">
    <button type="button" class="chapter-read-btn" data-chapter-read="w01-capitulo-1" data-chapter-anchor="capitulo-1" aria-pressed="false">
      <span class="chapter-check" aria-hidden="true"></span>
      <span>Marcar sección leída</span>
    </button>
  </div>
  ```
- Inside each `<details class="control-question">` in Semana 1, include a nested `<details class="control-hint"><summary>Ver pista / criterio clave</summary><div class="details-body"><p>...</p></div></details>` with concise banking-applied guidance!
