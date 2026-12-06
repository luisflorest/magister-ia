;(function labScope(){
/* ==========================================================================
   Cuaderno de Estudio · Magíster IA Autodidacta — Semana 6
   Laboratorio: Árbol de decisión de mecanismos (Cap. 2.2)
   IIFE autocontenido. Construcción de DOM solo con createElement/textContent.
   ========================================================================== */

(() => {
  "use strict";

  const LABS_STORAGE_KEY = "magister-ia:labs:s6:v1";
  const SECTION = "mechanism-picker";

  const OPTIONS = [
    {
      id: "claude-md",
      label: "CLAUDE.md (instrucciones del proyecto)",
      whyNot: "CLAUDE.md guarda instrucciones que se cargan en cada sesión del proyecto; no ejecuta acciones ni conecta con sistemas externos."
    },
    {
      id: "skill",
      label: "Skill",
      whyNot: "un skill entrega un procedimiento que se carga solo cuando se pide; no obliga a que algo ocurra siempre ni fija convenciones permanentes."
    },
    {
      id: "hook",
      label: "Hook",
      whyNot: "un hook dispara una acción automática ante un evento; no guarda instrucciones ni procedimientos para consultar a demanda."
    },
    {
      id: "subagent",
      label: "Subagente",
      whyNot: "un subagente delega trabajo largo en un contexto separado y devuelve un resumen; no fija convenciones ni conecta con sistemas."
    },
    {
      id: "mcp",
      label: "Servidor MCP o conector",
      whyNot: "un servidor MCP o conector da acceso a un sistema externo con permisos explícitos; no es una instrucción, un procedimiento ni un límite duro."
    },
    {
      id: "permissions",
      label: "Permisos y configuración",
      whyNot: "los permisos y la configuración limitan o habilitan acciones; no enseñan procedimientos, no fijan convenciones de texto ni conectan sistemas."
    },
    {
      id: "none",
      label: "Ninguno: lo decide una persona",
      whyNot: "una persona decide cuando hay efecto financiero o una responsabilidad que el sistema no debe asumir; para el resto sería un cuello de botella innecesario."
    }
  ];

  const CASES = [
    {
      id: "c1",
      title: "Idioma y glosario del equipo",
      prompt: "Que Claude Code responda siempre en español de Chile y use el glosario del equipo.",
      answer: "claude-md",
      rule: "Instrucciones que deben estar presentes en cada sesión del proyecto."
    },
    {
      id: "c2",
      title: "Formatear en cada edición",
      prompt: "Que cada vez que Claude edite un archivo se ejecute el formateador, sin excepción.",
      answer: "hook",
      rule: "Lo que debe cumplirse siempre se ejecuta por programa, no se pide al modelo."
    },
    {
      id: "c3",
      title: "Revisar fichas bajo demanda",
      prompt: "Un procedimiento de 6 pasos para revisar fichas de iniciativas que solo se usa cuando la persona pide revisar una ficha.",
      answer: "skill",
      rule: "Conocimiento especializado que se carga solo cuando hace falta (divulgación progresiva)."
    },
    {
      id: "c4",
      title: "Consultar el sistema de reclamos",
      prompt: "Que Claude consulte el estado de un reclamo en el sistema interno de reclamos del banco.",
      answer: "mcp",
      rule: "Acceso a un sistema externo con permisos explícitos."
    },
    {
      id: "c5",
      title: "Revisar 40 archivos sin ensuciar el chat",
      prompt: "Revisar 40 archivos de un repositorio sin llenar la conversación principal con detalles.",
      answer: "subagent",
      rule: "Un subagente trabaja con su propio contexto y devuelve un resumen."
    },
    {
      id: "c6",
      title: "Bloquear comandos destructivos",
      prompt: "Impedir que Claude Code ejecute comandos que borran carpetas.",
      answer: "permissions",
      rule: "Los límites duros se configuran en permisos, no en una frase del prompt."
    },
    {
      id: "c7",
      title: "Convención de commits con ticket",
      prompt: "Una convención del equipo: los commits llevan el número de ticket; si alguien lo olvida, se corrige en la revisión, sin bloquear nada.",
      answer: "claude-md",
      rule: "Convención de trabajo estable."
    },
    {
      id: "c8",
      title: "Aprobar el pago de una transferencia",
      prompt: "Aprobar el pago de una transferencia de un cliente.",
      answer: "none",
      rule: "Las decisiones con efecto financiero requieren una persona; ni un skill ni un hook reemplazan esa responsabilidad."
    }
  ];

  const KEY_IDEA = "una instrucción pide; un hook obliga; un skill se carga cuando hace falta; MCP conecta con sistemas.";

  const findOption = (id) => OPTIONS.find((o) => o.id === id) || null;

  const evaluateCase = (caso, chosenId) => {
    const answerId = caso.answer;
    const chosenOption = findOption(chosenId);
    const answerOption = findOption(answerId);
    return {
      correct: chosenId === answerId,
      chosenId: chosenId || null,
      chosenLabel: chosenOption ? chosenOption.label : "Sin responder",
      answerId,
      answerLabel: answerOption ? answerOption.label : answerId,
      whyNot: chosenOption ? chosenOption.whyNot : ""
    };
  };

  const scoreAnswers = (answers) =>
    CASES.reduce((n, c) => n + (answers && answers[c.id] === c.answer ? 1 : 0), 0);

  const answeredCount = (answers) =>
    CASES.reduce((n, c) => n + (answers && answers[c.id] ? 1 : 0), 0);

  const readAll = () => {
    try {
      const raw = localStorage.getItem(LABS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
      return parsed;
    } catch {
      return {};
    }
  };

  const readSection = () => {
    const section = readAll()[SECTION];
    return section && typeof section === "object" && !Array.isArray(section) ? section : null;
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

  let labCounter = 0;

  function initLab(lab, copyTextWithFallback) {
    const caseSelect = lab.querySelector("[data-decision-case]");
    const titleEl = lab.querySelector("[data-decision-case-title]");
    const promptEl = lab.querySelector("[data-decision-prompt]");
    const optionHost = lab.querySelector("[data-decision-option-list]") || lab.querySelector("[data-decision-options]");
    const feedbackEl = lab.querySelector("[data-decision-feedback]");
    const resultEl = lab.querySelector("[data-decision-result]");
    const summaryEl = lab.querySelector("[data-decision-summary]");
    const keyIdeaEl = lab.querySelector("[data-decision-key-idea]");
    const copyBtn = lab.querySelector("[data-decision-copy]");
    const restartBtn = lab.querySelector("[data-decision-restart]");

    if (!optionHost || !feedbackEl) return;

    labCounter += 1;
    const radioGroupName = `decision-${labCounter}`;
    const defaultCopyLabel = copyBtn ? copyBtn.textContent.trim() : "Copiar resultado en Markdown";

    const saved = readSection();
    let answers = {};
    if (saved && saved.answers && typeof saved.answers === "object" && !Array.isArray(saved.answers)) {
      CASES.forEach((c) => {
        const val = saved.answers[c.id];
        if (typeof val === "string" && findOption(val)) answers[c.id] = val;
      });
    }
    let currentIdx = 0;
    if (saved && Number.isInteger(Number(saved.current)) && CASES[Number(saved.current)]) {
      currentIdx = Number(saved.current);
    }
    let copyResetTimer = null;

    const getCase = () => CASES[currentIdx];

    const persist = () => {
      writeSection({ current: currentIdx, answers });
    };

    const announce = (msg) => {
      feedbackEl.textContent = msg;
    };

    const renderCaseSelector = () => {
      if (!caseSelect) return;
      caseSelect.textContent = "";
      CASES.forEach((c, idx) => {
        const opt = document.createElement("option");
        opt.value = String(idx);
        opt.textContent = `Caso ${idx + 1}: ${c.title}`;
        if (idx === currentIdx) opt.selected = true;
        caseSelect.appendChild(opt);
      });
    };

    const buildOptions = () => {
      const caso = getCase();
      const chosenId = answers[caso.id];
      optionHost.textContent = "";
      optionHost.style.display = "grid";
      optionHost.style.gridTemplateColumns = "minmax(0,1fr)";
      optionHost.style.gap = "0.35rem";
      optionHost.style.minWidth = "0";

      OPTIONS.forEach((opt) => {
        const label = document.createElement("label");
        label.className = "decision-option";
        label.dataset.option = opt.id;
        label.style.display = "flex";
        label.style.alignItems = "flex-start";
        label.style.gap = "0.55rem";
        label.style.padding = "0.5rem 0.65rem";
        label.style.border = "1px solid var(--border-subtle)";
        label.style.borderRadius = "var(--radius-sm)";
        label.style.cursor = "pointer";
        label.style.minWidth = "0";
        label.style.overflowWrap = "anywhere";

        const input = document.createElement("input");
        input.type = "radio";
        input.name = radioGroupName;
        input.value = opt.id;
        input.checked = chosenId === opt.id;
        input.style.flex = "0 0 auto";
        input.style.marginBlockStart = "0.2rem";
        input.style.accentColor = "var(--accent)";
        input.addEventListener("change", () => handleAnswer(opt.id));
        label.appendChild(input);

        const text = document.createElement("span");
        text.style.flex = "1 1 auto";
        text.style.minWidth = "0";
        text.textContent = opt.label;
        label.appendChild(text);

        const mark = document.createElement("span");
        mark.dataset.optMark = "";
        mark.style.flex = "0 0 auto";
        mark.style.fontSize = "0.78rem";
        mark.style.fontWeight = "700";
        mark.style.color = "var(--ink-secondary)";
        label.appendChild(mark);

        optionHost.appendChild(label);
      });

      updateOptionMarks();
    };

    const updateOptionMarks = () => {
      const caso = getCase();
      const chosenId = answers[caso.id];
      optionHost.querySelectorAll(".decision-option").forEach((label) => {
        const id = label.dataset.option;
        const mark = label.querySelector("[data-opt-mark]");
        label.style.borderColor = "var(--border-subtle)";
        label.style.background = "transparent";
        if (mark) mark.textContent = "";
        if (!chosenId) return;
        if (id === caso.answer) {
          label.style.borderColor = "var(--accent)";
          label.style.background = "var(--bg-tint)";
          if (mark) mark.textContent = "✓ correcta";
        }
        if (id === chosenId && chosenId !== caso.answer) {
          if (mark) mark.textContent = "← tu elección";
        }
      });
    };

    const renderResult = () => {
      const caso = getCase();
      const chosenId = answers[caso.id];
      resultEl.textContent = "";
      if (!chosenId) {
        resultEl.hidden = true;
        announce("");
        return;
      }

      const evaluation = evaluateCase(caso, chosenId);
      resultEl.hidden = false;

      const card = document.createElement("div");
      card.style.padding = "0.75rem 0.9rem";
      card.style.background = "var(--bg-canvas)";
      card.style.border = "1px solid var(--border-subtle)";
      card.style.borderInlineStart = "3px solid var(--accent)";
      card.style.borderRadius = "var(--radius-sm)";
      card.style.minWidth = "0";
      card.style.overflowWrap = "anywhere";

      const verdict = document.createElement("p");
      verdict.style.margin = "0 0 0.4rem";
      verdict.style.fontWeight = "700";
      verdict.style.color = evaluation.correct ? "var(--accent)" : "var(--ink-primary)";
      verdict.textContent = evaluation.correct ? "✓ Correcto" : "✗ No corresponde";
      card.appendChild(verdict);

      const rule = document.createElement("p");
      rule.style.margin = "0 0 0.4rem";
      rule.textContent = `Regla: ${caso.rule}`;
      card.appendChild(rule);

      if (!evaluation.correct) {
        const why = document.createElement("p");
        why.style.margin = "0 0 0.4rem";
        why.textContent = `Elegiste "${evaluation.chosenLabel}": ${evaluation.whyNot} En este caso corresponde ${evaluation.answerLabel}.`;
        card.appendChild(why);
      }

      if (currentIdx < CASES.length - 1) {
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "btn-secondary";
        nextBtn.style.marginBlockStart = "0.25rem";
        nextBtn.textContent = "Siguiente caso →";
        nextBtn.addEventListener("click", () => {
          goToCase(currentIdx + 1);
          if (caseSelect) caseSelect.value = String(currentIdx);
        });
        card.appendChild(nextBtn);
      }

      resultEl.appendChild(card);

      announce(evaluation.correct
        ? `Caso ${currentIdx + 1}: correcto. ${caso.rule}`
        : `Caso ${currentIdx + 1}: incorrecto. Corresponde ${evaluation.answerLabel}. ${caso.rule}`);
    };

    const updateSummary = () => {
      if (!summaryEl) return;
      const total = CASES.length;
      const done = answeredCount(answers);
      const score = scoreAnswers(answers);

      summaryEl.textContent = "";

      const scoreLine = document.createElement("p");
      scoreLine.style.margin = "0 0 0.5rem";
      scoreLine.style.fontWeight = "700";
      scoreLine.textContent = `Puntaje: ${score} de ${total} (respondidos ${done} de ${total}).`;
      summaryEl.appendChild(scoreLine);

      const wrapper = document.createElement("div");
      wrapper.style.overflowX = "auto";
      wrapper.style.minWidth = "0";

      const table = document.createElement("table");
      table.style.width = "100%";
      table.style.borderCollapse = "collapse";
      table.style.fontSize = "0.85rem";

      const caption = document.createElement("caption");
      caption.style.textAlign = "start";
      caption.style.fontWeight = "650";
      caption.style.paddingBlockEnd = "0.35rem";
      caption.textContent = "Resumen caso | tu elección | correcta";
      table.appendChild(caption);

      const thead = document.createElement("thead");
      const headRow = document.createElement("tr");
      ["Caso", "Tu elección", "Correcta", "Resultado"].forEach((text) => {
        const th = document.createElement("th");
        th.style.padding = "0.45rem 0.6rem";
        th.style.textAlign = "start";
        th.style.border = "1px solid var(--border-subtle)";
        th.style.background = "var(--bg-tint)";
        th.style.fontWeight = "700";
        th.scope = "col";
        th.textContent = text;
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement("tbody");
      CASES.forEach((caso, idx) => {
        const chosenId = answers[caso.id];
        const evaluation = chosenId ? evaluateCase(caso, chosenId) : null;
        const row = document.createElement("tr");
        const cells = [
          `Caso ${idx + 1}: ${caso.title}`,
          chosenId ? evaluation.chosenLabel : "Sin responder",
          findOption(caso.answer) ? findOption(caso.answer).label : caso.answer,
          evaluation ? (evaluation.correct ? "✓ Acierta" : "✗ Falla") : "—"
        ];
        cells.forEach((value) => {
          const td = document.createElement("td");
          td.style.padding = "0.45rem 0.6rem";
          td.style.textAlign = "start";
          td.style.border = "1px solid var(--border-subtle)";
          td.style.verticalAlign = "top";
          td.style.overflowWrap = "anywhere";
          td.textContent = value;
          row.appendChild(td);
        });
        tbody.appendChild(row);
      });
      table.appendChild(tbody);
      wrapper.appendChild(table);
      summaryEl.appendChild(wrapper);
    };

    const updateKeyIdea = () => {
      if (!keyIdeaEl) return;
      const done = answeredCount(answers) === CASES.length;
      keyIdeaEl.textContent = "";
      keyIdeaEl.hidden = !done;
      if (!done) return;
      keyIdeaEl.style.padding = "0.75rem 0.9rem";
      keyIdeaEl.style.background = "var(--bg-tint)";
      keyIdeaEl.style.border = "1px solid var(--border-subtle)";
      keyIdeaEl.style.borderRadius = "var(--radius-sm)";
      const strong = document.createElement("strong");
      strong.textContent = "Idea clave: ";
      const span = document.createElement("span");
      span.textContent = KEY_IDEA;
      keyIdeaEl.appendChild(strong);
      keyIdeaEl.appendChild(span);
    };

    const renderCase = () => {
      const caso = getCase();
      if (titleEl) titleEl.textContent = caso.title;
      if (promptEl) promptEl.textContent = caso.prompt;
      buildOptions();
      renderResult();
      updateSummary();
      updateKeyIdea();
    };

    const handleAnswer = (optId) => {
      answers[getCase().id] = optId;
      persist();
      updateOptionMarks();
      renderResult();
      updateSummary();
      updateKeyIdea();
    };

    const goToCase = (idx) => {
      if (!CASES[idx]) return;
      currentIdx = idx;
      persist();
      renderCase();
      announce(`Caso ${currentIdx + 1} de ${CASES.length}: ${getCase().title}.`);
    };

    const handleCaseChange = () => {
      if (!caseSelect) return;
      goToCase(Number(caseSelect.value));
    };

    const handleRestart = () => {
      answers = {};
      currentIdx = 0;
      writeSection({ current: 0, answers: {} });
      if (caseSelect) caseSelect.value = "0";
      renderCase();
      announce("Laboratorio reiniciado. Caso 1 de 8.");
    };

    const buildMarkdown = () => {
      const lines = [
        "## Árbol de decisión de mecanismos",
        "",
        `**Puntaje:** ${scoreAnswers(answers)} de ${CASES.length} (respondidos ${answeredCount(answers)} de ${CASES.length})`,
        "",
        "| Caso | Tu elección | Correcta | Resultado |",
        "| ---- | ----------- | -------- | --------- |"
      ];
      const clean = (value) => String(value).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
      CASES.forEach((caso, idx) => {
        const chosenId = answers[caso.id];
        const evaluation = chosenId ? evaluateCase(caso, chosenId) : null;
        lines.push(`| ${clean(`Caso ${idx + 1}: ${caso.title}`)} | ${clean(chosenId ? evaluation.chosenLabel : "Sin responder")} | ${clean(findOption(caso.answer) ? findOption(caso.answer).label : caso.answer)} | ${evaluation ? (evaluation.correct ? "✓ Acierta" : "✗ Falla") : "—"} |`);
      });
      lines.push("", `**Idea clave:** ${KEY_IDEA}`);
      return lines.join("\n");
    };

    const handleCopy = async () => {
      if (typeof copyTextWithFallback !== "function") {
        announce("Copiar no está disponible en este navegador; selecciona el texto de la tabla.");
        return;
      }
      try {
        await copyTextWithFallback(buildMarkdown());
        if (copyBtn) {
          copyBtn.textContent = "Resultado copiado";
          copyBtn.classList.add("is-copied");
          clearTimeout(copyResetTimer);
          copyResetTimer = setTimeout(() => {
            copyBtn.textContent = defaultCopyLabel;
            copyBtn.classList.remove("is-copied");
          }, 2200);
        }
      } catch {
        announce("No se pudo copiar; selecciona el texto de la tabla.");
      }
    };

    if (caseSelect) caseSelect.addEventListener("change", handleCaseChange);
    if (restartBtn) restartBtn.addEventListener("click", handleRestart);
    if (copyBtn) copyBtn.addEventListener("click", handleCopy);

    renderCaseSelector();
    renderCase();
  }

  function bootMechanismPicker() {
    const labs = Array.from(document.querySelectorAll('[data-sim="mechanism-picker"]'));
    if (!labs.length) return;
    const copyTextWithFallback = window.__CUADERNO__ && window.__CUADERNO__.copyTextWithFallback;
    labs.forEach((lab) => initLab(lab, copyTextWithFallback));
  }

  const PUBLIC_API = { OPTIONS, CASES, KEY_IDEA, evaluateCase, scoreAnswers, answeredCount };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = PUBLIC_API;
    return;
  }

  if (typeof document === "undefined") {
    if (typeof globalThis !== "undefined") globalThis.__S6_DECISION__ = PUBLIC_API;
    return;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootMechanismPicker, { once: true });
  } else {
    bootMechanismPicker();
  }
})();

})();
