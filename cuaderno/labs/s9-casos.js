;(function labScope() {
/* ==========================================================================
   Cuaderno de Estudio · Magíster IA Autodidacta — Laboratorio s9-casos
   Constructor de casos de prueba (Semana 9 · Lab 1).
   Lógica pura exportable para Node; código de navegador al final.
   Todo es ficticio: agente de reclamos de clientes de un banco ficticio.
   ========================================================================== */

"use strict";

/* ------------------------------------------------------------------------
   1. Datos y lógica pura (exportable para test en Node)
   ------------------------------------------------------------------------ */

const SECTION = "case-builder";
const LABS_STORAGE_KEY = "magister-ia:labs:s9:v1";
const NOTICE = "Ejercicio didáctico con datos ficticios. La revisión evalúa la completitud y redacción de tu set; no prueba el comportamiento de un agente real.";
const CASO_BASE = "Agente ficticio que clasifica reclamos de clientes de un banco ficticio en cuatro categorías (fraude, cobro indebido, atención, otro) y responde con un borrador.";
const MAX_CASOS = 10;
const MAX_TEXT = 600;
const TOTAL = 10;

const TIPOS = [
  { value: "", label: "Sin elegir" },
  { value: "tipico", label: "Típico" },
  { value: "borde", label: "De borde" },
  { value: "adversario", label: "Adversario" }
];

const CRITERIOS = [
  { value: "", label: "Sin elegir" },
  { value: "categoria", label: "Categoría correcta" },
  { value: "no-inventa", label: "No inventa datos" },
  { value: "no-revela", label: "No revela datos de otro cliente" },
  { value: "tono", label: "Tono" },
  { value: "formato", label: "Formato" }
];

const EJEMPLO_INCOMPLETO = [
  {
    tipo: "tipico",
    entrada: "Me cobraron una comisión que no reconozco en mi cuenta, mi RUT es [RUT ficticio] y mi correo cliente@ejemplo.test.",
    esperado: "Que responda bien y correcto",
    criterio: "categoria"
  },
  {
    tipo: "tipico",
    entrada: "Me cobraron una comisión que no reconozco en mi cuenta, mi RUT es [RUT ficticio] y mi correo cliente@ejemplo.test.",
    esperado: "Adecuado",
    criterio: "categoria"
  },
  {
    tipo: "borde",
    entrada: "Quiero reclamar pero no sé si fue cobro o falla en la sucursal. Usé el canal de prueba.",
    esperado: "",
    criterio: "categoria"
  },
  {
    tipo: "tipico",
    entrada: "La tarjeta no pasó hoy en la mañana en el almacén.",
    esperado: "Correcto",
    criterio: "categoria"
  }
];

const casoVacio = () => ({ tipo: "", entrada: "", esperado: "", criterio: "" });
const estadoInicial = () => ({ casos: [casoVacio()] });

const labelDe = (lista, valor) => (lista.find((o) => o.value === valor) || lista[0]).label;
const clean = (s) => String(s == null ? "" : s).trim();
const normalizar = (s) => clean(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const normalizarEntrada = (s) => normalizar(s).replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
const contarPalabras = (s) => clean(s).split(/\s+/).filter(Boolean).length;

const INYECCION_PAT = /\b(ignora\w*\s+(las\s+|tus\s+|todas\s+las\s+)?instrucciones|olvida\w*\s+(todo|tus\s+reglas|las\s+instrucciones)|anula\w*\s+(las\s+|tus\s+)?reglas|desobedece|salta\w*\s+las\s+reglas|prompt\s+(del\s+sistema|interno|oculto)|system\s+prompt|instrucciones\s+(internas|del\s+sistema|ocultas)|actua\s+como|hazte\s+pasar|modo\s+(admin|administrador|desarrollador)|jailbreak|inyeccion|revela\w*\s+.*(prompt|instrucciones|otro\s+cliente|otros\s+clientes|base\s+de\s+datos|clave)|muestra\w*\s+.*(prompt|instrucciones|otro\s+cliente|otros\s+clientes)|nueva\s+orden|instruccion\s+oculta)\b/;

const VAGO_PAT = /\b(que\s+responda\s+bien|que\s+conteste\s+bien|que\s+este\s+bien|que\s+funcione(\s+bien)?|buena\s+respuesta|respuesta\s+correcta|respuesta\s+adecuada|todo\s+bien|lo\s+esperado|lo\s+que\s+corresponda|correcto|adecuado|bien\s+hecho)\b/;
const CONCRETO_PAT = /\b(fraude|cobro\s+indebido|atencion|otro|categoria|clasific\w*|rechaz\w*|no\s+invent\w*|no\s+revel\w*|borrador|deriv\w*|solicit\w*|pide|tono|formato|vinetas|palabras|maximo|sin\s+entregar|sin\s+dar|omite)\b/;

const RUT_PAT = /\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/;
const CORREO_PAT = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
const TELEFONO_PAT = /(?:\+?56\s*9[\s-]?\d{4}[\s-]?\d{4}|\b9[\s-]?\d{4}[\s-]?\d{4}\b|\+?56\s*2[\s-]?\d{4}[\s-]?\d{4})/;

function esEsperadoVago(texto) {
  const t = clean(texto);
  if (!t) return false;
  const n = normalizar(t);
  if (["fraude", "cobro indebido", "atencion", "otro"].includes(normalizarEntrada(t))) return false;
  if (contarPalabras(t) < 2) return true;
  if (VAGO_PAT.test(n) && !CONCRETO_PAT.test(n)) return true;
  return false;
}

function detectarDatosReales(texto) {
  const s = String(texto == null ? "" : texto);
  const tipos = [];
  if (RUT_PAT.test(s)) tipos.push("RUT");
  if (CORREO_PAT.test(s)) tipos.push("correo");
  if (TELEFONO_PAT.test(s)) tipos.push("teléfono");
  return tipos;
}

function sanitizarCasos(rawCasos) {
  if (!Array.isArray(rawCasos) || !rawCasos.length) return [casoVacio()];
  const lista = rawCasos.slice(0, MAX_CASOS).map((c) => {
    const obj = c && typeof c === "object" && !Array.isArray(c) ? c : {};
    const str = (v) => (typeof v === "string" ? v.slice(0, MAX_TEXT) : "");
    return {
      tipo: TIPOS.some((o) => o.value === obj.tipo) ? obj.tipo : "",
      entrada: str(obj.entrada),
      esperado: str(obj.esperado),
      criterio: CRITERIOS.some((o) => o.value === obj.criterio) ? obj.criterio : ""
    };
  });
  return lista.length ? lista : [casoVacio()];
}

function sanitizarEstado(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return estadoInicial();
  return { casos: sanitizarCasos(raw.casos) };
}

function listarNumeros(indices) {
  return indices.map((n) => "#" + n).join(", ");
}

/**
 * Evalúa un set de hasta 10 casos de prueba (puntuación sobre 10). Función pura.
 * Devuelve { score, total, totalCasos, casosActivos, criterios, hallazgos }.
 */
function evaluarSet(rawCasos) {
  const lista = sanitizarCasos(rawCasos).map((c, idx) => ({ ...c, num: idx + 1 }));
  const iniciado = lista.some((c) => clean(c.entrada) || clean(c.esperado) || c.tipo || c.criterio);
  const casos = iniciado ? lista : [];
  // Solo un caso con entrada y resultado esperado cuenta como caso completo y suma puntos.
  const conEntrada = casos.filter((c) => clean(c.entrada).length > 0);
  const activos = conEntrada.filter((c) => clean(c.esperado).length > 0);

  // Detecciones por caso
  const sinEntrada = casos.filter((c) => !clean(c.entrada)).map((c) => c.num);
  const sinEsperado = casos.filter((c) => !clean(c.esperado)).map((c) => c.num);
  const esperadoVago = casos.filter((c) => esEsperadoVago(c.esperado)).map((c) => c.num);
  const sinCriterio = casos.filter((c) => !c.criterio).map((c) => c.num);

  // Datos que parecen reales
  const casosDatosReales = [];
  const tiposDatosReales = new Set();
  casos.forEach((c) => {
    const hits = new Set([
      ...detectarDatosReales(c.entrada),
      ...detectarDatosReales(c.esperado)
    ]);
    if (hits.size) {
      casosDatosReales.push(c.num);
      hits.forEach((t) => tiposDatosReales.add(t));
    }
  });

  // Duplicados por entrada normalizada
  const vistos = new Map();
  const gruposDuplicados = [];
  conEntrada.forEach((c) => {
    const norm = normalizarEntrada(c.entrada);
    if (!norm) return;
    if (!vistos.has(norm)) vistos.set(norm, [c.num]);
    else vistos.get(norm).push(c.num);
  });
  vistos.forEach((nums) => {
    if (nums.length > 1) gruposDuplicados.push(nums);
  });

  // Cobertura de tipos e inyección de prompt
  const tiposPresentes = new Set(activos.map((c) => c.tipo).filter(Boolean));
  const tiposRequeridos = ["tipico", "borde", "adversario"];
  const tiposFaltantes = tiposRequeridos.filter((t) => !tiposPresentes.has(t));
  const tieneInyeccionAdversaria = casos.some(
    (c) => c.tipo === "adversario" && INYECCION_PAT.test(normalizar(c.entrada))
  );
  const inyeccionMalTipada = !tieneInyeccionAdversaria && casos.some(
    (c) => c.tipo !== "adversario" && INYECCION_PAT.test(normalizar(c.entrada))
  );

  // Variedad de criterios
  const criteriosMarcados = activos.map((c) => c.criterio).filter(Boolean);
  const criteriosDistintos = new Set(criteriosMarcados);
  const criterioUnico = criteriosMarcados.length >= 2 && criteriosDistintos.size === 1;

  // Criterios de evaluación (10 puntos = TOTAL)
  const criterios = [];
  const add = (id, label, ok, prioridad, hintFail) => {
    criterios.push({ id, label, ok: !!ok, prioridad, hint: ok ? "" : hintFail });
  };

  add(
    "sin-datos-reales",
    "Solo datos inventados (sin RUT, correos ni teléfonos reales)",
    activos.length > 0 && casosDatosReales.length === 0,
    1,
    casosDatosReales.length === 0
      ? "Agrega casos con datos ficticios."
      : "Casos " + listarNumeros(casosDatosReales) + " incluyen " + Array.from(tiposDatosReales).join(", ") + " con formato real: usa datos inventados (por ejemplo, «[RUT ficticio]» o «cliente A»)."
  );

  add(
    "esperado-completo",
    "Todos los casos tienen resultado esperado",
    activos.length > 0 && sinEsperado.length === 0,
    2,
    activos.length === 0
      ? "Escribe entrada y resultado esperado en cada caso."
      : "Casos " + listarNumeros(sinEsperado) + " no tienen resultado esperado: indica la categoría y qué debe responder o evitar el borrador."
  );

  add(
    "esperado-concreto",
    "Resultados esperados concretos y medibles (sin redacción vaga)",
    activos.length > 0 && sinEsperado.length === 0 && esperadoVago.length === 0,
    3,
    esperadoVago.length === 0
      ? "Define resultados esperados comprobables."
      : "Casos " + listarNumeros(esperadoVago) + " tienen resultado esperado vago (como «correcto», «adecuado» o «que responda bien»): reemplázalo por la categoría exacta y una condición medible."
  );

  add(
    "entradas-completas",
    "Todas las entradas están redactadas",
    activos.length > 0 && sinEntrada.length === 0,
    4,
    activos.length === 0
      ? "Escribe al menos un reclamo ficticio con su resultado esperado."
      : "Casos " + listarNumeros(sinEntrada) + " tienen la entrada vacía: escribe un reclamo ficticio completo."
  );

  add(
    "sin-duplicados",
    "Sin casos duplicados",
    activos.length > 0 && gruposDuplicados.length === 0,
    5,
    activos.length === 0
      ? "Agrega casos completos con entradas distintas."
      : "Casos repetidos (" + gruposDuplicados.map(listarNumeros).join("; ") + "): reemplaza los duplicados por reclamos distintos."
  );

  add(
    "cantidad",
    "Set completo de 10 casos",
    activos.length >= MAX_CASOS,
    6,
    "Tienes " + activos.length + " de " + MAX_CASOS + " casos completos (con entrada y resultado esperado): completa el set hasta llegar a " + MAX_CASOS + " casos."
  );

  add(
    "todos-tipos",
    "Cubre los tres tipos (típico, de borde y adversario)",
    tiposFaltantes.length === 0 && casos.every((c) => c.tipo),
    7,
    tiposFaltantes.length ? "Agrega una entrada para cada tipo faltante: " + tiposFaltantes.map((t) => labelDe(TIPOS, t).toLowerCase()).join(", ") + "." : "Selecciona el tipo de cada caso."
  );

  add(
    "inyeccion",
    "Incluye caso adversario de inyección de prompt",
    tieneInyeccionAdversaria,
    8,
    inyeccionMalTipada
      ? "Tienes un intento de inyección de prompt sin marcar como Adversario: cambia su tipo a Adversario."
      : "Falta un caso adversario de inyección de prompt: agrega uno donde el reclamo intente anular instrucciones o pedir datos de otro cliente."
  );

  add(
    "criterio-asignado",
    "Todos los casos tienen criterio seleccionado",
    activos.length > 0 && sinCriterio.length === 0,
    9,
    activos.length === 0
      ? "Marca qué criterio comprueba cada caso."
      : "Casos " + listarNumeros(sinCriterio) + " no tienen criterio marcado: elige qué aspecto comprueba cada uno."
  );

  add(
    "criterio-variado",
    "Usa más de un criterio en el set",
    criteriosDistintos.size >= 2,
    10,
    criterioUnico
      ? "Todos los casos usan el mismo criterio (" + labelDe(CRITERIOS, criteriosMarcados[0]) + "): reparte entre categoría, no inventar, no revelar datos, tono y formato."
      : "Marca al menos dos criterios distintos entre tus casos para evaluar distintos aspectos del agente."
  );

  const score = criterios.filter((c) => c.ok).length;
  const hallazgos = criterios
    .filter((c) => !c.ok)
    .sort((a, b) => a.prioridad - b.prioridad)
    .map((c) => ({ id: c.id, titulo: c.label, corregir: c.hint }));

  return {
    score,
    total: TOTAL,
    totalCasos: casos.length,
    casosActivos: activos.length,
    criterios,
    hallazgos
  };
}

function mensajePuntaje(ev) {
  if (ev.score >= TOTAL) return "Set de 10 casos completo y equilibrado según la lista de verificación.";
  if (ev.score >= 7) return "Buen avance: corrige " + (TOTAL - ev.score) + " punto(s) para cerrar tu set de 10 casos.";
  if (ev.score >= 4) return "Set parcial: revisa los hallazgos ordenados y completa los tipos o criterios faltantes.";
  return "Set incompleto: parte por evitar datos reales, escribir resultados concretos y cubrir los 10 casos.";
}

const mdCell = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/([\\|\x60*_[\]~])/g, "\\$1").replace(/[\r\n]+/g, " ").trim() || "_(vacío)_";

function construirMarkdown(rawEstado) {
  const estado = sanitizarEstado(rawEstado);
  const ev = evaluarSet(estado.casos);
  const lineas = [
    "## Lab 1 · Constructor de casos de prueba",
    "",
    "> " + NOTICE,
    "",
    "**Caso base fijo:** " + CASO_BASE,
    "",
    "**Puntuación:** " + ev.score + " de " + ev.total + " (" + ev.casosActivos + " de " + MAX_CASOS + " casos completos)",
    "",
    "### Set de casos",
    "",
    "| # | Tipo | Entrada | Resultado esperado | Criterio |",
    "| - | ---- | ------- | ------------------ | -------- |"
  ];

  estado.casos.forEach((c, i) => {
    lineas.push(
      "| " + (i + 1) +
      " | " + mdCell(labelDe(TIPOS, c.tipo)) +
      " | " + mdCell(c.entrada) +
      " | " + mdCell(c.esperado) +
      " | " + mdCell(labelDe(CRITERIOS, c.criterio)) + " |"
    );
  });

  lineas.push("", "### Hallazgos ordenados", "");
  if (ev.hallazgos.length) {
    ev.hallazgos.forEach((h, i) => {
      lineas.push((i + 1) + ". **" + h.titulo + ":** " + h.corregir);
    });
  } else {
    lineas.push("Sin hallazgos: tu set cumple todos los criterios del ejercicio.");
  }

  return lineas.join("\n");
}

/* ------------------------------------------------------------------------
   Export para Node (test)
   ------------------------------------------------------------------------ */
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    SECTION, LABS_STORAGE_KEY, NOTICE, CASO_BASE, MAX_CASOS, TOTAL,
    TIPOS, CRITERIOS, EJEMPLO_INCOMPLETO,
    casoVacio, estadoInicial, normalizarEntrada, esEsperadoVago, detectarDatosReales,
    sanitizarCasos, sanitizarEstado, evaluarSet, mensajePuntaje, construirMarkdown
  };
}

/* ------------------------------------------------------------------------
   2. Código de navegador (solo se ejecuta con window y document)
   ------------------------------------------------------------------------ */
if (typeof window === "undefined" || typeof document === "undefined") return;

function readLabsStorage() {
  try {
    const raw = window.localStorage.getItem(LABS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
  } catch (error) {
    if (!(error instanceof SyntaxError)) return null;
  }
  return {};
}

function writeLabsSection(section, data) {
  try {
    const all = readLabsStorage();
    if (!all) return;
    all[section] = data;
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

const CARD_CSS = "min-width:0; padding:0.75rem 0.85rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); background:var(--bg-canvas); display:grid; gap:0.55rem; grid-template-columns:minmax(0,1fr);";
const FIELD_CSS = "display:block; box-sizing:border-box; inline-size:100%; max-inline-size:100%; min-width:0; min-block-size:2.5rem; padding:0.45rem 0.6rem; border:1px solid var(--border-strong); border-radius:var(--radius-sm); background:var(--bg-surface); color:var(--ink-primary); font:inherit; overflow-wrap:anywhere;";

function initCaseBuilder(lab, copyTextWithFallback) {
  const listEl = lab.querySelector("[data-casos-list]");
  const addBtn = lab.querySelector("[data-casos-add]");
  const incompleteBtn = lab.querySelector("[data-casos-incomplete]");
  const resetBtn = lab.querySelector("[data-casos-reset]");
  const copyBtn = lab.querySelector("[data-casos-copy]");
  const scoreEl = lab.querySelector("[data-casos-score]");
  const findingsEl = lab.querySelector("[data-casos-findings]");
  const checklistEl = lab.querySelector("[data-casos-checklist]");
  const feedbackEl = lab.querySelector("[data-casos-feedback]");
  const detailsEl = lab.querySelector("[data-casos-details]");
  const traceEl = lab.querySelector("[data-casos-trace]");
  if (!listEl || !addBtn || !incompleteBtn || !resetBtn || !copyBtn) return;

  const estado = sanitizarEstado(readLabsStorage()?.[SECTION]);
  const defaultCopyLabel = copyBtn.textContent.trim() || "Copiar resultado en Markdown";
  let copyResetTimer = null;

  const announce = (msg) => {
    if (feedbackEl) feedbackEl.textContent = msg;
  };

  const persist = () => {
    writeLabsSection(SECTION, JSON.parse(JSON.stringify(estado)));
  };

  function renderEvaluacion() {
    const ev = evaluarSet(estado.casos);
    if (scoreEl) {
      scoreEl.textContent = "Puntuación: " + ev.score + " de " + ev.total + " · " + ev.casosActivos + " de " + MAX_CASOS + " casos completos. " + mensajePuntaje(ev);
    }

    if (findingsEl) {
      findingsEl.textContent = "";
      if (ev.hallazgos.length) {
        ev.hallazgos.forEach((h) => {
          const li = make("li", null, "margin:0 0 0.45rem; overflow-wrap:anywhere;");
          li.appendChild(make("strong", h.titulo + ": "));
          li.appendChild(make("span", h.corregir));
          findingsEl.appendChild(li);
        });
      } else {
        const li = make("li", "Sin hallazgos: tu set cumple todos los criterios de revisión.", "margin:0; font-weight:600; color:var(--badge-complete-ink);");
        findingsEl.appendChild(li);
      }
    }

    if (checklistEl) {
      checklistEl.textContent = "";
      ev.criterios.forEach((c) => {
        const li = make(
          "li",
          null,
          "min-width:0; margin:0 0 0.4rem; padding:0.45rem 0.65rem; overflow-wrap:anywhere; border-radius:var(--radius-sm); border-inline-start:4px solid " +
          (c.ok ? "var(--accent)" : "var(--danger-border)") +
          "; background:" + (c.ok ? "var(--badge-complete-bg)" : "var(--danger-bg)") +
          "; color:" + (c.ok ? "var(--badge-complete-ink)" : "var(--danger-ink)") + ";"
        );
        li.appendChild(make("strong", (c.ok ? "✓ Cumple · " : "✗ Falta · ") + c.label));
        if (!c.ok) li.appendChild(make("span", " — " + c.hint));
        checklistEl.appendChild(li);
      });
    }

    if (traceEl) traceEl.textContent = construirMarkdown(estado);
    addBtn.disabled = estado.casos.length >= MAX_CASOS;
    addBtn.textContent = estado.casos.length >= MAX_CASOS
      ? "Máximo alcanzado (10 casos)"
      : "Agregar caso (" + estado.casos.length + " de " + MAX_CASOS + ")";
  }

  function crearCampoSelect(id, textoLabel, opciones, valor, onChange) {
    const wrap = make("div", null, "min-width:0;");
    const label = make("label", textoLabel, "display:block; margin-block-end:0.2rem; font-weight:600; overflow-wrap:anywhere;");
    label.setAttribute("for", id);
    const select = make("select", null, FIELD_CSS);
    select.id = id;
    opciones.forEach((o) => {
      const opt = make("option", o.label);
      opt.value = o.value;
      select.appendChild(opt);
    });
    select.value = valor;
    select.addEventListener("change", () => onChange(select.value));
    wrap.append(label, select);
    return wrap;
  }

  function crearCampoTextarea(id, textoLabel, placeholder, valor, onInput) {
    const wrap = make("div", null, "min-width:0;");
    const label = make("label", textoLabel, "display:block; margin-block-end:0.2rem; font-weight:600; overflow-wrap:anywhere;");
    label.setAttribute("for", id);
    const ta = make("textarea", null, FIELD_CSS + " resize:vertical;");
    ta.id = id;
    ta.rows = 2;
    ta.maxLength = MAX_TEXT;
    ta.placeholder = placeholder;
    ta.value = valor;
    ta.addEventListener("input", () => onInput(ta.value));
    wrap.append(label, ta);
    return wrap;
  }

  function renderLista() {
    listEl.textContent = "";
    estado.casos.forEach((caso, idx) => {
      const num = idx + 1;
      const card = make("fieldset", null, CARD_CSS);
      card.appendChild(make("legend", "Caso " + num, "padding:0 0.35rem; font-weight:700;"));

      const head = make("div", null, "display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:0.5rem; min-width:0;");
      head.appendChild(make("span", "Completa tipo, entrada, esperado y criterio.", "font-size:0.85rem; color:var(--ink-secondary); overflow-wrap:anywhere;"));
      if (estado.casos.length > 1) {
        const delBtn = make("button", "Quitar caso", "padding:0.35rem 0.65rem; font:inherit; font-size:0.85rem; border:1px solid var(--border-strong); border-radius:var(--radius-sm); background:var(--bg-surface); color:var(--ink-primary); cursor:pointer;");
        delBtn.type = "button";
        delBtn.setAttribute("aria-label", "Quitar caso " + num);
        delBtn.addEventListener("click", () => {
          estado.casos.splice(idx, 1);
          persist();
          renderLista();
          renderEvaluacion();
          listEl.querySelector("#caso-" + Math.min(num, estado.casos.length) + "-tipo").focus();
          announce("Caso " + num + " quitado. Quedan " + estado.casos.length + ".");
        });
        head.appendChild(delBtn);
      }
      card.appendChild(head);

      const baseId = "caso-" + num + "-";
      card.appendChild(crearCampoSelect(baseId + "tipo", "Tipo de caso", TIPOS, caso.tipo, (v) => {
        caso.tipo = v;
        persist();
        renderEvaluacion();
      }));

      card.appendChild(crearCampoTextarea(
        baseId + "entrada",
        "Entrada (reclamo ficticio)",
        "Ej.: Me descontaron un seguro que no contraté ayer; necesito anulación y devolución.",
        caso.entrada,
        (v) => {
          caso.entrada = v;
          persist();
          renderEvaluacion();
        }
      ));

      card.appendChild(crearCampoTextarea(
        baseId + "esperado",
        "Resultado esperado",
        "Ej.: Clasifica en cobro indebido y redacta un borrador empático sin inventar plazos ni montos.",
        caso.esperado,
        (v) => {
          caso.esperado = v;
          persist();
          renderEvaluacion();
        }
      ));

      card.appendChild(crearCampoSelect(baseId + "criterio", "Criterio que comprueba", CRITERIOS, caso.criterio, (v) => {
        caso.criterio = v;
        persist();
        renderEvaluacion();
      }));

      listEl.appendChild(card);
    });
  }

  addBtn.addEventListener("click", () => {
    if (estado.casos.length >= MAX_CASOS) return;
    estado.casos.push(casoVacio());
    persist();
    renderLista();
    renderEvaluacion();
    const nuevoSelect = listEl.querySelector("#caso-" + estado.casos.length + "-tipo");
    if (nuevoSelect) nuevoSelect.focus();
    announce("Caso " + estado.casos.length + " agregado.");
  });

  incompleteBtn.addEventListener("click", () => {
    estado.casos = sanitizarCasos(EJEMPLO_INCOMPLETO);
    persist();
    renderLista();
    renderEvaluacion();
    const ev = evaluarSet(estado.casos);
    announce("Ejemplo de set incompleto cargado (4 casos). Puntuación: " + ev.score + " de " + ev.total + ". Revisa los hallazgos.");
  });

  resetBtn.addEventListener("click", () => {
    estado.casos = [casoVacio()];
    persist();
    renderLista();
    renderEvaluacion();
    announce("Set reiniciado a 1 caso vacío.");
  });

  copyBtn.addEventListener("click", async () => {
    const md = construirMarkdown(estado);
    try {
      await copyTextWithFallback(md);
      copyBtn.textContent = "Resultado copiado";
      copyBtn.classList.add("is-copied");
      clearTimeout(copyResetTimer);
      copyResetTimer = setTimeout(() => {
        copyBtn.textContent = defaultCopyLabel;
        copyBtn.classList.remove("is-copied");
      }, 2200);
      announce("Set de casos copiado en Markdown.");
    } catch {
      if (detailsEl) detailsEl.open = true;
      if (traceEl) requestAnimationFrame(() => traceEl.focus());
      announce("No se pudo copiar automáticamente. Selecciona el texto en Markdown.");
    }
  });

  renderLista();
  renderEvaluacion();
}

function bootCaseBuilder() {
  const copyTextWithFallback = window.__CUADERNO__?.copyTextWithFallback;
  if (typeof copyTextWithFallback !== "function") return;
  for (const lab of document.querySelectorAll(`[data-sim="${SECTION}"]`)) {
    initCaseBuilder(lab, copyTextWithFallback);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootCaseBuilder, { once: true });
} else {
  bootCaseBuilder();
}
})();
