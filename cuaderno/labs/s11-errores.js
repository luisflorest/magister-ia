;(function labScope() {
"use strict";

const SECTION = "errores-n8n";
const LABS_STORAGE_KEY = "magister-ia:labs:s11:v1";
const HERRAMIENTAS = {
  reintentar: "Retry On Fail · Reintentar si falla",
  continuar: "On Error: Continue · Continuar",
  salida: "On Error: Continue (using error output) · Continuar con salida de error",
  detener: "On Error: Stop Workflow · Detener el flujo",
  avisar: "Flujo de errores (Error Workflow con Error Trigger)",
  forzar: "Stop and Error · Detener y marcar como error"
};

const ESCENARIOS = [
  {
    id: "caida",
    titulo: "Sistema externo caído por un momento",
    contexto: "El nodo consulta el estado de una inscripción sin modificarla. El servicio está temporalmente indisponible. La consulta es obligatoria para seguir y puede esperar unos segundos.",
    principal: "reintentar",
    razones: {
      reintentar: "La misma consulta puede funcionar cuando se recupere el servicio. Acota los intentos y deja una pausa entre ellos. Si se agotan, detén el flujo porque la consulta es obligatoria.",
      continuar: "El siguiente paso necesita el resultado de esta consulta.",
      salida: "Puede servir para tratar un fallo definitivo. La salida separada no vuelve a ejecutar la consulta.",
      detener: "Es el respaldo al agotar los intentos. Detener de inmediato pierde la oportunidad de recuperar una consulta obligatoria.",
      avisar: "Puede avisar si falla la ejecución después del último intento.",
      forzar: "El servicio ya devuelve un error al nodo. La primera necesidad es dar tiempo a que se recupere."
    }
  },
  {
    id: "credencial",
    titulo: "Credencial vencida",
    contexto: "El nodo rechaza una credencial vencida. La consulta es obligatoria y la credencial debe renovarse antes de volver a ejecutar el flujo.",
    principal: "detener",
    razones: {
      reintentar: "La misma credencial seguirá vencida durante los intentos.",
      continuar: "Los pasos siguientes requieren el resultado autorizado de la consulta.",
      salida: "Sirve para tratar el error localmente si necesitas registrar contexto. En este caso el flujo debe quedar detenido.",
      detener: "Detén la ejecución ante el error del nodo y renueva la credencial antes de volver a ejecutar.",
      avisar: "Complementa la detención si necesitas que alguien se entere y renueve la credencial.",
      forzar: "El nodo ya produjo el error. Su ajuste de manejo de errores basta para detener la ejecución."
    }
  },
  {
    id: "item",
    titulo: "Falta un dato en un ítem del lote",
    contexto: "Un nodo recibe varias inscripciones independientes. Para este caso, el nodo entrega un error por separado al encontrar un ítem sin correo y conserva las salidas válidas. Debes registrar qué inscripción falló y procesar las válidas.",
    principal: "salida",
    razones: {
      reintentar: "El correo seguirá faltando en el mismo ítem.",
      continuar: "El caso exige una ruta que registre el error del ítem. Seguir por la salida principal no cubre ese requisito.",
      salida: "Usa la salida de error para registrar la inscripción rechazada y la salida normal para las inscripciones válidas. El escenario establece que el nodo entrega ambos resultados.",
      detener: "Detener la ejecución impediría que el resto de las inscripciones válidas siguiera.",
      avisar: "Actúa ante la falla del flujo. Aquí el error del ítem se trata dentro del flujo y se conservan las salidas válidas.",
      forzar: "Convertir este rechazo individual en una falla del flujo impediría continuar con el resto del lote."
    }
  },
  {
    id: "limite",
    titulo: "Límite de solicitudes",
    contexto: "El servicio limita temporalmente la cantidad de consultas. En este caso ficticio indica que debes esperar al menos 2.000 milisegundos antes de intentar de nuevo. La consulta es obligatoria.",
    principal: "reintentar",
    esperaMinima: 2000,
    razones: {
      reintentar: "Define intentos acotados y una espera de al menos 2.000 milisegundos por el límite de este caso. n8n no respeta por sí solo el encabezado Retry-After, así que fija la espera a mano; para esperas mayores a 5.000 milisegundos usa Loop Over Items con un nodo Wait. Si se agotan los intentos, detén el flujo.",
      continuar: "El siguiente paso necesita la respuesta de la consulta.",
      salida: "Permite tratar el error por otra rama. La salida de error, por sí sola, deja la consulta pendiente.",
      detener: "Es el respaldo al agotar los intentos. El caso permite hacer otra consulta tras la espera indicada.",
      avisar: "Puede avisar si la ejecución termina fallida al agotar los intentos.",
      forzar: "El nodo ya falla por el límite temporal. Se puede intentar la consulta de nuevo tras la pausa."
    }
  },
  {
    id: "logica",
    titulo: "Error reproducible de lógica",
    contexto: "Un nodo falla porque su lógica usa un campo equivocado para calcular un total. Con la misma entrada, la falla se repite siempre. Los pasos siguientes dependen del total.",
    principal: "detener",
    razones: {
      reintentar: "Repetir el nodo con la misma lógica y la misma entrada repite la falla.",
      continuar: "Los pasos siguientes necesitan un total calculado correctamente.",
      salida: "Puede servir para registrar datos de diagnóstico antes de detener. La ejecución debe quedar fallida.",
      detener: "Detén el flujo ante la falla del nodo y corrige la lógica antes de volver a ejecutar.",
      avisar: "Puede dar aviso de la falla, como complemento de la detención.",
      forzar: "El nodo ya falla con esa lógica. Basta con configurar la detención ante su error."
    }
  },
  {
    id: "silencio",
    titulo: "Falla que pasaría inadvertida",
    contexto: "El flujo automático nocturno ya queda marcado como fallido cuando se rompe un paso crítico. Nadie revisa el historial en ese horario y el equipo necesita recibir un aviso.",
    principal: "avisar",
    razones: {
      reintentar: "Puede servir en una falla pasajera. El equipo aún necesita recibir un aviso si la ejecución falla.",
      continuar: "El flujo ya informa la falla en su historial. Continuar no entrega el aviso al equipo.",
      salida: "Podría servir para avisar desde un nodo concreto si agregas la notificación y luego marcas la ejecución como fallida. El caso pide cubrir el flujo ya fallido.",
      detener: "La ejecución ya se detiene. Todavía falta avisar al equipo.",
      avisar: "Configura un flujo de errores con Error Trigger y un paso de notificación, publícalo y elígelo en los ajustes del flujo principal (Error Workflow). Se dispara cuando falla una ejecución automática de producción, como esta corrida nocturna; las pruebas manuales no lo disparan.",
      forzar: "La ejecución ya queda fallida. El equipo necesita una notificación de esa falla."
    }
  },
  {
    id: "validacion",
    titulo: "Una validación debe detener el flujo",
    contexto: "La validación detecta que falta la fecha obligatoria de un lote completo. El nodo de validación toma la rama de rechazo sin generar un error. Debes detener la ejecución y dejarla marcada como fallida.",
    principal: "forzar",
    razones: {
      reintentar: "La rama de rechazo detectó un dato faltante y el nodo de validación terminó sin error.",
      continuar: "El resto del flujo necesita un lote válido.",
      salida: "El nodo de validación no generó un error que pueda enviarse por esa salida.",
      detener: "Este ajuste responde a un error del nodo. En este caso la rama de rechazo eligió un camino sin generar una falla.",
      avisar: "Puede notificar después de que la rama de rechazo fuerce la falla.",
      forzar: "Conecta Stop and Error en la rama de rechazo y describe la fecha faltante para detener y marcar la ejecución como fallida."
    }
  }
];

const GRID_CSS = "display:grid; grid-template-columns:minmax(0,1fr); gap:0.65rem; min-width:0;";
const CARD_CSS = GRID_CSS + " padding:0.85rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); background:var(--bg-canvas);";
const FIELD_CSS = "box-sizing:border-box; inline-size:100%; max-inline-size:100%; min-width:0; min-block-size:2.5rem; padding:0.45rem 0.6rem; border:1px solid var(--border-strong); border-radius:var(--radius-sm); background:var(--bg-surface); color:var(--ink-primary); font:inherit;";
const FEEDBACK_CSS = "min-width:0; padding:0.6rem 0.75rem; border-radius:var(--radius-sm); overflow-wrap:anywhere;";
const MAX_JUSTIFICACION = 600;
// Límites de Retry On Fail según docs.n8n.io/integrations/builtin/handle-rate-limits (07-12-2026).
const MAX_INTENTOS = 5;
const MAX_ESPERA = 5000;

function leerEstado() {
  try {
    const data = JSON.parse(window.localStorage.getItem(LABS_STORAGE_KEY));
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {
    // El laboratorio sigue funcionando en memoria.
  }
  return {};
}

function guardarEstado(estado) {
  try {
    const data = leerEstado();
    data[SECTION] = estado;
    window.localStorage.setItem(LABS_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // El laboratorio sigue funcionando en memoria.
  }
}

function evaluar(escenario, respuesta) {
  const pendientes = [];
  if (!respuesta.herramienta) pendientes.push("Elige una herramienta.");
  if (respuesta.herramienta === "reintentar") {
    if (!respuesta.intentos) pendientes.push(`Ingresa un número entero de intentos, de 1 a ${MAX_INTENTOS}.`);
    if (!respuesta.espera) pendientes.push(`Ingresa la espera en milisegundos, hasta ${MAX_ESPERA}.`);
  }
  if (!respuesta.justificacion) pendientes.push("Escribe tu justificación.");
  if (pendientes.length) return { estado: "Pendiente", detalle: pendientes.join(" ") };
  if (respuesta.herramienta === "reintentar" && escenario.esperaMinima && respuesta.espera < escenario.esperaMinima) {
    return { estado: "Revisar", detalle: escenario.razones.reintentar };
  }
  if (respuesta.herramienta === escenario.principal) {
    return { estado: "Correcto", detalle: escenario.razones[respuesta.herramienta] };
  }
  if (respuesta.herramienta === "salida" && escenario.id === "silencio") {
    return { estado: "Válida con condiciones", detalle: "Agrega una notificación a la rama de error y luego usa Stop and Error para conservar la falla. Verifica que la rama cubra los errores que debe conocer el equipo." };
  }
  return { estado: "Revisar", detalle: escenario.razones[respuesta.herramienta] };
}

function describir(respuesta) {
  if (!respuesta.herramienta) return "Sin selección";
  const herramienta = HERRAMIENTAS[respuesta.herramienta];
  if (respuesta.herramienta !== "reintentar") return herramienta;
  return `${herramienta} (${respuesta.intentos || "sin dato"} intentos, ${respuesta.espera || "sin dato"} milisegundos de espera)`;
}

function markdown(escenarios) {
  return [
    "## Diseñador de manejo de errores de n8n", "", "### Política del Banco Andino ficticio", "",
    ...escenarios.flatMap(({ escenario, respuesta, resultado }) => [
      `- **${escenario.titulo}** · ${describir(respuesta)}`,
      `  - Justificación · ${respuesta.justificacion.replace(/\s+/g, " ").replace(/[\\`*_\[\]<>!&]/g, "\\$&") || "sin dato"}`,
      `  - ${resultado.estado} · ${resultado.detalle}`
    ])
  ].join("\n");
}

function elemento(tag, texto, estilo) {
  const nodo = document.createElement(tag);
  if (texto) nodo.textContent = texto;
  if (estilo) nodo.style.cssText = estilo;
  return nodo;
}

function campo(texto, control) {
  const label = elemento("label", "", GRID_CSS + " gap:0.25rem;");
  label.append(elemento("span", texto, "font-weight:600; overflow-wrap:anywhere;"), control);
  return label;
}

function numero(maximo) {
  const input = elemento("input", "", FIELD_CSS);
  input.type = "number";
  input.min = "1";
  input.max = String(maximo);
  input.step = "1";
  return input;
}

function tarjeta(escenario, indice, respuesta) {
  const card = elemento("article", "", CARD_CSS);
  const title = elemento("h4", `Escenario ${indice + 1} de ${ESCENARIOS.length} · ${escenario.titulo}`, "margin:0; overflow-wrap:anywhere;");
  const contexto = elemento("p", escenario.contexto, "margin:0; font-size:0.92rem; color:var(--ink-secondary); overflow-wrap:anywhere;");
  const herramienta = elemento("select", "", FIELD_CSS);
  for (const [valor, texto] of [["", "Selecciona una herramienta"], ...Object.entries(HERRAMIENTAS)]) {
    const opcion = elemento("option", texto);
    opcion.value = valor;
    herramienta.appendChild(opcion);
  }
  const ajustes = elemento("fieldset", "", "min-width:0; margin:0; border:1px solid var(--border-subtle); border-radius:var(--radius-sm);");
  const intentos = numero(MAX_INTENTOS);
  const espera = numero(MAX_ESPERA);
  const parametros = elemento("div", "", GRID_CSS);
  parametros.append(campo(`Intentos máximos (Max Tries), de 1 a ${MAX_INTENTOS}`, intentos), campo(`Espera entre intentos en milisegundos (Wait Between Tries), hasta ${MAX_ESPERA}`, espera));
  ajustes.append(elemento("legend", "Ajustes del reintento"), parametros);
  const justificacion = elemento("textarea", "", FIELD_CSS + " resize:vertical;");
  justificacion.maxLength = MAX_JUSTIFICACION;
  justificacion.rows = 2;

  herramienta.value = Object.hasOwn(HERRAMIENTAS, respuesta?.herramienta) ? respuesta.herramienta : "";
  intentos.value = Number.isSafeInteger(respuesta?.intentos) ? String(respuesta.intentos) : "";
  espera.value = Number.isSafeInteger(respuesta?.espera) ? String(respuesta.espera) : "";
  justificacion.value = typeof respuesta?.justificacion === "string" ? respuesta.justificacion.slice(0, MAX_JUSTIFICACION) : "";

  const feedback = elemento("div", "", FEEDBACK_CSS);
  card.append(title, contexto, campo("Herramienta principal", herramienta), ajustes, campo("Tu justificación", justificacion), feedback);
  return { card, herramienta, ajustes, intentos, espera, justificacion, feedback };
}

function valorNumero(input) {
  return input.validity.valid && Number.isSafeInteger(input.valueAsNumber) ? input.valueAsNumber : null;
}

function mostrarRevision(feedback, escenario, resultado, mostrarPendientes) {
  feedback.hidden = resultado.estado === "Pendiente" && !mostrarPendientes;
  if (feedback.hidden) return;
  const acierto = resultado.estado === "Correcto" || resultado.estado === "Válida con condiciones";
  feedback.style.cssText = FEEDBACK_CSS + (acierto
    ? " border-inline-start:4px solid var(--accent); background:var(--badge-complete-bg); color:var(--badge-complete-ink);"
    : " border-inline-start:4px solid var(--danger-border); background:var(--danger-bg); color:var(--danger-ink);");
  const texto = elemento("p", "", "margin:0;");
  texto.append(elemento("strong", `${resultado.estado} · `), resultado.detalle);
  feedback.replaceChildren(texto);
  if (resultado.estado === "Pendiente") return;

  const pauta = elemento("details", "", "min-width:0; margin-block-start:0.5rem;");
  const opciones = elemento("ul", "", "margin-block-end:0; padding-inline-start:1.25rem;");
  for (const [clave, etiqueta] of Object.entries(HERRAMIENTAS)) {
    const item = elemento("li");
    item.append(elemento("strong", `${etiqueta} · `), escenario.razones[clave]);
    opciones.appendChild(item);
  }
  pauta.append(elemento("summary", "Comparar las herramientas y revisar tu justificación"), opciones);
  feedback.append(
    elemento("p", `Opción principal de la pauta · ${HERRAMIENTAS[escenario.principal]}`, "margin:0.35rem 0 0;"),
    pauta
  );
}

function initLab(lab, copiarTexto) {
  const obtener = (nombre) => lab.querySelector(`[data-errores-${nombre}]`);
  const lista = obtener("scenarios");
  const resumen = obtener("policy");
  const puntaje = obtener("score");
  const status = obtener("feedback");
  const traza = obtener("trace");
  const copiar = obtener("copy");
  const guardado = leerEstado()[SECTION];
  const controles = ESCENARIOS.map((escenario, indice) => tarjeta(escenario, indice, guardado?.[escenario.id]));
  lista.replaceChildren(...controles.map(({ card }) => card));

  let mostrarPendientes = false;
  let ultimoMarkdown = "";
  let temporizadorCopia;

  function render(persistir) {
    const estado = {};
    const resultados = ESCENARIOS.map((escenario, indice) => {
      const { herramienta, ajustes, intentos, espera, justificacion, feedback } = controles[indice];
      ajustes.hidden = herramienta.value !== "reintentar";
      const respuesta = {
        herramienta: herramienta.value,
        intentos: valorNumero(intentos),
        espera: valorNumero(espera),
        justificacion: justificacion.value.trim()
      };
      estado[escenario.id] = respuesta;
      const resultado = evaluar(escenario, respuesta);
      mostrarRevision(feedback, escenario, resultado, mostrarPendientes);
      return { escenario, respuesta, resultado };
    });
    if (persistir) guardarEstado(estado);
    const completas = resultados.filter(({ resultado }) => resultado.estado !== "Pendiente").length;
    const validas = resultados.filter(({ resultado }) => resultado.estado === "Correcto" || resultado.estado === "Válida con condiciones").length;
    puntaje.textContent = `${validas} de ${ESCENARIOS.length} políticas válidas · ${completas} de ${ESCENARIOS.length} escenarios completos`;
    resumen.replaceChildren(...resultados.map(({ escenario, respuesta, resultado }) => {
      const item = elemento("li");
      item.append(elemento("strong", `${escenario.titulo} · `), `${describir(respuesta)}. ${resultado.estado}.`);
      return item;
    }));
    ultimoMarkdown = markdown(resultados);
    traza.textContent = ultimoMarkdown;
  }

  lista.addEventListener("change", () => render(true));
  lista.addEventListener("input", ({ target }) => {
    if (target.tagName === "TEXTAREA" || target.tagName === "INPUT") render(true);
  });
  obtener("check").addEventListener("click", () => {
    mostrarPendientes = true;
    render(false);
    status.textContent = puntaje.textContent + ". Compara tu justificación con la pauta de cada escenario.";
  });
  obtener("reset").addEventListener("click", () => {
    mostrarPendientes = false;
    for (const { herramienta, intentos, espera, justificacion } of controles) {
      herramienta.value = "";
      intentos.value = "";
      espera.value = "";
      justificacion.value = "";
    }
    render(true);
    status.textContent = "Respuestas reiniciadas.";
  });
  copiar.addEventListener("click", async () => {
    try {
      await copiarTexto(ultimoMarkdown);
      copiar.textContent = "Resultado copiado";
      copiar.classList.add("is-copied");
      clearTimeout(temporizadorCopia);
      temporizadorCopia = setTimeout(() => {
        copiar.textContent = "Copiar resultado en Markdown";
        copiar.classList.remove("is-copied");
      }, 2200);
      status.textContent = "Resultado copiado en Markdown.";
    } catch {
      obtener("details").open = true;
      requestAnimationFrame(() => traza.focus());
      status.textContent = "No se pudo copiar. Selecciona el texto del resultado en Markdown.";
    }
  });
  render(false);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { HERRAMIENTAS, ESCENARIOS, MAX_INTENTOS, MAX_ESPERA, evaluar, describir, markdown };
}
if (typeof window === "undefined" || typeof document === "undefined") return;

function boot() {
  const copiarTexto = window.__CUADERNO__?.copyTextWithFallback || ((texto) => navigator.clipboard.writeText(texto));
  for (const lab of document.querySelectorAll(`[data-sim="${SECTION}"]`)) initLab(lab, copiarTexto);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
else boot();
})();
