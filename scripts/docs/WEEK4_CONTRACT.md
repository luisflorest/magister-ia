# Week 4 Full Interactive Contract — Closing Block 1 (Fundamentos y gobierno)

Extends `scripts/docs/BLOCK1_CONTRACT.md` to graduate **Semana 4 (`semana-04.html`)** from preliminary draft to **Full Interactive Edition** (`data-pilot="true"`), completing the entire **Block 1 (Semanas 01 a 04)**.

---

## 1. Portada (`index.html`)

- Semanas **01, 02, 03 y 04** show `<span class="pilot-tag">Edición interactiva</span>` and date `04-12-2026` on Semana 4 (S05–S20 keep `<span class="draft-tag">Borrador</span>`).

---

## 2. Semana 4 Editorial Upgrades (`semana-04.html`, `data-pilot="true"`)

- **Graduate from draft to definitive (04-12-2026):**
  - Hero badge: `<span class="week-badge badge-complete">Apunte completo</span>` + reading time + `04-12-2026`.
  - Remove `.prelim-banner` on Semana 4; instead place a concise `.update-banner` (role="note") noting verification on **04-12-2026**: Microsoft 365 Copilot / Work IQ (included in Premium; API/custom agents billed via Copilot Credits) and Block 1 alignment with **Ley N° 21.855** (vigencia Ley 21.719 al 15-10-2027).
  - Update Cap. 2 Work IQ callout to note Copilot Credits for custom agents/API, and update Cap. 6 Semana 3 bullet to cite **Ley 21.719 / Ley 21.855 (vigencia 15-10-2027)**.
  - Fix duplicate `Tabla 2` numbering (ensure unique sequential captions: `Tabla 1`, `Tabla 2`, `Tabla 3`, `Tabla 4`, `Tabla 5`) and remove duplicate intro paragraph in `#autoevaluacion`!
  - Update tutor prompt in `#tutor` so it no longer calls Week 4 a "versión preliminar del 22-11-2026" (now verified 04-12-2026, asking to check any newer M365 Copilot change if applicable).
- **Hero, Comfort Bar & Visuals:**
  - `.lesson-hero-editorial` with `<figure class="hero-art"><img src="assets/semana-04/hero-ofimatica.svg" alt="..." width="920" height="512" fetchpriority="high" decoding="async"></figure>`.
  - `.comfort-bar` (`0 de 8 secciones leídas`).
  - `.viz-jump` in Cap. 1 linking to `#visual-permisos`, `#visual-flujo`, `#sim-roi-title`, `#sim-flow-title`, `#sim-exam-title`.
  - 2 Editorial SVG figures (with `role="region" tabindex="0" aria-label="..."`):
    - Cap. 3.2: `assets/semana-04/niveles-copilot-oversharing.svg`
    - Cap. 4: `assets/semana-04/frontera-irregular-flujo.svg`
  - 2 `.week-visual` diagrams:
    - Cap. 3.2: `#visual-permisos` — *Capas de permisos y sobreexposición en SharePoint*
    - Cap. 5: `#visual-flujo` — *Anatomía de un flujo documentado de 7 campos*
  - 2 Verified YouTube Facades (oEmbed verified 04-12-2026):
    - Cap. 3.2: `F1ARVMTBAak` — *Microsoft Mechanics · Oversharing Control at Enterprise Scale (Microsoft 365 Copilot & Purview)* (`Inglés · subt. ES`)
    - Cap. 4: `dPJ6Bxsky0s` — *Stanford Digital Economy Lab · Ethan Mollick: "Navigating the Jagged Technological Frontier"* (`Inglés · subt. ES`)
    - Also add both verified videos inside `#bib-accordion-w04` under a collapsed `<details class="bib-group">Videos <span class="bib-count">(2)</span></details>` with `<span class="bib-tag">Video en la lectura</span>`!
- **Glossary Flashcards (`#capitulo-8`):**
  - `Tabla / Flashcards (10)` with `data-fc-prefix="fc-w04-"` and `<script type="application/json" data-flashcards-data>`.
- **Chapter Read Toggles & Guided Control Hints:**
  - `data-chapter-read="w04-capitulo-1..8"` on all 8 chapters + `<details class="control-hint">` inside all 4 control questions of Semana 4!

---

## 3. Three Exclusive Interactive Labs for Semana 4

### Lab 1 — Calculadora de Frontera Irregular y Ahorro Real (`[data-sim="roi-ofimatica"]`, Cap. 4)
```html
<section class="interactive-lab" data-sim="roi-ofimatica" aria-labelledby="sim-roi-title">
  <span class="lab-kicker">Laboratorio interactivo · Frontera irregular y medición real</span>
  <h4 id="sim-roi-title">Calcula el ahorro neto real incluyendo la corrección</h4>
  <p class="lab-prompt">Elige una tarea de oficina bancaria y ajusta los tiempos reales para comprobar si el ahorro sobrevive a la revisión humana.</p>
  <div class="roi-presets" role="group" aria-label="Elegir tarea bancaria" data-roi-presets></div>
  <div class="roi-sliders">
    <div class="roi-slider-row">
      <label for="roi-base">Tiempo sin IA: <strong data-roi-base-val>45 min</strong></label>
      <input id="roi-base" type="range" min="10" max="120" step="5" value="45" data-roi-base>
    </div>
    <div class="roi-slider-row">
      <label for="roi-ai">Preparación con IA: <strong data-roi-ai-val>10 min</strong></label>
      <input id="roi-ai" type="range" min="2" max="90" step="1" value="10" data-roi-ai>
    </div>
    <div class="roi-slider-row">
      <label for="roi-review">Revisión y corrección humana: <strong data-roi-review-val>12 min</strong></label>
      <input id="roi-review" type="range" min="0" max="90" step="1" value="12" data-roi-review>
    </div>
  </div>
  <div class="sim-metrics" data-roi-metrics></div>
  <p class="lab-feedback" data-roi-feedback role="status" aria-live="polite"></p>
</section>
```

### Lab 2 — Constructor de Ficha de Flujo Documentado (`[data-sim="flow-builder"]`, Cap. 5)
```html
<section class="interactive-lab" data-sim="flow-builder" aria-labelledby="sim-flow-title">
  <span class="lab-kicker">Laboratorio interactivo · Entregable de la semana</span>
  <h4 id="sim-flow-title">Construye y valida una ficha de flujo documentado</h4>
  <p class="lab-prompt">Completa los 7 campos de la tabla, revisa las alertas de gobierno (S3) y copia tu ficha lista en Markdown para el portafolio.</p>
  <div class="flow-form" data-flow-form>
    <div class="flow-grid">
      <label class="flow-field"><span>1. Tarea y frecuencia</span><input type="text" data-flow-field="tarea" value="Resumen de minuta semanal de mesa de demanda (1 vez por semana)"></label>
      <label class="flow-field"><span>2. Herramienta y licencia</span>
        <select data-flow-field="herramienta">
          <option value="copilot-basic" selected>Copilot Chat (Basic · cuenta corporativa)</option>
          <option value="copilot-premium">Microsoft 365 Copilot (Premium · corporativa)</option>
          <option value="copilot-free">Copilot gratuito (cuenta personal)</option>
          <option value="gemini-personal">Gemini / ChatGPT (cuenta personal)</option>
        </select>
      </label>
      <label class="flow-field"><span>3. Clasificación del dato (S3)</span>
        <select data-flow-field="clase">
          <option value="publica">Pública / Ficticia (práctica)</option>
          <option value="interna" selected>Interna (minutas, procedimientos)</option>
          <option value="confidencial">Confidencial (estrategia, metas inéditas)</option>
          <option value="restringida">Restringida (clientes, secreto bancario)</option>
        </select>
      </label>
      <label class="flow-field"><span>6. Medición (sin IA / con IA / corrección)</span><input type="text" data-flow-field="medicion" value="40 min sin IA → 8 min con IA + 12 min cotejo (ahorro neto: 20 min)"></label>
    </div>
    <label class="flow-field"><span>4. Prompt (objetivo, contexto, fuentes y expectativas)</span><textarea rows="3" data-flow-field="prompt">Resume los acuerdos de &lt;minuta&gt; en tabla con responsable y fecha. Usa solo el texto adjunto; si falta responsable o fecha, escribe «sin dato».</textarea></label>
    <label class="flow-field"><span>5. Revisión humana contra el original</span><input type="text" data-flow-field="revision" value="Cotejar cada acuerdo, responsable y plazo con las notas originales antes de circular."></label>
    <label class="flow-field"><span>7. Riesgos y control de detección</span><input type="text" data-flow-field="riesgos" value="Riesgo de omitir un acuerdo o asignar mal un responsable; se mitiga con revisión línea por línea y etiqueta de confidencialidad."></label>
  </div>
  <ul class="flow-alerts" data-flow-alerts aria-live="polite"></ul>
  <div class="prompt-score-row">
    <span class="prompt-score-label" data-flow-status>Ficha lista para exportar</span>
    <button type="button" class="btn-primary" data-flow-copy>Copiar ficha en Markdown</button>
  </div>
  <pre class="prompt-preview" data-flow-preview></pre>
</section>
```

### Lab 3 — Simulador de Examen Oral del Bloque 1 (`[data-sim="block1-exam"]`, Cap. 6)
```html
<section class="interactive-lab" data-sim="block1-exam" aria-labelledby="sim-exam-title">
  <span class="lab-kicker">Simulador de cierre · Examen oral del Bloque 1 (S1 a S4)</span>
  <h4 id="sim-exam-title">Práctica a libro cerrado: 12 preguntas integradoras</h4>
  <p class="lab-prompt">Responde cada pregunta en voz alta en 60–90 segundos sin mirar los apuntes, luego abre la rúbrica (nota 5 y nota 7) y evalúa tu respuesta.</p>
  <div class="exam-toolbar">
    <span class="exam-counter" data-exam-counter role="status" aria-live="polite">Pregunta 1 de 12 · Semana 1</span>
    <div class="exam-timer-group">
      <span class="exam-timer" data-exam-timer aria-live="off">01:30</span>
      <button type="button" class="btn-secondary" data-exam-timer-toggle>Iniciar 90 s</button>
      <button type="button" class="btn-secondary" data-exam-timer-reset>Reiniciar</button>
    </div>
  </div>
  <div class="exam-card" data-exam-card>
    <span class="exam-week-tag" data-exam-week-tag>Semana 1 · Fundamentos I</span>
    <p class="exam-question" data-exam-question></p>
    <details class="exam-rubric" data-exam-rubric>
      <summary>Ver criterios de nota 5 y nota 7 (rúbrica)</summary>
      <div class="details-body" data-exam-rubric-body></div>
    </details>
    <div class="scenario-options exam-ratings" role="group" aria-label="Autoevaluar respuesta oral" data-exam-ratings>
      <button type="button" class="option-btn" data-exam-rate="logrado" aria-pressed="false">✓ Logrado (≥ 5,5)</button>
      <button type="button" class="option-btn" data-exam-rate="medias" aria-pressed="false">~ A medias (4,5–5,4)</button>
      <button type="button" class="option-btn" data-exam-rate="repasar" aria-pressed="false">✕ Repasar (&lt; 4,5)</button>
    </div>
  </div>
  <div class="exam-nav">
    <button type="button" class="btn-secondary" data-exam-prev>Anterior</button>
    <button type="button" class="btn-secondary" data-exam-next>Siguiente</button>
    <button type="button" class="btn-primary" data-exam-copy>Copiar resumen de brechas</button>
  </div>
  <p class="lab-feedback" data-exam-summary role="status" aria-live="polite"></p>
</section>
```
