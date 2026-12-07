;(function labScope() {
"use strict";

const SECTION = "webhook-config";
const LABS_STORAGE_KEY = "magister-ia:labs:s11:v1";
const NOTICE = "Ejercicio didáctico con datos ficticios; no envía nada a internet.";

const AJUSTES = {
  url: { etiqueta: "URL a usar", opciones: { prueba: "De prueba", produccion: "De producción" } },
  metodo: { etiqueta: "Método HTTP", opciones: { GET: "GET", POST: "POST", PUT: "PUT" } },
  autenticacion: { etiqueta: "Autenticación", opciones: { ninguna: "Ninguna", basic: "Basic", header: "Header", jwt: "JWT" } },
  respuesta: {
    etiqueta: "Modo de respuesta",
    opciones: { inmediato: "Inmediato (Immediately)", ultimo: "Cuando termina el último nodo (When Last Node Finishes)", nodo: "Nodo Respond to Webhook (Using 'Respond to Webhook' Node)" }
  },
  activo: { etiqueta: "¿Hay que publicar el flujo?", opciones: { si: "Sí", no: "No" } }
};

const CASOS = [
  {
    id: "aviso",
    titulo: "Aviso externo con reintentos",
    contexto: "Un sistema externo en servicio envía por POST avisos ficticios al Banco Andino ficticio. Manda la credencial en un encabezado y vuelve a enviar el aviso si demora en recibir un acuse. Solo necesita confirmar la recepción.",
    esperado: { url: "produccion", metodo: "POST", autenticacion: "header", respuesta: "inmediato", activo: "si" },
    explicacion: "Usa la URL de producción con el flujo publicado, POST y autenticación Header para respetar lo acordado con el emisor. Responde de inmediato (n8n contesta «Workflow got started.») para acusar recibo antes de terminar el procesamiento."
  },
  {
    id: "formulario",
    titulo: "Formulario público de un sondeo ficticio",
    contexto: "Un formulario público en servicio envía por POST el voto anónimo de un sondeo ficticio. El ejercicio permite el envío sin credenciales y sin datos personales. El flujo debe devolver un mensaje de confirmación propio desde un nodo dedicado.",
    esperado: { url: "produccion", metodo: "POST", autenticacion: "ninguna", respuesta: "nodo", activo: "si" },
    explicacion: "Usa la URL de producción con el flujo publicado y POST. El caso permite solicitudes anónimas y un nodo Respond to Webhook entrega el mensaje propio. Con autenticación Ninguna, cualquiera que alcance la URL puede enviar solicitudes; por eso la lista de seguridad de n8n recomienda exigir autenticación en todo webhook que reciba datos externos."
  },
  {
    id: "manual",
    titulo: "Prueba manual durante el desarrollo",
    contexto: "Desde su cliente de pruebas, una persona del equipo de desarrollo hace una consulta GET con usuario y contraseña ficticios. Quiere un acuse inmediato durante la prueba y ver los datos en el editor, sin publicar el flujo.",
    esperado: { url: "prueba", metodo: "GET", autenticacion: "basic", respuesta: "inmediato", activo: "no" },
    explicacion: "Usa la URL de prueba: se registra con Listen for Test Event, no exige publicar y muestra los datos en el editor. Selecciona GET y Basic para el usuario y la contraseña de prueba. El modo inmediato devuelve el acuse que necesita el cliente."
  },
  {
    id: "lote",
    titulo: "Recepción de un lote voluminoso",
    contexto: "Un servicio en producción envía por PUT un lote ficticio para reemplazar una carga anterior. El lote es grande y su tamaño ya se ajustó al máximo admitido. El servicio usa usuario y contraseña ficticios y solo espera un acuse de recepción.",
    esperado: { url: "produccion", metodo: "PUT", autenticacion: "basic", respuesta: "inmediato", activo: "si" },
    explicacion: "Usa la URL de producción con el flujo publicado, PUT y autenticación Basic. Elige el modo inmediato porque el cliente solo espera un acuse. El tamaño máximo del envío (16 MB por defecto; en instalaciones propias se cambia con N8N_PAYLOAD_SIZE_MAX) y el momento de responder son decisiones distintas."
  },
  {
    id: "dato",
    titulo: "Consulta que debe devolver un dato",
    contexto: "Un sistema en servicio consulta por GET el estado de un folio ficticio y presenta un JWT. Debe recibir el dato exacto que entrega el último nodo del flujo.",
    esperado: { url: "produccion", metodo: "GET", autenticacion: "jwt", respuesta: "ultimo", activo: "si" },
    explicacion: "Usa la URL de producción con el flujo publicado, GET y autenticación JWT. Responde cuando termine el último nodo para entregar el dato que produce ese nodo."
  },
  {
    id: "expuesto",
    titulo: "Punto de entrada privado expuesto sin autenticación",
    contexto: "Un webhook en producción recibe solicitudes POST sin autenticación, aunque está reservado a un emisor autorizado que puede presentar un JWT. El contrato pide que un nodo dedicado devuelva una respuesta propia del flujo.",
    esperado: { url: "produccion", metodo: "POST", autenticacion: "jwt", respuesta: "nodo", activo: "si" },
    explicacion: "Usa la URL de producción con el flujo publicado, POST y autenticación JWT, según el contrato con el emisor. Dejar la autenticación en Ninguna expone el webhook a solicitudes de cualquiera que alcance la URL. Usa Respond to Webhook para entregar la respuesta propia."
  }
];

const CARD_CSS = "min-width:0; padding:0.85rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); background:var(--bg-canvas); display:grid; grid-template-columns:minmax(0,1fr); gap:0.65rem;";
const SELECT_CSS = "display:block; box-sizing:border-box; inline-size:100%; max-inline-size:100%; min-width:0; min-block-size:2.5rem; padding:0.45rem 0.6rem; border:1px solid var(--border-strong); border-radius:var(--radius-sm); background:var(--bg-surface); color:var(--ink-primary); font:inherit;";
const FEEDBACK_CSS = "min-width:0; padding:0.6rem 0.75rem; border-radius:var(--radius-sm); overflow-wrap:anywhere;";
const CORRECTO_CSS = "border-inline-start:4px solid var(--accent); background:var(--badge-complete-bg); color:var(--badge-complete-ink);";
const REVISAR_CSS = "border-inline-start:4px solid var(--danger-border); background:var(--danger-bg); color:var(--danger-ink);";

function readLabsStorage() {
  try {
    const all = JSON.parse(window.localStorage.getItem(LABS_STORAGE_KEY));
    if (all && typeof all === "object" && !Array.isArray(all)) return all;
  } catch {
    // El laboratorio sigue disponible en memoria.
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

function make(tag, text, css) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (css) node.style.cssText = css;
  return node;
}

function agregarSelector(grupo, clave, { etiqueta, opciones }, valor) {
  const label = make("label", etiqueta, "display:grid; grid-template-columns:minmax(0,1fr); gap:0.25rem; min-width:0;");
  const select = make("select", null, SELECT_CSS);
  for (const [valorOpcion, texto] of [["", "Sin elegir"], ...Object.entries(opciones)]) {
    const option = make("option", texto);
    option.value = valorOpcion;
    select.appendChild(option);
  }
  select.value = Object.hasOwn(opciones, valor) ? valor : "";
  label.appendChild(select);
  grupo.appendChild(label);
  return [clave, select];
}

function crearCaso(contenedor, caso, indice, guardado) {
  const card = make("article", null, CARD_CSS);
  card.setAttribute("aria-label", `Caso ${indice + 1} · ${caso.titulo}`);
  const titulo = make("h4", `Caso ${indice + 1} de ${CASOS.length} · ${caso.titulo}`, "margin:0; overflow-wrap:anywhere;");
  const contexto = make("p", caso.contexto, "margin:0; font-size:0.92rem; color:var(--ink-secondary); overflow-wrap:anywhere;");
  const grupo = make("div", null, "display:grid; grid-template-columns:minmax(0,1fr); gap:0.6rem; min-width:0;");
  const selectores = Object.entries(AJUSTES).map(([clave, ajuste]) => agregarSelector(grupo, clave, ajuste, guardado?.[clave]));
  const feedback = make("div", null, FEEDBACK_CSS);
  feedback.hidden = true;
  card.append(titulo, contexto, grupo, feedback);
  contenedor.appendChild(card);
  return { caso, selectores, feedback };
}

function evaluar(caso, respuestas) {
  const completo = Object.values(respuestas).every(Boolean);
  const fallos = Object.entries(AJUSTES).flatMap(([clave, { etiqueta, opciones }]) => {
    const valor = respuestas[clave];
    const esperado = caso.esperado[clave];
    if (valor === esperado) return [];
    if (!valor) return [`${etiqueta} · Falta elegir.`];
    return [`${etiqueta} · Elegiste «${opciones[valor]}». Para este caso, corresponde «${opciones[esperado]}».`];
  });
  return { caso, completo, correcto: fallos.length === 0, fallos };
}

function mostrarCaso(box, resultado, mostrarIncompletos) {
  const { caso, completo, correcto, fallos } = resultado;
  box.hidden = !completo && !mostrarIncompletos;
  if (box.hidden) return;

  box.style.cssText = FEEDBACK_CSS + (correcto ? CORRECTO_CSS : REVISAR_CSS);
  if (correcto) {
    box.replaceChildren(make("strong", "Correcto · "), make("span", caso.explicacion));
    return;
  }
  const lista = make("ul", null, "margin:0.35rem 0 0.25rem; padding-inline-start:1.25rem;");
  for (const fallo of fallos) lista.appendChild(make("li", fallo));
  box.replaceChildren(make("strong", completo ? "Revisar" : "Faltan respuestas"), lista);
  if (completo) box.appendChild(make("p", caso.explicacion, "margin:0.3rem 0 0; font-size:0.9rem;"));
}

function construirMarkdown(puntaje, resultados, riesgos, marcados) {
  const lines = [
    "## Configurador de webhook de n8n", "", `> ${NOTICE}`, "", `**${puntaje}**`, "",
    "| Caso | Resultado | Observación |", "| --- | --- | --- |"
  ];
  resultados.forEach(({ caso, correcto, completo, fallos }, indice) => {
    const estado = correcto ? "Correcto" : (completo ? "Revisar" : "Sin completar");
    const detalle = completo ? [...fallos, caso.explicacion] : fallos;
    lines.push(`| ${indice + 1} · ${caso.titulo} | ${estado} | ${detalle.join(" ")} |`);
  });
  lines.push("", "### Resumen final · Riesgos del borrador ficticio");
  for (const riesgo of riesgos) {
    const marca = marcados.includes(riesgo.value) ? "x" : " ";
    lines.push(`- [${marca}] ${riesgo.labels[0].textContent.trim()}`);
  }
  return lines.join("\n");
}

function initWebhookConfig(lab) {
  const contenedor = lab.querySelector("[data-webhook-casos]");
  const camposRiesgos = lab.querySelector("[data-webhook-riesgos]");
  const score = lab.querySelector("[data-webhook-score]");
  const check = lab.querySelector("[data-webhook-check]");
  const reset = lab.querySelector("[data-webhook-reset]");
  const copy = lab.querySelector("[data-webhook-copy]");
  const status = lab.querySelector("[data-webhook-feedback]");
  const details = lab.querySelector("[data-webhook-details]");
  const trace = lab.querySelector("[data-webhook-trace]");
  if (!contenedor || !camposRiesgos || !score || !check || !reset || !copy || !status || !details || !trace) return;

  const guardado = readLabsStorage()[SECTION];
  const cards = CASOS.map((caso, i) => crearCaso(contenedor, caso, i, guardado?.casos?.[caso.id]));
  const riesgos = [...camposRiesgos.querySelectorAll('input[type="checkbox"]')];
  for (const riesgo of riesgos) {
    riesgo.checked = Array.isArray(guardado?.riesgos) && guardado.riesgos.includes(riesgo.value);
  }
  let mostrarIncompletos = false;

  function render(guardar = false) {
    const casos = {};
    for (const { caso, selectores } of cards) {
      casos[caso.id] = Object.fromEntries(selectores.map(([clave, select]) => [clave, select.value]));
    }
    const marcados = riesgos.filter((riesgo) => riesgo.checked).map((riesgo) => riesgo.value);
    const resultados = cards.map(({ caso, feedback }) => {
      const resultado = evaluar(caso, casos[caso.id]);
      mostrarCaso(feedback, resultado, mostrarIncompletos);
      return resultado;
    });
    const correctos = resultados.filter(({ correcto }) => correcto).length;
    const completos = resultados.filter(({ completo }) => completo).length;
    const resultadoRiesgos = `Riesgos marcados · ${marcados.length} de ${riesgos.length}.`;
    const puntaje = `Puntaje · ${correctos} de ${cards.length} (${completos} de ${cards.length} casos completos). ${resultadoRiesgos}`;
    score.textContent = puntaje;
    trace.textContent = construirMarkdown(puntaje, resultados, riesgos, marcados);
    if (guardar) writeLabsSection({ casos, riesgos: marcados });
    return { resultados, puntaje, resultadoRiesgos };
  }

  contenedor.addEventListener("change", (event) => {
    const { resultados, puntaje } = render(true);
    const indice = cards.findIndex(({ selectores }) => selectores.some(([, select]) => select === event.target));
    const resultado = resultados[indice];
    if (!resultado?.completo) {
      status.textContent = "";
      return;
    }
    status.textContent = `${puntaje} ${resultado.caso.titulo} · ${resultado.correcto ? "Correcto." : resultado.fallos[0]}`;
  });
  camposRiesgos.addEventListener("change", () => {
    status.textContent = render(true).resultadoRiesgos;
  });
  check.addEventListener("click", () => {
    mostrarIncompletos = true;
    const { resultados, puntaje } = render();
    const primero = resultados.find(({ correcto }) => !correcto);
    status.textContent = primero ? `${puntaje} Revisa «${primero.caso.titulo}». ${primero.fallos[0]}` : puntaje;
  });
  reset.addEventListener("click", () => {
    mostrarIncompletos = false;
    for (const { selectores } of cards) {
      for (const [, select] of selectores) select.value = "";
    }
    for (const riesgo of riesgos) riesgo.checked = false;
    render(true);
    status.textContent = "Respuestas reiniciadas.";
  });
  copy.addEventListener("click", async () => {
    try {
      if (window.__CUADERNO__?.copyTextWithFallback) {
        await window.__CUADERNO__.copyTextWithFallback(trace.textContent);
      } else {
        await navigator.clipboard.writeText(trace.textContent);
      }
      status.textContent = "Resultado copiado en Markdown.";
    } catch {
      details.open = true;
      trace.focus();
      status.textContent = "No se pudo copiar. Selecciona el texto del resultado en Markdown.";
    }
  });

  render();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { AJUSTES, CASOS, evaluar };
}
if (typeof window === "undefined" || typeof document === "undefined") return;

function bootWebhookConfig() {
  for (const lab of document.querySelectorAll(`[data-sim="${SECTION}"]`)) initWebhookConfig(lab);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootWebhookConfig, { once: true });
} else {
  bootWebhookConfig();
}
})();
