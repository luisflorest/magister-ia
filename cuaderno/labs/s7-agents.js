;(function labScope(){
"use strict";
/* ==========================================================================
   Cuaderno de Estudio · Magíster IA Autodidacta — Laboratorio s7-agents
   Constructor de AGENTS.md (Cap. 5.2).
   Lógica pura exportable para Node; código de navegador al final.
   Datos siempre ficticios (calculadora de cuota de un banco ficticio).
   ========================================================================== */

/* ------------------------------------------------------------------------
   1. Datos y lógica pura (exportable para test en Node)
   ------------------------------------------------------------------------ */

const MAX_LINES = 60;
const TOTAL_CRITERIA = 10;
const MAX_FIELD_CHARS = 4000;

const SECTIONS = [
  { key: "what", title: "Qué es este proyecto", list: false },
  { key: "commands", title: "Comandos de build y prueba", list: true },
  { key: "conventions", title: "Convenciones", list: true },
  { key: "nontouch", title: "Qué no tocar", list: true },
  { key: "report", title: "Cómo reportar el trabajo", list: true }
];

const NOTICE = "Claude Code lee AGENTS.md solo si no hay CLAUDE.md; para usar ambos, agrega @AGENTS.md en CLAUDE.md";

const PRESETS = [
  {
    id: "completo",
    label: "Ejemplo completo (calculadora de cuota ficticia)",
    fields: {
      what: "Calculadora de cuota de crédito de consumo (sistema de cuota fija) de un banco ficticio.\nCódigo en JavaScript sin dependencias externas. Solo datos ficticios.",
      commands: "`npm run build`: genera la carpeta dist/.\n`npm test`: corre las pruebas automáticas (node --test).",
      conventions: "Módulos ES; una función por archivo en src/.\nNombres de funciones en español y camelCase, por ejemplo calcularCuota.\nMontos en pesos chilenos enteros; la cuota se redondea al peso más cercano.\nToda función nueva lleva al menos una prueba en test/.",
      nontouch: "No modifiques `datos-ejemplo/`: contiene clientes ficticios de referencia.\nNo edites `package-lock.json` a mano.\nNo agregues dependencias sin aprobación del dueño del repositorio.",
      report: "Al terminar, lista los archivos modificados y pega la salida de `npm test`.\nLa tarea está terminada solo cuando `npm test` pasa sin errores y `npm run build` no muestra advertencias.\nSi algo no pudo probarse, dilo de forma explícita."
    }
  },
  {
    id: "fallas",
    label: "Ejemplo con fallas (para ver qué descuenta)",
    fields: {
      what: "Proyecto de calculadora.",
      commands: "Usa buenas prácticas y código limpio.",
      conventions: "Trabaja siempre bien y con cuidado.\nNunca leas el archivo .env.\nPASSWORD=Sup3rClave2026\napi key: sk-abcdefghijklmnop1234567890",
      nontouch: "",
      report: ""
    }
  },
  {
    id: "blanco",
    label: "En blanco",
    fields: { what: "", commands: "", conventions: "", nontouch: "", report: "" }
  }
];

const TEST_RE = /\b(npm\s+(run\s+)?test|npm\s+t|pnpm\s+(run\s+)?test|yarn\s+test|pytest|python\d?\s+-m\s+(pytest|unittest)|node\s+--test|go\s+test|cargo\s+test|mvn\s+test|gradle\s+test|dotnet\s+test|make\s+test|jest|vitest|rspec|phpunit)\b/i;
const BUILD_RE = /\b(npm\s+(install|ci|run\s+(?!test\b)\w+|start)|pnpm\s+(install|run\s+(?!test\b)\w+)|yarn\s+(install|build|start)|pip\s+install|python\d?\s+\S+|node\s+(?!--test)\S+|make(\s+\w+)?|mvn\s+(package|compile|install)|gradle\s+build|dotnet\s+(build|run)|cargo\s+(build|run)|go\s+(build|run)|build|lint|compile)\b/i;
const TERMINO_RE = /criterio\s+de\s+t[eé]rmino|definici[oó]n\s+de\s+(listo|terminado)|(termin(a|ada|ado|ar)|list[oa]|hech[oa]|cerrad[oa]|completad[oa])\s+(solo\s+)?(cuando|si|una\s+vez\s+que)/i;
const VAGUE_RE = /\b(siempre\s+bien|con\s+cuidado|cuidadosamente|buenas\s+pr[aá]cticas|c[oó]digo\s+limpio|lo\s+mejor\s+posible|haz\s+las\s+cosas\s+bien|hazlo\s+bien|trabaja\s+bien|de\s+calidad|de\s+forma\s+adecuada|seg[uú]n\s+corresponda|como\s+corresponde|cuando\s+corresponda|apropiadamente)\b/gi;
const ABSOLUTE_RE = /\b(nunca|jam[aá]s|siempre|sin\s+excepci[oó]n|obligatoriamente|en\s+todos\s+los\s+casos)\b/i;
const ENFORCE_RE = /(\.env|credencial|secreto|borr|elimin|push|commit|formate|lint|antes\s+de\s+cada|despu[eé]s\s+de\s+cada|cada\s+vez\s+que|bloque)/i;

const SECRET_KEYWORD_RE = /(?<![A-Za-z0-9])(?:[A-Za-z0-9]+[_-])*(password|passwd|pwd|contrase[nñ]a|token|api[ _-]?key|apikey|secret|secreto|client[_-]?secret)(?:[_-][A-Za-z0-9]+)*["']?\s*[:=]\s*["']?([^\s"',;]{6,})/ig;
const SECRET_PREFIX_RES = [
  /\bsk-[A-Za-z0-9_-]{10,}/,
  /\bgh[pousr]_[A-Za-z0-9]{20,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bxox[abprs]-[A-Za-z0-9-]{10,}/,
  /\bBearer\s+[A-Za-z0-9._-]{16,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/
];

function cleanText(value) {
  return typeof value === "string" ? value.slice(0, MAX_FIELD_CHARS) : "";
}

function itemsOf(text) {
  return cleanText(text).split(/\r?\n/).map(l => l.trim()).filter(Boolean)
    .map(l => l.replace(/^[-*•]\s+/, ""));
}

function buildAgentsMd(fields) {
  const out = ["# AGENTS.md"];
  SECTIONS.forEach(sec => {
    const items = itemsOf(fields[sec.key]);
    if (!items.length) return;
    out.push("", "## " + sec.title);
    if (sec.list) items.forEach(i => out.push("- " + i));
    else items.forEach(i => out.push(i));
  });
  return out.join("\n");
}

function buildClaudeMd() {
  return [
    "@AGENTS.md",
    "",
    "## Claude Code",
    "- Reglas propias de Claude Code, si las hay. Todo lo demás vive en AGENTS.md."
  ].join("\n");
}

function maskSample(s) {
  return s.slice(0, 3) + "…";
}

function detectSecrets(fields) {
  const found = [];
  SECTIONS.forEach(sec => {
    cleanText(fields[sec.key]).split(/\r?\n/).forEach((line, idx) => {
      const kinds = [];
      let sample = "";
      SECRET_KEYWORD_RE.lastIndex = 0;
      let m;
      while ((m = SECRET_KEYWORD_RE.exec(line)) !== null) {
        const value = m[2];
        if (/\d/.test(value) && !/^(<.*>|\$\{.*\})$/.test(value)) {
          if (!kinds.includes("valor asignado a una palabra de credencial")) kinds.push("valor asignado a una palabra de credencial");
          if (!sample) sample = value;
        }
      }
      SECRET_PREFIX_RES.forEach(re => {
        const p = re.exec(line);
        if (p) {
          if (!kinds.includes("formato de clave conocido (sk-, ghp_, AKIA, Bearer…)")) kinds.push("formato de clave conocido (sk-, ghp_, AKIA, Bearer…)");
          if (!sample) sample = p[0];
        }
      });
      (line.match(/[A-Za-z0-9]{32,}/g) || []).forEach(tok => {
        if (/[A-Za-z]/.test(tok) && /\d/.test(tok)) {
          if (!kinds.includes("cadena larga que parece una clave")) kinds.push("cadena larga que parece una clave");
          if (!sample) sample = tok;
        }
      });
      if (kinds.length) {
        found.push({ section: sec.title, line: idx + 1, kinds, sample: maskSample(sample) });
      }
    });
  });
  return found;
}

function detectVague(fields) {
  const words = [];
  SECTIONS.forEach(sec => {
    const text = cleanText(fields[sec.key]);
    VAGUE_RE.lastIndex = 0;
    let m;
    while ((m = VAGUE_RE.exec(text)) !== null) {
      const w = m[0].toLowerCase().replace(/\s+/g, " ");
      if (!words.includes(w)) words.push(w);
    }
  });
  return words;
}

function detectHookAdvice(fields) {
  const lines = [];
  SECTIONS.forEach(sec => {
    cleanText(fields[sec.key]).split(/\r?\n/).forEach(line => {
      const t = line.trim();
      if (t && ABSOLUTE_RE.test(t) && ENFORCE_RE.test(t)) lines.push(t);
    });
  });
  return lines;
}

function evaluate(fields) {
  const f = {};
  SECTIONS.forEach(sec => { f[sec.key] = cleanText(fields && fields[sec.key]); });
  const md = buildAgentsMd(f);
  const lineCount = md.split("\n").length;
  const hasContent = lineCount > 1;
  const secrets = detectSecrets(f);
  const vague = detectVague(f);
  const hookAdvice = detectHookAdvice(f);
  const allText = SECTIONS.map(s => f[s.key]).join("\n");
  const nontouchItems = itemsOf(f.nontouch);
  const reportItems = itemsOf(f.report);

  const criteria = [
    { key: "queEs", label: "Describe qué es el proyecto (al menos 20 caracteres)", pass: f.what.trim().length >= 20,
      detail: "Sin contexto el agente no sabe qué está construyendo." },
    { key: "prueba", label: "Tiene un comando de prueba", pass: TEST_RE.test(f.commands),
      detail: "Ejemplos: npm test, pytest, node --test, go test." },
    { key: "build", label: "Tiene un comando de build o ejecución", pass: BUILD_RE.test(f.commands),
      detail: "Ejemplos: npm run build, make, python main.py." },
    { key: "termino", label: "Tiene un criterio de término", pass: TERMINO_RE.test(allText),
      detail: "Una frase como «terminada solo cuando npm test pasa»." },
    { key: "noTocar", label: "Dice qué no tocar", pass: nontouchItems.some(i => i.length >= 8),
      detail: "Nombra carpetas o archivos concretos." },
    { key: "breve", label: "Es breve (máximo " + MAX_LINES + " líneas)", pass: hasContent && lineCount <= MAX_LINES,
      detail: "Tiene " + lineCount + " líneas." },
    { key: "secretos", label: "No contiene secretos", pass: hasContent && secrets.length === 0,
      detail: secrets.length ? "Se detectaron " + secrets.length + " línea(s) sospechosas." : "No se detectaron patrones de clave." },
    { key: "concreto", label: "Usa instrucciones concretas y verificables", pass: hasContent && vague.length === 0,
      detail: vague.length ? "Palabras vagas: " + vague.join(", ") + "." : "No se detectaron palabras vagas." },
    { key: "reporte", label: "Indica cómo reportar el trabajo", pass: reportItems.some(i => i.length >= 15),
      detail: "Qué debe entregar el agente al terminar." },
    { key: "convenciones", label: "Tiene al menos 2 convenciones concretas", pass: itemsOf(f.conventions).filter(i => i.length >= 8).length >= 2,
      detail: "Nombres, formato, estructura de carpetas." }
  ];

  const score = criteria.filter(c => c.pass).length;
  return { score, total: TOTAL_CRITERIA, criteria, lineCount, secrets, vague, hookAdvice, markdown: md };
}

function buildReport(fields) {
  const r = evaluate(fields);
  const lines = [
    "## Constructor de AGENTS.md · Resultado",
    "",
    "**Puntuación:** " + r.score + " / " + r.total + " · **Líneas:** " + r.lineCount + " de " + MAX_LINES,
    "",
    "### Criterios",
    ...r.criteria.map(c => "- " + (c.pass ? "Cumple" : "No cumple") + ": " + c.label + ". " + c.detail),
    "",
    "### Avisos",
    "- " + NOTICE + "."
  ];
  r.secrets.forEach(s => lines.push("- Posible secreto en «" + s.section + "», línea " + s.line + " (" + s.kinds.join("; ") + "). Quítalo y usa un gestor de secretos."));
  if (r.vague.length) lines.push("- Palabras vagas: " + r.vague.join(", ") + ". Reemplázalas por algo que se pueda comprobar.");
  r.hookAdvice.forEach(h => lines.push("- Solo informativo: «" + h + "» pide algo que AGENTS.md no puede garantizar; si debe cumplirse siempre, usa una regla deny de permisos o un hook."));
  lines.push("", "### AGENTS.md", "", "````markdown", r.markdown, "````", "", "### CLAUDE.md mínimo", "", "````markdown", buildClaudeMd(), "````");
  return lines.join("\n");
}

/* ------------------------------------------------------------------------
   Export para Node (test)
   ------------------------------------------------------------------------ */
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    SECTIONS, PRESETS, NOTICE, MAX_LINES, itemsOf, buildAgentsMd, buildClaudeMd,
    detectSecrets, detectVague, detectHookAdvice, evaluate, buildReport
  };
}

/* ------------------------------------------------------------------------
   2. Código de navegador
   ------------------------------------------------------------------------ */
if (typeof window !== "undefined" && typeof document !== "undefined") {
  const LABS_STORAGE_KEY = "magister-ia:labs:s7:v1";
  const SECTION_KEY = "agents-md-builder";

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

  const el = (tag, text, style) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (style) node.style.cssText = style;
    return node;
  };

  function initAgentsBuilder(copyTextWithFallback) {
    const labs = Array.from(document.querySelectorAll('[data-sim="agents-md-builder"]'));
    labs.forEach(lab => {
      const fieldEls = {};
      lab.querySelectorAll("[data-agents-field]").forEach(node => { fieldEls[node.dataset.agentsField] = node; });
      const presetSelect = lab.querySelector("[data-agents-preset]");
      const loadBtn = lab.querySelector("[data-agents-load]");
      const scoreEl = lab.querySelector("[data-agents-score]");
      const criteriaEl = lab.querySelector("[data-agents-criteria]");
      const notesEl = lab.querySelector("[data-agents-notes]");
      const outEl = lab.querySelector("[data-agents-out]");
      const claudeEl = lab.querySelector("[data-agents-claude]");
      const feedbackEl = lab.querySelector("[data-agents-feedback]");
      const copyAgents = lab.querySelector("[data-agents-copy-agents]");
      const copyClaude = lab.querySelector("[data-agents-copy-claude]");
      const copyAll = lab.querySelector("[data-agents-copy]");
      if (!outEl || !SECTIONS.every(s => fieldEls[s.key])) return;

      const fields = {};
      SECTIONS.forEach(s => { fields[s.key] = ""; });

      const saved = readLabsStorage()[SECTION_KEY];
      let presetId = PRESETS[0].id;
      if (saved && typeof saved === "object" && saved.fields && typeof saved.fields === "object") {
        SECTIONS.forEach(s => { fields[s.key] = cleanText(saved.fields[s.key]); });
        if (PRESETS.some(p => p.id === saved.preset)) presetId = saved.preset;
      } else {
        Object.assign(fields, PRESETS[0].fields);
      }

      const persist = () => writeLabsSection(SECTION_KEY, { preset: presetId, fields: Object.assign({}, fields) });
      const announce = (msg) => { if (feedbackEl) feedbackEl.textContent = msg; };

      const render = () => {
        const r = evaluate(fields);
        if (scoreEl) {
          scoreEl.textContent = "Puntuación: " + r.score + " de " + r.total + " · Líneas: " + r.lineCount + " de " + MAX_LINES;
        }
        if (criteriaEl) {
          criteriaEl.textContent = "";
          r.criteria.forEach(c => {
            const li = el("li", "", "margin:0 0 0.4rem; overflow-wrap:anywhere; min-width:0;");
            li.appendChild(el("strong", c.pass ? "Cumple: " : "No cumple: "));
            li.appendChild(document.createTextNode(c.label + ". "));
            li.appendChild(el("span", c.detail, "color:var(--ink-secondary); font-size:0.85rem;"));
            criteriaEl.appendChild(li);
          });
        }
        if (notesEl) {
          notesEl.textContent = "";
          const notes = [];
          r.secrets.forEach(s => notes.push(["Posible secreto", "«" + s.section + "», línea " + s.line + " (" + s.kinds.join("; ") + "; empieza con «" + s.sample + "»). Quítalo: un secreto no va en un archivo que se sube al repositorio."]));
          if (r.vague.length) notes.push(["Palabras vagas", r.vague.join(", ") + ". Reemplázalas por algo que se pueda comprobar, como un comando o un archivo."]);
          r.hookAdvice.forEach(h => notes.push(["Solo informativo", "«" + h + "» pide algo que AGENTS.md no puede garantizar. Si debe cumplirse siempre, usa una regla deny de permisos o un hook."]));
          if (!notes.length) notes.push(["Sin avisos", "No se detectaron secretos, palabras vagas ni reglas que necesiten un permiso o un hook."]);
          notes.forEach(([title, body]) => {
            const li = el("li", "", "margin:0 0 0.4rem; overflow-wrap:anywhere; min-width:0;");
            li.appendChild(el("strong", title + ": "));
            li.appendChild(document.createTextNode(body));
            notesEl.appendChild(li);
          });
        }
        outEl.textContent = r.markdown;
        if (claudeEl) claudeEl.textContent = buildClaudeMd();
      };

      const fillFields = () => {
        SECTIONS.forEach(s => { fieldEls[s.key].value = fields[s.key]; });
      };

      if (presetSelect) {
        presetSelect.textContent = "";
        PRESETS.forEach(p => {
          const opt = document.createElement("option");
          opt.value = p.id;
          opt.textContent = p.label;
          if (p.id === presetId) opt.selected = true;
          presetSelect.appendChild(opt);
        });
        presetSelect.addEventListener("change", () => { presetId = presetSelect.value; persist(); });
      }

      if (loadBtn) {
        loadBtn.addEventListener("click", () => {
          if (Object.values(fields).some(v => String(v).trim()) && !window.confirm("Cargar el ejemplo reemplaza lo que escribiste. ¿Continuar?")) return;
          const p = PRESETS.find(x => x.id === (presetSelect ? presetSelect.value : presetId)) || PRESETS[0];
          presetId = p.id;
          Object.assign(fields, p.fields);
          fillFields();
          persist();
          render();
          announce("Se cargó: " + p.label + ". Tus textos anteriores fueron reemplazados.");
        });
      }

      SECTIONS.forEach(s => {
        fieldEls[s.key].addEventListener("input", () => {
          fields[s.key] = cleanText(fieldEls[s.key].value);
          persist();
          render();
        });
      });

      const wireCopy = (btn, getText, okMsg) => {
        if (!btn) return;
        const defaultLabel = btn.textContent.trim();
        let timer = null;
        btn.addEventListener("click", async () => {
          try {
            await copyTextWithFallback(getText());
            btn.textContent = "Copiado";
            btn.classList.add("is-copied");
            clearTimeout(timer);
            timer = setTimeout(() => { btn.textContent = defaultLabel; btn.classList.remove("is-copied"); }, 2200);
            announce(okMsg);
          } catch {
            announce("No se pudo copiar; selecciona el texto del recuadro y copia con el teclado.");
          }
        });
      };
      wireCopy(copyAgents, () => buildAgentsMd(fields), "AGENTS.md copiado.");
      wireCopy(copyClaude, () => buildClaudeMd(), "CLAUDE.md mínimo copiado.");
      wireCopy(copyAll, () => buildReport(fields), "Resultado en Markdown copiado.");

      fillFields();
      render();
    });
  }

  function bootS7AgentsLab() {
    const api = window.__CUADERNO__;
    if (!api || typeof api.copyTextWithFallback !== "function") return;
    initAgentsBuilder(api.copyTextWithFallback);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootS7AgentsLab, { once: true });
  } else {
    bootS7AgentsLab();
  }
}
})();
