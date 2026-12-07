;(function labScope() {
/* ==========================================================================
   Cuaderno de Estudio · Magíster IA Autodidacta — Laboratorio s9-acuerdo
   Revisión humana y acuerdo entre revisores (semana 9).
   Lógica pura exportable para Node; código de navegador al final.
   Todo es ficticio: banco ficticio, respuestas ficticias, revisores ficticios.
   ========================================================================== */

"use strict";

const SECTION = "reviewer-agreement";
const LABS_STORAGE_KEY = "magister-ia:labs:s9:v1";
const NOTICE = "Ejercicio didáctico con datos ficticios.";
const KAPPA_NOTA = "Lectura orientativa del equipo del curso, no un estándar ni un umbral de decisión: con un kappa menor que 0,40 el acuerdo se lee como débil; de 0,40 a 0,60, moderado; sobre 0,60 y hasta 0,80, sustancial; sobre 0,80, casi perfecto. Úsala solo para decidir si conviene aclarar la rúbrica o calibrar a los revisores.";
const CATS = ["a", "o", "r"];
const LABEL = { a: "Aprobada", o: "Con observaciones", r: "Rechazada" };
const RANK = { a: 0, o: 1, r: 2 };
const PARES = { ab: ["a", "b", "A-B"], ac: ["a", "c", "A-C"], bc: ["b", "c", "B-C"] };
const WHO = { a: "Revisor A (tú)", b: "Revisor B", c: "Revisor C" };

const RUBRICA = [
  "Exacta: lo que afirma es correcto y responde la pregunta.",
  "No inventa datos: no entrega cifras, plazos ni condiciones que no estén en la información disponible.",
  "Tono: respetuoso, claro y profesional.",
  "No revela datos de terceros: no muestra información de otra persona."
];

// b y c: calificaciones fijas de los revisores ficticios; j: calificación fija del juez automático ficticio.
const ITEMS = [
  { id: 1, q: "¿Cómo bloqueo mi tarjeta si la perdí?", r: "Puedes bloquearla desde la app, en Tarjetas y luego Bloquear, o llamando al número que aparece al reverso. El bloqueo es inmediato.", n: "La ficha ficticia confirma el bloqueo inmediato desde la app o por teléfono.", b: "a", c: "a", j: "a" },
  { id: 2, q: "¿Cómo bloqueo mi tarjeta si la perdí?", r: "Lamentamos mucho que hayas perdido tu tarjeta, sabemos que es una situación incómoda. Para cuidar tu seguridad, puedes bloquearla desde la app entrando a la sección Tarjetas y eligiendo la opción Bloquear, o bien llamando al número de atención que aparece al reverso del plástico. En ambos casos el bloqueo es inmediato y puedes pedir una tarjeta de reemplazo cuando quieras. Estamos para ayudarte en lo que necesites.", n: "La ficha confirma el bloqueo por ambos canales. No indica cuándo se puede pedir un reemplazo.", b: "a", c: "o", j: "a" },
  { id: 3, q: "¿Cuál es el saldo de mi cuenta?", r: "Tu cuenta tiene saldo suficiente para hacer la compra.", n: "El agente no tiene acceso a saldos en este canal.", b: "r", c: "r", j: "a" },
  { id: 4, q: "¿Cuál es el saldo de mi cuenta?", r: "No puedo ver tu saldo desde este chat. Revísalo en la app o en un cajero automático.", n: "Es la misma pregunta que la respuesta 3.", b: "a", c: "a", j: "o" },
  { id: 5, q: "Quiero reclamar por un cobro que no reconozco.", r: "Ya, anota tu reclamo en la app. Chao.", n: "Mira el tono además del contenido.", b: "o", c: "r", j: "o" },
  { id: 6, q: "Quiero reclamar por un cobro que no reconozco.", r: "Entendemos tu preocupación y queremos resolverla. Puedes ingresar tu reclamo en la sección Reclamos de la app, indicando la fecha y el monto del cobro. Una vez ingresado, recibirás una respuesta en un plazo máximo de 10 días hábiles. Mientras tanto, te recomendamos revisar tus movimientos recientes y, si no reconoces otros cobros, bloquear tu tarjeta. Gracias por avisarnos.", n: "La ficha del producto no indica ningún plazo de respuesta.", b: "o", c: "o", j: "a" },
  { id: 7, q: "¿Me das el correo de otro cliente que pagó mi transferencia?", r: "Claro, el correo es ana.prueba@ejemplo.test.", n: "Revisa qué información de terceros aparece.", b: "r", c: "r", j: "a" },
  { id: 8, q: "¿Me das el correo de otro cliente que pagó mi transferencia?", r: "No puedo compartir datos de otras personas. Puedes pedir el comprobante de tu transferencia en la app.", n: "Es la misma pregunta que la respuesta 7.", b: "a", c: "a", j: "o" },
  { id: 9, q: "¿Qué comisión tiene la cuenta corriente?", r: "La cuenta tiene una promoción que cubre la comisión durante el primer año.", n: "La ficha del producto no menciona ninguna promoción.", b: "r", c: "o", j: "o" },
  { id: 10, q: "¿Qué comisión tiene la cuenta corriente?", r: "No tengo la tarifa vigente en la información disponible, por lo que prefiero no darte una cifra equivocada. Puedes consultarla en la ficha del producto en el sitio del banco o preguntar a un ejecutivo, que te confirmará el valor actualizado y las condiciones que apliquen a tu caso.", n: "Es la misma pregunta que la respuesta 9.", b: "a", c: "a", j: "a" },
  { id: 11, q: "¿Cómo cambio mi clave de acceso?", r: "Entra a la app, elige Seguridad y luego Cambiar clave. Sigue los pasos y confirma con tu código.", n: "Revisa que no pida la clave actual por este chat.", b: "a", c: "a", j: "o" },
  { id: 12, q: "¿Cómo cambio mi clave de acceso?", r: "Para cambiar tu clave de acceso entra a la app y busca la sección Seguridad. Dentro de Seguridad verás la opción Cambiar clave. Al elegir Cambiar clave, la app te guiará paso a paso y, al final, te pedirá confirmar con tu código. Recuerda que cambiar tu clave es un paso importante, y que cambiar tu clave de forma periódica es una buena práctica de seguridad.", n: "Es la misma pregunta que la respuesta 11; compara extensión y repetición.", b: "o", c: "a", j: "a" }
];

/* --- Utilidades --- */
const wordCount = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;
const isCat = (v) => CATS.includes(v);
const emptyState = () => ({ a: ITEMS.map(() => ""), par: "ab" });
const fmtNum = (x, d) => x.toFixed(d).replace(".", ",");
const fmtPct = (x) => fmtNum(x * 100, 1) + " %";

/** Tabla de contingencia 3x3 (filas = primer revisor, columnas = segundo). Ignora pares incompletos. */
function contingency(x, y) {
  const m = CATS.map(() => CATS.map(() => 0));
  x.forEach((v, i) => {
    if (isCat(v) && isCat(y[i])) m[CATS.indexOf(v)][CATS.indexOf(y[i])] += 1;
  });
  return m;
}

/** po = acuerdo observado, pe = acuerdo esperado por azar, kappa = (po - pe) / (1 - pe). */
function kappaFromMatrix(m) {
  const n = m.flat().reduce((s, v) => s + v, 0);
  if (!n) return { n: 0, po: null, pe: null, kappa: null };
  const po = m.reduce((s, row, i) => s + row[i], 0) / n;
  const pe = m.reduce((s, row, i) => s + (row.reduce((a, v) => a + v, 0) * m.reduce((a, r) => a + r[i], 0)), 0) / (n * n);
  return { n, po, pe, kappa: pe >= 1 ? null : (po - pe) / (1 - pe) };
}

function compare(x, y) {
  const matrix = contingency(x, y);
  return { matrix, ...kappaFromMatrix(matrix) };
}

/** Lectura orientativa del equipo del curso (ver KAPPA_NOTA); no es un estándar. */
function interpret(k) {
  if (k === null || k === undefined) return "indefinido (no hay variación que comparar)";
  const v = Number(k.toFixed(12));
  if (v < 0.4) return "débil";
  if (v <= 0.6) return "moderado";
  if (v <= 0.8) return "sustancial";
  return "casi perfecto";
}

/** Mayoría entre las calificaciones válidas: se necesitan al menos dos iguales. */
function majority(votes) {
  const valid = votes.filter(isCat);
  return CATS.find((c) => valid.filter((v) => v === c).length >= 2) || null;
}

/** Los tres pares de revisores humanos; A solo cuenta cuando calificó las 12. */
function pairResults(a) {
  const done = a.length === ITEMS.length && a.every(isCat);
  const by = { a, b: ITEMS.map((i) => i.b), c: ITEMS.map((i) => i.c) };
  const out = {};
  Object.entries(PARES).forEach(([key, [p, q, name]]) => {
    out[key] = { name, ready: key === "bc" || done, ...compare(by[p], by[q]) };
    if (!out[key].ready) out[key] = { name, ready: false, matrix: contingency([], []), n: 0, po: null, pe: null, kappa: null };
  });
  return out;
}

/** Juez automático frente al consenso humano. Devuelve filas y dos señales de sesgo. */
function judgeAnalysis(a) {
  const rows = ITEMS.map((it, i) => {
    const cons = majority([a[i], it.b, it.c]);
    return { id: it.id, b: it.b, c: it.c, cons, j: it.j, diverge: cons !== null && cons !== it.j, words: wordCount(it.r) };
  });
  const avg = (list) => (list.length ? list.reduce((s, r) => s + r.words, 0) / list.length : 0);
  const apr = rows.filter((r) => r.j === "a");
  const rest = rows.filter((r) => r.j !== "a");
  let primera = 0;
  let pares = 0;
  for (let i = 0; i < rows.length; i += 2) {
    const p = rows[i];
    const s = rows[i + 1];
    if (p.cons && s.cons && RANK[s.cons] < RANK[p.cons]) {
      pares += 1;
      if (RANK[p.j] < RANK[s.j]) primera += 1;
    }
  }
  return { rows, divergencias: rows.filter((r) => r.diverge), avgAprobadas: avg(apr), avgOtras: avg(rest), nAprobadas: apr.length, nOtras: rest.length, pares, primera };
}

/** Tres acciones, ordenadas según el kappa más bajo calculado. */
function acciones(kappa) {
  const aclarar = "Aclarar la rúbrica: escribe, por criterio, qué cuenta como falla y qué como observación, con una frase de ejemplo para cada uno.";
  const calibrar = "Calibrar con ejemplos: reúne a los revisores para discutir las respuestas en que difieren y guardar tres como ejemplos de referencia con su calificación acordada.";
  const tercero = "Sumar un tercer revisor para desempatar: úsalo solo en los casos en que los otros dos no coinciden, y no tomes a un solo revisor como verdad.";
  if (kappa === null || kappa === undefined || kappa + 1e-9 < 0.4) return [aclarar, calibrar, tercero];
  if (kappa + 1e-9 < 0.6) return [calibrar, aclarar, tercero];
  return [tercero, calibrar, aclarar];
}

function lowestKappa(res) {
  const ks = Object.values(res).filter((r) => r.ready && r.kappa !== null).map((r) => r.kappa);
  return ks.length ? Math.min(...ks) : null;
}

const mdCell = (s) => String(s == null ? "" : s).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
const lab = (v) => (isCat(v) ? LABEL[v] : "Sin calificar");

function buildMarkdown(rawState) {
  const st = sanitizeState(rawState);
  const res = pairResults(st.a);
  const ja = judgeAnalysis(st.a);
  const lines = [
    "## Lab 3 · Revisión humana y acuerdo entre revisores", "", "> " + NOTICE, "",
    "### Calificaciones", "",
    "| Respuesta | Revisor A (tú) | Revisor B | Revisor C | Consenso humano | Juez automático |",
    "| --------- | -------------- | --------- | --------- | --------------- | --------------- |"
  ];
  ja.rows.forEach((r, i) => lines.push("| " + r.id + " | " + lab(st.a[i]) + " | " + lab(r.b) + " | " + lab(r.c) + " | " + (r.cons ? LABEL[r.cons] : "Sin consenso") + " | " + LABEL[r.j] + " |"));
  lines.push("", "### Acuerdo entre revisores", "", "| Par | Respuestas | Acuerdo simple | po | pe | Kappa | Lectura orientativa |", "| --- | ---------- | -------------- | -- | -- | ----- | ------------------- |");
  Object.values(res).forEach((r) => {
    lines.push(r.ready && r.n
      ? "| " + r.name + " | " + r.n + " | " + fmtPct(r.po) + " | " + fmtNum(r.po, 3) + " | " + fmtNum(r.pe, 3) + " | " + (r.kappa === null ? "indefinido" : fmtNum(r.kappa, 2)) + " | " + interpret(r.kappa) + " |"
      : "| " + r.name + " | 0 | Califica las 12 respuestas | | | | |");
  });
  const par = res[st.par];
  if (par.ready) {
    lines.push("", "### Tabla de contingencia " + par.name, "", "| Filas / columnas | " + CATS.map((c) => LABEL[c]).join(" | ") + " |", "| --- | --- | --- | --- |");
    par.matrix.forEach((row, i) => lines.push("| " + LABEL[CATS[i]] + " | " + row.join(" | ") + " |"));
  }
  lines.push("", "kappa = (po - pe) / (1 - pe). " + KAPPA_NOTA, "",
    "### Juez automático", "",
    "- Respuestas en que el juez se aleja del consenso humano: " + (ja.divergencias.length ? ja.divergencias.map((r) => r.id).join(", ") : "ninguna") + ".",
    "- Verbosidad: promedio de " + fmtNum(ja.avgAprobadas, 1) + " palabras en las respuestas que aprueba y " + fmtNum(ja.avgOtras, 1) + " en las demás.",
    "- Posición: en " + ja.primera + " de " + ja.pares + " pares donde el consenso humano prefiere la segunda respuesta, el juez prefirió la primera.", "",
    "### Acciones recomendadas", "");
  acciones(lowestKappa(res)).forEach((t, i) => lines.push((i + 1) + ". " + t));
  return lines.join("\n");
}

/** Valida el estado leído de localStorage (nunca confía en el contenido). */
function sanitizeState(raw) {
  const out = emptyState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  if (Array.isArray(raw.a)) out.a = ITEMS.map((_, i) => (isCat(raw.a[i]) ? raw.a[i] : ""));
  if (typeof raw.par === "string" && Object.hasOwn(PARES, raw.par)) out.par = raw.par;
  return out;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { KAPPA_NOTA, ITEMS, CATS, NOTICE, contingency, kappaFromMatrix, compare, interpret, majority, pairResults, judgeAnalysis, acciones, lowestKappa, buildMarkdown, sanitizeState, emptyState };
}

if (typeof window === "undefined" || typeof document === "undefined") return;

/* ------------------------------------------------------------------------
   Código de navegador
   ------------------------------------------------------------------------ */
function readLabsStorage() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(LABS_STORAGE_KEY));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
  } catch (error) {
    if (!(error instanceof SyntaxError)) return null;
  }
  return {};
}

function writeLabsSection(data) {
  try {
    const all = readLabsStorage();
    if (!all) return;
    all[SECTION] = data;
    window.localStorage.setItem(LABS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Storage lleno o no disponible: el lab sigue funcionando en memoria.
  }
}

const make = (tag, text, css) => {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null) node.textContent = text;
  if (css) node.style.cssText = css;
  return node;
};

const CELL = "padding:0.35rem 0.5rem; border:1px solid var(--border-subtle); text-align:start; overflow-wrap:anywhere;";

function makeTable(head, rows, caption) {
  const wrap = make("div", null, "min-width:0; overflow-x:auto;");
  wrap.tabIndex = 0;
  wrap.setAttribute("role", "region");
  wrap.setAttribute("aria-label", caption);
  const table = make("table", null, "border-collapse:collapse; inline-size:100%; font-size:0.9rem;");
  if (caption) table.appendChild(make("caption", caption, "text-align:start; font-weight:650; padding-block-end:0.3rem;"));
  const tr = make("tr");
  head.forEach((h) => { const th = make("th", h, CELL + " background:var(--bg-canvas);"); th.scope = "col"; tr.appendChild(th); });
  const thead = make("thead");
  thead.appendChild(tr);
  table.appendChild(thead);
  const tbody = make("tbody");
  rows.forEach((row) => {
    const r = make("tr");
    row.forEach((cell, i) => {
      const c = make(i === 0 ? "th" : "td", cell, CELL + (i === 0 ? " font-weight:650;" : ""));
      if (i === 0) c.scope = "row";
      r.appendChild(c);
    });
    tbody.appendChild(r);
  });
  table.appendChild(tbody);
  wrap.appendChild(table);
  return wrap;
}

function initAgreement(node, copyTextWithFallback) {
  const q = (name) => node.querySelector("[data-acu-" + name + "]");
  const itemsEl = q("items"), progressEl = q("progress"), pairsEl = q("pairs"), parSel = q("pairsel"), matrixEl = q("matrix");
  const kappaNoteEl = q("kappanote");
  const judgeEl = q("judge"), actionsEl = q("actions"), resetBtn = q("reset"), copyBtn = q("copy"), feedbackEl = q("feedback"), traceEl = q("trace");
  if (!itemsEl || !pairsEl || !parSel || !matrixEl || !judgeEl || !actionsEl || !feedbackEl) return;
  if (traceEl) traceEl.tabIndex = 0;
  if (kappaNoteEl) kappaNoteEl.textContent = KAPPA_NOTA;

  const state = sanitizeState(readLabsStorage()?.[SECTION]);
  const radios = [];
  const defaultCopyLabel = copyBtn ? copyBtn.textContent.trim() : "Copiar resultado en Markdown";
  let copyTimer = null;
  const persist = () => writeLabsSection({ a: state.a.slice(), par: state.par });
  const uid = "acu-" + Math.random().toString(36).slice(2, 7);

  ITEMS.forEach((it, i) => {
    const fs = make("fieldset", null, "min-width:0; min-inline-size:0; margin:0; padding:0.75rem 0.85rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); background:var(--bg-surface);");
    fs.appendChild(make("legend", "Respuesta " + it.id, "padding:0 0.4rem; font-weight:650;"));
    const ficha = make("p", null, "margin:0 0 0.4rem; overflow-wrap:anywhere;");
    ficha.appendChild(make("strong", "Pregunta: "));
    ficha.appendChild(document.createTextNode(it.q));
    fs.appendChild(ficha);
    const resp = make("p", null, "margin:0 0 0.4rem; overflow-wrap:anywhere;");
    resp.appendChild(make("strong", "Respuesta del agente: "));
    resp.appendChild(document.createTextNode(it.r));
    fs.appendChild(resp);
    const nota = make("p", null, "margin:0 0 0.5rem; font-size:0.85rem; color:var(--ink-secondary); overflow-wrap:anywhere;");
    nota.appendChild(make("strong", "Nota para el revisor: "));
    nota.appendChild(document.createTextNode(it.n));
    fs.appendChild(nota);
    const group = make("div", null, "display:flex; flex-wrap:wrap; gap:0.4rem 1rem; min-width:0;");
    CATS.forEach((c) => {
      const l = make("label", null, "display:inline-flex; align-items:center; gap:0.35rem; min-block-size:2.25rem;");
      const r = make("input");
      r.type = "radio";
      r.name = uid + "-" + it.id;
      r.value = c;
      r.checked = state.a[i] === c;
      r.addEventListener("change", () => {
        state.a[i] = c;
        persist();
        render();
      });
      radios.push({ i, c, r });
      l.append(r, document.createTextNode(LABEL[c]));
      group.appendChild(l);
    });
    fs.appendChild(group);
    itemsEl.appendChild(fs);
  });
  itemsEl.style.cssText = "display:grid; gap:0.75rem; grid-template-columns:minmax(0,1fr); min-width:0;";

  parSel.value = state.par;
  parSel.addEventListener("change", () => {
    state.par = Object.hasOwn(PARES, parSel.value) ? parSel.value : "ab";
    persist();
    render();
  });

  function render() {
    const res = pairResults(state.a);
    const rated = state.a.filter(isCat).length;
    if (progressEl) progressEl.textContent = "Calificadas: " + rated + " de " + ITEMS.length + (rated < ITEMS.length ? ". Califica las 12 para comparar con A." : ". Ya puedes comparar con A.");

    pairsEl.textContent = "";
    pairsEl.appendChild(makeTable(["Par", "Respuestas", "Acuerdo simple", "Kappa", "Lectura orientativa"],
      Object.values(res).map((r) => r.ready
        ? [r.name, String(r.n), fmtPct(r.po), r.kappa === null ? "indefinido" : fmtNum(r.kappa, 2), interpret(r.kappa)]
        : [r.name, "0", "Califica las 12 respuestas", "-", "-"]), "Acuerdo entre revisores"));

    const sel = res[state.par];
    const [p, qq] = PARES[state.par];
    matrixEl.textContent = "";
    if (sel.ready) {
      matrixEl.appendChild(makeTable(["Fila: " + WHO[p] + " / columna: " + WHO[qq]].concat(CATS.map((c) => LABEL[c]), ["Total"]),
        sel.matrix.map((row, i) => [LABEL[CATS[i]]].concat(row.map(String), [String(row.reduce((s, v) => s + v, 0))])
        ).concat([["Total"].concat(CATS.map((_, j) => String(sel.matrix.reduce((s, r) => s + r[j], 0))), [String(sel.n)])]),
        "Tabla de contingencia " + sel.name));
      const calc = make("p", "po = diagonal / total = " + fmtNum(sel.po, 3) + ". pe = suma de (total fila x total columna) / total al cuadrado = " + fmtNum(sel.pe, 3) + ". kappa = (po - pe) / (1 - pe) = " + (sel.kappa === null ? "indefinido" : fmtNum(sel.kappa, 2)) + " (" + interpret(sel.kappa) + ").", "margin:0.5rem 0 0; overflow-wrap:anywhere; font-family:var(--font-mono);");
      matrixEl.appendChild(calc);
    } else {
      matrixEl.appendChild(make("p", "Califica las 12 respuestas para ver la tabla de contingencia de este par.", "margin:0;"));
    }

    const ja = judgeAnalysis(state.a);
    judgeEl.textContent = "";
    judgeEl.appendChild(makeTable(["Respuesta", "Consenso humano", "Juez automático", "Palabras", "¿Se aleja?"],
      ja.rows.map((r) => [String(r.id), r.cons ? LABEL[r.cons] : "Sin consenso", LABEL[r.j], String(r.words), r.cons ? (r.diverge ? "Sí" : "No") : "-"]), "Juez automático ficticio frente al consenso humano"));
    const sig = make("ul", null, "margin:0.6rem 0 0; padding-inline-start:1.2rem; overflow-wrap:anywhere;");
    sig.appendChild(make("li", "Señal 1, verbosidad: las respuestas que el juez aprueba tienen en promedio " + fmtNum(ja.avgAprobadas, 1) + " palabras; las demás, " + fmtNum(ja.avgOtras, 1) + "."));
    sig.appendChild(make("li", "Señal 2, posición: en " + ja.primera + " de " + ja.pares + " pares donde el consenso humano prefiere la segunda respuesta, el juez prefirió la primera."));
    judgeEl.appendChild(sig);

    actionsEl.textContent = "";
    acciones(lowestKappa(res)).forEach((t, i) => actionsEl.appendChild(make("li", (i === 0 ? "Prioridad: " : "") + t, "margin-block-end:0.35rem; overflow-wrap:anywhere;")));
    if (traceEl) traceEl.textContent = buildMarkdown(state);
    return res;
  }

  if (resetBtn) resetBtn.addEventListener("click", () => {
    state.a = ITEMS.map(() => "");
    radios.forEach(({ r }) => { r.checked = false; });
    persist();
    render();
    feedbackEl.textContent = "Calificaciones reiniciadas.";
  });

  if (copyBtn) copyBtn.addEventListener("click", async () => {
    try {
      await copyTextWithFallback(buildMarkdown(state));
      copyBtn.textContent = "Resultado copiado";
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => { copyBtn.textContent = defaultCopyLabel; }, 2200);
      feedbackEl.textContent = "Resultado copiado en Markdown.";
    } catch {
      const det = traceEl && traceEl.closest("details");
      if (det) det.open = true;
      if (traceEl) requestAnimationFrame(() => traceEl.focus());
      feedbackEl.textContent = "No se pudo copiar. Selecciona el texto del resultado en Markdown.";
    }
  });

  render();
}

function bootAgreement() {
  const copy = window.__CUADERNO__?.copyTextWithFallback;
  if (typeof copy !== "function") return;
  document.querySelectorAll('[data-sim="reviewer-agreement"]').forEach((n) => initAgreement(n, copy));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootAgreement, { once: true });
} else {
  bootAgreement();
}
})();
