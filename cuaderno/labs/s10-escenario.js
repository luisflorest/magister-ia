;(function labScope() {
"use strict";

const SECTION = "scenario-review";
const LABS_STORAGE_KEY = "magister-ia:labs:s10:v1";
const MAX_MODULOS = 5;
const AJUSTES = {
  disparador: { etiqueta: "Disparador", opciones: { webhook: "Webhook", programado: "Programado", cambios: "Observar cambios" } },
  webhook: { etiqueta: "Protección del webhook", opciones: { secreta: "URL secreta no compartida", firma: "Firma verificada", ninguna: "Sin protección" } },
  errores: { etiqueta: "Manejo de errores", opciones: { ninguno: "Ninguno", ignorar: "Ignorar sin avisar", reintentar: "Reintentar", detener: "Avisar y detener" } },
  origen: { etiqueta: "Origen de los datos del escenario", opciones: { ficticios: "Datos ficticios", reales: "Datos reales (solo para evaluar este caso)" } },
  credenciales: { etiqueta: "Credenciales", opciones: { prueba: "Conexión de prueba con permisos mínimos", personal: "Cuenta personal", banco: "Cuenta del banco" } }
};
const MODULOS = {
  leer: "Leer datos", filtrar: "Filtrar", transformar: "Transformar JSON",
  escribir: "Escribir en hoja o base de datos", mensaje: "Enviar mensaje", api: "Llamar a una API"
};
const CAMPOS = {
  nombre: "Nombre", correo: "Correo", monto: "Monto", cuenta: "Número de cuenta ficticio", comentario: "Comentario libre"
};
const CONTROLES = {
  duplicados: "Evita procesar duplicados", limite: "Tiene un límite de operaciones",
  alerta: "Avisa al alcanzar el límite", probado: "Se probó con datos ficticios"
};

const EJEMPLO = {
  disparador: "webhook", modulos: ["leer", "escribir", "mensaje"], errores: "ignorar",
  origen: "ficticios", campos: ["monto", "cuenta", "comentario"], credenciales: "banco", webhook: "ninguna"
};

function opcionValida(opciones, valor) {
  return typeof valor === "string" && Object.hasOwn(opciones, valor) ? valor : "";
}

function limpiarEstado(raw) {
  const estado = {};
  for (const [clave, { opciones }] of Object.entries(AJUSTES)) {
    estado[clave] = opcionValida(opciones, raw?.[clave]);
  }
  for (const clave of Object.keys(CONTROLES)) estado[clave] = raw?.[clave] === true;
  estado.modulos = Array.from({ length: MAX_MODULOS }, (_, i) =>
    opcionValida(MODULOS, Array.isArray(raw?.modulos) ? raw.modulos[i] : ""));
  estado.campos = Object.keys(CAMPOS).filter((campo) => Array.isArray(raw?.campos) && raw.campos.includes(campo));
  return estado;
}

function evaluarEscenario(raw) {
  const estado = limpiarEstado(raw);
  const criterios = [
    { id: "origen", cumple: estado.origen === "ficticios", bloquea: estado.origen === "reales",
      detalle: estado.origen === "reales" ? "El escenario declara datos reales. Usa exclusivamente datos ficticios en tu computador personal." : "Declara el origen de los datos del escenario." },
    { id: "credenciales", cumple: estado.credenciales === "prueba", bloquea: estado.credenciales === "banco",
      detalle: estado.credenciales === "banco" ? "El escenario declara una cuenta del banco. Usa una conexión de prueba con permisos mínimos en tu computador personal." : "Selecciona una conexión de prueba con permisos mínimos." },
    { id: "errores", cumple: estado.errores === "reintentar" || estado.errores === "detener",
      detalle: estado.errores === "ignorar" ? "Error silencioso. Si ignoras un fallo sin avisar, podrías dar por procesado un registro que quedó pendiente. Configura un aviso y detén la ejecución o define reintentos acotados." : "Define qué hacer ante un error. Configura un aviso y detén la ejecución o define reintentos acotados." },
    { id: "webhook", cumple: estado.disparador !== "webhook" || estado.webhook === "secreta" || estado.webhook === "firma",
      detalle: "El webhook carece de protección declarada. Mantén su URL en secreto o verifica la firma de las solicitudes." },
    { id: "duplicados", cumple: estado.duplicados,
      detalle: "Falta un control de duplicados. Guarda un identificador único por evento y úsalo para evitar escrituras o envíos repetidos." },
    { id: "limite", cumple: estado.limite,
      detalle: "Falta un límite de operaciones. Define un máximo por ejecución o período." },
    { id: "alerta", cumple: estado.limite && estado.alerta,
      detalle: "Falta una alerta vinculada a un límite de operaciones. Configura un aviso al alcanzar el máximo." },
    { id: "campos", cumple: !estado.campos.includes("cuenta"),
      detalle: "El número de cuenta es un campo sensible e innecesario para este ejercicio. Retíralo del flujo aunque el valor sea ficticio." },
    { id: "probado", cumple: estado.probado,
      detalle: "Falta probar el escenario con datos ficticios. Incluye un caso con error y otro con un evento repetido." },
    { id: "disparador", cumple: Boolean(estado.disparador),
      detalle: "Selecciona qué evento o programación inicia el escenario." }
  ];
  const hallazgos = criterios.filter(({ cumple }) => !cumple);
  hallazgos.sort((a, b) => Number(Boolean(b.bloquea)) - Number(Boolean(a.bloquea)));
  const puntaje = criterios.length - hallazgos.length;
  let nivel = "Aprobado";
  if (hallazgos.length) nivel = hallazgos[0].bloquea ? "No usar" : "Con observaciones";
  return { puntaje, total: criterios.length, nivel, hallazgos };
}

function textoHallazgo({ bloquea, detalle }) {
  return bloquea ? `No usar. ${detalle}` : detalle;
}

function construirMarkdown(estado, { puntaje, total, nivel, hallazgos }) {
  const ajustes = Object.entries(AJUSTES).map(([clave, { etiqueta, opciones }]) => {
    const valor = clave === "webhook" && estado.disparador !== "webhook" ? "No aplica" : opciones[estado[clave]] || "sin dato";
    return `- ${etiqueta} · ${valor}`;
  });
  const modulos = estado.modulos.filter(Boolean).map((modulo, i) => `${i + 1}. ${MODULOS[modulo]}`);
  const campos = estado.campos.map((campo) => CAMPOS[campo]).join(", ") || "Ninguno seleccionado";
  const controles = Object.entries(CONTROLES).map(([clave, etiqueta]) => `- ${etiqueta} · ${estado[clave] ? "Sí" : "No"}`);
  return [
    "## Lab 3 · Revisor de escenarios de automatización", "", `**${nivel} · ${puntaje}/${total}**`, "",
    "### Plan del escenario ficticio de Make", "", ...ajustes, `- Campos seleccionados · ${campos}`, ...controles, "",
    "### Módulos, en orden de ejecución", "", ...(modulos.length ? modulos : ["Sin módulos intermedios."]), "",
    "### Hallazgos", "", ...(hallazgos.length ? hallazgos.map((hallazgo) => `- ${textoHallazgo(hallazgo)}`) : ["Sin hallazgos según la pauta del ejercicio."])
  ].join("\n");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { EJEMPLO, limpiarEstado, evaluarEscenario, construirMarkdown };
}

if (typeof window === "undefined" || typeof document === "undefined") return;

function readLabsStorage() {
  try {
    const all = JSON.parse(window.localStorage.getItem(LABS_STORAGE_KEY));
    if (all && typeof all === "object" && !Array.isArray(all)) return all;
  } catch {
    // El escenario sigue disponible en memoria.
  }
  return {};
}

function writeLabsSection(estado) {
  try {
    const all = readLabsStorage();
    all[SECTION] = estado;
    window.localStorage.setItem(LABS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // La revisión sigue disponible si falla la escritura.
  }
}

function agregarSelector(contenedor, etiqueta, opciones, vacio) {
  const label = document.createElement("label");
  label.style.cssText = "display:grid; grid-template-columns:minmax(0,1fr); gap:0.25rem; min-width:0;";
  label.textContent = etiqueta;
  const select = document.createElement("select");
  select.style.cssText = "box-sizing:border-box; width:100%; min-width:0; min-height:2.5rem; padding:0.35rem 0.5rem; font:inherit; color:var(--ink-primary); background:var(--bg-surface); border:1px solid var(--border-strong); border-radius:var(--radius-sm);";
  for (const [valor, texto] of [["", vacio], ...Object.entries(opciones)]) {
    const option = document.createElement("option");
    option.value = valor;
    option.textContent = texto;
    select.appendChild(option);
  }
  label.appendChild(select);
  contenedor.appendChild(label);
  return select;
}

function agregarCasillas(contenedor, opciones) {
  return Object.entries(opciones).map(([clave, etiqueta]) => {
    const label = document.createElement("label");
    label.style.display = "block";
    const input = document.createElement("input");
    input.type = "checkbox";
    label.append(input, ` ${etiqueta}`);
    contenedor.appendChild(label);
    return [clave, input];
  });
}

function initScenarioReview(lab, copyTextWithFallback) {
  const formulario = lab.querySelector("[data-escenario-form]");
  const ajustes = lab.querySelector("[data-escenario-ajustes]");
  const modulos = lab.querySelector("[data-escenario-modulos]");
  const campos = lab.querySelector("[data-escenario-campos]");
  const controles = lab.querySelector("[data-escenario-controles]");
  const feedback = lab.querySelector("[data-escenario-feedback]");
  const hallazgos = lab.querySelector("[data-escenario-hallazgos]");
  const ejemplo = lab.querySelector("[data-escenario-ejemplo]");
  const copiar = lab.querySelector("[data-escenario-copy]");
  const detalle = lab.querySelector("[data-escenario-detalle]");
  const trace = lab.querySelector("[data-escenario-trace]");
  if (!formulario || !ajustes || !modulos || !campos || !controles || !feedback || !hallazgos || !ejemplo || !copiar || !detalle || !trace) return;

  let estado = limpiarEstado(readLabsStorage()[SECTION]);
  const selectores = Object.entries(AJUSTES).map(([clave, { etiqueta, opciones }]) =>
    [clave, agregarSelector(ajustes, etiqueta, opciones, "Sin elegir")]);
  const selectorWebhook = selectores.find(([clave]) => clave === "webhook")[1];
  const pasos = Array.from({ length: MAX_MODULOS }, (_, i) =>
    agregarSelector(modulos, `Módulo ${i + 1}`, MODULOS, "Sin módulo"));
  const casillasCampos = agregarCasillas(campos, CAMPOS);
  const casillasControles = agregarCasillas(controles, CONTROLES);

  function cargarControles() {
    for (const [clave, select] of selectores) select.value = estado[clave];
    pasos.forEach((select, i) => { select.value = estado.modulos[i]; });
    for (const [clave, input] of casillasCampos) input.checked = estado.campos.includes(clave);
    for (const [clave, input] of casillasControles) input.checked = estado[clave];
  }

  function render(prefijo = "") {
    const usaWebhook = estado.disparador === "webhook";
    selectorWebhook.parentElement.style.display = usaWebhook ? "grid" : "none";
    selectorWebhook.disabled = !usaWebhook;
    const resultado = evaluarEscenario(estado);
    const resultadoTexto = `${resultado.nivel} · ${resultado.puntaje}/${resultado.total}.`;
    const total = resultado.hallazgos.length;
    feedback.textContent = `${prefijo}${resultadoTexto} ${total === 1 ? "1 hallazgo" : `${total} hallazgos`}.`;
    hallazgos.textContent = "";
    hallazgos.hidden = total === 0;
    for (const hallazgo of resultado.hallazgos) {
      const item = document.createElement("li");
      item.textContent = textoHallazgo(hallazgo);
      hallazgos.appendChild(item);
    }
    trace.textContent = construirMarkdown(estado, resultado);
  }

  formulario.addEventListener("input", () => {
    for (const [clave, select] of selectores) estado[clave] = select.value;
    estado.modulos = pasos.map((select) => select.value);
    estado.campos = casillasCampos.filter(([, input]) => input.checked).map(([clave]) => clave);
    for (const [clave, input] of casillasControles) estado[clave] = input.checked;
    writeLabsSection(estado);
    render();
  });

  ejemplo.addEventListener("click", () => {
    estado = limpiarEstado(EJEMPLO);
    cargarControles();
    writeLabsSection(estado);
    render("Ejemplo cargado. ");
  });

  copiar.addEventListener("click", async () => {
    try {
      await copyTextWithFallback(trace.textContent);
      render("Resultado copiado en Markdown. ");
    } catch {
      detalle.open = true;
      trace.focus();
      render("No se pudo copiar. Selecciona el texto del resultado en Markdown. ");
    }
  });

  cargarControles();
  render();
}

function bootScenarioReview() {
  const copyTextWithFallback = window.__CUADERNO__?.copyTextWithFallback;
  if (typeof copyTextWithFallback !== "function") return;
  for (const lab of document.querySelectorAll(`[data-sim="${SECTION}"]`)) initScenarioReview(lab, copyTextWithFallback);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootScenarioReview, { once: true });
} else {
  bootScenarioReview();
}
})();
