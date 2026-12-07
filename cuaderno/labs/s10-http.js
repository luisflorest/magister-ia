;(function labScope() {
/* ==========================================================================
   Cuaderno de Estudio · Magíster IA Autodidacta — Laboratorio s10-http
   Lector de peticiones y respuestas HTTP (Semana 10, Cap. 2.2).
   Lógica pura exportable para pruebas; código de navegador al final.
   Todo es ficticio: Banco Austral Ficticio, dominio api.ejemplo.test.
   ========================================================================== */

"use strict";

/* ------------------------------------------------------------------------
   1. Datos y lógica pura
   ------------------------------------------------------------------------ */

const SECTION = "http-explainer";
const LABS_STORAGE_KEY = "magister-ia:labs:s10:v1";
const NOTICE = "Ejercicio didáctico con datos ficticios; no envía nada a internet.";
const TOTAL = 8;

const ACCIONES = [
  { value: "", label: "Elige qué hizo la petición" },
  { value: "leer", label: "Leer datos" },
  { value: "crear", label: "Crear un recurso nuevo" },
  { value: "reemplazar", label: "Reemplazar un recurso completo" },
  { value: "modificar", label: "Modificar parcialmente un recurso" },
  { value: "borrar", label: "Borrar un recurso" }
];

const CODIGOS = [
  { value: "", label: "Elige qué significa el código" },
  { value: "200", label: "Éxito: la petición funcionó y devuelve datos" },
  { value: "201", label: "Creado: el recurso nuevo quedó registrado" },
  { value: "204", label: "Sin contenido: éxito sin cuerpo en la respuesta" },
  { value: "400", label: "Petición incorrecta: faltan datos o el formato es inválido" },
  { value: "401", label: "Sin credenciales válidas o token vencido" },
  { value: "403", label: "Autenticado, pero sin permiso para esta acción" },
  { value: "404", label: "No encontrado: la ruta o el recurso no existe" },
  { value: "409", label: "Conflicto: el recurso ya existe o su estado impide el cambio" },
  { value: "429", label: "Límite de peticiones excedido; exige esperar" },
  { value: "500", label: "Falla interna del servidor proveedor" },
  { value: "503", label: "Servicio no disponible por sobrecarga o mantenimiento temporal" }
];

const SIGUIENTES = [
  { value: "", label: "Elige qué hacer a continuación" },
  { value: "continuar", label: "Usar la respuesta y seguir el flujo" },
  { value: "corregir", label: "Corregir la petición antes de reenviar" },
  { value: "credenciales", label: "Revisar o renovar las credenciales" },
  { value: "permiso", label: "Pedir permiso para esa operación" },
  { value: "esperar-reintentar", label: "Esperar y reintentar" },
  { value: "no-reintentar", label: "No reintentar igual; verificar el recurso" },
  { value: "avisar-proveedor", label: "Reintentar con espera y avisar al proveedor si persiste" }
];

const ESCENARIOS = [
  {
    id: "esc-1",
    titulo: "Consultar ficha de cliente ficticio",
    contexto: "Un escenario de Make consulta los datos de un cliente ficticio del Banco Austral Ficticio.",
    peticion: {
      metodo: "GET",
      url: "https://api.ejemplo.test/v1/clientes/cli-1042?api_key=clave-ficticia-123",
      encabezados: ["Accept: application/json"],
      cuerpo: null
    },
    respuesta: {
      codigo: "200",
      estadoTexto: "200 OK",
      encabezados: ["Content-Type: application/json"],
      cuerpo: '{\n  "id": "cli-1042",\n  "nombre": "Camila Rojas (ficticia)",\n  "segmento": "Personas",\n  "estado": "activo"\n}'
    },
    esperado: {
      accion: "leer",
      codigo: "200",
      siguiente: "continuar",
      claveEnUrl: true
    },
    explicacion: "GET lee sin modificar datos y 200 confirma la entrega. Sin embargo, incluir clave-ficticia-123 en la URL es mala práctica porque queda expuesta en historiales y registros; debe ir en un encabezado."
  },
  {
    id: "esc-2",
    titulo: "Registrar solicitud de producto ficticio",
    contexto: "La automatización envía los datos de una solicitud nueva al sistema de pruebas.",
    peticion: {
      metodo: "POST",
      url: "https://api.ejemplo.test/v1/solicitudes",
      encabezados: [
        "Authorization: Bearer tok-prueba-901",
        "Content-Type: application/json"
      ],
      cuerpo: '{\n  "clienteId": "cli-1042",\n  "producto": "Cuenta Vista Ficticia",\n  "canal": "portal-pruebas"\n}'
    },
    respuesta: {
      codigo: "201",
      estadoTexto: "201 Created",
      encabezados: ["Content-Type: application/json"],
      cuerpo: '{\n  "solicitudId": "sol-8841",\n  "estado": "creada"\n}'
    },
    segundo: {
      nota: "La automatización repite la misma petición sin revisar la respuesta anterior.",
      respuesta: {
        codigo: "409",
        estadoTexto: "409 Conflict",
        encabezados: ["Content-Type: application/json"],
        cuerpo: '{\n  "error": "solicitud_duplicada",\n  "detalle": "Ya existe una solicitud abierta para cli-1042 y este producto."\n}'
      }
    },
    esperado: {
      accion: "crear",
      codigo: "201",
      codigo2: "409",
      siguiente: "no-reintentar",
      claveEnUrl: false
    },
    explicacion: "POST solicita crear un recurso nuevo y 201 confirma que quedó registrado. Al repetirlo, 409 indica conflicto: el recurso ya existe, así que no corresponde reenviar igual; verifica la solicitud ya creada."
  },
  {
    id: "esc-3",
    titulo: "Enviar abono ficticio con monto negativo",
    contexto: "Un módulo envía un abono ficticio cuyo monto quedó mal mapeado en negativo.",
    peticion: {
      metodo: "POST",
      url: "https://api.ejemplo.test/v1/abonos-prueba",
      encabezados: [
        "Authorization: Bearer tok-prueba-901",
        "Content-Type: application/json"
      ],
      cuerpo: '{\n  "cuenta": "cta-fict-01",\n  "monto": -5000,\n  "moneda": "CLP"\n}'
    },
    respuesta: {
      codigo: "400",
      estadoTexto: "400 Bad Request",
      encabezados: ["Content-Type: application/json"],
      cuerpo: '{\n  "error": "monto_invalido",\n  "detalle": "El campo monto debe ser mayor que 0."\n}'
    },
    esperado: {
      accion: "crear",
      codigo: "400",
      siguiente: "corregir",
      claveEnUrl: false
    },
    explicacion: "400 indica un error de datos o formato en tu petición; reintentar sin corregir el monto volverá a fallar."
  },
  {
    id: "esc-4",
    titulo: "Reemplazar preferencias con token expirado",
    contexto: "El flujo intenta reemplazar las preferencias de avisos usando un token vencido.",
    peticion: {
      metodo: "PUT",
      url: "https://api.ejemplo.test/v1/clientes/cli-1042/preferencias",
      encabezados: [
        "Authorization: Bearer tok-expirado-000",
        "Content-Type: application/json"
      ],
      cuerpo: '{\n  "canal": "correo",\n  "idioma": "es-CL",\n  "resumenDiario": true\n}'
    },
    respuesta: {
      codigo: "401",
      estadoTexto: "401 Unauthorized",
      encabezados: ["Content-Type: application/json"],
      cuerpo: '{\n  "error": "token_expirado",\n  "detalle": "Credencial inválida o vencida."\n}'
    },
    esperado: {
      accion: "reemplazar",
      codigo: "401",
      siguiente: "credenciales",
      claveEnUrl: false
    },
    explicacion: "PUT reemplaza el recurso completo. 401 significa falta de credenciales válidas (distinto de 403, donde sí estás autenticado pero no tienes permiso)."
  },
  {
    id: "esc-5",
    titulo: "Cambiar estado de caso con token de solo lectura",
    contexto: "El escenario intenta aprobar un campo puntual usando una credencial sin permiso de escritura.",
    peticion: {
      metodo: "PATCH",
      url: "https://api.ejemplo.test/v1/casos/caso-310",
      encabezados: [
        "Authorization: Bearer tok-lectura-220",
        "Content-Type: application/json"
      ],
      cuerpo: '{\n  "estado": "aprobado"\n}'
    },
    respuesta: {
      codigo: "403",
      estadoTexto: "403 Forbidden",
      encabezados: ["Content-Type: application/json"],
      cuerpo: '{\n  "error": "sin_permiso",\n  "detalle": "Este token de solo lectura no puede modificar casos."\n}'
    },
    esperado: {
      accion: "modificar",
      codigo: "403",
      siguiente: "permiso",
      claveEnUrl: false
    },
    explicacion: "PATCH modifica solo una parte del recurso. 403 significa que el servidor reconoció tu identidad, pero la cuenta no tiene permiso para esa acción (a diferencia de 401, que indica credenciales inválidas o ausentes)."
  },
  {
    id: "esc-6",
    titulo: "Consultar movimientos superando la cuota por minuto",
    contexto: "Un bucle consultó demasiadas veces seguidas la API de movimientos ficticios.",
    peticion: {
      metodo: "GET",
      url: "https://api.ejemplo.test/v1/cuentas/cta-fict-01/movimientos?limite=20",
      encabezados: [
        "Authorization: Bearer tok-prueba-901",
        "Accept: application/json"
      ],
      cuerpo: null
    },
    respuesta: {
      codigo: "429",
      estadoTexto: "429 Too Many Requests",
      encabezados: [
        "Retry-After: 15",
        "Content-Type: application/json"
      ],
      cuerpo: '{\n  "error": "limite_excedido",\n  "detalle": "Demasiadas peticiones. Espera 15 segundos antes de reintentar."\n}'
    },
    esperado: {
      accion: "leer",
      codigo: "429",
      siguiente: "esperar-reintentar",
      claveEnUrl: false
    },
    explicacion: "429 pide frenar las llamadas y respetar el encabezado Retry-After (15 s) antes de reintentar."
  },
  {
    id: "esc-7",
    titulo: "Borrar alerta ficticia dos veces",
    contexto: "Se elimina una alerta de prueba y luego el flujo repite la misma eliminación.",
    peticion: {
      metodo: "DELETE",
      url: "https://api.ejemplo.test/v1/alertas-prueba/alerta-999",
      encabezados: ["Authorization: Bearer tok-prueba-901"],
      cuerpo: null
    },
    respuesta: {
      codigo: "204",
      estadoTexto: "204 No Content",
      encabezados: [],
      cuerpo: null
    },
    segundo: {
      nota: "Por un error del flujo, se envía otra vez la misma petición DELETE.",
      respuesta: {
        codigo: "404",
        estadoTexto: "404 Not Found",
        encabezados: ["Content-Type: application/json"],
        cuerpo: '{\n  "error": "no_encontrado",\n  "detalle": "La alerta alerta-999 no existe o ya fue eliminada."\n}'
      }
    },
    esperado: {
      accion: "borrar",
      codigo: "204",
      codigo2: "404",
      siguiente: "no-reintentar",
      claveEnUrl: false
    },
    explicacion: "DELETE pide eliminar el recurso. 204 confirma el éxito sin cuerpo; al repetirlo, 404 confirma que ese identificador ya no existe, por lo que no corresponde reintentar la misma llamada sin revisar el ID."
  },
  {
    id: "esc-8",
    titulo: "Reemplazar regla cuando falla el servidor proveedor",
    contexto: "La petición está bien armada, pero el servidor ficticio no responde bien en dos intentos seguidos.",
    peticion: {
      metodo: "PUT",
      url: "https://api.ejemplo.test/v1/reglas-aviso/regla-12",
      encabezados: [
        "Authorization: Bearer tok-prueba-901",
        "Content-Type: application/json"
      ],
      cuerpo: '{\n  "umbral": 100000,\n  "activa": true\n}'
    },
    respuesta: {
      codigo: "503",
      estadoTexto: "503 Service Unavailable",
      encabezados: [
        "Retry-After: 30",
        "Content-Type: application/json"
      ],
      cuerpo: '{\n  "error": "servicio_no_disponible",\n  "detalle": "Mantenimiento temporal. Reintenta en 30 segundos."\n}'
    },
    segundo: {
      nota: "Después de esperar 30 segundos, se reenvía la misma petición.",
      respuesta: {
        codigo: "500",
        estadoTexto: "500 Internal Server Error",
        encabezados: ["Content-Type: application/json"],
        cuerpo: '{\n  "error": "error_interno",\n  "detalle": "Falla inesperada en el servidor del proveedor."\n}'
      }
    },
    esperado: {
      accion: "reemplazar",
      codigo: "503",
      codigo2: "500",
      siguiente: "avisar-proveedor",
      claveEnUrl: false
    },
    explicacion: "503 indica un servicio no disponible de forma temporal y 500 una falla interna: ambos son errores 5xx del servidor, no de tu petición. Corresponde reintentar con espera y, si persiste, avisar al proveedor."
  }
];

const findLabel = (list, value) => {
  const hit = list.find((o) => o.value === value);
  return hit ? hit.label : "";
};

const isOptionValid = (list, value) => typeof value === "string" && list.some((o) => o.value === value);

function emptyResponses() {
  const out = {};
  for (const esc of ESCENARIOS) {
    out[esc.id] = { accion: "", codigo: "", codigo2: "", siguiente: "", claveEnUrl: false };
  }
  return out;
}

/** Valida datos cargados de localStorage o argumentos externos. */
function sanitizeState(raw) {
  const out = emptyResponses();
  if (!raw || typeof raw !== "object") return out;

  if (Array.isArray(raw)) {
    ESCENARIOS.forEach((esc, idx) => {
      const item = raw[idx];
      if (!item || typeof item !== "object") return;
      out[esc.id] = {
        accion: isOptionValid(ACCIONES, item.accion) ? item.accion : "",
        codigo: isOptionValid(CODIGOS, item.codigo) ? item.codigo : "",
        codigo2: esc.segundo && isOptionValid(CODIGOS, item.codigo2) ? item.codigo2 : "",
        siguiente: isOptionValid(SIGUIENTES, item.siguiente) ? item.siguiente : "",
        claveEnUrl: Boolean(item.claveEnUrl)
      };
    });
    return out;
  }

  for (const esc of ESCENARIOS) {
    const item = Object.hasOwn(raw, esc.id) ? raw[esc.id] : null;
    if (!item || typeof item !== "object") continue;
    out[esc.id] = {
      accion: isOptionValid(ACCIONES, item.accion) ? item.accion : "",
      codigo: isOptionValid(CODIGOS, item.codigo) ? item.codigo : "",
      codigo2: esc.segundo && isOptionValid(CODIGOS, item.codigo2) ? item.codigo2 : "",
      siguiente: isOptionValid(SIGUIENTES, item.siguiente) ? item.siguiente : "",
      claveEnUrl: Boolean(item.claveEnUrl)
    };
  }
  return out;
}

/**
 * Función pura que evalúa las respuestas de los 8 escenarios.
 * Devuelve { score, total, respondidos, resultados }.
 */
function evaluar(respuestas) {
  const state = sanitizeState(respuestas);
  const resultados = ESCENARIOS.map((esc) => {
    const r = state[esc.id];
    const respondido = Boolean(r.accion && r.codigo && r.siguiente && (!esc.segundo || r.codigo2));
    const accionOk = r.accion === esc.esperado.accion;
    const codigoOk = r.codigo === esc.esperado.codigo;
    const codigo2Ok = !esc.segundo || r.codigo2 === esc.esperado.codigo2;
    const siguienteOk = r.siguiente === esc.esperado.siguiente;
    const claveOk = Boolean(r.claveEnUrl) === Boolean(esc.esperado.claveEnUrl);

    const fallos = [];
    if (!accionOk) {
      fallos.push(
        r.accion
          ? `Qué hizo la petición: elegiste "${findLabel(ACCIONES, r.accion)}", pero ${esc.peticion.metodo} corresponde a "${findLabel(ACCIONES, esc.esperado.accion)}".`
          : `Qué hizo la petición: falta indicar qué hace ${esc.peticion.metodo}.`
      );
    }
    if (!codigoOk) {
      fallos.push(
        r.codigo
          ? `Significado del código: ${esc.respuesta.codigo} significa "${findLabel(CODIGOS, esc.esperado.codigo)}".`
          : `Significado del código: falta interpretar el código ${esc.respuesta.codigo}.`
      );
    }
    if (!codigo2Ok) {
      fallos.push(
        r.codigo2
          ? `Código del segundo intento: ${esc.segundo.respuesta.codigo} significa "${findLabel(CODIGOS, esc.esperado.codigo2)}".`
          : `Código del segundo intento: falta interpretar el código ${esc.segundo.respuesta.codigo}.`
      );
    }
    if (!siguienteOk) {
      const ultimo = esc.segundo ? esc.segundo.respuesta.codigo : esc.respuesta.codigo;
      fallos.push(
        r.siguiente
          ? `Siguiente paso: ante ${ultimo} corresponde "${findLabel(SIGUIENTES, esc.esperado.siguiente)}".`
          : `Siguiente paso: falta elegir qué hacer a continuación.`
      );
    }
    if (!claveOk) {
      fallos.push(
        esc.esperado.claveEnUrl
          ? "Mala práctica: esta URL expone \"clave-ficticia-123\" a la vista; márcala como clave en la URL."
          : "Mala práctica: en este escenario no hay clave de API expuesta en la URL."
      );
    }

    const ok = accionOk && codigoOk && codigo2Ok && siguienteOk && claveOk;
    return {
      id: esc.id,
      titulo: esc.titulo,
      ok,
      respondido,
      accionOk,
      codigoOk,
      codigo2Ok,
      siguienteOk,
      claveOk,
      fallos,
      explicacion: esc.explicacion
    };
  });

  const score = resultados.filter((x) => x.ok).length;
  const respondidos = resultados.filter((x) => x.respondido).length;
  return { score, total: TOTAL, respondidos, resultados };
}

const mdCell = (s) => String(s == null ? "" : s).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");

function construirMarkdown(respuestas) {
  const ev = evaluar(respuestas);
  const lines = [
    "## Lab 1 · Lector de peticiones y respuestas HTTP",
    "",
    "> " + NOTICE,
    "",
    `**Puntaje:** ${ev.score} de ${ev.total} (${ev.respondidos} de ${ev.total} respondidos)`,
    "",
    "| # | Escenario | Método y estado | Resultado | Observación |",
    "| - | --------- | --------------- | --------- | ----------- |"
  ];

  ev.resultados.forEach((res, idx) => {
    const esc = ESCENARIOS[idx];
    const estado = res.ok ? "Correcto" : (res.respondido ? "Con errores" : "Sin completar");
    const detalle = res.ok ? res.explicacion : res.fallos.join(" ");
    lines.push(
      `| ${idx + 1} | ${mdCell(esc.titulo)} | ${mdCell(esc.peticion.metodo + " · " + esc.respuesta.estadoTexto + (esc.segundo ? " → " + esc.segundo.respuesta.estadoTexto : ""))} | ${estado} | ${mdCell(detalle)} |`
    );
  });

  lines.push(
    "",
    "### Ideas clave",
    "- 401 indica credenciales ausentes o inválidas; 403 indica que sí te reconocieron, pero te falta permiso.",
    "- 429 exige esperar y respetar el encabezado Retry-After antes de reintentar.",
    "- 5xx es falla del servidor proveedor: reintenta con espera y avisa al proveedor si persiste.",
    "- Nunca pongas claves o tokens en la URL; envíalos en encabezados como Authorization."
  );

  return lines.join("\n");
}

/* ------------------------------------------------------------------------
   Export para pruebas en Node
   ------------------------------------------------------------------------ */
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    SECTION, LABS_STORAGE_KEY, NOTICE, TOTAL,
    ACCIONES, CODIGOS, SIGUIENTES, ESCENARIOS,
    emptyResponses, sanitizeState, evaluar, construirMarkdown
  };
}

/* ------------------------------------------------------------------------
   2. Código de navegador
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

function writeLabsSection(data) {
  try {
    const all = readLabsStorage();
    if (!all) return;
    all[SECTION] = data;
    window.localStorage.setItem(LABS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Si falla el almacenamiento, el lab sigue operando en memoria.
  }
}

const make = (tag, text, css) => {
  const node = document.createElement(tag);
  if (text !== undefined && text !== null) node.textContent = text;
  if (css) node.style.cssText = css;
  return node;
};

const CARD_CSS = "min-width:0; padding:0.85rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); background:var(--bg-canvas); display:grid; grid-template-columns:minmax(0,1fr); gap:0.65rem;";
const IO_GRID_CSS = "display:grid; grid-template-columns:minmax(0,1fr); gap:0.6rem; min-width:0;";
const IO_BOX_CSS = "min-width:0; padding:0.65rem; border:1px solid var(--border-subtle); border-radius:var(--radius-sm); background:var(--bg-surface);";
const PRE_CSS = "margin:0.35rem 0 0; padding:0.55rem; background:var(--code-bg); border:1px solid var(--border-subtle); border-radius:var(--radius-sm); font-family:var(--font-mono); font-size:0.8rem; line-height:1.45; overflow-x:auto; white-space:pre-wrap; overflow-wrap:anywhere; min-width:0;";
const SELECT_CSS = "display:block; box-sizing:border-box; inline-size:100%; max-inline-size:100%; min-width:0; min-block-size:2.5rem; padding:0.45rem 0.6rem; border:1px solid var(--border-strong); border-radius:var(--radius-sm); background:var(--bg-surface); color:var(--ink-primary); font:inherit;";

function initHttpExplainer(lab, copyTextWithFallback) {
  const listEl = lab.querySelector("[data-http-scenarios]");
  const scoreEl = lab.querySelector("[data-http-score]");
  const checkBtn = lab.querySelector("[data-http-check]");
  const resetBtn = lab.querySelector("[data-http-reset]");
  const copyBtn = lab.querySelector("[data-http-copy]");
  const feedbackEl = lab.querySelector("[data-http-feedback]");
  const detailsEl = lab.querySelector("[data-http-details]");
  const traceEl = lab.querySelector("[data-http-trace]");
  if (!listEl) return;
  if (traceEl) traceEl.tabIndex = 0;

  let state = sanitizeState(readLabsStorage()?.[SECTION]);
  let showIncomplete = false;
  const controls = {};
  const cardFeedback = {};
  const defaultCopyLabel = copyBtn ? copyBtn.textContent.trim() : "Copiar resultado en Markdown";
  let copyResetTimer = null;

  const persist = () => {
    writeLabsSection(JSON.parse(JSON.stringify(state)));
  };

  const announce = (msg) => {
    if (feedbackEl) feedbackEl.textContent = msg;
  };

  const formatRequestText = (p) => {
    const lines = [
      p.metodo + " " + p.url,
      "Encabezados:",
      ...p.encabezados.map((h) => "  " + h),
      "Cuerpo JSON:",
      p.cuerpo ? p.cuerpo : "  (sin cuerpo)"
    ];
    return lines.join("\n");
  };

  const formatResponseText = (r) => {
    const lines = [
      "Estado: " + r.estadoTexto,
      "Encabezados:",
      ...r.encabezados.map((h) => "  " + h),
      "Cuerpo JSON:",
      r.cuerpo ? r.cuerpo : "  (sin cuerpo)"
    ];
    return lines.join("\n");
  };

  listEl.textContent = "";

  ESCENARIOS.forEach((esc, idx) => {
    const card = make("article", null, CARD_CSS);
    card.setAttribute("aria-label", `Escenario ${idx + 1}: ${esc.titulo}`);

    const title = make("h4", `Escenario ${idx + 1} de ${TOTAL} · ${esc.titulo}`, "margin:0; overflow-wrap:anywhere;");
    const ctx = make("p", esc.contexto, "margin:0; font-size:0.92rem; color:var(--ink-secondary); overflow-wrap:anywhere;");
    card.append(title, ctx);

    const ioGrid = make("div", null, IO_GRID_CSS);
    const reqBox = make("div", null, IO_BOX_CSS);
    reqBox.appendChild(make("strong", "Petición"));
    reqBox.appendChild(make("pre", formatRequestText(esc.peticion), PRE_CSS));

    const resBox = make("div", null, IO_BOX_CSS);
    resBox.appendChild(make("strong", esc.segundo ? "Primera respuesta" : "Respuesta"));
    resBox.appendChild(make("pre", formatResponseText(esc.respuesta), PRE_CSS));

    ioGrid.append(reqBox, resBox);
    card.appendChild(ioGrid);

    if (esc.segundo) {
      const ioGrid2 = make("div", null, IO_GRID_CSS);
      const reqBox2 = make("div", null, IO_BOX_CSS);
      reqBox2.appendChild(make("strong", "Segundo intento"));
      reqBox2.appendChild(make("p", esc.segundo.nota, "margin:0.35rem 0 0; overflow-wrap:anywhere;"));
      const resBox2 = make("div", null, IO_BOX_CSS);
      resBox2.appendChild(make("strong", "Segunda respuesta"));
      resBox2.appendChild(make("pre", formatResponseText(esc.segundo.respuesta), PRE_CSS));
      ioGrid2.append(reqBox2, resBox2);
      card.appendChild(ioGrid2);
    }

    const controlsWrap = make("div", null, "display:grid; grid-template-columns:minmax(0,1fr); gap:0.55rem; min-width:0;");
    controls[esc.id] = {};

    const addSelect = (key, labelText, options) => {
      const id = `http-${esc.id}-${key}`;
      const wrap = make("div", null, "min-width:0;");
      const label = make("label", labelText, "display:block; margin-bottom:0.25rem; font-weight:600; overflow-wrap:anywhere;");
      label.setAttribute("for", id);
      const select = make("select", null, SELECT_CSS);
      select.id = id;
      for (const opt of options) {
        const optionEl = make("option", opt.label);
        optionEl.value = opt.value;
        select.appendChild(optionEl);
      }
      select.value = state[esc.id][key];
      select.addEventListener("change", () => {
        state[esc.id][key] = select.value;
        persist();
        render();
      });
      controls[esc.id][key] = select;
      wrap.append(label, select);
      controlsWrap.appendChild(wrap);
    };

    addSelect("accion", "a) ¿Qué hizo la petición?", ACCIONES);
    addSelect("codigo", esc.segundo ? `b) ¿Qué significa el código ${esc.respuesta.codigo} de la primera respuesta?` : `b) ¿Qué significa el código ${esc.respuesta.codigo}?`, CODIGOS);
    if (esc.segundo) addSelect("codigo2", `b2) ¿Qué significa el código ${esc.segundo.respuesta.codigo} de la segunda respuesta?`, CODIGOS);
    addSelect("siguiente", esc.segundo ? "c) ¿Qué corresponde hacer tras la última respuesta?" : "c) ¿Qué corresponde hacer a continuación?", SIGUIENTES);

    const checkWrap = make("label", null, "display:flex; align-items:flex-start; gap:0.5rem; margin-top:0.2rem; font-weight:600; cursor:pointer; min-width:0; overflow-wrap:anywhere;");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = `http-${esc.id}-clave`;
    checkbox.style.cssText = "margin-top:0.2rem; flex:0 0 auto; inline-size:1.1rem; block-size:1.1rem;";
    checkbox.checked = Boolean(state[esc.id].claveEnUrl);
    checkbox.addEventListener("change", () => {
      state[esc.id].claveEnUrl = checkbox.checked;
      persist();
      render();
    });
    controls[esc.id].claveEnUrl = checkbox;
    checkWrap.append(checkbox, make("span", "Detecto una clave de API visible en la URL (mala práctica)"));
    controlsWrap.appendChild(checkWrap);

    const fbBox = make("div", null, "min-width:0; padding:0.6rem 0.75rem; border-radius:var(--radius-sm); overflow-wrap:anywhere;");
    fbBox.hidden = true;
    cardFeedback[esc.id] = fbBox;

    card.append(controlsWrap, fbBox);
    listEl.appendChild(card);
  });

  function render() {
    const ev = evaluar(state);

    if (scoreEl) {
      scoreEl.textContent = `Puntaje: ${ev.score} de ${ev.total} (${ev.respondidos} de ${ev.total} escenarios completos)`;
    }

    ev.resultados.forEach((res) => {
      const box = cardFeedback[res.id];
      if (!box) return;
      const shouldShow = res.respondido || showIncomplete || Boolean(state[res.id].claveEnUrl);
      box.hidden = !shouldShow;
      box.textContent = "";
      if (!shouldShow) return;

      if (res.ok) {
        box.style.cssText = "min-width:0; padding:0.6rem 0.75rem; border-radius:var(--radius-sm); overflow-wrap:anywhere; border-inline-start:4px solid var(--accent); background:var(--badge-complete-bg); color:var(--badge-complete-ink);";
        box.appendChild(make("strong", "Correcto · "));
        box.appendChild(make("span", res.explicacion));
      } else {
        box.style.cssText = "min-width:0; padding:0.6rem 0.75rem; border-radius:var(--radius-sm); overflow-wrap:anywhere; border-inline-start:4px solid var(--danger-border); background:var(--danger-bg); color:var(--danger-ink);";
        box.appendChild(make("strong", res.respondido ? "Revisar · " : "Faltan respuestas · "));
        const ul = make("ul", null, "margin:0.35rem 0 0.25rem; padding-inline-start:1.25rem;");
        res.fallos.forEach((f) => ul.appendChild(make("li", f)));
        box.appendChild(ul);
        if (res.respondido) {
          box.appendChild(make("p", "Por qué: " + res.explicacion, "margin:0.3rem 0 0; font-size:0.9rem;"));
        }
      }
    });

    if (traceEl) traceEl.textContent = construirMarkdown(state);
    return ev;
  }

  if (checkBtn) {
    checkBtn.addEventListener("click", () => {
      showIncomplete = true;
      const ev = render();
      const firstFail = ev.resultados.find((r) => !r.ok);
      if (ev.score === ev.total) {
        announce(`Puntaje perfecto: ${ev.score} de ${ev.total}. Interpretaste bien los 8 escenarios y detectaste la clave expuesta en la URL.`);
      } else if (firstFail) {
        announce(`Puntaje: ${ev.score} de ${ev.total}. Revisa primero "${firstFail.titulo}": ${firstFail.fallos[0]}`);
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state = emptyResponses();
      showIncomplete = false;
      for (const esc of ESCENARIOS) {
        const c = controls[esc.id];
        c.accion.value = "";
        c.codigo.value = "";
        if (c.codigo2) c.codigo2.value = "";
        c.siguiente.value = "";
        c.claveEnUrl.checked = false;
      }
      persist();
      render();
      announce("Respuestas reiniciadas.");
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const md = construirMarkdown(state);
      try {
        await copyTextWithFallback(md);
        copyBtn.textContent = "Resultado copiado";
        copyBtn.classList.add("is-copied");
        clearTimeout(copyResetTimer);
        copyResetTimer = setTimeout(() => {
          copyBtn.textContent = defaultCopyLabel;
          copyBtn.classList.remove("is-copied");
        }, 2200);
        announce("Resultado copiado en Markdown.");
      } catch {
        if (detailsEl) detailsEl.open = true;
        if (traceEl) requestAnimationFrame(() => traceEl.focus());
        announce("No se pudo copiar. Selecciona el texto del resultado en Markdown.");
      }
    });
  }

  render();
}

function bootHttpExplainer() {
  const copyTextWithFallback = window.__CUADERNO__?.copyTextWithFallback || ((text) => {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text);
    }
    return Promise.reject(new Error("Portapapeles no disponible"));
  });
  for (const lab of document.querySelectorAll(`[data-sim="${SECTION}"]`)) {
    initHttpExplainer(lab, copyTextWithFallback);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootHttpExplainer, { once: true });
} else {
  bootHttpExplainer();
}
})();
