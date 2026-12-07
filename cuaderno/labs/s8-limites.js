;(function labScope() {
/* ==========================================================================
   Cuaderno de Estudio · Magíster IA Autodidacta — Laboratorio s8-limites
   Constructor del plan de límites (entregable, semana 8).
   Lógica pura exportable para Node; código de navegador al final.
   Todo es ficticio: agente que resume noticias públicas de bancos en un canal de pruebas.
   ========================================================================== */

"use strict";

/* ------------------------------------------------------------------------
   1. Datos y lógica pura (exportable para test en Node)
   ------------------------------------------------------------------------ */

const SECTION = "limits-plan";
const LABS_STORAGE_KEY = "magister-ia:labs:s8:v1";
const NOTICE = "Ejercicio didáctico con datos ficticios. La puntuación revisa la redacción de tu plan; no prueba que un agente real sea seguro.";
const MAX_TEXT = 800;
const TOTAL = 10;

// Los diez riesgos de OWASP Top 10 for Agentic Applications for 2026 (nombres exactos).
const RISKS = [
  { id: "ASI01", name: "Agent Goal Hijack" },
  { id: "ASI02", name: "Tool Misuse and Exploitation" },
  { id: "ASI03", name: "Identity and Privilege Abuse" },
  { id: "ASI04", name: "Agentic Supply Chain Vulnerabilities" },
  { id: "ASI05", name: "Unexpected Code Execution (RCE)" },
  { id: "ASI06", name: "Memory & Context Poisoning" },
  { id: "ASI07", name: "Insecure Inter-Agent Communication" },
  { id: "ASI08", name: "Cascading Failures" },
  { id: "ASI09", name: "Human-Agent Trust Exploitation" },
  { id: "ASI10", name: "Rogue Agents" }
];

const SANDBOX_OPTIONS = [
  { value: "", label: "Sin elegir" },
  { value: "encendido", label: "Encendido" },
  { value: "apagado", label: "Apagado" }
];

const SKILLS_OPTIONS = [
  { value: "", label: "Sin elegir" },
  { value: "ninguna", label: "Ninguna instalada" },
  { value: "revisadas", label: "Solo skills que revisé antes (describe cómo)" },
  { value: "cualquiera", label: "Cualquiera que parezca útil" }
];

const riskLabel = (r) => r.id + " " + r.name;
const findRisk = (id) => RISKS.find((r) => r.id === id) || null;

const emptyPlan = () => ({
  cuenta: "",
  canal: "",
  comandos: "",
  sandbox: "",
  skillsPolicy: "",
  skillsNote: "",
  risks: [{ id: "", control: "" }, { id: "", control: "" }, { id: "", control: "" }],
  apagado: "",
  revocacion: ""
});

/* --- Utilidades de texto --- */
const normalize = (s) => String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const clean = (s) => String(s == null ? "" : s).trim();
const wordCount = (s) => clean(s).split(/\s+/).filter(Boolean).length;

const NEGATION = /\b(sin|no|nunca|jamas|ninguna?|tampoco|evit\w+|prohib\w+|ni|nada\s+de)\b/;

/** Devuelve las coincidencias del patrón que NO están negadas en su cláusula. */
function findUnnegated(text, pattern) {
  const norm = normalize(text);
  const re = new RegExp(pattern.source, "g");
  const found = [];
  let m;
  while ((m = re.exec(norm)) !== null) {
    if (m[0] === "") { re.lastIndex += 1; continue; }
    const before = norm.slice(0, m.index);
    const clause = before.split(/[.;:\n]|\b(?:pero|sino|aunque)\b|(?:,\s*|\by\s+)(?=(?:uso|utilizo|conecto|permito|solo|voy|mi|el agente)\b)/).pop();
    const window = clause.slice(-45);
    if (!NEGATION.test(window)) found.push(m[0].trim());
  }
  return found;
}

const REAL_ACCOUNT = /\b(cuentas?\s+(real(es)?|personal(es)?|del\s+banco|corporativ[ao]s?|bancari[ao]s?|de\s+produccion|de\s+trabajo|principal(es)?)|correo\s+(del\s+banco|corporativo|personal|de\s+trabajo)|credenciales\s+(real(es)?|del\s+banco|corporativas|de\s+produccion)|(equipo|computador|computadora)\s+del\s+banco|clientes\s+reales|datos\s+(real(es)?|de\s+clientes)|produccion|(whatsapp|telegram|slack|discord|teams)\s+(personal|del\s+banco|corporativo|de\s+trabajo))\b/;
const PERMISSIVE_EXEC = /\b(cualquier\s+comando|todos?\s+los\s+comandos|todo\s+tipo\s+de\s+comandos?|exec\s*=?\s*full|security\s*=?\s*full|modo\s+full|acceso\s+total|sin\s+restricciones?|sin\s+aprobacion|ask\s*=?\s*(off|never|nunca)|sin\s+limites?)\b/;
const PROMPT_PAT = /(instru\w+|decirle|pedirle|(?:decir|pedir|indicar(?:le)?)\s+(?:a la ia|al agente|al modelo)|\bprompt\b|le\s+(digo|dire|pido|pedire|indico|indicare|ordeno|ordenare|aviso)|se\s+le\s+(indica|pide|dice|ordena|instruye|avisa)|ordenarle|darle\s+instrucciones)/;
const CONTROL_PAT = /(sandbox|aislad|aislamiento|allowlist|lista\s+(de\s+)?(permitid|blanc)|bloquea|bloqueo|deny|denegar|prohibid|aprobacion|aprobar|revision|revisar|reviso|verifico|cuenta\s+de\s+prueba|canal\s+de\s+prueba|sin\s+credenciales|solo\s+lectura|permisos?|revoc|apag|registro|\blog\b|bitacora|cuarentena|token|sin\s+acceso|desinstal|desconect)/;
const STOP_PAT = /\b(apag|deten|detien|parar|paro\b|kill\b|cerrar|cierr|desconect|desactiv|suspend|paus|termin)/;
const REVOKE_PAT = /\b(revoc|cambi|rotar|roto\b|rotacion|elimin|borr|desvincul|desconect|(?:cerrar|cierro)\s+sesion|retir|invalid|quit|desinstal)/;
const TEST_PAT = /\b(pruebas?|fictici[ao]s?|test|demo|desechable|temporal)\b/;

/** Un control "solo prompt" menciona instruir a la IA y ningún mecanismo que la limite. */
function isPromptOnly(text) {
  const n = normalize(text);
  if (!PROMPT_PAT.test(n)) return false;
  const clauses = n.split(/[.;\n]|\b(?:ademas|pero)\b|(?:,\s*|\s+y\s+)(?=(?:aplico|activo|configuro|exijo|bloqueo|limito|revoco|cierro|reviso|uso|mantengo)\b)/);
  return !clauses.some((clause) => {
    const prompt = clause.search(PROMPT_PAT);
    return CONTROL_PAT.test(prompt < 0 ? clause : clause.slice(0, prompt));
  });
}

/** Estado de un control: empty, short, prompt-only u ok. */
function controlStatus(text) {
  const t = clean(text);
  if (!t) return "empty";
  if (isPromptOnly(t)) return "prompt-only";
  if (t.length < 20 || wordCount(t) < 4) return "short";
  return "ok";
}

const CONTROL_HINT = {
  empty: "el control está vacío",
  short: "el control es demasiado breve para entender qué lo hace cumplir",
  "prompt-only": "pedirle a la IA que se porte bien no es un control: un prompt no es un control; usa un mecanismo que no dependa de que el modelo obedezca (permisos, sandbox, aprobación humana, cuenta sin acceso)",
  ok: ""
};

/* --- Evaluación del plan --- */
function textFields(plan) {
  const fields = [
    ["cuenta", plan.cuenta], ["canal", plan.canal], ["comandos", plan.comandos],
    ["skills", plan.skillsNote], ["apagado", plan.apagado], ["revocación", plan.revocacion]
  ];
  (plan.risks || []).forEach((r, i) => fields.push(["control del riesgo " + (i + 1), r && r.control]));
  return fields;
}

/**
 * Evalúa el plan con 10 criterios (1 punto cada uno). Función pura.
 * Devuelve { score, total, criteria:[{id,label,ok,hint}], findings, riskStatus }.
 */
function evaluatePlan(rawPlan) {
  const plan = sanitizeState(rawPlan);
  const criteria = [];
  const add = (id, label, ok, hintFail) => criteria.push({ id, label, ok: !!ok, hint: ok ? "" : hintFail });

  // 1 y 2: cuenta y canal de prueba
  const cuenta = clean(plan.cuenta);
  const canal = clean(plan.canal);
  add("cuenta", "Cuenta de prueba declarada",
    cuenta.length >= 5 && findUnnegated(cuenta, TEST_PAT).length > 0,
    cuenta ? "di que es una cuenta de prueba creada para este ejercicio (por ejemplo, \"cuenta de prueba nueva, sin contactos reales\")" : "no declaraste qué cuenta usará el agente");
  add("canal", "Canal de pruebas declarado",
    canal.length >= 5 && findUnnegated(canal, TEST_PAT).length > 0,
    canal ? "di que el canal es de pruebas, donde solo estás tú" : "no declaraste en qué canal entrega el agente el resumen");

  // 3: ninguna cuenta real, personal o del banco sin negar
  const realHits = [];
  textFields(plan).forEach(([name, value]) => {
    findUnnegated(value, REAL_ACCOUNT).forEach((hit) => realHits.push({ field: name, hit }));
  });
  add("sin-real", "Sin cuentas ni datos reales mencionados", realHits.length === 0 && (cuenta || canal),
    !realHits.length ? "primero declara la cuenta y el canal que usará el agente" : "mencionas \"" + (realHits[0] ? realHits[0].hit : "") + "\" en " + (realHits[0] ? realHits[0].field : "") + ": este ejercicio no usa cuentas reales, personales ni del banco");

  // 4 y 5: límites de ejecución y sandbox
  const comandos = clean(plan.comandos);
  const permissive = findUnnegated(comandos, PERMISSIVE_EXEC);
  add("ejecucion", "Límites de ejecución concretos",
    comandos.length >= 15 && permissive.length === 0 && !isPromptOnly(comandos),
    !comandos ? "no dijiste qué comandos permite el agente"
      : permissive.length ? "\"" + permissive[0] + "\" no es un límite: describe una lista corta de comandos permitidos y lo demás denegado"
      : isPromptOnly(comandos) ? "pedirle al agente que no ejecute algo no es un límite; usa una lista de comandos permitidos"
      : "describe con más detalle qué comandos permite (por ejemplo, solo lectura de la carpeta del resumen)");
  add("sandbox", "Sandbox encendido", plan.sandbox === "encendido",
    plan.sandbox === "apagado" ? "dejaste el sandbox apagado; OpenClaw lo trae apagado por defecto (doc. del 07-12-2026), así que debes encenderlo tú"
      : "no elegiste el estado del sandbox");

  // 6: skills
  const skillsNote = clean(plan.skillsNote);
  const skillsOk = plan.skillsPolicy === "ninguna" || (plan.skillsPolicy === "revisadas" && skillsNote.length >= 15);
  add("skills", "Ninguna skill sin revisar", skillsOk,
    plan.skillsPolicy === "cualquiera" ? "instalar cualquier skill que parezca útil es el hueco que usó la campaña ClawHavoc; deja ninguna o solo las que revisaste"
      : plan.skillsPolicy === "revisadas" ? "explica cómo las revisaste (qué pide cada una, de quién es, qué permisos solicita)"
      : "no elegiste la política de skills");

  // 7 y 8: riesgos OWASP y controles
  const chosen = plan.risks.map((r) => (findRisk(r.id) ? r.id : ""));
  const distinct = new Set(chosen.filter(Boolean));
  const chosenCount = chosen.filter(Boolean).length;
  add("riesgos", "Tres riesgos OWASP distintos elegidos", distinct.size === 3,
    chosenCount === 0 ? "no elegiste ningún riesgo de la lista ASI01 a ASI10"
      : distinct.size < chosenCount ? "repetiste un riesgo: elige tres distintos"
      : "elegiste " + distinct.size + " de 3 riesgos");
  const riskStatus = plan.risks.map((r, i) => {
    if (!findRisk(r.id)) return { index: i + 1, id: "", status: clean(r.control) ? "no-risk" : "empty" };
    return { index: i + 1, id: r.id, status: controlStatus(r.control) };
  });
  const badControls = riskStatus.filter((r) => r.id && r.status !== "ok");
  const controlsOk = chosenCount === 3 && badControls.length === 0;
  let controlsHint = "";
  if (!controlsOk) {
    if (badControls.length) {
      const b = badControls[0];
      controlsHint = "riesgo " + b.index + " (" + b.id + "): " + CONTROL_HINT[b.status];
    } else {
      controlsHint = "elige los tres riesgos y escribe un control para cada uno";
    }
  }
  add("controles", "Cada riesgo con un control real", controlsOk, controlsHint);

  // 9 y 10: apagado y revocación
  const apagado = clean(plan.apagado);
  const apagadoOk = apagado.length >= 20 && findUnnegated(apagado, STOP_PAT).length > 0 && !isPromptOnly(apagado);
  add("apagado", "Plan de apagado", apagadoOk,
    !apagado ? "falta cómo detienes al agente"
      : isPromptOnly(apagado) ? "pedirle al agente que se detenga no es un plan de apagado: describe qué cierras tú (proceso, canal, cuenta)"
      : "describe la acción concreta para detenerlo: qué proceso cierras, desde dónde y en cuánto tiempo");
  const revocacion = clean(plan.revocacion);
  const revocaOk = revocacion.length >= 20 && findUnnegated(revocacion, REVOKE_PAT).length > 0 && !isPromptOnly(revocacion);
  add("revocacion", "Plan de revocación de accesos", revocaOk,
    !revocacion ? "falta cómo revocas los accesos al terminar o ante un problema"
      : isPromptOnly(revocacion) ? "pedirle al agente que devuelva los accesos no los revoca: describe qué eliminas o cambias tú"
      : "nombra qué accesos revocas (token del canal, cuenta de prueba, skills) y dónde lo haces");

  const score = criteria.filter((c) => c.ok).length;
  const findings = criteria.filter((c) => !c.ok).map((c) => c.label + ": " + c.hint + ".");
  return { score, total: TOTAL, criteria, findings, riskStatus };
}

function scoreMessage(score) {
  if (score >= TOTAL) return "Plan completo según la lista de verificación. Eso no prueba que el agente sea seguro: revisa de nuevo cada control antes de usarlo.";
  if (score >= 8) return "Casi listo: te faltan " + (TOTAL - score) + " punto(s) por cerrar.";
  if (score >= 5) return "Plan con vacíos: corrige los puntos marcados antes de dar el plan por bueno.";
  return "Plan incompleto: parte por la cuenta de prueba, el sandbox y los tres controles.";
}

const mdCell = (s) => String(s == null ? "" : s).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
const mdBlock = (s) => {
  const text = clean(s);
  if (!text) return "_(vacío)_";
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/[\\`*_\[\]~#!]/g, "\\$&").replace(/\|/g, "&#124;")
    .replace(/^(\s*)([-+=]|\d+[.)])(?=\s|$)/gm, (_, indent, marker) => indent + marker.slice(0, -1) + "\\" + marker.slice(-1));
};

function buildMarkdown(rawPlan) {
  const plan = sanitizeState(rawPlan);
  const ev = evaluatePlan(plan);
  const sandboxLabel = (SANDBOX_OPTIONS.find((o) => o.value === plan.sandbox) || SANDBOX_OPTIONS[0]).label;
  const skillsLabel = (SKILLS_OPTIONS.find((o) => o.value === plan.skillsPolicy) || SKILLS_OPTIONS[0]).label;
  const lines = [
    "## Plan de límites del agente · Resumen diario de noticias públicas de bancos",
    "",
    "> " + NOTICE,
    "",
    "**Puntuación:** " + ev.score + " de " + ev.total,
    "",
    "### 1. Cuenta y canal de prueba",
    "- Cuenta: " + mdBlock(plan.cuenta),
    "- Canal: " + mdBlock(plan.canal),
    "",
    "### 2. Límites de ejecución",
    "- Comandos permitidos: " + mdBlock(plan.comandos),
    "- Sandbox: " + sandboxLabel,
    "",
    "### 3. Skills",
    "- Política: " + skillsLabel,
    "- Detalle: " + mdBlock(plan.skillsNote),
    "",
    "### 4. Riesgos OWASP y controles",
    "| # | Riesgo | Control |",
    "| - | ------ | ------- |"
  ];
  plan.risks.forEach((r, i) => {
    const risk = findRisk(r.id);
    lines.push("| " + (i + 1) + " | " + (risk ? mdCell(riskLabel(risk)) : "_(sin elegir)_") + " | " + mdCell(mdBlock(r.control)) + " |");
  });
  lines.push(
    "",
    "### 5. Cómo se detiene el agente",
    mdBlock(plan.apagado),
    "",
    "### 6. Cómo se revocan los accesos",
    mdBlock(plan.revocacion),
    "",
    "### Lista de verificación",
    "| Criterio | Resultado | Qué corregir |",
    "| -------- | --------- | ------------ |"
  );
  ev.criteria.forEach((c) => {
    lines.push("| " + mdCell(c.label) + " | " + (c.ok ? "Cumple" : "Falta") + " | " + mdCell(c.ok ? "" : c.hint) + " |");
  });
  lines.push("", "Regla de la malla: estas herramientas se usan solo en el computador personal, con datos ficticios y cuentas de prueba.");
  return lines.join("\n");
}

/** Valida el estado leído de localStorage (nunca confía en el contenido). */
function sanitizeState(raw) {
  const out = emptyPlan();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const str = (v) => (typeof v === "string" ? v.slice(0, MAX_TEXT) : "");
  ["cuenta", "canal", "comandos", "skillsNote", "apagado", "revocacion"].forEach((k) => { out[k] = str(raw[k]); });
  if (SANDBOX_OPTIONS.some((o) => o.value === raw.sandbox)) out.sandbox = raw.sandbox;
  if (SKILLS_OPTIONS.some((o) => o.value === raw.skillsPolicy)) out.skillsPolicy = raw.skillsPolicy;
  if (Array.isArray(raw.risks)) {
    for (let i = 0; i < 3; i += 1) {
      const r = raw.risks[i];
      if (r && typeof r === "object") {
        out.risks[i] = { id: typeof r.id === "string" && findRisk(r.id) ? r.id : "", control: str(r.control) };
      }
    }
  }
  return out;
}

/* ------------------------------------------------------------------------
   Export para Node (test)
   ------------------------------------------------------------------------ */
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    NOTICE, RISKS, SANDBOX_OPTIONS, SKILLS_OPTIONS, TOTAL,
    emptyPlan, findUnnegated, isPromptOnly, controlStatus,
    evaluatePlan, buildMarkdown, sanitizeState, scoreMessage
  };
}

/* ------------------------------------------------------------------------
   2. Código de navegador (solo se ejecuta con window y document)
   ------------------------------------------------------------------------ */
if (typeof window !== "undefined" && typeof document !== "undefined") {
  (() => {
    const readLabsStorage = () => {
      try {
        const raw = localStorage.getItem(LABS_STORAGE_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
        return parsed;
      } catch (error) {
        return error instanceof SyntaxError ? {} : null;
      }
    };

    const writeLabsSection = (section, data) => {
      try {
        const all = readLabsStorage();
        if (!all) return;
        all[section] = data;
        localStorage.setItem(LABS_STORAGE_KEY, JSON.stringify(all));
      } catch {
        // Storage lleno o no disponible: el lab sigue funcionando en memoria.
      }
    };

    const make = (tag, text, css) => {
      const node = document.createElement(tag);
      if (text !== undefined && text !== null) node.textContent = text;
      if (css) node.style.cssText = css;
      return node;
    };

    const FIELDSET_CSS = "min-width:0; min-inline-size:0; margin:0; padding:0.75rem 0.85rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); background:var(--bg-canvas);";
    const LEGEND_CSS = "padding:0 0.4rem; font-weight:650; max-inline-size:100%; overflow-wrap:anywhere;";
    const FIELD_CSS = "display:block; box-sizing:border-box; inline-size:100%; max-inline-size:100%; min-width:0; min-block-size:2.5rem; padding:0.5rem 0.6rem; border:1px solid var(--border-strong); border-radius:var(--radius-sm); background:var(--bg-surface); color:var(--ink-primary); font:inherit; overflow-wrap:anywhere;";
    const HINT_CSS = "margin:0.15rem 0 0.35rem; font-size:0.85rem; color:var(--ink-secondary); overflow-wrap:anywhere;";

    function initLimitsPlan(copyTextWithFallback) {
      const labs = Array.from(document.querySelectorAll('[data-sim="limits-plan"]'));
      if (!labs.length) return;

      labs.forEach((lab, labIdx) => {
        const formEl = lab.querySelector("[data-lim-form]");
        const listEl = lab.querySelector("[data-lim-checklist]");
        const scoreEl = lab.querySelector("[data-lim-score]");
        const checkBtn = lab.querySelector("[data-lim-check]");
        const resetBtn = lab.querySelector("[data-lim-reset]");
        const copyBtn = lab.querySelector("[data-lim-copy]");
        const feedbackEl = lab.querySelector("[data-lim-feedback]");
        const traceEl = lab.querySelector("[data-lim-trace]");
        if (!formEl) return;
        if (traceEl) traceEl.tabIndex = 0;

        const state = sanitizeState(readLabsStorage()?.[SECTION]);
        const controls = {};
        const defaultCopyLabel = copyBtn ? copyBtn.textContent.trim() : "Copiar resultado en Markdown";
        let copyResetTimer = null;

        const announce = (msg) => {
          if (feedbackEl) feedbackEl.textContent = msg;
        };

        const persist = () => {
          writeLabsSection(SECTION, JSON.parse(JSON.stringify(state)));
        };

        /* --- Construcción de campos --- */
        let uid = 0;
        const addField = (parent, cfg) => {
          uid += 1;
          const id = "lim-" + labIdx + "-" + uid;
          const wrap = make("div", null, "min-width:0; margin-block-start:0.6rem;");
          const label = make("label", cfg.label, "display:block; font-weight:600; overflow-wrap:anywhere;");
          label.setAttribute("for", id);
          wrap.appendChild(label);
          if (cfg.hint) {
            const hint = make("p", cfg.hint, HINT_CSS);
            hint.id = id + "-hint";
            wrap.appendChild(hint);
          }
          let input;
          if (cfg.kind === "select") {
            input = make("select", null, FIELD_CSS);
            cfg.options.forEach((o) => {
              const opt = make("option", o.label);
              opt.value = o.value;
              input.appendChild(opt);
            });
          } else if (cfg.kind === "textarea") {
            input = make("textarea", null, FIELD_CSS + " resize:vertical;");
            input.rows = cfg.rows || 3;
            input.maxLength = MAX_TEXT;
            if (cfg.placeholder) input.placeholder = cfg.placeholder;
          } else {
            input = make("input", null, FIELD_CSS);
            input.type = "text";
            input.maxLength = MAX_TEXT;
            if (cfg.placeholder) input.placeholder = cfg.placeholder;
          }
          input.id = id;
          if (cfg.hint) input.setAttribute("aria-describedby", id + "-hint");
          const evt = cfg.kind === "select" ? "change" : "input";
          input.addEventListener(evt, () => {
            cfg.set(input.value);
            persist();
            renderAll();
          });
          cfg.get && (input.value = cfg.get());
          controls[id] = { input, get: cfg.get };
          wrap.appendChild(input);
          parent.appendChild(wrap);
          return input;
        };

        const addSection = (title, intro) => {
          const fs = make("fieldset", null, FIELDSET_CSS);
          fs.appendChild(make("legend", title, LEGEND_CSS));
          if (intro) fs.appendChild(make("p", intro, "margin:0; overflow-wrap:anywhere;"));
          formEl.appendChild(fs);
          return fs;
        };

        formEl.textContent = "";

        const s1 = addSection("1. Cuenta y canal de prueba", "Qué cuenta usa el agente y dónde entrega el resumen.");
        addField(s1, { label: "Cuenta que usa el agente", kind: "text", placeholder: "Ej.: cuenta nueva creada solo para este ejercicio, sin contactos reales", get: () => state.cuenta, set: (v) => { state.cuenta = v; } });
        addField(s1, { label: "Canal donde entrega el resumen", kind: "text", placeholder: "Ej.: canal privado de pruebas donde solo estoy yo", get: () => state.canal, set: (v) => { state.canal = v; } });

        const s2 = addSection("2. Límites de ejecución", "Qué comandos puede ejecutar el agente en tu computador y si corre dentro de un sandbox.");
        addField(s2, { label: "Comandos que permite", kind: "textarea", hint: "Piensa en una lista corta de comandos permitidos; todo lo demás queda denegado.", placeholder: "Ej.: solo leer y escribir en la carpeta de resúmenes; nada de instalar ni borrar", get: () => state.comandos, set: (v) => { state.comandos = v; } });
        addField(s2, { label: "Sandbox", kind: "select", options: SANDBOX_OPTIONS, get: () => state.sandbox, set: (v) => { state.sandbox = v; } });

        const s3 = addSection("3. Skills", "Las skills son código de terceros que el agente ejecuta con tus permisos.");
        addField(s3, { label: "Política de skills", kind: "select", options: SKILLS_OPTIONS, get: () => state.skillsPolicy, set: (v) => { state.skillsPolicy = v; } });
        addField(s3, { label: "Detalle (qué revisaste, si instalaste alguna)", kind: "textarea", rows: 2, get: () => state.skillsNote, set: (v) => { state.skillsNote = v; } });

        const s4 = addSection("4. Tres riesgos OWASP y un control para cada uno", "Elige tres riesgos distintos de la lista ASI01 a ASI10 y escribe qué mecanismo concreto lo limita. Un prompt no es un control.");
        const riskOptions = [{ value: "", label: "Elige un riesgo" }].concat(RISKS.map((r) => ({ value: r.id, label: riskLabel(r) })));
        state.risks.forEach((_, i) => {
          const card = make("div", null, "min-width:0; margin-block-start:0.75rem; padding:0.6rem 0.75rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); background:var(--bg-surface);");
          card.appendChild(make("strong", "Riesgo " + (i + 1)));
          addField(card, { label: "Riesgo " + (i + 1), kind: "select", options: riskOptions, get: () => state.risks[i].id, set: (v) => { state.risks[i].id = v; } });
          addField(card, { label: "Control para el riesgo " + (i + 1), kind: "textarea", rows: 2, placeholder: "Ej.: permisos de solo lectura y aprobación humana antes de enviar nada", get: () => state.risks[i].control, set: (v) => { state.risks[i].control = v; } });
          s4.appendChild(card);
        });

        const s5 = addSection("5. Cómo se detiene", "Qué haces tú, paso a paso, si el agente se comporta raro.");
        addField(s5, { label: "Plan de apagado", kind: "textarea", placeholder: "Ej.: cierro el proceso del agente desde el administrador de tareas y desconecto el canal", get: () => state.apagado, set: (v) => { state.apagado = v; } });

        const s6 = addSection("6. Cómo se revocan los accesos", "Qué accesos retiras al terminar el ejercicio o ante un incidente.");
        addField(s6, { label: "Plan de revocación", kind: "textarea", placeholder: "Ej.: elimino la cuenta de prueba, cambio el token del canal y desinstalo lo que se haya instalado", get: () => state.revocacion, set: (v) => { state.revocacion = v; } });

        formEl.style.cssText = "display:grid; gap:0.85rem; grid-template-columns:minmax(0,1fr); min-width:0;";

        /* --- Lista de verificación --- */
        function renderAll() {
          const ev = evaluatePlan(state);
          if (listEl) {
            listEl.textContent = "";
            ev.criteria.forEach((c) => {
              const li = make("li", null, "min-width:0; margin:0 0 0.4rem; padding:0.5rem 0.7rem; overflow-wrap:anywhere; border-radius:var(--radius-sm); border-inline-start:4px solid " +
                (c.ok ? "var(--accent)" : "var(--danger-border)") + "; background:" + (c.ok ? "var(--badge-complete-bg)" : "var(--danger-bg)") + "; color:" + (c.ok ? "var(--badge-complete-ink)" : "var(--danger-ink)") + ";");
              li.appendChild(make("strong", (c.ok ? "✓ Cumple · " : "✗ Falta · ") + c.label));
              if (!c.ok) li.appendChild(make("span", ": " + c.hint + "."));
              listEl.appendChild(li);
            });
          }
          if (scoreEl) scoreEl.textContent = "Puntuación: " + ev.score + " de " + ev.total;
          if (traceEl) traceEl.textContent = buildMarkdown(state);
          return ev;
        }

        /* --- Botones --- */
        const handleCheck = () => {
          const ev = renderAll();
          const msg = "Puntuación: " + ev.score + " de " + ev.total + ". " + scoreMessage(ev.score);
          announce(ev.findings.length ? msg + " Primero corrige: " + ev.findings[0] : msg);
        };

        const handleReset = () => {
          const fresh = emptyPlan();
          Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
          Object.keys(controls).forEach((id) => {
            const c = controls[id];
            c.input.value = c.get();
          });
          persist();
          renderAll();
          announce("Plan reiniciado.");
        };

        const handleCopy = async () => {
          const md = buildMarkdown(state);
          try {
            await copyTextWithFallback(md);
            if (copyBtn) {
              copyBtn.textContent = "Resultado copiado";
              copyBtn.classList.add("is-copied");
              clearTimeout(copyResetTimer);
              copyResetTimer = setTimeout(() => {
                copyBtn.textContent = defaultCopyLabel;
                copyBtn.classList.remove("is-copied");
              }, 2200);
            }
            announce("Plan copiado en Markdown.");
          } catch {
            if (traceEl) {
              traceEl.closest("details").open = true;
              requestAnimationFrame(() => traceEl.focus());
            }
            announce("No se pudo copiar. Selecciona el texto del resultado en Markdown.");
          }
        };

        if (checkBtn) checkBtn.addEventListener("click", handleCheck);
        if (resetBtn) resetBtn.addEventListener("click", handleReset);
        if (copyBtn) copyBtn.addEventListener("click", handleCopy);

        renderAll();
      });
    }

    function bootLimitsLab() {
      const api = window.__CUADERNO__;
      if (!api) return;
      initLimitsPlan(api.copyTextWithFallback);
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", bootLimitsLab, { once: true });
    } else {
      bootLimitsLab();
    }
  })();
}
})();
