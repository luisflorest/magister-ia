(() => {
  "use strict";

  const STORAGE_KEY = "magister-ia:labs:engine:v1";
  const NOTICE = "Ejercicio didáctico con datos ficticios; no envía nada a internet.";
  const GRID = "display:grid; grid-template-columns:minmax(0,1fr); gap:0.65rem; min-width:0;";
  const CARD = GRID + " padding:0.85rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); background:var(--bg-canvas);";
  const FIELD = "box-sizing:border-box; inline-size:100%; max-inline-size:100%; min-width:0; min-block-size:2.5rem; padding:0.45rem 0.6rem; border:1px solid var(--border-strong); border-radius:var(--radius-sm); background:var(--bg-surface); color:var(--ink-primary); font:inherit;";
  const FEEDBACK = "min-width:0; padding:0.6rem 0.75rem; border-radius:var(--radius-sm); overflow-wrap:anywhere;";
  const CORRECT = " border-inline-start:4px solid var(--accent); background:var(--badge-complete-bg); color:var(--badge-complete-ink);";
  const REVIEW = " border-inline-start:4px solid var(--danger-border); background:var(--danger-bg); color:var(--danger-ink);";
  const WRAP = "min-width:0; overflow-wrap:anywhere;";
  const LABEL = "display:flex; align-items:baseline; gap:0.45rem; margin:0.2rem 0; min-width:0;";

  function element(tag, value = "", css = "") {
    const node = document.createElement(tag);
    node.textContent = value;
    if (css) node.style.cssText = css;
    return node;
  }

  function labelFor(control, text, css) {
    const label = element("label", "", css);
    label.htmlFor = control.id;
    label.append(control, element("span", text, WRAP));
    return label;
  }

  function readStorage() {
    try {
      const data = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
      if (data && typeof data === "object" && !Array.isArray(data)) return data;
    } catch {
      // El laboratorio sigue funcionando en memoria.
    }
    return {};
  }

  function save(id, type, answers, reviewed) {
    try {
      const all = { ...readStorage(), [id]: { type, answers, reviewed } };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
    } catch {
      // El laboratorio sigue funcionando en memoria.
    }
  }

  function scenario(item, base, saved) {
    const card = element("fieldset", "", CARD);
    card.append(element("legend", item.title, "max-inline-size:100%; padding-inline:0.25rem; font-weight:650; overflow-wrap:anywhere;"));
    const prompt = element("p", item.prompt, "margin:0; font-size:0.92rem; color:var(--ink-secondary); overflow-wrap:anywhere;");
    prompt.id = `${base}-prompt`;
    card.append(prompt);
    let answer;
    if (item.control === "radio") {
      const radios = item.options.map((option, index) => {
        const radio = Object.assign(element("input"), {
          type: "radio", name: base, id: `${base}-option-${index}`, value: option.id, checked: option.id === saved
        });
        card.append(labelFor(radio, option.label, LABEL));
        return radio;
      });
      answer = () => radios.find((radio) => radio.checked)?.value ?? "";
    } else {
      const select = Object.assign(element("select", "", FIELD), { id: base });
      select.append(Object.assign(element("option", "Sin elegir"), { value: "" }));
      for (const option of item.options) select.append(Object.assign(element("option", option.label), { value: option.id }));
      select.value = item.options.some(({ id }) => id === saved) ? saved : "";
      const label = element("label", "Tu decisión", GRID + " gap:0.25rem;");
      label.htmlFor = base;
      label.append(select);
      card.append(label);
      answer = () => select.value;
    }

    function assess(value) {
      const chosen = item.options.find(({ id }) => id === value);
      const options = item.options.map((option) => {
        const label = item.correct.includes(option.id) ? `${option.label} (aceptada)` : option.label;
        return `${label} · ${option.explanation}${option.nuance ? ` ${option.nuance}` : ""}`;
      });
      return {
        answer: chosen?.policy ?? chosen?.label ?? "Sin selección",
        complete: Boolean(chosen),
        correct: item.correct.includes(value),
        explanation: chosen?.explanation ?? "Selecciona una opción.",
        options
      };
    }

    return { card, target: card, title: item.title, answer, assess, describedBy: prompt.id };
  }

  function risk(item, base, saved) {
    const card = element("div", "", CARD);
    const checkbox = Object.assign(element("input"), { type: "checkbox", id: base, checked: saved === true });
    card.append(labelFor(checkbox, item.label, LABEL));
    return {
      card, target: checkbox, title: item.label, answer: () => checkbox.checked,
      assess: (value) => ({
        answer: value ? "Marcado" : "Sin marcar",
        complete: true,
        correct: value === item.risk,
        explanation: `${item.risk ? "Corresponde marcarlo." : "Corresponde dejarlo sin marcar."} ${item.explanation}`
      })
    };
  }

  function mapping(item, base, saved) {
    const card = element("div", "", CARD);
    const label = element("label", item.label, "display:block; font-weight:650; overflow-wrap:anywhere;");
    label.htmlFor = base;
    card.append(label);
    if (item.hint) {
      const hint = element("p", item.hint, "margin:0.15rem 0 0.35rem; font-size:0.85rem; color:var(--ink-secondary); overflow-wrap:anywhere;");
      hint.id = `${base}-hint`;
      card.append(hint);
    }
    const input = Object.assign(element("input", "", FIELD + " font-family:var(--font-mono);"), {
      type: "text", id: base, autocomplete: "off", spellcheck: false, value: typeof saved === "string" ? saved : ""
    });
    input.setAttribute("autocapitalize", "none");
    card.append(input);
    const accepted = Array.isArray(item.accepted) ? item.accepted : [item.accepted];
    return {
      card, target: input, title: item.label, answer: () => input.value, describedBy: item.hint ? `${base}-hint` : "",
      assess: (value) => ({
        answer: value.trim() ? value : "Sin expresión",
        complete: Boolean(value.trim()),
        correct: accepted.includes(value),
        explanation: value.trim() ? item.explanation : "Escribe una ruta o expresión."
      })
    };
  }

  function button(text, className = "btn-primary") {
    return Object.assign(element("button", text, "max-width:100%; white-space:normal;"), { type: "button", className });
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
    } catch {
      // Algunos navegadores bloquean la API del portapapeles.
    }
    const active = document.activeElement;
    const input = Object.assign(element("textarea", "", "position:fixed; opacity:0;"), { value: text, readOnly: true });
    document.body.append(input);
    try {
      input.select();
      if (!document.execCommand("copy")) throw new Error("No se pudo copiar.");
    } finally {
      input.remove();
      active?.focus();
    }
  }

  const types = {
    "escenarios-eleccion": { list: "scenarios", render: scenario, summary: "Política resultante" },
    "clasificar-riesgos": { list: "items", render: risk, summary: "Clasificación de riesgos" },
    "mapeo-campos": { list: "fields", render: mapping, summary: "Resultado del mapeo" }
  };

  function init(section) {
    const { sim: id, engine: type } = section.dataset;
    const data = JSON.parse(section.querySelector("script[data-lab-data]").textContent);
    if (!Object.hasOwn(types, type) || !id || !Array.isArray(data[types[type].list]) || !data[types[type].list].length) {
      throw new Error("Datos del laboratorio inválidos.");
    }
    const { list, render, summary } = types[type];
    const stored = readStorage()[id];
    let saved = stored?.type === type ? stored.answers : null;
    let reviewed = stored?.type === type && stored.reviewed === true;
    const controls = element("div", "", "display:grid; gap:1rem; grid-template-columns:minmax(0,1fr); min-width:0; margin-block-end:1rem;");
    const notice = element("p", NOTICE, "margin:0 0 1rem; padding:0.7rem 0.9rem; min-width:0; overflow-wrap:anywhere; background:var(--banner-prelim-bg); border:1px solid var(--banner-prelim-border); border-inline-start:4px solid var(--banner-prelim-border); border-radius:var(--radius-sm); color:var(--banner-prelim-ink); font-weight:650;");
    notice.setAttribute("role", "note");
    const source = document.createDocumentFragment();
    if (type === "mapeo-campos") {
      const heading = element("h4", "Datos de entrada (JSON)");
      heading.id = `sim-${id}-source`;
      const json = element("pre", JSON.stringify(data.source, null, 2), "margin:0 0 1rem; padding:0.75rem; min-width:0; max-height:22rem; overflow:auto; white-space:pre-wrap; overflow-wrap:anywhere; background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:var(--radius-sm); color:var(--ink-primary); font-family:var(--font-mono); font-size:0.85rem;");
      json.tabIndex = 0;
      json.setAttribute("aria-labelledby", heading.id);
      source.append(heading, json);
    }
    const score = element("p", "", "margin:0 0 0.75rem; padding:0.75rem; min-width:0; overflow-wrap:anywhere; background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:var(--radius-sm); font-family:var(--font-mono); font-weight:700; color:var(--ink-primary);");
    const decisions = element("ol", "", "min-width:0; padding-inline-start:1.5rem;");
    const detail = element("details", "", "margin-block-start:1rem; min-width:0; padding:0.75rem; background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:var(--radius-sm);");
    const trace = element("pre", "", "margin:0.75rem 0 0; padding:0.75rem; background:var(--code-bg); border:1px solid var(--border-subtle); border-radius:var(--radius-sm); font-family:var(--font-mono); font-size:0.8rem; line-height:1.5; overflow:auto; max-height:40vh; white-space:pre-wrap; overflow-wrap:anywhere; min-width:0;");
    trace.tabIndex = 0;
    trace.setAttribute("aria-label", "Resultado en Markdown");
    detail.append(element("summary", "Ver resultado en Markdown", "cursor:pointer; font-weight:650;"), trace);

    const status = element("p", "", WRAP);
    status.className = "lab-feedback";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.setAttribute("aria-atomic", "true");
    const review = button("Revisar respuestas");
    const reset = button("Reiniciar respuestas", "btn-secondary");
    const copy = button("Copiar resultado en Markdown");
    const actions = element("div", "", "display:flex; flex-wrap:wrap; gap:0.5rem; min-width:0; margin-block-end:1rem;");
    actions.append(review, reset, copy);

    function buildCards() {
      return data[list].map((item, index) => {
        const base = `sim-${id}-field-${index}`;
        const view = render(item, base, saved?.[item.id]);
        view.feedback = element("div", "", FEEDBACK);
        view.feedback.id = `${base}-result`;
        view.target.setAttribute("aria-describedby", [view.describedBy, view.feedback.id].filter(Boolean).join(" "));
        view.card.append(view.feedback);
        return { ...view, id: item.id };
      });
    }

    let cards = buildCards();
    controls.append(...cards.map(({ card }) => card));

    function update() {
      let correct = 0;
      const lines = [];
      decisions.replaceChildren();
      for (const { title, answer, assess, feedback } of cards) {
        const result = assess(answer());
        if (result.correct) correct++;
        const mark = result.correct ? "Correcto" : result.complete ? "Revisar" : "Pendiente";
        const description = reviewed ? `${result.answer} · ${mark}` : result.answer;
        const decision = element("li", "", WRAP);
        decision.append(element("strong", `${title} · `), description);
        decisions.append(decision);
        lines.push(`- **${markdownText(title)}** · ${markdownText(description)}`);
        feedback.hidden = !reviewed;
        if (!reviewed) continue;
        feedback.style.cssText = FEEDBACK + (result.correct ? CORRECT : REVIEW);
        feedback.replaceChildren(element("strong", `${mark} · `), result.explanation);
        lines.push(`  ${markdownText(result.explanation)}`);
        if (result.options) {
          const guide = element("details", "", "min-width:0; margin-block-start:0.5rem;");
          const options = element("ul", "", "margin-block-end:0; padding-inline-start:1.25rem;");
          for (const option of result.options) {
            options.append(element("li", option));
            lines.push(`  - ${markdownText(option)}`);
          }
          guide.append(element("summary", "Comparar las opciones"), options);
          feedback.append(guide);
        }
      }
      score.textContent = reviewed ? `Puntaje · ${correct} de ${cards.length}` : "Pendiente de revisión";
      const title = data.title ?? section.querySelector("h3")?.textContent ?? "Laboratorio";
      trace.textContent = [`## ${markdownText(title)}`, "", `> ${NOTICE}`, "", score.textContent, "", `### ${summary}`, "", ...lines].join("\n");
    }

    function persist() {
      saved = Object.fromEntries(cards.map(({ id, answer }) => [id, answer()]));
      save(id, type, saved, reviewed);
    }

    controls.addEventListener("input", () => {
      reviewed = false;
      persist();
      update();
      status.textContent = "";
    });
    review.addEventListener("click", () => {
      reviewed = true;
      persist();
      update();
      status.textContent = `${score.textContent}. Revisa el detalle junto a cada respuesta.`;
    });
    reset.addEventListener("click", () => {
      reviewed = false;
      saved = null;
      cards = buildCards();
      controls.replaceChildren(...cards.map(({ card }) => card));
      persist();
      update();
      status.textContent = "Respuestas reiniciadas.";
    });
    copy.addEventListener("click", async () => {
      try {
        await copyText(trace.textContent);
        status.textContent = "Resultado copiado en Markdown.";
      } catch {
        detail.open = true;
        trace.focus();
        status.textContent = "No se pudo copiar. Selecciona el texto del resultado en Markdown.";
      }
    });

    update();
    section.append(notice, source, controls, element("h4", summary), score, decisions, actions, status, detail);
  }

  function markdownText(value) {
    return value.replace(/\s*[\r\n]+\s*/g, " ").replace(/[\\`*_{}\[\]()<>#+!|]/g, "\\$&");
  }

  function boot() {
    for (const section of document.querySelectorAll("section.interactive-lab[data-engine]:not([data-engine-ready])")) {
      section.setAttribute("data-engine-ready", "");
      try {
        init(section);
      } catch {
        const error = element("p", "No se pudo cargar este laboratorio. Revisa sus datos.", WRAP);
        error.setAttribute("role", "status");
        section.append(error);
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
