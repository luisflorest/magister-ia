;(function labScope() {
"use strict";

const SECTION = "items-lector";
const LABS_STORAGE_KEY = "magister-ia:labs:s11:v1";
const NOTICE = "Ejercicio didáctico con datos ficticios; no envía nada a internet.";
const MAX_EXPRESSION = 200;
const ITEM_DATA = [
  { json: { body: { id: "SOL-1001", banco: "Banco Andino (ficticio)", cliente: { nombre: "Camila Rojas", correo: "camila.rojas@ejemplo.test" }, productos: [{ nombre: "Cuenta de ahorro" }, { nombre: "Tarjeta de débito" }] } } },
  { json: { body: { id: "SOL-1002", banco: "Banco Andino (ficticio)", cliente: { nombre: "Diego Soto", correo: "diego.soto@ejemplo.test", canalPreferido: "Correo" }, productos: [{ nombre: "Crédito de consumo" }] } } },
  { json: { body: { id: "SOL-1003", banco: "Banco Andino (ficticio)", cliente: { nombre: "Valentina Muñoz", correo: "valentina.munoz@ejemplo.test", canalPreferido: "Sucursal" }, productos: [{ nombre: "Depósito a plazo" }] } } }
];
const DESTINOS = [
  { id: "nombreCliente", pista: "Nombre de la persona que hizo la solicitud.", expresion: "{{ $json.body.cliente.nombre }}" },
  { id: "correoContacto", pista: "Correo de la persona que hizo la solicitud.", expresion: "{{ $json.body.cliente.correo }}" },
  { id: "primerProducto", pista: "Nombre del primer producto de la lista.", expresion: "{{ $json.body.productos[0].nombre }}" },
  { id: "nombreBanco", pista: "Nombre del banco de la solicitud.", expresion: "{{ $json.body.banco }}" },
  { id: "idSolicitudOrigen", pista: "Identificador de la solicitud leído con una referencia explícita al nodo Webhook.", expresion: "{{ $('Webhook').item.json.body.id }}", nodo: "Webhook" }
];
const PREGUNTAS = [
  {
    pregunta: "¿En qué se diferencia un ítem de una ejecución?",
    opciones: ["Cada ítem equivale a una ejecución del flujo.", "Un ítem es una unidad de datos. Una ejecución es una pasada del flujo que puede procesar varios ítems."],
    correcta: 1,
    explicacion: "Una ejecución puede transportar los tres ítems de este ejemplo."
  },
  {
    pregunta: "¿Qué hace la mayoría de los nodos si recibe tres ítems?",
    opciones: ["Procesa cada uno de los tres ítems, una vez por ítem.", "Procesa solo el primer ítem de la lista."],
    correcta: 0,
    explicacion: "Cada ítem se procesa por separado dentro de la misma ejecución."
  },
  {
    pregunta: "¿Por qué, en este laboratorio, la consulta de canalPreferido para Camila muestra undefined?",
    opciones: ["La sintaxis de la expresión está mal escrita.", "La ruta se puede leer, pero ese campo no existe en el ítem de Camila."],
    correcta: 1,
    explicacion: "Aquí undefined indica que la lectura de un campo ausente no encontró un valor."
  }
];

const FIELD_CSS = "display:block; box-sizing:border-box; inline-size:100%; max-inline-size:100%; min-width:0; min-block-size:2.5rem; padding:0.5rem 0.6rem; border:1px solid var(--border-strong); border-radius:var(--radius-sm); background:var(--bg-surface); color:var(--ink-primary); font:inherit; overflow-wrap:anywhere;";
const BOX_CSS = "min-width:0; margin:0; padding:0.75rem; overflow-wrap:anywhere; background:var(--bg-canvas); border:1px solid var(--border-subtle); border-radius:var(--radius-sm); color:var(--ink-primary);";
const HINT_CSS = "margin:0.15rem 0 0.35rem; font-size:0.85rem; color:var(--ink-secondary); overflow-wrap:anywhere;";
const RESULT_CSS = "margin:0.4rem 0 0; overflow-wrap:anywhere;";
const EXPRESION = /^\{\{\s*(?:\$json|\$\(\s*(['"])([^'"]+)\1\s*\)\.item\.json)((?:\.[\p{L}_$][\p{L}\p{N}_$]*|\[(?:0|[1-9]\d*)\])+)\s*\}\}$/u;
const LISTA_JSON = JSON.stringify(ITEM_DATA, null, 2);

function leerRuta(json, ruta) {
  for (const paso of ruta.matchAll(/\.([\p{L}_$][\p{L}\p{N}_$]*)|\[(\d+)\]/gu)) {
    const [, clave, indice] = paso;
    if (!json || typeof json !== "object" || Array.isArray(json) !== (indice !== undefined)) return undefined;
    const propiedad = clave ?? indice;
    if (!Object.hasOwn(json, propiedad)) return undefined;
    json = json[propiedad];
  }
  return json;
}

function resolver(texto, indice) {
  if (!texto.trim()) return { error: "Escribe una expresión entre {{ y }}." };
  const expresion = EXPRESION.exec(texto.trim());
  if (!expresion) return { error: "Sintaxis fuera del formato del laboratorio. Revisa las llaves, los puntos y los índices." };
  const [, , nodo, ruta] = expresion;
  if (nodo && nodo !== "Webhook") return { error: "El único nodo de origen del ejemplo se llama Webhook." };
  return { nodo, valor: leerRuta(ITEM_DATA[indice].json, ruta) };
}

function resultadoConsulta(texto, indice) {
  const { error, valor } = resolver(texto, indice);
  if (error) return error;
  if (valor === undefined) return "Resultado vacío (undefined). La ruta no tiene un valor en este ítem.";
  return "Valor: " + JSON.stringify(valor);
}

function revisarCampo(destino, expresion) {
  for (const indice of ITEM_DATA.keys()) {
    const resultado = resolver(expresion, indice);
    if (resultado.error) return { ok: false, mensaje: resultado.error };
    if (destino.nodo && resultado.nodo !== destino.nodo) return { ok: false, mensaje: "Usa una referencia al nodo " + destino.nodo + "." };
    if (!Object.is(resultado.valor, resolver(destino.expresion, indice).valor)) {
      return { ok: false, mensaje: "La expresión no entrega el dato solicitado para el ítem " + (indice + 1) + ". " + destino.pista };
    }
  }
  return { ok: true, mensaje: "Correcto para los tres ítems." };
}

function leerEstado() {
  let guardado = {};
  try {
    guardado = JSON.parse(window.localStorage.getItem(LABS_STORAGE_KEY))?.[SECTION] ?? {};
  } catch {
    // Si falla el almacenamiento, el laboratorio sigue en memoria.
  }
  const texto = (valor) => typeof valor === "string" ? valor.slice(0, MAX_EXPRESSION) : "";
  return {
    indice: Object.hasOwn(ITEM_DATA, guardado.indice) && Number.isInteger(guardado.indice) ? guardado.indice : 0,
    expresion: texto(guardado.expresion),
    mapeo: Object.fromEntries(DESTINOS.map(({ id }) => [id, texto(guardado.mapeo?.[id])])),
    conceptos: PREGUNTAS.map(({ opciones }, i) => {
      const opcion = guardado.conceptos?.[i];
      return Number.isInteger(opcion) && opcion >= 0 && opcion < opciones.length ? opcion : null;
    })
  };
}

function elemento(tag, texto, css) {
  const el = document.createElement(tag);
  el.textContent = texto;
  el.style.cssText = css;
  return el;
}

function codigoMarkdown(valor) {
  return "`" + valor.trim().replace(/`/g, "'").replace(/\|/g, "\\|").replace(/\r?\n/g, " ") + "`";
}

function initItemsReader(lab, copyTextWithFallback) {
  const q = (nombre) => lab.querySelector("[data-items-" + nombre + "]");
  const selector = q("item"), listado = q("source"), entrada = q("expression"), salida = q("result");
  const mapeo = q("map"), conceptos = q("concepts"), feedback = q("feedback"), traza = q("trace");
  const consultarBtn = q("resolve"), revisarBtn = q("check"), copiarBtn = q("copy"), detalles = q("details"), puntaje = q("score");
  if (![selector, listado, entrada, salida, mapeo, conceptos, feedback, traza, consultarBtn, revisarBtn, copiarBtn, detalles, puntaje].every(Boolean)) return;

  const estado = leerEstado();
  const resultadosMapeo = [];
  const resultadosConceptos = [];
  let revision = null;
  const anunciar = (mensaje) => { feedback.textContent = mensaje; };

  function renderMarkdown() {
    const lineas = [
      "## Laboratorio · Lector de ítems y expresiones de n8n", "", "> " + NOTICE, "",
      "### Salida de Webhook", "", "```json", LISTA_JSON, "```", "",
      "### Consulta en el ítem " + (estado.indice + 1), "",
      estado.expresion.trim() ? codigoMarkdown(estado.expresion) + " — " + salida.textContent : "_(sin expresión)_", "",
      "### Mini-desafío de mapeo · Edit Fields", "",
      "| Campo de destino | Expresión escrita | Resultado |", "| --- | --- | --- |"
    ];
    DESTINOS.forEach(({ id }, i) => {
      const expresion = estado.mapeo[id].trim();
      lineas.push("| " + id + " | " + (expresion ? codigoMarkdown(expresion) : "_(vacía)_") + " | " + (revision?.campos[i].mensaje ?? "Pendiente de revisión") + " |");
    });
    lineas.push("", "### Preguntas de concepto", "");
    PREGUNTAS.forEach(({ pregunta, opciones }, i) => {
      const respuesta = opciones[estado.conceptos[i]] ?? "_(sin responder)_";
      lineas.push((i + 1) + ". " + pregunta + " " + respuesta + (revision ? " " + revision.conceptos[i].mensaje : ""));
    });
    if (revision) lineas.push("", puntaje.textContent);
    traza.textContent = lineas.join("\n");
  }

  function guardar() {
    try {
      const todo = JSON.parse(window.localStorage.getItem(LABS_STORAGE_KEY));
      const datos = todo && typeof todo === "object" && !Array.isArray(todo) ? todo : {};
      datos[SECTION] = estado;
      window.localStorage.setItem(LABS_STORAGE_KEY, JSON.stringify(datos));
    } catch {
      // Si falla el almacenamiento, el laboratorio sigue en memoria.
    }
    renderMarkdown();
  }

  function invalidarRevision() {
    if (revision) {
      revision = null;
      puntaje.textContent = "";
      [...resultadosMapeo, ...resultadosConceptos].forEach((el) => { el.textContent = ""; });
      anunciar("");
    }
    guardar();
  }

  function consultar(anuncio) {
    salida.textContent = estado.expresion.trim() ? resultadoConsulta(estado.expresion, estado.indice) : "";
    if (anuncio) anunciar("Ítem " + (estado.indice + 1) + ". " + (salida.textContent || "Escribe una expresión."));
    else anunciar("");
  }

  listado.textContent = LISTA_JSON;
  ITEM_DATA.forEach(({ json }, i) => {
    const opcion = document.createElement("option");
    opcion.value = String(i);
    opcion.textContent = "Ítem " + (i + 1) + " · " + json.body.cliente.nombre;
    selector.appendChild(opcion);
  });
  selector.value = String(estado.indice);
  entrada.value = estado.expresion;
  entrada.addEventListener("input", () => { estado.expresion = entrada.value; consultar(false); guardar(); });
  selector.addEventListener("change", () => { estado.indice = Number(selector.value); consultar(true); guardar(); });
  consultarBtn.addEventListener("click", () => consultar(true));
  entrada.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); consultar(true); }
  });

  for (const destino of DESTINOS) {
    const { id, pista } = destino;
    const base = "items-map-" + id;
    const card = elemento("div", "", BOX_CSS);
    const label = elemento("label", "Campo de destino · " + id, "display:block; font-weight:650; overflow-wrap:anywhere;");
    label.htmlFor = base;
    const hint = elemento("p", pista, HINT_CSS);
    hint.id = base + "-hint";
    const field = elemento("input", "", FIELD_CSS + " font-family:var(--font-mono);");
    field.type = "text";
    field.id = base;
    field.maxLength = MAX_EXPRESSION;
    field.autocomplete = "off";
    field.spellcheck = false;
    field.setAttribute("autocapitalize", "none");
    field.setAttribute("aria-describedby", hint.id + " " + base + "-res");
    field.value = estado.mapeo[id];
    field.addEventListener("input", () => { estado.mapeo[id] = field.value; invalidarRevision(); });
    const res = elemento("p", "", RESULT_CSS);
    res.id = base + "-res";
    resultadosMapeo.push(res);
    card.append(label, hint, field, res);
    mapeo.appendChild(card);
  }

  PREGUNTAS.forEach(({ pregunta, opciones }, i) => {
    const base = "items-concept-" + i;
    const card = elemento("fieldset", "", BOX_CSS);
    const leyenda = elemento("legend", pregunta, "max-inline-size:100%; padding-inline:0.25rem; font-weight:650; overflow-wrap:anywhere;");
    card.setAttribute("aria-describedby", base + "-res");
    card.appendChild(leyenda);
    opciones.forEach((opcion, j) => {
      const etiqueta = elemento("label", "", "display:flex; align-items:baseline; gap:0.45rem; margin:0.2rem 0; min-width:0;");
      const campo = document.createElement("input");
      campo.type = "radio";
      campo.name = base;
      campo.value = String(j);
      campo.checked = estado.conceptos[i] === j;
      campo.addEventListener("change", () => { estado.conceptos[i] = j; invalidarRevision(); });
      etiqueta.append(campo, elemento("span", opcion, "min-width:0; overflow-wrap:anywhere;"));
      card.appendChild(etiqueta);
    });
    const res = elemento("p", "", RESULT_CSS);
    res.id = base + "-res";
    resultadosConceptos.push(res);
    card.appendChild(res);
    conceptos.appendChild(card);
  });

  revisarBtn.addEventListener("click", () => {
    const campos = DESTINOS.map((destino) => revisarCampo(destino, estado.mapeo[destino.id]));
    const conceptosRevisados = PREGUNTAS.map(({ correcta, explicacion }, i) => {
      const respuesta = estado.conceptos[i];
      if (respuesta === null) return { ok: false, mensaje: "Selecciona una respuesta." };
      const ok = respuesta === correcta;
      return { ok, mensaje: (ok ? "Correcto. " : "Revisa tu respuesta. ") + explicacion };
    });
    revision = { campos, conceptos: conceptosRevisados };
    campos.forEach(({ mensaje }, i) => { resultadosMapeo[i].textContent = mensaje; });
    conceptosRevisados.forEach(({ mensaje }, i) => { resultadosConceptos[i].textContent = mensaje; });
    const cuenta = (respuestas) => respuestas.filter(({ ok }) => ok).length + " de " + respuestas.length;
    puntaje.textContent = "Mapeo: " + cuenta(campos) + " · Conceptos: " + cuenta(conceptosRevisados);
    anunciar(puntaje.textContent + ". El detalle está junto a cada respuesta.");
    renderMarkdown();
  });

  copiarBtn.addEventListener("click", async () => {
    try {
      await copyTextWithFallback(traza.textContent);
      anunciar("Resultado copiado en Markdown.");
    } catch {
      detalles.open = true;
      requestAnimationFrame(() => {
        traza.focus();
        if (document.activeElement !== traza) detalles.querySelector("summary")?.focus();
      });
      anunciar("No se pudo copiar. Selecciona el texto del resultado en Markdown.");
    }
  });

  traza.tabIndex = 0;
  consultar(false);
  renderMarkdown();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { ITEM_DATA, DESTINOS, PREGUNTAS, resolver, resultadoConsulta, revisarCampo };
}
if (typeof window === "undefined" || typeof document === "undefined") return;

function bootItemsReader() {
  const copyTextWithFallback = window.__CUADERNO__?.copyTextWithFallback;
  if (typeof copyTextWithFallback !== "function") return;
  for (const lab of document.querySelectorAll('[data-sim="items-lector"]')) initItemsReader(lab, copyTextWithFallback);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootItemsReader, { once: true });
} else {
  bootItemsReader();
}
})();
