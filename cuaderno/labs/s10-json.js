;(function labScope() {
"use strict";

const SECTION = "json-explorer";
const LABS_STORAGE_KEY = "magister-ia:labs:s10:v1";
const NOTICE = "Ejercicio didáctico con datos ficticios; no envía nada a internet.";
const MAX_JSON = 6000;
const MAX_RUTA = 200;
const MAX_NODOS = 250;
const CLAVE = /^[\p{L}\p{N}_$-]+/u;

const EJEMPLO = JSON.stringify({
  id: "PED-1001",
  banco: "Banco Ejemplo (ficticio)",
  cliente: {
    nombreCompleto: "Camila Rojas Pérez",
    contacto: { correo: "camila.rojas@ejemplo.test", telefono: "+56 9 0000 0000" }
  },
  productos: [
    { nombre: "Cuenta de ahorro ficticia", cantidad: 1, precio: 0 },
    { nombre: "Tarjeta de prueba", cantidad: 2, precio: 5000 }
  ],
  resumen: { montoTotal: 10000, moneda: "CLP" },
  urgente: false,
  comentario: null
}, null, 2);

const EJEMPLOS_ERROR = {
  coma: { etiqueta: "Cargar ejemplo con error: coma final", texto: '{\n  "cliente": "Camila",\n  "monto": 10000,\n}' },
  comillas: { etiqueta: "Cargar ejemplo con error: comillas simples", texto: "{\n  'cliente': 'Camila',\n  'monto': 10000\n}" },
  llave: { etiqueta: "Cargar ejemplo con error: falta una llave", texto: '{\n  "cliente": {\n    "nombre": "Camila",\n    "productos": [{ "nombre": "Tarjeta" }]\n  }\n' }
};

const DESTINOS = [
  { id: "nombreCompleto", descripcion: "Nombre y apellidos del cliente (texto)", esperada: "cliente.nombreCompleto", explicacion: "El nombre vive dentro del objeto cliente." },
  { id: "montoTotal", descripcion: "Monto total del pedido (número)", esperada: "resumen.montoTotal", explicacion: "El total está en el objeto resumen, no en cada producto." },
  { id: "primerProducto", descripcion: "Nombre del primer producto de la lista (texto)", esperada: "productos[0].nombre", explicacion: "productos es una lista: el primer elemento es [0] y de él lees la clave nombre." },
  { id: "correoDeContacto", descripcion: "Correo de contacto del cliente (texto)", esperada: "cliente.contacto.correo", explicacion: "El correo está dos niveles dentro: cliente, luego contacto." }
];

const emptyState = () => ({ json: EJEMPLO, ruta: "", mapeo: Object.fromEntries(DESTINOS.map((d) => [d.id, ""])) });

const clean = (s) => String(s == null ? "" : s).trim();

function sanitizeState(raw) {
  const out = emptyState();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  if (typeof raw.json === "string") out.json = raw.json.slice(0, MAX_JSON);
  if (typeof raw.ruta === "string") out.ruta = raw.ruta.slice(0, MAX_RUTA);
  if (raw.mapeo && typeof raw.mapeo === "object") {
    for (const d of DESTINOS) if (typeof raw.mapeo[d.id] === "string") out.mapeo[d.id] = raw.mapeo[d.id].slice(0, MAX_RUTA);
  }
  return out;
}

function tipoDe(v) {
  if (v === null) return "null";
  if (Array.isArray(v)) return "lista";
  return typeof v === "object" ? "objeto" : typeof v;
}

const articulo = (tipo) => (tipo === "lista" ? "una lista" : tipo === "objeto" ? "un objeto" : tipo === "null" ? "null" : "un " + tipo);

function vistaPrevia(v) {
  const t = tipoDe(v);
  if (t === "objeto") return "objeto con " + Object.keys(v).length + " clave(s)";
  if (t === "lista") return "lista con " + v.length + " elemento(s)";
  const s = JSON.stringify(v);
  return s.length > 60 ? s.slice(0, 57) + "..." : s;
}

function lineaColumna(texto, pos) {
  const antes = texto.slice(0, pos);
  const linea = antes.split("\n").length;
  return { linea, columna: pos - (antes.lastIndexOf("\n") + 1) + 1 };
}

// Recorre el texto fuera de las cadenas con comillas dobles y anota lo que suele romper un JSON.
function escanear(texto) {
  let enCadena = false, escape = false, coma = -1;
  const r = { simple: -1, comaFinal: -1, sobra: -1, pila: [], cadenaAbierta: false };
  for (let i = 0; i < texto.length; i += 1) {
    const c = texto[i];
    if (enCadena) {
      if (escape) escape = false;
      else if (c === "\\") escape = true;
      else if (c === '"') enCadena = false;
      continue;
    }
    if (/\s/.test(c)) continue;
    if ((c === "}" || c === "]") && coma >= 0 && r.comaFinal < 0) r.comaFinal = coma;
    coma = c === "," ? i : -1;
    if (c === '"') enCadena = true;
    else if (c === "'" && r.simple < 0) r.simple = i;
    else if (c === "{" || c === "[") r.pila.push(c);
    else if (c === "}" || c === "]") {
      if (r.pila.length) r.pila.pop();
      else if (r.sobra < 0) r.sobra = i;
    }
  }
  r.cadenaAbierta = enCadena;
  return r;
}

function posicionDelMotor(texto, mensaje) {
  let m = /position (\d+)/.exec(mensaje);
  if (m) return Math.min(Number(m[1]), texto.length);
  m = /line (\d+) column (\d+)/.exec(mensaje);
  if (m) {
    const lineas = texto.split("\n");
    let pos = 0;
    for (let i = 0; i < Number(m[1]) - 1 && i < lineas.length; i += 1) pos += lineas[i].length + 1;
    return Math.min(pos + Number(m[2]) - 1, texto.length);
  }
  return null;
}

/** Valida el texto con JSON.parse y explica el error en español. Función pura. */
function validarJson(texto) {
  const t = String(texto == null ? "" : texto);
  if (!t.trim()) return { ok: false, causa: "vacio", mensaje: "El campo está vacío: pega o escribe un JSON.", posicion: null, linea: null, columna: null };
  try {
    return { ok: true, valor: JSON.parse(t) };
  } catch (error) {
    const e = escanear(t);
    let causa = "generico", pos = null, mensaje;
    if (e.simple >= 0) {
      causa = "comillas-simples"; pos = e.simple;
      mensaje = "Hay comillas simples ('). JSON exige comillas dobles (\") en las claves y en los textos.";
    } else if (e.comaFinal >= 0) {
      causa = "coma-final"; pos = e.comaFinal;
      mensaje = "Hay una coma de más justo antes de cerrar una llave o un corchete. Borra la última coma.";
    } else if (e.sobra >= 0) {
      causa = "cierre-sobrante"; pos = e.sobra;
      mensaje = "Sobra una llave o un corchete de cierre: no hay nada abierto que cerrar aquí.";
    } else if (e.cadenaAbierta) {
      causa = "cadena-abierta"; pos = t.length;
      mensaje = "Falta una comilla doble de cierre en un texto.";
    } else if (e.pila.length) {
      causa = "falta-cierre"; pos = t.length;
      mensaje = "Falta cerrar " + (e.pila.length === 1 ? "una" : e.pila.length) + " " + (e.pila[e.pila.length - 1] === "{" ? "llave (}" : "corchete (]") + (e.pila.length === 1 ? ")" : ")") + ": algo quedó abierto hasta el final.";
    } else {
      pos = posicionDelMotor(t, String(error && error.message));
      mensaje = "El texto no es JSON válido" + (pos === null ? "." : ". Revisa cerca de ese punto: falta una coma, un dos puntos o una comilla.");
    }
    const lc = pos === null ? { linea: null, columna: null } : lineaColumna(t, pos);
    return { ok: false, causa, mensaje, posicion: pos, linea: lc.linea, columna: lc.columna };
  }
}

function tokenizarRuta(ruta) {
  const s = String(ruta == null ? "" : ruta).trim();
  if (!s) return { error: "Escribe una ruta, por ejemplo cliente.contacto.correo." };
  const tokens = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === "[") {
      const m = /^\[(\d+)\]/.exec(s.slice(i));
      if (!m) return { error: "Índice mal escrito cerca de la posición " + (i + 1) + ": usa un número entero entre corchetes, como [0]." };
      tokens.push({ tipo: "indice", valor: Number(m[1]) });
      i += m[0].length;
      continue;
    }
    if (c === ".") {
      if (!tokens.length) return { error: "La ruta no puede empezar con un punto." };
      i += 1;
      if (i >= s.length) return { error: "La ruta termina en un punto: falta el nombre de la clave." };
    } else if (tokens.length) {
      return { error: "Falta un punto antes de «" + c + "» (posición " + (i + 1) + ")." };
    }
    const m = CLAVE.exec(s.slice(i));
    if (!m) return { error: "Carácter no válido «" + s[i] + "» en la posición " + (i + 1) + "." };
    tokens.push({ tipo: "clave", valor: m[0] });
    i += m[0].length;
  }
  return { tokens };
}

/** Resuelve una ruta tipo cliente.productos[0].nombre sobre un valor ya parseado. Sin eval. */
function resolverRuta(valor, ruta) {
  const tk = tokenizarRuta(ruta);
  if (tk.error) return { ok: false, error: tk.error };
  let actual = valor;
  let camino = "(raíz)";
  for (const tok of tk.tokens) {
    const tipo = tipoDe(actual);
    if (tok.tipo === "clave") {
      if (tipo !== "objeto") return { ok: false, error: camino + " es " + articulo(tipo) + ", no un objeto: no se puede buscar la clave «" + tok.valor + "» ahí." };
      if (!Object.hasOwn(actual, tok.valor)) {
        const claves = Object.keys(actual);
        return { ok: false, error: "No existe la clave «" + tok.valor + "» en " + camino + ". Claves disponibles: " + (claves.length ? claves.slice(0, 8).join(", ") + (claves.length > 8 ? ", ..." : "") : "ninguna") + "." };
      }
      actual = actual[tok.valor];
      camino = camino === "(raíz)" ? tok.valor : camino + "." + tok.valor;
    } else {
      if (tipo !== "lista") return { ok: false, error: camino + " es " + articulo(tipo) + ", no una lista: no admite [" + tok.valor + "]." };
      if (tok.valor >= actual.length) {
        return { ok: false, error: "Índice fuera de rango: " + camino + (actual.length ? " tiene " + actual.length + " elemento(s) (índices 0 a " + (actual.length - 1) + ")." : " está vacía.") };
      }
      actual = actual[tok.valor];
      camino += "[" + tok.valor + "]";
    }
  }
  return { ok: true, valor: actual, tipo: tipoDe(actual), vista: vistaPrevia(actual) };
}

/** Lista plana del árbol (con la ruta de cada nodo) para pintarlo con indentación. */
function aplanar(valor) {
  const nodos = [];
  const visitar = (v, etiqueta, ruta, prof) => {
    if (nodos.length >= MAX_NODOS) return;
    nodos.push({ prof, etiqueta, ruta, tipo: tipoDe(v), vista: vistaPrevia(v) });
    if (v && typeof v === "object") {
      Object.keys(v).forEach((k) => {
        const esLista = Array.isArray(v);
        // ruta null = el padre no se puede escribir como ruta simple: los hijos tampoco (no se confunden con otra rama).
        const hijoRuta = ruta === null ? null : esLista ? ruta + "[" + k + "]" : (CLAVE.test(k) && CLAVE.exec(k)[0] === k ? (ruta ? ruta + "." : "") + k : null);
        visitar(v[k], esLista ? "[" + k + "]" : k, hijoRuta, prof + 1);
      });
    }
  };
  visitar(valor, "(raíz)", "", 0);
  return nodos;
}

const SIN_VALOR_REF = JSON.parse(EJEMPLO);

/** Valida las rutas del mini-desafío contra el JSON de ejemplo original. */
function evaluarMapeo(respuestas) {
  const items = DESTINOS.map((d) => {
    const ruta = clean(respuestas && respuestas[d.id]);
    const esperado = resolverRuta(SIN_VALOR_REF, d.esperada).valor;
    if (!ruta) return { id: d.id, ok: false, estado: "vacio", mensaje: "Escribe una ruta para este campo." };
    const r = resolverRuta(SIN_VALOR_REF, ruta);
    if (!r.ok) return { id: d.id, ok: false, estado: "error", mensaje: r.error };
    if (Object.is(r.valor, esperado)) return { id: d.id, ok: true, estado: "ok", mensaje: "Correcto. " + d.explicacion };
    return { id: d.id, ok: false, estado: "distinto", mensaje: "La ruta existe pero apunta a " + r.vista + " (" + r.tipo + "), y aquí se necesita otro dato. " + d.explicacion + " Ruta esperada: " + d.esperada + "." };
  });
  return { puntaje: items.filter((i) => i.ok).length, total: DESTINOS.length, items };
}

const mdCell = (s) => String(s == null ? "" : s).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");

function cercar(texto) {
  const corridas = String(texto).match(/`+/g) || [];
  const fence = "`".repeat(Math.max(3, ...corridas.map((c) => c.length + 1)));
  return fence + "json\n" + texto + "\n" + fence;
}

function construirMarkdown(rawState) {
  const state = sanitizeState(rawState);
  const v = validarJson(state.json);
  const rutaTxt = clean(state.ruta);
  const consulta = rutaTxt && v.ok ? resolverRuta(v.valor, rutaTxt) : null;
  const mapeo = evaluarMapeo(state.mapeo);
  const lineas = [
    "## Lab 2 · Explorador de JSON", "", "> " + NOTICE, "",
    "### Validez",
    v.ok ? "El JSON es válido." : "El JSON no es válido: " + v.mensaje + (v.linea ? " (línea " + v.linea + ", columna " + v.columna + ")" : ""),
    "", "### JSON explorado", "", cercar(state.json), "",
    "### Consulta por ruta",
    !rutaTxt ? "_(sin ruta)_" : "- Ruta: `" + rutaTxt.replace(/`/g, "'") + "`",
    ...(consulta ? [consulta.ok ? "- Resultado: " + mdCell(consulta.vista) + " (" + consulta.tipo + ")" : "- Error: " + mdCell(consulta.error)] : []),
    "", "### Mini-desafío de mapeo · " + mapeo.puntaje + " de " + mapeo.total, "",
    "| Campo de destino | Ruta escrita | Resultado |", "| ---------------- | ------------ | --------- |"
  ];
  DESTINOS.forEach((d, i) => {
    const it = mapeo.items[i];
    lineas.push("| " + d.id + " | " + (clean(state.mapeo[d.id]) ? "`" + mdCell(clean(state.mapeo[d.id])).replace(/`/g, "'") + "`" : "_(vacía)_") + " | " + (it.ok ? "Correcto" : mdCell(it.mensaje)) + " |");
  });
  return lineas.join("\n");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { EJEMPLO, EJEMPLOS_ERROR, DESTINOS, validarJson, tokenizarRuta, resolverRuta, aplanar, evaluarMapeo, construirMarkdown, sanitizeState, tipoDe };
}

if (typeof window === "undefined" || typeof document === "undefined") return;

function readLabsStorage() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(LABS_STORAGE_KEY));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
  } catch (error) {
    // Si falla el almacenamiento, el laboratorio sigue en memoria.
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
    // Almacenamiento lleno o no disponible: se sigue en memoria.
  }
}

const FIELD_CSS = "display:block; box-sizing:border-box; inline-size:100%; max-inline-size:100%; min-width:0; min-block-size:2.5rem; padding:0.5rem 0.6rem; border:1px solid var(--border-strong); border-radius:var(--radius-sm); background:var(--bg-surface); color:var(--ink-primary); font:inherit; overflow-wrap:anywhere;";
const BOX_CSS = "min-width:0; margin:0; padding:0.75rem; overflow-wrap:anywhere; background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:var(--radius-sm); color:var(--ink-primary);";

function initJsonExplorer(lab, copyTextWithFallback) {
  const q = (name) => lab.querySelector("[data-json-" + name + "]");
  const input = q("input"), validity = q("validity"), tree = q("tree"), pathInput = q("path"), pathResult = q("path-result");
  const pathBtn = q("path-btn"), exBtns = Array.from(lab.querySelectorAll("[data-json-example]"));
  const mapEl = q("map"), mapCheck = q("map-check"), mapScore = q("map-score"), feedback = q("feedback"), copyBtn = q("copy"), trace = q("trace"), details = q("details");
  if (!input || !validity || !tree || !pathInput || !pathResult || !mapEl || !feedback || !copyBtn || !trace) return;

  const state = sanitizeState(readLabsStorage()?.[SECTION]);
  const mapInputs = {};
  const mapResults = {};
  const announce = (msg) => { feedback.textContent = msg; };
  const persist = () => writeLabsSection(JSON.parse(JSON.stringify(state)));

  function consultar() {
    const v = validarJson(state.json);
    pathResult.textContent = "";
    if (!clean(state.ruta)) return null;
    if (!v.ok) { pathResult.textContent = "Primero arregla el JSON: " + v.mensaje; return "Primero arregla el JSON."; }
    const r = resolverRuta(v.valor, state.ruta);
    const txt = r.ok ? "Valor: " + r.vista + " · tipo: " + r.tipo : "Error: " + r.error;
    pathResult.textContent = txt;
    return txt;
  }

  function renderTree(v) {
    tree.textContent = "";
    if (!v.ok) {
      tree.appendChild(Object.assign(document.createElement("li"), { textContent: "El árbol aparece cuando el JSON es válido." }));
      return;
    }
    for (const n of aplanar(v.valor)) {
      const li = document.createElement("li");
      li.style.cssText = "min-width:0; margin:0.15rem 0; padding-inline-start:" + n.prof * 1 + "rem; overflow-wrap:anywhere;";
      const texto = n.etiqueta + " · " + n.tipo + (n.tipo === "objeto" || n.tipo === "lista" ? " (" + n.vista + ")" : " = " + n.vista);
      if (n.ruta) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-secondary";
        b.style.cssText = "max-inline-size:100%; min-width:0; text-align:start; overflow-wrap:anywhere; font-family:var(--font-mono); font-size:0.85rem;";
        b.textContent = texto;
        b.setAttribute("aria-label", "Usar la ruta " + n.ruta + ": " + texto);
        b.addEventListener("click", () => {
          state.ruta = n.ruta;
          pathInput.value = n.ruta;
          persist();
          announce("Ruta " + n.ruta + ". " + (consultar() || ""));
          trace.textContent = construirMarkdown(state);
        });
        li.appendChild(b);
      } else {
        li.textContent = texto;
      }
      tree.appendChild(li);
    }
  }

  function renderAll() {
    const v = validarJson(state.json);
    validity.textContent = v.ok
      ? "JSON válido. Tipo de la raíz: " + tipoDe(v.valor) + "."
      : "JSON no válido. " + v.mensaje + (v.linea ? " Posición aproximada: línea " + v.linea + ", columna " + v.columna + "." : "");
    validity.style.borderInlineStart = "4px solid " + (v.ok ? "var(--accent)" : "var(--danger-border)");
    renderTree(v);
    consultar();
    trace.textContent = construirMarkdown(state);
    return v;
  }

  input.value = state.json;
  pathInput.value = state.ruta;
  input.addEventListener("input", () => { state.json = input.value; persist(); renderAll(); });
  pathInput.addEventListener("input", () => { state.ruta = pathInput.value; persist(); consultar(); trace.textContent = construirMarkdown(state); });
  const buscar = () => announce(consultar() || "Escribe una ruta.");
  if (pathBtn) pathBtn.addEventListener("click", buscar);
  pathInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); buscar(); } });

  exBtns.forEach((b) => b.addEventListener("click", () => {
    const k = b.getAttribute("data-json-example");
    state.json = k === "valido" ? EJEMPLO : (EJEMPLOS_ERROR[k] || { texto: state.json }).texto;
    input.value = state.json;
    persist();
    const v = renderAll();
    announce(v.ok ? "Ejemplo válido cargado." : "Ejemplo con error cargado. " + v.mensaje);
  }));

  for (const d of DESTINOS) {
    const card = document.createElement("div");
    card.style.cssText = BOX_CSS;
    const label = document.createElement("label");
    label.style.cssText = "display:block; font-weight:650; overflow-wrap:anywhere;";
    label.htmlFor = "json-map-" + d.id;
    label.textContent = "Campo de destino: " + d.id;
    const hint = document.createElement("p");
    hint.id = "json-map-" + d.id + "-hint";
    hint.style.cssText = "margin:0.15rem 0 0.35rem; font-size:0.85rem; color:var(--ink-secondary); overflow-wrap:anywhere;";
    hint.textContent = d.descripcion;
    const field = document.createElement("input");
    field.type = "text";
    field.id = "json-map-" + d.id;
    field.maxLength = MAX_RUTA;
    field.setAttribute("aria-describedby", hint.id + " " + "json-map-" + d.id + "-res");
    field.style.cssText = FIELD_CSS + " font-family:var(--font-mono);";
    field.autocomplete = "off";
    field.spellcheck = false;
    field.value = state.mapeo[d.id];
    field.addEventListener("input", () => {
      state.mapeo[d.id] = field.value;
      persist();
      res.textContent = "";
      trace.textContent = construirMarkdown(state);
    });
    const res = document.createElement("p");
    res.id = "json-map-" + d.id + "-res";
    res.style.cssText = "margin:0.4rem 0 0; overflow-wrap:anywhere;";
    mapInputs[d.id] = field;
    mapResults[d.id] = res;
    card.append(label, hint, field, res);
    mapEl.appendChild(card);
  }

  if (mapCheck) mapCheck.addEventListener("click", () => {
    const ev = evaluarMapeo(state.mapeo);
    ev.items.forEach((it) => {
      mapResults[it.id].textContent = (it.ok ? "✓ " : "✗ ") + it.mensaje;
    });
    if (mapScore) mapScore.textContent = "Mapeo: " + ev.puntaje + " de " + ev.total;
    const primero = ev.items.find((i) => !i.ok);
    announce("Mapeo: " + ev.puntaje + " de " + ev.total + "." + (primero ? " Revisa " + primero.id + ": " + primero.mensaje : " Todas las rutas son correctas."));
  });

  copyBtn.addEventListener("click", async () => {
    const md = construirMarkdown(state);
    try {
      await copyTextWithFallback(md);
      announce("Resultado copiado en Markdown.");
    } catch {
      if (details) details.open = true;
      requestAnimationFrame(() => trace.focus());
      announce("No se pudo copiar. Selecciona el texto del resultado en Markdown.");
    }
  });

  trace.tabIndex = 0;
  renderAll();
}

function bootJsonExplorer() {
  const copyTextWithFallback = window.__CUADERNO__?.copyTextWithFallback;
  if (typeof copyTextWithFallback !== "function") return;
  for (const lab of document.querySelectorAll('[data-sim="json-explorer"]')) initJsonExplorer(lab, copyTextWithFallback);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootJsonExplorer, { once: true });
} else {
  bootJsonExplorer();
}
})();
