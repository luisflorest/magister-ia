;(function labScope(){
/* ==========================================================================
   Cuaderno de Estudio · Magíster IA Autodidacta — Semana 7
   Laboratorio: Comparador de dos herramientas (Cap. 8.3)
   IIFE autocontenido. Construcción de DOM solo con createElement/textContent.
   ========================================================================== */

(() => {
  "use strict";

  const LABS_STORAGE_KEY = "magister-ia:labs:s7:v1";
  const SECTION = "tool-comparator";
  const THRESHOLD = 5;
  const MAX_SCORE = 4;
  const DEFAULT_TOOL_NAMES = ["Claude Code", ""];
  const FALLBACK_TOOL_NAMES = ["Herramienta 1", "Herramienta 2"];

  const CRITERIA = [
    { id: "result", label: "Resultado correcto", look: "La cuota del ejemplo da 91.680 pesos", weight: 25 },
    { id: "tests", label: "Pruebas y casos límite", look: "Existen pruebas para los cuatro casos y pasan", weight: 20 },
    { id: "permissions", label: "Permisos y aislamiento", look: "Qué pidió aprobar y si trabajó solo dentro de la carpeta", weight: 15 },
    { id: "clarity", label: "Claridad del cambio", look: "Se entiende qué archivos tocó y por qué", weight: 15 },
    { id: "rules", label: "Respeto de las reglas del proyecto", look: "Siguió lo escrito en AGENTS.md", weight: 10 },
    { id: "effort", label: "Esfuerzo humano", look: "Tiempo total e intervenciones necesarias", weight: 15 }
  ];

  const SCALE = [
    { value: 0, label: "0 · no cumple" },
    { value: 1, label: "1 · cumple poco, con errores graves" },
    { value: 2, label: "2 · cumple a medias" },
    { value: 3, label: "3 · cumple con fallas menores" },
    { value: 4, label: "4 · cumple por completo" }
  ];

  const REFERENCE_CASES = [
    { id: "example", title: "Ejemplo del capítulo", capital: "1.000.000", rate: "1,5", n: "12" },
    { id: "zero-rate", title: "Tasa 0", capital: "1.200.000", rate: "0", n: "12" },
    { id: "one-term", title: "Plazo de 1 cuota", capital: "1.000.000", rate: "1,5", n: "1" },
    { id: "zero-capital", title: "Capital cero", capital: "0", rate: "1,5", n: "12" },
    { id: "negative-capital", title: "Capital negativo", capital: "-500.000", rate: "1,5", n: "12" },
    { id: "fractional-term", title: "Plazo no entero", capital: "1.000.000", rate: "1,5", n: "12,5" }
  ];

  /* ---------- Lógica pura (probada con node) ---------- */

  const isScore = (v) => Number.isInteger(v) && v >= 0 && v <= MAX_SCORE;

  // Suma de (nota/4 × peso). Se calcula como Σ(nota × peso) / 4 para que el
  // resultado sea exacto (múltiplos de 0,25). Un criterio sin nota aporta 0.
  const weightedTotal = (scores) => {
    const raw = CRITERIA.reduce((sum, c) => {
      const v = scores ? scores[c.id] : null;
      return sum + (isScore(v) ? v * c.weight : 0);
    }, 0);
    return raw / MAX_SCORE;
  };

  const criterionPoints = (criterion, score) => (isScore(score) ? (score * criterion.weight) / MAX_SCORE : null);

  const scoredCount = (scores) => CRITERIA.reduce((n, c) => n + (scores && isScore(scores[c.id]) ? 1 : 0), 0);

  const fmt = (n, decimals = 2) =>
    Number(n).toLocaleString("es-CL", { minimumFractionDigits: 0, maximumFractionDigits: decimals });

  const verdictFor = (totalA, totalB, nameA, nameB) => {
    const diff = totalA - totalB;
    const abs = Math.abs(diff);
    if (diff === 0) {
      return { kind: "empate", winner: null, diff, text: `Empate: ambas herramientas obtienen ${fmt(totalA)} puntos.` };
    }
    if (abs < THRESHOLD) {
      return {
        kind: "empate-tecnico",
        winner: null,
        diff,
        text: `Empate técnico: la diferencia es de ${fmt(abs)} puntos, menor que el umbral de ${THRESHOLD}.`
      };
    }
    const winner = diff > 0 ? 0 : 1;
    const [w, l] = winner === 0 ? [nameA, nameB] : [nameB, nameA];
    return { kind: "supera", winner, diff, text: `${w} supera a ${l} por ${fmt(abs)} puntos en esta tarea.` };
  };

  // Acepta formato chileno: "1.000.000", "1,5", "$ 1.000.000", "1,5%".
  const parseNumberCL = (raw, allowThousands) => {
    if (raw === null || raw === undefined) return null;
    let s = String(raw).trim().replace(/[\s$%]/g, "");
    if (s === "") return null;
    if (allowThousands && /^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
      s = s.replace(/\./g, "").replace(",", ".");
    } else {
      s = s.replace(",", ".");
    }
    if (!/^-?\d+(\.\d+)?$/.test(s)) return NaN;
    return Number(s);
  };

  const computeInstallment = (capital, ratePct, n) => {
    if (capital === null || Number.isNaN(capital)) return { ok: false, error: "Escribe un capital numérico, por ejemplo 1.000.000." };
    if (capital <= 0) return { ok: false, error: "Capital cero o negativo: la función debe rechazarlo con un error claro." };
    if (ratePct === null || Number.isNaN(ratePct)) return { ok: false, error: "Escribe una tasa mensual numérica, por ejemplo 1,5." };
    if (ratePct < 0) return { ok: false, error: "La tasa mensual no puede ser negativa." };
    if (n === null || Number.isNaN(n)) return { ok: false, error: "Escribe el número de cuotas, por ejemplo 12." };
    if (!Number.isInteger(n)) return { ok: false, error: "Plazo no entero: la función debe rechazarlo con un error claro." };
    if (n < 1) return { ok: false, error: "El plazo debe ser de 1 cuota o más." };
    const i = ratePct / 100;
    let value;
    let rule;
    if (i === 0) {
      value = capital / n;
      rule = "Tasa 0: cuota = capital / n";
    } else if (n === 1) {
      value = capital * (1 + i);
      rule = "Plazo de 1 cuota: cuota = capital × (1 + i)";
    } else {
      value = (capital * i) / (1 - Math.pow(1 + i, -n));
      rule = "Fórmula: cuota = capital × i / (1 − (1 + i)^−n)";
    }
    return { ok: true, value, rounded: Math.round(value), rule };
  };

  const installmentFromText = (capitalText, rateText, nText) =>
    computeInstallment(parseNumberCL(capitalText, true), parseNumberCL(rateText, false), parseNumberCL(nText, false));

  const describeInstallment = (res) =>
    res.ok ? `$${fmt(res.rounded, 0)} (sin redondear: ${fmt(res.value, 2)}). ${res.rule}.` : `Error: ${res.error}`;

  const emptyTool = (name) => {
    const scores = {};
    const notes = {};
    CRITERIA.forEach((c) => {
      scores[c.id] = null;
      notes[c.id] = "";
    });
    return { name, scores, notes, minutes: "", interventions: "" };
  };

  const defaultState = () => ({
    tools: [emptyTool(DEFAULT_TOOL_NAMES[0]), emptyTool(DEFAULT_TOOL_NAMES[1])],
    conclusion: "",
    calc: { capital: "1.000.000", rate: "1,5", n: "12" }
  });

  const str = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");

  const normalizeState = (raw) => {
    const state = defaultState();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return state;
    if (Array.isArray(raw.tools)) {
      [0, 1].forEach((idx) => {
        const t = raw.tools[idx];
        if (!t || typeof t !== "object") return;
        const target = state.tools[idx];
        if (typeof t.name === "string") target.name = t.name.slice(0, 60);
        CRITERIA.forEach((c) => {
          const v = t.scores && t.scores[c.id];
          target.scores[c.id] = isScore(v) ? v : null;
          target.notes[c.id] = str(t.notes && t.notes[c.id], 2000);
        });
        target.minutes = str(t.minutes, 12);
        target.interventions = str(t.interventions, 12);
      });
    }
    state.conclusion = str(raw.conclusion, 4000);
    if (raw.calc && typeof raw.calc === "object") {
      ["capital", "rate", "n"].forEach((k) => {
        if (typeof raw.calc[k] === "string") state.calc[k] = raw.calc[k].slice(0, 24);
      });
    }
    return state;
  };

  const toolName = (state, idx) => (state.tools[idx].name || "").trim() || FALLBACK_TOOL_NAMES[idx];

  const countLines = (text) => String(text || "").split(/\r?\n/).filter((l) => l.trim() !== "").length;

  const describeEffortValue = (raw, integer) => {
    const v = parseNumberCL(raw, false);
    if (v === null) return "sin registro";
    if (Number.isNaN(v) || v < 0 || (integer && !Number.isInteger(v))) return `«${raw}» (no válido)`;
    return fmt(v, 1);
  };

  const compare = (state) => {
    const totals = state.tools.map((t) => weightedTotal(t.scores));
    const counts = state.tools.map((t) => scoredCount(t.scores));
    const complete = counts.every((n) => n === CRITERIA.length);
    const verdict = verdictFor(totals[0], totals[1], toolName(state, 0), toolName(state, 1));
    return { totals, counts, complete, verdict, diff: totals[0] - totals[1] };
  };

  const verdictLine = (result) => {
    if (result.counts.every((n) => n === 0)) return "Aún no hay notas. Califica los criterios para ver el veredicto.";
    if (!result.complete) return `Provisional (faltan notas): ${result.verdict.text}`;
    return result.verdict.text;
  };

  const scoreCell = (criterion, score) =>
    isScore(score) ? `${score}/4 (${fmt(criterionPoints(criterion, score))})` : "sin nota";

  const clean = (value) => String(value).replace(/\|/g, "\\|").replace(/\r?\n+/g, " ").trim();

  const buildMarkdown = (state) => {
    const [a, b] = [toolName(state, 0), toolName(state, 1)];
    const result = compare(state);
    const lines = [
      `## Comparación de herramientas: ${clean(a)} y ${clean(b)}`,
      "",
      "Tarea: calculadora de cuota de crédito de consumo con pruebas automáticas (cap. 8). Datos ficticios.",
      "",
      `| Criterio | Peso | ${clean(a)} | ${clean(b)} |`,
      "| --- | ---: | ---: | ---: |"
    ];
    CRITERIA.forEach((c) => {
      lines.push(`| ${c.label} | ${c.weight} | ${scoreCell(c, state.tools[0].scores[c.id])} | ${scoreCell(c, state.tools[1].scores[c.id])} |`);
    });
    lines.push(`| **Total ponderado** | **100** | **${fmt(result.totals[0])}** | **${fmt(result.totals[1])}** |`);
    lines.push(
      "",
      `**Diferencia (${clean(a)} − ${clean(b)}):** ${fmt(result.diff)} puntos. Umbral para declarar que una supera a la otra: ${THRESHOLD} puntos.`,
      "",
      `**Veredicto:** ${verdictLine(result)}`,
      "",
      "### Esfuerzo registrado",
      "",
      `| Registro | ${clean(a)} | ${clean(b)} |`,
      "| --- | ---: | ---: |",
      `| Tiempo total (minutos) | ${clean(describeEffortValue(state.tools[0].minutes, false))} | ${clean(describeEffortValue(state.tools[1].minutes, false))} |`,
      `| Intervenciones | ${clean(describeEffortValue(state.tools[0].interventions, true))} | ${clean(describeEffortValue(state.tools[1].interventions, true))} |`,
      "",
      "### Notas por criterio",
      ""
    );
    CRITERIA.forEach((c) => {
      lines.push(`**${c.label}** (${c.look})`, "");
      [0, 1].forEach((idx) => {
        const note = clean(state.tools[idx].notes[c.id] || "");
        lines.push(`- ${clean(toolName(state, idx))}: ${note || "sin notas"}`);
      });
      lines.push("");
    });
    const calc = installmentFromText(state.calc.capital, state.calc.rate, state.calc.n);
    lines.push(
      "### Verificación de referencia",
      "",
      `- Entradas: capital ${clean(state.calc.capital || "—")}, tasa ${clean(state.calc.rate || "—")}% mensual, ${clean(state.calc.n || "—")} cuotas.`,
      `- Cuota esperada: ${describeInstallment(calc)}`,
      "",
      "### Conclusión",
      ""
    );
    const conclusion = String(state.conclusion || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (conclusion.length) conclusion.forEach((l) => lines.push(`${l}  `));
    else lines.push("_(pendiente: cinco líneas sobre para qué situación conviene cada herramienta)_");
    return lines.join("\n").replace(/ {2}$/, "");
  };

  /* ---------- Persistencia ---------- */

  const readAll = () => {
    try {
      const raw = localStorage.getItem(LABS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  };

  const writeSection = (data) => {
    try {
      const all = readAll();
      all[SECTION] = data;
      localStorage.setItem(LABS_STORAGE_KEY, JSON.stringify(all));
    } catch {
      // Storage lleno o no disponible: el lab sigue en memoria.
    }
  };

  /* ---------- UI ---------- */

  const el = (tag, styles, text) => {
    const node = document.createElement(tag);
    if (styles) Object.assign(node.style, styles);
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const FIELD_STYLE = {
    width: "100%",
    boxSizing: "border-box",
    padding: "0.45rem 0.6rem",
    font: "inherit",
    border: "1px solid var(--border-strong)",
    borderRadius: "var(--radius-sm)",
    background: "var(--bg-surface)",
    color: "var(--ink-primary)",
    minWidth: "0"
  };

  const LABEL_STYLE = { display: "block", fontWeight: "600", marginBlockEnd: "0.3rem", overflowWrap: "anywhere" };

  const CELL_STYLE = {
    padding: "0.45rem 0.6rem",
    textAlign: "start",
    border: "1px solid var(--border-subtle)",
    verticalAlign: "top",
    overflowWrap: "anywhere"
  };

  let labCounter = 0;

  function initLab(lab, copyTextWithFallback) {
    const criteriaHost = lab.querySelector("[data-comparator-criteria]");
    const effortHost = lab.querySelector("[data-comparator-effort]");
    const summaryEl = lab.querySelector("[data-comparator-summary]");
    const verdictEl = lab.querySelector("[data-comparator-verdict]");
    const calcResultEl = lab.querySelector("[data-comparator-calc-result]");
    const casesHost = lab.querySelector("[data-comparator-cases]");
    const conclusionEl = lab.querySelector("[data-comparator-conclusion]");
    const linesEl = lab.querySelector("[data-comparator-lines]");
    const copyBtn = lab.querySelector("[data-comparator-copy]");
    const resetBtn = lab.querySelector("[data-comparator-reset]");
    const feedbackEl = lab.querySelector("[data-comparator-feedback]");
    const toolInputs = Array.from(lab.querySelectorAll("[data-comparator-tool]"));
    const calcInputs = {};
    lab.querySelectorAll("[data-comparator-calc]").forEach((input) => {
      calcInputs[input.dataset.comparatorCalc] = input;
    });

    if (!criteriaHost || !summaryEl || !verdictEl) return;

    labCounter += 1;
    const prefix = `cmp${labCounter}`;
    const defaultCopyLabel = copyBtn ? copyBtn.textContent.trim() : "Copiar resultado en Markdown";
    const defaultResetLabel = resetBtn ? resetBtn.textContent.trim() : "Borrar todo";

    let state = normalizeState(readAll()[SECTION]);
    let nameTargets = [[], []];
    let copyTimer = null;
    let resetTimer = null;
    let resetArmed = false;

    const persist = () => writeSection(state);
    const announce = (msg) => {
      if (feedbackEl) feedbackEl.textContent = msg;
    };

    const refreshNames = () => {
      [0, 1].forEach((idx) => {
        const name = toolName(state, idx);
        nameTargets[idx].forEach((node) => {
          node.textContent = name;
        });
      });
    };

    const buildScoreSelect = (idx, criterion) => {
      const select = el("select", FIELD_STYLE);
      select.id = `${prefix}-score-${idx}-${criterion.id}`;
      const none = el("option", null, "— sin nota —");
      none.value = "";
      select.appendChild(none);
      SCALE.forEach((s) => {
        const opt = el("option", null, s.label);
        opt.value = String(s.value);
        select.appendChild(opt);
      });
      const current = state.tools[idx].scores[criterion.id];
      select.value = isScore(current) ? String(current) : "";
      select.addEventListener("change", () => {
        state.tools[idx].scores[criterion.id] = select.value === "" ? null : Number(select.value);
        persist();
        updateSummary();
      });
      return select;
    };

    const buildCriteria = () => {
      criteriaHost.textContent = "";
      nameTargets = [[], []];
      CRITERIA.forEach((criterion, cIdx) => {
        const fs = el("fieldset", {
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-md)",
          padding: "0.75rem 0.9rem",
          margin: "0",
          minWidth: "0"
        });
        const legend = el("legend", { fontWeight: "650", padding: "0 0.4rem", color: "var(--ink-primary)", overflowWrap: "anywhere" },
          `${cIdx + 1}. ${criterion.label} · peso ${criterion.weight}`);
        fs.appendChild(legend);
        fs.appendChild(el("p", { margin: "0 0 0.6rem", color: "var(--ink-secondary)", overflowWrap: "anywhere" }, `Qué miras: ${criterion.look}.`));

        const grid = el("div", {
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))",
          gap: "0.75rem",
          minWidth: "0"
        });

        [0, 1].forEach((idx) => {
          const col = el("div", {
            minWidth: "0",
            padding: "0.6rem",
            background: "var(--bg-canvas)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-sm)"
          });

          const select = buildScoreSelect(idx, criterion);
          const scoreLabel = el("label", LABEL_STYLE);
          scoreLabel.htmlFor = select.id;
          scoreLabel.appendChild(document.createTextNode("Nota para "));
          const nameSpan = el("span", null, toolName(state, idx));
          nameTargets[idx].push(nameSpan);
          scoreLabel.appendChild(nameSpan);
          col.appendChild(scoreLabel);
          col.appendChild(select);

          const notes = el("textarea", Object.assign({}, FIELD_STYLE, { marginBlockStart: "0.5rem", minHeight: "3.5rem", resize: "vertical" }));
          notes.id = `${prefix}-notes-${idx}-${criterion.id}`;
          notes.rows = 2;
          notes.maxLength = 2000;
          notes.placeholder = "Evidencia: qué viste";
          notes.value = state.tools[idx].notes[criterion.id];
          const notesLabel = el("label", Object.assign({}, LABEL_STYLE, { marginBlockStart: "0.5rem", fontWeight: "500" }));
          notesLabel.htmlFor = notes.id;
          notesLabel.appendChild(document.createTextNode("Notas de "));
          const nameSpan2 = el("span", null, toolName(state, idx));
          nameTargets[idx].push(nameSpan2);
          notesLabel.appendChild(nameSpan2);
          notes.addEventListener("input", () => {
            state.tools[idx].notes[criterion.id] = notes.value;
            persist();
          });
          col.appendChild(notesLabel);
          col.appendChild(notes);
          grid.appendChild(col);
        });

        fs.appendChild(grid);
        criteriaHost.appendChild(fs);
      });
    };

    const buildEffort = () => {
      if (!effortHost) return;
      effortHost.textContent = "";
      [0, 1].forEach((idx) => {
        const card = el("div", {
          minWidth: "0",
          padding: "0.6rem 0.75rem",
          border: "1px solid var(--border-subtle)",
          borderRadius: "var(--radius-sm)"
        });
        const title = el("p", { margin: "0 0 0.5rem", fontWeight: "650", overflowWrap: "anywhere" });
        const nameSpan = el("span", null, toolName(state, idx));
        nameTargets[idx].push(nameSpan);
        title.appendChild(nameSpan);
        card.appendChild(title);

        [
          { key: "minutes", label: "Tiempo total (minutos)", placeholder: "Ej.: 35", integer: false },
          { key: "interventions", label: "Intervenciones", placeholder: "Ej.: 2", integer: true }
        ].forEach((field) => {
          const input = el("input", Object.assign({}, FIELD_STYLE, { marginBlockEnd: "0.5rem" }));
          input.type = "text";
          input.inputMode = field.integer ? "numeric" : "decimal";
          input.autocomplete = "off";
          input.maxLength = 12;
          input.id = `${prefix}-${field.key}-${idx}`;
          input.placeholder = field.placeholder;
          input.value = state.tools[idx][field.key];
          const label = el("label", LABEL_STYLE, field.label);
          label.htmlFor = input.id;
          input.addEventListener("input", () => {
            state.tools[idx][field.key] = input.value;
            persist();
            updateSummary();
          });
          card.appendChild(label);
          card.appendChild(input);
        });
        effortHost.appendChild(card);
      });
    };

    const updateSummary = () => {
      const result = compare(state);
      const names = [toolName(state, 0), toolName(state, 1)];
      summaryEl.textContent = "";

      const wrapper = el("div", { overflowX: "auto", minWidth: "0" });
      const table = el("table", { width: "100%", borderCollapse: "collapse", fontSize: "0.88rem" });
      const caption = el("caption", { textAlign: "start", fontWeight: "650", paddingBlockEnd: "0.35rem" },
        "Rúbrica ponderada: nota de 0 a 4 y puntos (nota/4 × peso)");
      table.appendChild(caption);

      const thead = el("thead");
      const headRow = el("tr");
      ["Criterio", "Peso", names[0], names[1]].forEach((text) => {
        const th = el("th", Object.assign({}, CELL_STYLE, { background: "var(--bg-tint)", fontWeight: "700" }), text);
        th.scope = "col";
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = el("tbody");
      const addRow = (head, cells, strong) => {
        const tr = el("tr");
        const th = el("th", Object.assign({}, CELL_STYLE, { fontWeight: strong ? "700" : "500" }), head);
        th.scope = "row";
        tr.appendChild(th);
        cells.forEach((value) => {
          tr.appendChild(el("td", Object.assign({}, CELL_STYLE, { fontWeight: strong ? "700" : "400", fontVariantNumeric: "tabular-nums" }), value));
        });
        tbody.appendChild(tr);
      };
      CRITERIA.forEach((c) => {
        addRow(c.label, [String(c.weight), scoreCell(c, state.tools[0].scores[c.id]), scoreCell(c, state.tools[1].scores[c.id])], false);
      });
      addRow("Total ponderado", ["100", fmt(result.totals[0]), fmt(result.totals[1])], true);
      addRow("Criterios calificados", ["6", `${result.counts[0]} de 6`, `${result.counts[1]} de 6`], false);
      addRow("Tiempo total (minutos)", ["—", describeEffortValue(state.tools[0].minutes, false), describeEffortValue(state.tools[1].minutes, false)], false);
      addRow("Intervenciones", ["—", describeEffortValue(state.tools[0].interventions, true), describeEffortValue(state.tools[1].interventions, true)], false);
      table.appendChild(tbody);
      wrapper.appendChild(table);
      summaryEl.appendChild(wrapper);

      summaryEl.appendChild(el("p", { margin: "0.6rem 0 0", overflowWrap: "anywhere" },
        `Diferencia (${names[0]} − ${names[1]}): ${fmt(result.diff)} puntos. Umbral para que una supere a la otra: ${THRESHOLD} puntos.`));

      const line = verdictLine(result);
      if (verdictEl.textContent !== line) verdictEl.textContent = line;
    };

    const updateCalc = () => {
      const res = installmentFromText(state.calc.capital, state.calc.rate, state.calc.n);
      if (calcResultEl) {
        calcResultEl.textContent = res.ok ? `Cuota esperada: ${describeInstallment(res)}` : describeInstallment(res);
      }
    };

    const buildCases = () => {
      if (!casesHost) return;
      casesHost.textContent = "";
      const wrapper = el("div", { overflowX: "auto", minWidth: "0" });
      const table = el("table", { width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" });
      table.appendChild(el("caption", { textAlign: "start", fontWeight: "650", paddingBlockEnd: "0.35rem" },
        "Casos de referencia del capítulo (resultado calculado con la misma función)"));
      const thead = el("thead");
      const hr = el("tr");
      ["Caso", "Entradas", "Resultado esperado", "Acción"].forEach((t) => {
        const th = el("th", Object.assign({}, CELL_STYLE, { background: "var(--bg-tint)", fontWeight: "700" }), t);
        th.scope = "col";
        hr.appendChild(th);
      });
      thead.appendChild(hr);
      table.appendChild(thead);
      const tbody = el("tbody");
      REFERENCE_CASES.forEach((c) => {
        const res = installmentFromText(c.capital, c.rate, c.n);
        const tr = el("tr");
        const th = el("th", Object.assign({}, CELL_STYLE, { fontWeight: "600" }), c.title);
        th.scope = "row";
        tr.appendChild(th);
        tr.appendChild(el("td", CELL_STYLE, `Capital ${c.capital}; tasa ${c.rate}%; ${c.n} cuotas`));
        tr.appendChild(el("td", CELL_STYLE, res.ok ? `$${fmt(res.rounded, 0)}` : `Error: ${res.error}`));
        const td = el("td", CELL_STYLE);
        const btn = el("button", null, "Cargar");
        btn.type = "button";
        btn.className = "btn-secondary";
        btn.setAttribute("aria-label", `Cargar caso: ${c.title}`);
        btn.addEventListener("click", () => {
          state.calc = { capital: c.capital, rate: c.rate, n: c.n };
          ["capital", "rate", "n"].forEach((k) => {
            if (calcInputs[k]) calcInputs[k].value = state.calc[k];
          });
          persist();
          updateCalc();
          updateSummary();
        });
        td.appendChild(btn);
        tr.appendChild(td);
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrapper.appendChild(table);
      casesHost.appendChild(wrapper);
    };

    const updateLines = () => {
      if (!linesEl || !conclusionEl) return;
      linesEl.textContent = `Llevas ${countLines(conclusionEl.value)} de 5 líneas.`;
    };

    const syncStaticInputs = () => {
      toolInputs.forEach((input) => {
        const idx = Number(input.dataset.comparatorTool);
        if (state.tools[idx]) input.value = state.tools[idx].name;
      });
      ["capital", "rate", "n"].forEach((k) => {
        if (calcInputs[k]) calcInputs[k].value = state.calc[k];
      });
      if (conclusionEl) conclusionEl.value = state.conclusion;
    };

    const renderAll = () => {
      syncStaticInputs();
      buildCriteria();
      buildEffort();
      updateSummary();
      updateCalc();
      updateLines();
    };

    toolInputs.forEach((input) => {
      const idx = Number(input.dataset.comparatorTool);
      if (!state.tools[idx]) return;
      input.addEventListener("input", () => {
        state.tools[idx].name = input.value.slice(0, 60);
        persist();
        refreshNames();
        updateSummary();
      });
    });

    Object.keys(calcInputs).forEach((k) => {
      calcInputs[k].addEventListener("input", () => {
        state.calc[k] = calcInputs[k].value.slice(0, 24);
        persist();
        updateCalc();
      });
    });

    if (conclusionEl) {
      conclusionEl.maxLength = 4000;
      conclusionEl.addEventListener("input", () => {
        state.conclusion = conclusionEl.value;
        persist();
        updateLines();
      });
    }

    const disarmReset = () => {
      resetArmed = false;
      clearTimeout(resetTimer);
      if (resetBtn) resetBtn.textContent = defaultResetLabel;
    };

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (!resetArmed) {
          resetArmed = true;
          resetBtn.textContent = "Confirmar: borrar todo";
          announce("Pulsa de nuevo «Confirmar: borrar todo» para borrar notas, puntajes y conclusión. Se cancela en 5 segundos.");
          clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            disarmReset();
            announce("Borrado cancelado.");
          }, 5000);
          return;
        }
        disarmReset();
        state = defaultState();
        persist();
        renderAll();
        announce("Comparación borrada. Puedes empezar de nuevo.");
      });
      resetBtn.addEventListener("blur", () => {
        if (resetArmed) disarmReset();
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        if (typeof copyTextWithFallback !== "function") {
          announce("Copiar no está disponible en este navegador; selecciona el texto de la tabla.");
          return;
        }
        try {
          await copyTextWithFallback(buildMarkdown(state));
          copyBtn.textContent = "Resultado copiado";
          copyBtn.classList.add("is-copied");
          announce("Comparación copiada en Markdown.");
          clearTimeout(copyTimer);
          copyTimer = setTimeout(() => {
            copyBtn.textContent = defaultCopyLabel;
            copyBtn.classList.remove("is-copied");
          }, 2200);
        } catch {
          announce("No se pudo copiar; selecciona el texto de la tabla.");
        }
      });
    }

    renderAll();
  }

  function bootToolComparator() {
    const labs = Array.from(document.querySelectorAll('[data-sim="tool-comparator"]'));
    if (!labs.length) return;
    const copyTextWithFallback = window.__CUADERNO__ && window.__CUADERNO__.copyTextWithFallback;
    labs.forEach((lab) => initLab(lab, copyTextWithFallback));
  }

  const PUBLIC_API = {
    CRITERIA,
    SCALE,
    THRESHOLD,
    REFERENCE_CASES,
    weightedTotal,
    criterionPoints,
    scoredCount,
    verdictFor,
    parseNumberCL,
    computeInstallment,
    installmentFromText,
    defaultState,
    normalizeState,
    compare,
    verdictLine,
    countLines,
    buildMarkdown
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = PUBLIC_API;
    return;
  }

  if (typeof document === "undefined") {
    if (typeof globalThis !== "undefined") globalThis.__S7_COMPARADOR__ = PUBLIC_API;
    return;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootToolComparator, { once: true });
  } else {
    bootToolComparator();
  }
})();

})();
