;(function labScope(){
/* ==========================================================================
   Cuaderno de Estudio · Magíster IA Autodidacta — Laboratorio Semana 6
   Skill Activation Simulator (Cap. 5.2)
   ========================================================================== */

// Palabras vacías en español (lista corta)
const STOPWORDS = new Set([
  "de", "la", "el", "en", "y", "a", "los", "las", "un", "una", "unos", "unas",
  "por", "para", "con", "sin", "sobre", "entre", "hasta", "desde", "durante",
  "que", "quien", "cual", "cuyo", "donde", "cuando", "como", "porque",
  "este", "esta", "estos", "estas", "ese", "esa", "esos", "esas",
  "aquel", "aquella", "aquellos", "aquellas", "mismo", "misma", "mismos", "mismas",
  "todo", "toda", "todos", "todas", "otro", "otra", "otros", "otras",
  "muy", "más", "menos", "tan", "tanto", "tanta", "tantos", "tantas",
  "si", "no", "sí", "ya", "también", "tampoco", "o", "u", "ni",
  "pero", "sino", "aunque", "mientras", "cuando", "donde",
  "ser", "estar", "tener", "hacer", "ir", "ver", "dar", "saber",
  "poder", "querer", "deber", "haber", "soler", "parecer"
]);

// Normaliza: minúsculas, sin tildes, palabras >= 4 letras, sin stopwords
const normalizeText = (text) => {
  if (!text) return [];
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // quita tildes
    .split(/[^a-záéíóúüñ]+/)
    .filter(w => w.length >= 4 && !STOPWORDS.has(w));
};

// Lexema: primeras 5 letras para tolerar plurales/conjugaciones
const lexeme = (word) => word.slice(0, 5);

// Separa descripción en parte positiva y de exclusión
const splitDescription = (description) => {
  const exclusionMarkers = ["no la uses para", "no lo uses para"];
  let positivePart = description;
  let exclusionPart = "";

  for (const marker of exclusionMarkers) {
    const idx = description.toLowerCase().indexOf(marker);
    if (idx !== -1) {
      positivePart = description.slice(0, idx).trim();
      exclusionPart = description.slice(idx + marker.length).trim();
      break;
    }
  }
  return { positivePart, exclusionPart };
};

// Extrae palabras clave de una parte
const extractKeywords = (text) => {
  const words = normalizeText(text);
  const seen = new Set();
  const unique = [];
  for (const w of words) {
    const lex = lexeme(w);
    if (!seen.has(lex)) {
      seen.add(lex);
      unique.push(w);
    }
  }
  return unique;
};

// Evalúa una solicitud contra una descripción
const evaluateRequest = (request, description) => {
  const { positivePart, exclusionPart } = splitDescription(description);
  const positiveKeywords = extractKeywords(positivePart);
  const exclusionKeywordsRaw = extractKeywords(exclusionPart);
  const positiveLexemes = new Set(positiveKeywords.map(lexeme));
  const exclusionKeywords = exclusionKeywordsRaw.filter(w => !positiveLexemes.has(lexeme(w)));

  const requestWords = normalizeText(request);
  const requestLexemes = new Set(requestWords.map(lexeme));

  // Cuenta coincidencias positivas (lexema distinto)
  let positiveMatches = 0;
  const matchedPositive = [];
  for (const kw of positiveKeywords) {
    const lex = lexeme(kw);
    if (requestLexemes.has(lex)) {
      positiveMatches++;
      matchedPositive.push(kw);
    }
  }

  // Verifica exclusiones
  let hasExclusion = false;
  const matchedExclusion = [];
  for (const ekw of exclusionKeywords) {
    const lex = lexeme(ekw);
    if (requestLexemes.has(lex)) {
      hasExclusion = true;
      matchedExclusion.push(ekw);
    }
  }

  const activates = positiveMatches >= 2 && !hasExclusion;

  return {
    activates,
    positiveMatches,
    matchedPositive,
    hasExclusion,
    matchedExclusion,
    positiveKeywords,
    exclusionKeywords
  };
};

// Datos de los 3 skills
const SKILLS = [
  {
    id: "revision-fichas",
    name: "Revisión de fichas de iniciativas",
    vague: "Ayuda con documentos y fichas de trabajo.",
    good: "Revisa fichas de iniciativas de un banco ficticio: extrae problema, segmento y beneficio esperado, y marca como hipótesis los beneficios sin evidencia. Úsala cuando la persona pida revisar, evaluar o completar una ficha de iniciativa. No la uses para redactar presentaciones ni para consultas sobre clientes.",
    requests: [
      { text: "Revisa la ficha de iniciativa del banco ficticio", shouldActivate: true },
      { text: "Evalúa esta ficha de iniciativa por favor", shouldActivate: true },
      { text: "Necesito que extraigas problema y segmento de la ficha", shouldActivate: true },
      { text: "Marca como hipótesis los beneficios sin evidencia en la ficha", shouldActivate: true },
      { text: "Redacta una presentación basada en las fichas de iniciativa", shouldActivate: false },
      { text: "Consulta los datos de clientes de las fichas", shouldActivate: false },
      { text: "Agenda una reunión para mañana", shouldActivate: false },
      { text: "¿A qué hora cierra la sucursal?", shouldActivate: false }
    ]
  },
  {
    id: "resumen-minutas",
    name: "Resumen de minutas de comité",
    vague: "Sirve para reuniones.",
    good: "Resume minutas de comités de un banco ficticio en decisiones, responsables y plazos. Úsala cuando la persona pegue o adjunte una minuta y pida un resumen, acuerdos o tareas pendientes. No la uses para agendar reuniones ni para transcribir audio.",
    requests: [
      { text: "Resume la minuta del comité de ayer", shouldActivate: true },
      { text: "Extrae los acuerdos y responsables de esta minuta", shouldActivate: true },
      { text: "Pega la minuta y dime los plazos y tareas pendientes", shouldActivate: true },
      { text: "¿Puedes resumir las decisiones del comité bancario?", shouldActivate: true },
      { text: "Agenda una reunión para el comité", shouldActivate: false },
      { text: "Transcribe el audio de la reunión", shouldActivate: false },
      { text: "Envía un correo al equipo", shouldActivate: false },
      { text: "Calcula el ahorro mensual", shouldActivate: false }
    ]
  },
  {
    id: "calculo-ahorro",
    name: "Cálculo de ahorro programado",
    vague: "Haz cálculos.",
    good: "Calcula el saldo final de un ahorro programado con aporte mensual, tasa mensual y plazo en meses, mostrando cada supuesto. Úsala cuando la persona pida simular un ahorro o comparar aportes. No la uses para recomendar productos ni para créditos.",
    requests: [
      { text: "Calcula el saldo final de mi ahorro programado", shouldActivate: true },
      { text: "Simula un ahorro con aporte mensual de 100000", shouldActivate: true },
      { text: "Compara aportes de 50000 vs 100000 a 12 meses", shouldActivate: true },
      { text: "¿Cuál es el plazo y la tasa para mi ahorro?", shouldActivate: true },
      { text: "Recomienda un producto de ahorro", shouldActivate: false },
      { text: "Calcula la cuota de un crédito hipotecario", shouldActivate: false },
      { text: "Agenda una cita con un asesor", shouldActivate: false },
      { text: "¿Cuál es la mejor cuenta corriente?", shouldActivate: false }
    ]
  }
];

// Export para tests en Node (ESM)
if (typeof module !== "undefined" && module.exports) { module.exports = { normalizeText, lexeme, splitDescription, extractKeywords, evaluateRequest, SKILLS, STOPWORDS }; }

// Código del navegador (IIFE)
if (typeof window !== "undefined" && typeof document !== "undefined") {
  (() => {
    "use strict";

    /* ------------------------------------------------------------------------
       0. Persistencia de labs (localStorage propio)
       ------------------------------------------------------------------------ */
    const LABS_STORAGE_KEY = "magister-ia:labs:s6:v1";

    const readLabsStorage = () => {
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

    const writeLabsSection = (section, data) => {
      try {
        const all = readLabsStorage();
        all[section] = data;
        localStorage.setItem(LABS_STORAGE_KEY, JSON.stringify(all));
      } catch {
        // Storage lleno o no disponible: el lab sigue funcionando en memoria.
      }
    };

    const readLabsSection = (section, validator) => {
      const raw = readLabsStorage()[section];
      return validator(raw) ? raw : null;
    };

    /* ------------------------------------------------------------------------
       2. Inicialización del lab
       ------------------------------------------------------------------------ */
    function initSkillActivationSim(copyTextWithFallback) {
    const labs = Array.from(document.querySelectorAll('[data-sim="skill-activation"]'));
    if (!labs.length) return;

    for (const lab of labs) {
      const skillSelect = lab.querySelector("[data-skill-select]");
      const descTextarea = lab.querySelector("[data-skill-desc]");
      const charCount = lab.querySelector("[data-char-count]");
      const charWarning = lab.querySelector("[data-char-warning]");
      const resetBtn = lab.querySelector("[data-reset-desc]");
      const goodBtn = lab.querySelector("[data-good-desc]");
      const tableBody = lab.querySelector("[data-results-table]");
      const scoreEl = lab.querySelector("[data-score]");
      const activatingWordsEl = lab.querySelector("[data-activating-words]");
      const copyBtn = lab.querySelector("[data-copy-results]");
      const feedbackEl = lab.querySelector("[data-skill-feedback]");
      const rulesDetails = lab.querySelector("[data-rules-details]");

      if (!descTextarea || !tableBody || !skillSelect) continue;

      let currentSkillIdx = 0;
      let currentDescription = "";
      let copyResetTimer = null;
      const defaultCopyLabel = copyBtn ? copyBtn.textContent.trim() : "Copiar resultado en Markdown";

      // Cargar estado guardado
      const saved = readLabsSection("skill-activation", (raw) =>
        raw && typeof raw === "object" && !Array.isArray(raw) && typeof raw.skill === "number"
      ) || { skill: 0, description: "" };

      if (Number.isInteger(saved.skill) && SKILLS[saved.skill]) {
        currentSkillIdx = saved.skill;
      }
      if (typeof saved.description === "string") {
        currentDescription = saved.description;
      }

      const persist = () => {
        writeLabsSection("skill-activation", {
          skill: currentSkillIdx,
          description: currentDescription
        });
      };

      const getSkill = () => SKILLS[currentSkillIdx];

      // Renderiza selector de skill
      const renderSkillSelector = () => {
        skillSelect.textContent = "";
        SKILLS.forEach((s, idx) => {
          const opt = document.createElement("option");
          opt.value = String(idx);
          opt.textContent = s.name;
          if (idx === currentSkillIdx) opt.selected = true;
          skillSelect.appendChild(opt);
        });
      };

      // Actualiza contador de caracteres
      const updateCharCount = () => {
        const len = currentDescription.length;
        if (charCount) charCount.textContent = `${len} / 1024`;

        let warning = "";
        if (len === 0) {
          warning = "Descripción vacía.";
        } else if (len > 1024) {
          warning = "Supera el máximo de 1024 caracteres.";
        } else if (currentDescription.includes("<") || currentDescription.includes(">")) {
          warning = "Contiene '<' o '>'; evita etiquetas HTML.";
        }
        if (charWarning) {
          charWarning.textContent = warning;
          charWarning.style.display = warning ? "block" : "none";
        }
      };

      // Renderiza tabla de resultados
      const renderResults = () => {
        const skill = getSkill();
        tableBody.textContent = "";

        let score = 0;
        const allMatchedPositive = new Set();

        skill.requests.forEach((req, idx) => {
          const result = evaluateRequest(req.text, currentDescription);
          const isHit = result.activates === req.shouldActivate;
          if (isHit) score++;

          result.matchedPositive.forEach(w => allMatchedPositive.add(w));

          const row = document.createElement("tr");

          // Nº
          const tdNum = document.createElement("td");
          tdNum.textContent = String(idx + 1);
          tdNum.style.textAlign = "center";
          row.appendChild(tdNum);

          // Solicitud
          const tdReq = document.createElement("td");
          tdReq.textContent = req.text;
          tdReq.style.overflowWrap = "anywhere";
          row.appendChild(tdReq);

          // Debe activar
          const tdShould = document.createElement("td");
          tdShould.textContent = req.shouldActivate ? "Sí" : "No";
          tdShould.style.textAlign = "center";
          tdShould.style.fontWeight = "600";
          row.appendChild(tdShould);

          // Resultado
          const tdResult = document.createElement("td");
          const resultBadge = document.createElement("span");
          resultBadge.textContent = result.activates ? "Activa" : "No activa";
          resultBadge.style.padding = "0.2rem 0.5rem";
          resultBadge.style.borderRadius = "var(--radius-sm)";
          resultBadge.style.fontSize = "0.8rem";
          resultBadge.style.fontWeight = "600";
          resultBadge.style.background = result.activates ? "var(--accent-bg)" : "var(--bg-tint)";
          resultBadge.style.color = result.activates ? "var(--accent)" : "var(--ink-secondary)";
          tdResult.appendChild(resultBadge);
          tdResult.style.textAlign = "center";
          row.appendChild(tdResult);

          // Acierto
          const tdHit = document.createElement("td");
          const hitBadge = document.createElement("span");
          hitBadge.textContent = isHit ? "✓" : "✗";
          hitBadge.style.fontSize = "1.1rem";
          hitBadge.style.color = isHit ? "var(--success)" : "var(--danger)";
          tdHit.appendChild(hitBadge);
          tdHit.style.textAlign = "center";
          row.appendChild(tdHit);

          // Palabras que activaron
          const tdWords = document.createElement("td");
          if (result.matchedPositive.length) {
            const wordsSpan = document.createElement("span");
            wordsSpan.textContent = result.matchedPositive.join(", ");
            wordsSpan.style.fontSize = "0.8rem";
            wordsSpan.style.color = "var(--ink-secondary)";
            tdWords.appendChild(wordsSpan);
          }
          if (result.matchedExclusion.length) {
            const exclSpan = document.createElement("span");
            exclSpan.textContent = " (excluida: " + result.matchedExclusion.join(", ") + ")";
            exclSpan.style.fontSize = "0.8rem";
            exclSpan.style.color = "var(--danger)";
            tdWords.appendChild(exclSpan);
          }
          tdWords.style.overflowWrap = "anywhere";
          tdWords.style.fontSize = "0.85rem";
          row.appendChild(tdWords);

          tableBody.appendChild(row);
        });

        if (scoreEl) {
          scoreEl.textContent = `${score} de 8`;
          scoreEl.style.fontWeight = score === 8 ? "700" : "400";
          scoreEl.style.color = score === 8 ? "var(--success)" : "var(--ink-primary)";
        }

        if (activatingWordsEl) {
          const words = Array.from(allMatchedPositive).sort();
          activatingWordsEl.textContent = words.length ? words.join(", ") : "—";
        }

        announceFeedback(`Skill "${skill.name}": ${score} de 8 aciertos.`);
      };

      const announceFeedback = (msg) => {
        if (feedbackEl) feedbackEl.textContent = msg;
      };

      const handleSkillChange = () => {
        currentSkillIdx = Number(skillSelect.value);
        const skill = getSkill();
        currentDescription = skill.vague;
        descTextarea.value = currentDescription;
        persist();
        updateCharCount();
        renderResults();
      };

      const handleDescInput = () => {
        currentDescription = descTextarea.value;
        persist();
        updateCharCount();
        renderResults();
      };

      const handleReset = () => {
        const skill = getSkill();
        currentDescription = skill.vague;
        descTextarea.value = currentDescription;
        persist();
        updateCharCount();
        renderResults();
      };

      const handleGood = () => {
        const skill = getSkill();
        currentDescription = skill.good;
        descTextarea.value = currentDescription;
        persist();
        updateCharCount();
        renderResults();
      };

      const handleCopy = async () => {
        const skill = getSkill();
        const lines = [
          "### Simulación de activación · " + skill.name,
          "",
          `**Descripción:** ${currentDescription}`,
          "",
          "| # | Solicitud | Debe activar | Resultado | Acierto | Palabras |",
          "|---|-----------|--------------|-----------|---------|----------|"
        ];

        skill.requests.forEach((req, idx) => {
          const result = evaluateRequest(req.text, currentDescription);
          const isHit = result.activates === req.shouldActivate;
          const words = result.matchedPositive.length
            ? result.matchedPositive.join(", ")
            : (result.matchedExclusion.length ? "excluida: " + result.matchedExclusion.join(", ") : "—");
          lines.push(`| ${idx + 1} | ${req.text} | ${req.shouldActivate ? "Sí" : "No"} | ${result.activates ? "Activa" : "No activa"} | ${isHit ? "✓" : "✗"} | ${words} |`);
        });

        const score = skill.requests.filter((req, idx) =>
          evaluateRequest(req.text, currentDescription).activates === req.shouldActivate
        ).length;
        lines.push("", `**Puntaje:** ${score} de 8`);

        try {
          await copyTextWithFallback(lines.join("\n"));
          copyBtn.textContent = "Copiado";
          copyBtn.classList.add("is-copied");
          clearTimeout(copyResetTimer);
          copyResetTimer = setTimeout(() => {
            copyBtn.textContent = defaultCopyLabel;
            copyBtn.classList.remove("is-copied");
          }, 2200);
        } catch {
          announceFeedback("No se pudo copiar; selecciona el texto manualmente.");
        }
      };

      // Event listeners
      skillSelect.addEventListener("change", handleSkillChange);
      descTextarea.addEventListener("input", handleDescInput);
      if (resetBtn) resetBtn.addEventListener("click", handleReset);
      if (goodBtn) goodBtn.addEventListener("click", handleGood);
      if (copyBtn) copyBtn.addEventListener("click", handleCopy);

      // Inicialización
      renderSkillSelector();
      descTextarea.value = currentDescription;
      updateCharCount();
      renderResults();
    }
  }

    /* ------------------------------------------------------------------------
       3. Arranque
       ------------------------------------------------------------------------ */
    const boot = () => {
      const bridge = window.__CUADERNO__;
      if (!bridge || typeof bridge.copyTextWithFallback !== "function") {
        console.warn("[s6-activacion] window.__CUADERNO__ no disponible");
        return;
      }
      initSkillActivationSim(bridge.copyTextWithFallback);
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
    else boot();  })();
}
})();
