# Block 1 Full Interactive Contract — Compressed Bibliography + Weeks 2 & 3

Extends `scripts/docs/PILOT_CONTRACT.md` to apply:
1. **Compressed, deduplicated bibliography accordions** across ALL 20 weeks (`#fuentes`).
2. **Full Interactive Edition (`data-pilot="true"`)** to **Semana 1, Semana 2, and Semana 3** (the complete Block 1).

---

## 1. Compressed, Deduplicated Bibliography (`#fuentes`, ALL 20 weeks)

- Keep `<div class="study-note reading-route">` (**Ruta mínima de la semana**) visible at the top of `#fuentes`!
- Wrap ALL remaining bibliography categories (`Videos`, `Lecturas divulgativas`, `Libro de referencia`, `Papers fundamentales`, `Guías oficiales de prompting`, `Cursos y panorama general`, `Normativa chilena`, `Regulación y riesgo de modelo en banca`, etc.) inside:
  ```html
  <div class="accordion bib-accordion" id="bib-accordion-w01" aria-label="Recursos complementarios por categoría">
    <div class="section-head-row bib-head-row">
      <h3>Recursos para profundizar</h3>
      <button type="button" class="btn-secondary" commandfor="bib-accordion-w01" command="--toggle-all" aria-expanded="false">
        <span class="expand">Abrir todas</span>
        <span class="collapse">Cerrar todas</span>
      </button>
    </div>
    <details class="bib-group">
      <summary>Videos <span class="bib-count">(4)</span></summary>
      <div class="details-body">
        <ul class="bibliography">...</ul>
      </div>
    </details>
    ...
  </div>
  ```
- **Strict Deduplication:**
  - **Eliminate duplicate `Referencias adicionales del Word`:** when checking Word bibliography blocks against `Enlaces_SemanaNN.txt`, match by normalized URL (ignoring `http/https`, trailing slash, query params like `hl=es-419`), YouTube ID, AND normalized author/title keywords (e.g. `Karpathy`, `3Blue1Brown`, `Sanderson`) so already-included resources are NEVER dumped again in `Referencias adicionales del Word`. Only render `<details class="bib-group">` for genuinely new extra Word references (expected: 0 across all 20 weeks once properly deduplicated!).
  - Inside `.bib-group > .details-body > ul.bibliography`, if a resource URL is ALSO in `Ruta mínima` (or embedded as `.yt-facade` in the lesson body), either deduplicate exact duplicate links within the same list AND show a quiet badge `<span class="bib-tag">En ruta mínima</span>` or `<span class="bib-tag">Video en la lectura</span>` — never repeat the same URL twice in the same category or dump duplicate `Referencias adicionales`.
  - In Semana 3 `#fuentes`: add official **Ley N° 21.855** (`https://www.bcn.cl/leychile/navegar?idNorma=1230520`, publicada 23-11-2026) under `Normativa chilena`!

---

## 2. Portada (`index.html`)

- Semanas **01, 02 y 03** show `<span class="pilot-tag">Edición interactiva</span>` (S04–S20 keep quiet `<span class="draft-tag">Borrador</span>`).

---

## 3. Semana 2 Interactive Edition (`semana-02.html`, `data-pilot="true"`)

- `.lesson-hero-editorial` with `<figure class="hero-art"><img src="assets/semana-02/hero-ml.svg" alt="..." width="920" height="512" fetchpriority="high" decoding="async"></figure>`.
- `.comfort-bar` (`A− / A / A+`, `Modo foco`, `#chapter-read-summary`: `0 de 9 secciones leídas`).
- 2 Editorial SVG figures:
  - Cap. 3 (`3.2`): `assets/semana-02/fuga-y-particion.svg`
  - Cap. 7: `assets/semana-02/regla-ml-llm.svg`
- Preserve the 2 `.week-visual` diagrams in Semana 2 (`#visual-deriva`, `#visual-matriz`) and add `.viz-jump` in Cap. 1!
- 3 YouTube Facades from `Enlaces_Semana02.txt`:
  - Cap. 4 (`4.1`): StatQuest — *Bias and Variance* (`EuBBz3bI-aA`, `6 min · Inglés / subt. ES`)
  - Cap. 5 (`5.4`): StatQuest — *ROC and AUC, Clearly Explained!* (`4jRBRDbJemM`, `16 min · Inglés / subt. ES`)
  - Cap. 6 (`6.2`): 3Blue1Brown — *But what is a neural network?* (`aircAruvnKk`, `19 min · Audio/subt. ES`)
- **4 Micro-Interactions:**
  1. **Simulador de Umbral y Matriz de Confusión con Clases Desbalanceadas (`[data-sim="threshold-ml"]`)** in Cap. 5 (`5.3`):
     ```html
     <section class="interactive-lab" data-sim="threshold-ml" aria-labelledby="sim-ml-title">
       <span class="lab-kicker">Laboratorio interactivo · Clases desbalanceadas y umbral</span>
       <h4 id="sim-ml-title">Cómo cambia la matriz de confusión al mover el umbral</h4>
       <p class="lab-prompt">Cartera ficticia: <strong>1.000 transacciones</strong> con <strong>2% de fraude</strong> (20 fraudes reales, 980 legítimas).</p>
       <div class="lab-controls">
         <label for="ml-threshold-slider">Umbral de alerta: <strong data-ml-threshold-val>0.50</strong></label>
         <input id="ml-threshold-slider" type="range" min="0.10" max="0.90" step="0.05" value="0.50" data-ml-threshold>
       </div>
       <div class="sim-matrix" data-ml-matrix></div>
       <div class="sim-metrics" data-ml-metrics></div>
       <p class="lab-feedback" data-ml-feedback role="status" aria-live="polite"></p>
     </section>
     ```
  2. **Selector de Técnica Bancaria (`[data-sim="ml-chooser"]`)** in Cap. 7 (*Cuándo no usar IA generativa*):
     ```html
     <section class="interactive-lab" data-sim="ml-chooser" aria-labelledby="sim-chooser-title">
       <span class="lab-kicker">Laboratorio interactivo · Regla, ML clásico o LLM</span>
       <h4 id="sim-chooser-title">Elige la técnica adecuada para 4 casos bancarios</h4>
       <div class="scenario-list" data-scenario-list></div>
       <p class="lab-feedback" data-scenario-summary role="status" aria-live="polite">Responde los 4 casos para ver tu diagnóstico.</p>
     </section>
     ```
  3. **Glosario en Tabla / Flashcards (`#capitulo-9`)**: same exact `[data-glossary-mode="table|cards"]`, `[data-glossary-table]`, `[data-flashcards]` with `<script type="application/json" data-flashcards-data>` and `data-fc-prefix="fc-w02-"` (so `cuaderno.js` persists per-week keys cleanly: `fc-w01-*`, `fc-w02-*`, `fc-w03-*`!).
  4. **Chapter read toggle (`[data-chapter-read="w02-capitulo-1..9"]`)** on all 9 chapters + `<details class="control-hint">` inside all 6 control questions of Semana 2!

---

## 4. Semana 3 Interactive Edition (`semana-03.html`, `data-pilot="true"`)

- `.lesson-hero-editorial` with `<figure class="hero-art"><img src="assets/semana-03/hero-gobierno.svg" alt="..." width="920" height="512" fetchpriority="high" decoding="async"></figure>`.
- Keep `.update-banner` with official verification of **Ley N° 21.855** (15-10-2027).
- `.comfort-bar` (`A− / A / A+`, `Modo foco`, `#chapter-read-summary`: `0 de 11 secciones leídas`).
- 2 Editorial SVG figures:
  - Cap. 5 / 6 (`#capitulo-6`): `assets/semana-03/marco-regulatorio-chile.svg`
  - Cap. 9 (`9.1`): `assets/semana-03/instruccion-vs-control.svg`
- Preserve the 2 `.week-visual` diagrams in Semana 3 (`#visual-clasificacion`, `#visual-triada`) and add `.viz-jump` in Cap. 1!
- **4 Micro-Interactions:**
  1. **Clasificador de Datos y Entorno Autorizado (`[data-sim="data-classifier"]`)** in Cap. 8 (*Clasificación de datos*):
     ```html
     <section class="interactive-lab" data-sim="data-classifier" aria-labelledby="sim-data-title">
       <span class="lab-kicker">Laboratorio interactivo · Clasificación de datos en banca</span>
       <h4 id="sim-data-title">¿Qué nivel tiene cada insumo y dónde puede usarse?</h4>
       <div class="scenario-list" data-classifier-list></div>
       <p class="lab-feedback" data-classifier-summary role="status" aria-live="polite">Evalúa los 5 insumos bancarios para comprobar tu criterio.</p>
     </section>
     ```
  2. **Detector «¿Instrucción o Control Real?» (`[data-sim="control-checker"]`)** in Cap. 9 (*Inyección de prompts*):
     ```html
     <section class="interactive-lab" data-sim="control-checker" aria-labelledby="sim-control-title">
       <span class="lab-kicker">Laboratorio interactivo · Instrucción frente a control técnico</span>
       <h4 id="sim-control-title">Identifica qué medidas resisten una inyección de prompts</h4>
       <div class="scenario-list" data-control-list></div>
       <p class="lab-feedback" data-control-summary role="status" aria-live="polite">Clasifica las 5 medidas propuestas para el agente.</p>
     </section>
     ```
  3. **Glosario en Tabla / Flashcards (`#capitulo-11`)**: same `[data-flashcards]` contract with `data-fc-prefix="fc-w03-"`!
  4. **Chapter read toggle (`[data-chapter-read="w03-capitulo-1..11"]`)** on all 11 chapters + `<details class="control-hint">` inside all 8 control questions of Semana 3!
