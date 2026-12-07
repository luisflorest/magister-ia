;(function labScope() {
"use strict";

const SECTION = "metrics-regression";
const STORAGE_KEY = "magister-ia:labs:s9:v1";
const VERSIONES = ["v1", "v2"];
const COSTOS = { igual: "Ambos errores cuestan lo mismo", fraude: "El fraude no detectado cuesta más" };
const PROBABILIDADES = Array.from({ length: 10 }, (_, i) => (50 + 5 * i) / 100);
const INTENTOS = Array.from({ length: 10 }, (_, i) => i + 1);
const INICIAL = { costo: "igual", version: "", p: 0.8, k: 3 };

const CASOS = [
  { id: "C01", descripcion: "Compra habitual de supermercado", esperado: false, v1: false, v2: false },
  { id: "C02", descripcion: "Transferencia no autorizada tras una toma de cuenta", esperado: true, v1: true, v2: false, critico: true },
  { id: "C03", descripcion: "Pago mensual de electricidad", esperado: false, v1: false, v2: false },
  { id: "C04", descripcion: "Compra de pasajes confirmada por la persona titular", esperado: false, v1: false, v2: true },
  { id: "C05", descripcion: "Abono de remuneración habitual", esperado: false, v1: false, v2: false },
  { id: "C06", descripcion: "Cargos no autorizados con una tarjeta robada", esperado: true, v1: true, v2: true },
  { id: "C07", descripcion: "Retiro de efectivo en el cajero habitual", esperado: false, v1: false, v2: false },
  { id: "C08", descripcion: "Pago legítimo repetido por una compra en cuotas", esperado: false, v1: true, v2: false },
  { id: "C09", descripcion: "Pago de una suscripción vigente", esperado: false, v1: false, v2: false },
  { id: "C10", descripcion: "Pago de matrícula confirmado por la persona titular", esperado: false, v1: false, v2: true },
  { id: "C11", descripcion: "Compras no autorizadas tras la clonación de una tarjeta", esperado: true, v1: false, v2: true },
  { id: "C12", descripcion: "Transferencia entre cuentas de la misma persona", esperado: false, v1: false, v2: false },
  { id: "C13", descripcion: "Reembolso de un comercio", esperado: false, v1: false, v2: false },
  { id: "C14", descripcion: "Pago habitual de telefonía", esperado: false, v1: false, v2: false },
  { id: "C15", descripcion: "Retiro legítimo durante un viaje", esperado: false, v1: false, v2: true },
  { id: "C16", descripcion: "Compra habitual en farmacia", esperado: false, v1: false, v2: false },
  { id: "C17", descripcion: "Transferencia no autorizada tras suplantación", esperado: true, v1: false, v2: true },
  { id: "C18", descripcion: "Pago legítimo a un proveedor frecuente", esperado: false, v1: false, v2: false },
  { id: "C19", descripcion: "Depósito propio en una cuenta de ahorro", esperado: false, v1: false, v2: false },
  { id: "C20", descripcion: "Compra habitual de combustible", esperado: false, v1: false, v2: false }
];

const METRICAS = [
  ["exactitud", "Exactitud", "(VP + VN) / total de casos"],
  ["precision", "Precisión", "VP / (VP + FP)"],
  ["exhaustividad", "Exhaustividad", "VP / (VP + FN)"],
  ["f1", "F1", "2 × VP / (2 × VP + FP + FN)"]
];
const division = (a, b) => b ? a / b : null;

function calcularMetricas(casos, predecir) {
  let vp = 0, vn = 0, fp = 0, fn = 0;
  for (const caso of casos) {
    const prediccion = predecir(caso);
    if (caso.esperado) {
      if (prediccion) vp += 1;
      else fn += 1;
    } else if (prediccion) fp += 1;
    else vn += 1;
  }
  return {
    vp, vn, fp, fn,
    exactitud: division(vp + vn, casos.length),
    precision: division(vp, vp + fp),
    exhaustividad: division(vp, vp + fn),
    f1: division(2 * vp, 2 * vp + fp + fn)
  };
}

function compararVersiones(casos) {
  const regresiones = casos.filter(c => c.v1 === c.esperado && c.v2 !== c.esperado);
  const correcciones = casos.filter(c => c.v1 !== c.esperado && c.v2 === c.esperado);
  return { regresiones, correcciones, puedePublicar: !regresiones.some(c => c.critico) };
}

function calcularConsistencia(p, k) {
  return { passAtK: 1 - (1 - p) ** k, passAllK: p ** k };
}

const metricas = Object.fromEntries(VERSIONES.map(v => [v, calcularMetricas(CASOS, c => c[v])]));
const base = calcularMetricas(CASOS, () => false);
const comparacion = compararVersiones(CASOS);
const formato = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 });
const decimal = (valor) => formato.format(valor);

function porcentaje(valor) {
  if (valor === null) return "Indefinido";
  if (valor > 0.9999 && valor < 1) return "más de 99,99 %";
  return `${decimal(valor * 100)} %`;
}

const etiqueta = (prediccion) => prediccion ? "Fraude" : "No fraude";
const describirCaso = (caso) => `${caso.id} · ${caso.descripcion}${caso.critico ? " (crítico)" : ""}`;
const veredicto = comparacion.puedePublicar ? "v2 supera el criterio de regresiones críticas." : "No se publica v2: hay una regresión en un caso crítico.";
const notaBase = `El set tiene ${base.fn} fraudes y ${base.vn} casos sin fraude. Marcar siempre «No fraude» da ${porcentaje(base.exactitud)} de exactitud (${base.vn}/${CASOS.length}) y ${porcentaje(base.exhaustividad)} de exhaustividad (0/${base.fn}). La clase mayoritaria sostiene la exactitud aunque el agente deje pasar todos los fraudes.`;

function explicarDecision({ costo, version }) {
  const { v1, v2 } = metricas;
  const totalV1 = v1.fn + v1.fp;
  const totalV2 = v2.fn + v2.fp;
  const umbral = (v2.fp - v1.fp) / (v1.fn - v2.fn);
  const criterio = costo === "igual"
    ? `Con costos iguales, v1 tiene menos errores: ${totalV1} frente a ${totalV2} de v2.`
    : `v2 evita un fraude no detectado y suma ${v2.fp - v1.fp} falsas alarmas. En costo total, v2 conviene si omitir un fraude cuesta más de ${decimal(umbral)} veces lo que cuesta una falsa alarma. En ese umbral, ambas versiones empatan.`;
  if (!version) return criterio;
  const { fn, fp } = metricas[version];
  const fraudes = fn === 1 ? "fraude no detectado" : "fraudes no detectados";
  const alarmas = fp === 1 ? "falsa alarma" : "falsas alarmas";
  return `${criterio} Elegiste ${version}, con ${fn} ${fraudes} y ${fp} ${alarmas}.`;
}

function construirMarkdown(estado) {
  const { passAtK, passAllK } = calcularConsistencia(estado.p, estado.k);
  return [
    "## Lab 2 · Métricas y regresión", "", "Datos ficticios de un banco ficticio.", "",
    "| Caso | Descripción | Esperado | v1 | v2 | Crítico |", "| --- | --- | --- | --- | --- | --- |",
    ...CASOS.map(c => `| ${c.id} | ${c.descripcion} | ${etiqueta(c.esperado)} | ${etiqueta(c.v1)} | ${etiqueta(c.v2)} | ${c.critico ? "Sí" : "No"} |`),
    "", "### Matrices de confusión", "",
    "| Versión | VP | VN | FP | FN |", "| --- | --- | --- | --- | --- |",
    ...VERSIONES.map(v => {
      const { vp, vn, fp, fn } = metricas[v];
      return `| ${v} | ${vp} | ${vn} | ${fp} | ${fn} |`;
    }), "",
    "| Métrica | Fórmula | v1 | v2 |", "| --- | --- | --- | --- |",
    ...METRICAS.map(([id, titulo, formula]) => `| ${titulo} | ${formula} | ${porcentaje(metricas.v1[id])} | ${porcentaje(metricas.v2[id])} |`),
    "", notaBase, "", "### Decisión", "",
    `- Costo de error — ${COSTOS[estado.costo]}.`,
    `- Versión elegida — ${estado.version || "Sin elegir"}.`,
    `- ${explicarDecision(estado)}`, "",
    "### Regresiones de v2", "", ...comparacion.regresiones.map(c => `- ${describirCaso(c)}`), "",
    "### Correcciones de v2", "", ...comparacion.correcciones.map(c => `- ${describirCaso(c)}`),
    "", `**Veredicto** · ${veredicto}`, "", "### Consistencia con intentos independientes", "",
    `- p = ${decimal(estado.p)} y k = ${estado.k}.`,
    `- pass@k = 1 − (1 − p)^k = ${porcentaje(passAtK)}. Al menos un intento exitoso.`,
    `- pass^k = p^k = ${porcentaje(passAllK)}. Todos los intentos exitosos.`
  ].join("\n");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CASOS, INICIAL, calcularMetricas, compararVersiones, calcularConsistencia, explicarDecision, construirMarkdown };
}

if (typeof document === "undefined" || typeof window === "undefined") return;

function leerStorage() {
  try {
    const datos = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
    return datos && typeof datos === "object" && !Array.isArray(datos) ? datos : {};
  } catch (error) {
    return error instanceof SyntaxError ? {} : null;
  }
}

function guardarEstado(estado) {
  try {
    const datos = leerStorage();
    if (!datos) return;
    datos[SECTION] = estado;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(datos));
  } catch {
    // El laboratorio conserva las selecciones en memoria.
  }
}

function elemento(tag, texto) {
  const nodo = document.createElement(tag);
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

function crearTabla(titulo, columnas, filas) {
  const tabla = elemento("table");
  tabla.style.cssText = "width:100%; border-collapse:collapse; text-align:start;";
  tabla.appendChild(elemento("caption", titulo)).style.cssText = "text-align:start; font-weight:700; padding:0.5rem;";
  const cabecera = tabla.createTHead().insertRow();
  for (const columna of columnas) {
    const celda = elemento("th", columna);
    celda.scope = "col";
    celda.style.background = "var(--bg-tint)";
    cabecera.appendChild(celda);
  }
  const cuerpo = tabla.createTBody();
  for (const fila of filas) {
    const tr = cuerpo.insertRow();
    const [tituloFila, ...valores] = fila;
    const cabeceraFila = elemento("th", tituloFila);
    cabeceraFila.scope = "row";
    tr.append(cabeceraFila, ...valores.map(valor => elemento("td", valor)));
  }
  for (const celda of tabla.querySelectorAll("th, td")) {
    celda.style.padding = "0.4rem 0.55rem";
    celda.style.textAlign = "start";
    celda.style.borderBlockEnd = "1px solid var(--border-subtle)";
  }
  return tabla;
}

function iniciarLab(lab, copyTextWithFallback) {
  const buscar = clave => lab.querySelector(`[data-metricas-${clave}]`);
  const estado = { ...INICIAL };
  const guardado = leerStorage()?.[SECTION];
  const controles = [
    ["costo", Object.entries(COSTOS)],
    ["version", [["", "Elige una versión"], ...VERSIONES.map(v => [v, v])]],
    ["p", PROBABILIDADES.map(p => [p, decimal(p)])],
    ["k", INTENTOS.map(k => [k, String(k)])]
  ];

  const tablaCasos = crearTabla("Casos de prueba del banco ficticio", ["Caso", "Descripción", "Esperado", "v1", "v2", "Crítico"],
    CASOS.map(c => [c.id, c.descripcion, etiqueta(c.esperado), etiqueta(c.v1), etiqueta(c.v2), c.critico ? "Sí" : "No"]));
  tablaCasos.style.minInlineSize = "34rem";
  buscar("casos").appendChild(tablaCasos);

  for (const v of VERSIONES) {
    const { vp, vn, fp, fn } = metricas[v];
    buscar("matrices").appendChild(crearTabla(`Matriz de confusión · ${v}`, ["Resultado esperado", "Predice fraude", "Predice no fraude"],
      [["Fraude", `${vp} VP`, `${fn} FN`], ["No fraude", `${fp} FP`, `${vn} VN`]]));
  }
  buscar("resumen").appendChild(crearTabla("Métricas por versión", ["Métrica", "Fórmula", "v1", "v2"],
    METRICAS.map(([id, titulo, formula]) => [titulo, formula, porcentaje(metricas.v1[id]), porcentaje(metricas.v2[id])])));
  buscar("base").textContent = notaBase;
  for (const clave of ["regresiones", "correcciones"]) {
    buscar(clave).append(...comparacion[clave].map(c => elemento("li", describirCaso(c))));
  }
  buscar("veredicto").textContent = veredicto;

  const feedback = buscar("feedback");
  const decision = buscar("decision");
  const consistencia = buscar("consistencia");
  const trace = buscar("trace");
  function render() {
    const { passAtK, passAllK } = calcularConsistencia(estado.p, estado.k);
    const textoDecision = explicarDecision(estado);
    const textoConsistencia = `pass@k = ${porcentaje(passAtK)}. pass^k = ${porcentaje(passAllK)}.`;
    if (decision.textContent !== textoDecision) decision.textContent = textoDecision;
    if (consistencia.textContent !== textoConsistencia) consistencia.textContent = textoConsistencia;
    trace.textContent = construirMarkdown(estado);
  }

  for (const [clave, opciones] of controles) {
    const select = buscar(clave);
    const valores = new Map(opciones.map(([valor, titulo]) => {
      const option = elemento("option", titulo);
      option.value = String(valor);
      select.appendChild(option);
      return [option.value, valor];
    }));
    if (opciones.some(([valor]) => valor === guardado?.[clave])) estado[clave] = guardado[clave];
    select.value = String(estado[clave]);
    select.addEventListener("change", () => {
      estado[clave] = valores.get(select.value);
      guardarEstado(estado);
      feedback.textContent = "";
      render();
    });
  }

  buscar("copy").addEventListener("click", async () => {
    try {
      await copyTextWithFallback(trace.textContent);
      feedback.textContent = "Resultado copiado en Markdown.";
    } catch {
      buscar("details").open = true;
      trace.focus();
      feedback.textContent = "Selecciona el resultado en Markdown para copiarlo manualmente.";
    }
  });

  render();
}

function iniciar() {
  const copyTextWithFallback = window.__CUADERNO__?.copyTextWithFallback;
  if (typeof copyTextWithFallback !== "function") return;
  for (const lab of document.querySelectorAll(`[data-sim="${SECTION}"]`)) iniciarLab(lab, copyTextWithFallback);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar, { once: true });
else iniciar();
})();
