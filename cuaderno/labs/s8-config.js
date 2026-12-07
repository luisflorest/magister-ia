;(function labScope() {
"use strict";

const SECTION = "config-auditor";
const LABS_STORAGE_KEY = "magister-ia:labs:s8:v1";
const NOTICE = "Ejercicio didáctico con una configuración ficticia; no refleja tu instalación ni sustituye openclaw security audit.";
const NIVELES = ["Bajo", "Medio", "Alto", "No usar"];

const AJUSTES = {
  exec: {
    etiqueta: "Ejecución de comandos en el host (equipo que los ejecuta)",
    opciones: { deny: "deny (bloqueada)", allowlist: "allowlist (lista de comandos permitidos)", full: "full (sin lista de comandos permitidos)" }
  },
  ask: {
    etiqueta: "Pide aprobación para ejecutar comandos",
    opciones: { siempre: "Siempre", veces: "A veces", nunca: "Nunca" }
  },
  sandbox: {
    etiqueta: "Sandbox (entorno aislado)",
    opciones: { apagado: "Apagado", encendido: "Encendido" }
  },
  canales: {
    etiqueta: "Canales de mensajería conectados",
    opciones: { pruebas: "Solo canal de pruebas", personal: "Cuenta personal", banco: "Cuenta del banco" }
  },
  skills: {
    etiqueta: "Skills instaladas (instrucciones y recursos añadidos al agente)",
    opciones: { ninguna: "Ninguna", revisadas: "Revisadas", "sin-revisar": "Sin revisar" }
  },
  cuenta: {
    etiqueta: "Cuenta usada por el agente",
    opciones: { prueba: "De prueba", personal: "Personal", banco: "Del banco" }
  }
};

const INICIAL = { exec: "deny", ask: "siempre", sandbox: "encendido", canales: "pruebas", skills: "ninguna", cuenta: "prueba" };
const DEFAULTS_OPENCLAW = { exec: "full", ask: "nunca", sandbox: "apagado" };

// El orden de las reglas es el de los hallazgos, de mayor a menor gravedad.
const REGLAS = [
  {
    gravedad: 3,
    criterio: "Comandos en full y cuenta del banco o personal",
    aplica: ({ exec, cuenta }) => exec === "full" && cuenta !== "prueba",
    motivo: "Los comandos pueden actuar con los permisos de esa cuenta.",
    cambio: "Usa una cuenta de prueba y bloquea la ejecución de comandos en el host con deny."
  },
  {
    gravedad: 2,
    criterio: "Comandos en full",
    aplica: ({ exec }) => exec === "full",
    motivo: "Cualquier comando que permitan los permisos de la cuenta puede ejecutarse sin pasar por una lista de comandos permitidos.",
    cambio: "Cambia a deny para este ejercicio."
  },
  {
    gravedad: 2,
    criterio: "Cuenta del banco o personal para el agente",
    aplica: ({ cuenta }) => cuenta !== "prueba",
    motivo: "La cuenta puede dar acceso a archivos, servicios o credenciales reales.",
    cambio: "Usa una cuenta de prueba en tu computador personal."
  },
  {
    gravedad: 2,
    criterio: "Mensajería con una cuenta del banco o personal",
    aplica: ({ canales }) => canales !== "pruebas",
    motivo: "El agente puede recibir mensajes reales o responder fuera del canal de pruebas.",
    cambio: "Usa solo un canal de pruebas con una cuenta de prueba."
  },
  {
    gravedad: 2,
    criterio: "Skills instaladas sin revisar",
    aplica: ({ skills }) => skills === "sin-revisar",
    motivo: "Las skills pueden incorporar instrucciones o scripts cuyo alcance desconoces.",
    cambio: "Retira las skills sin revisar y parte sin skills para este ejercicio."
  },
  {
    gravedad: 1,
    criterio: "Comandos en allowlist",
    aplica: ({ exec }) => exec === "allowlist",
    motivo: "Los comandos permitidos todavía pueden actuar con los permisos de la cuenta.",
    cambio: "Bloquea la ejecución en el host con deny si la tarea no requiere comandos."
  },
  {
    gravedad: 1,
    criterio: "Ejecución en el host habilitada con aprobación ocasional o desactivada",
    aplica: ({ exec, ask }) => exec !== "deny" && ask !== "siempre",
    motivo: "Algunos comandos pueden ejecutarse sin que los revises.",
    cambio: "Si habilitas comandos, pide aprobación siempre y limita también los permisos."
  },
  {
    gravedad: 1,
    criterio: "Sandbox apagado",
    aplica: ({ sandbox }) => sandbox === "apagado",
    motivo: "Las herramientas que admiten sandbox pierden una capa de aislamiento.",
    cambio: "Activa el sandbox en un entorno de pruebas que lo admita."
  }
];

function evaluar(config) {
  for (const [clave, { opciones }] of Object.entries(AJUSTES)) {
    if (typeof config?.[clave] !== "string" || !Object.hasOwn(opciones, config[clave])) {
      throw new TypeError(`Ajuste inválido: ${clave}`);
    }
  }

  const hallazgos = REGLAS.filter(({ aplica }) => aplica(config)).map(({ gravedad, criterio, motivo, cambio }) => ({
    gravedad, nivel: NIVELES[gravedad], criterio, motivo, cambio
  }));
  return { nivel: NIVELES[hallazgos[0]?.gravedad ?? 0], hallazgos };
}

function construirMarkdown(config, { nivel, hallazgos }) {
  const ajustes = Object.entries(AJUSTES).map(([clave, { etiqueta, opciones }]) => `- ${etiqueta} — ${opciones[config[clave]]}`);
  const lista = hallazgos.map(({ nivel, criterio, motivo, cambio }) => `- ${nivel} · ${criterio}. ${motivo} ${cambio}`);
  return [
    "## Lab 1 · Auditor de configuración", "", NOTICE, "",
    `**Nivel de riesgo** · ${nivel}`, "", "### Configuración evaluada", "", ...ajustes, "",
    "### Hallazgos", "", ...(lista.length ? lista : ["Sin hallazgos según las reglas del ejercicio."])
  ].join("\n");
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { AJUSTES, INICIAL, DEFAULTS_OPENCLAW, evaluar, construirMarkdown };
}

if (typeof window === "undefined" || typeof document === "undefined") return;

function readLabsStorage() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(LABS_STORAGE_KEY));
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed;
  } catch (error) {
    // El laboratorio conserva los ajustes en memoria si falla el almacenamiento.
    if (!(error instanceof SyntaxError)) return null;
  }
  return {};
}

function writeLabsSection(config) {
  try {
    const all = readLabsStorage();
    if (!all) return;
    all[SECTION] = config;
    window.localStorage.setItem(LABS_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Los controles siguen disponibles si falla la escritura.
  }
}

function initConfigAuditor(lab, copyTextWithFallback) {
  const controles = lab.querySelector("[data-config-controls]");
  const reglas = lab.querySelector("[data-config-rules]");
  const defaults = lab.querySelector("[data-config-defaults]");
  const feedback = lab.querySelector("[data-config-feedback]");
  const hallazgos = lab.querySelector("[data-config-findings]");
  const copiar = lab.querySelector("[data-config-copy]");
  const detalle = lab.querySelector("[data-config-details]");
  const trace = lab.querySelector("[data-config-trace]");
  if (!controles || !reglas || !defaults || !feedback || !hallazgos || !copiar || !detalle || !trace) return;

  const guardado = readLabsStorage()?.[SECTION];
  const config = { ...INICIAL };
  const selects = {};
  for (const [clave, { etiqueta, opciones }] of Object.entries(AJUSTES)) {
    const valor = guardado?.[clave];
    if (typeof valor === "string" && Object.hasOwn(opciones, valor)) config[clave] = valor;

    const label = document.createElement("label");
    label.style.cssText = "display:grid; grid-template-columns:minmax(0,1fr); gap:0.25rem; min-width:0; font-weight:650;";
    label.textContent = etiqueta;
    const select = document.createElement("select");
    select.name = clave;
    select.style.cssText = "width:100%; min-width:0; min-height:2.5rem; padding:0.35rem 0.5rem; font:inherit; font-weight:400; color:var(--ink-primary); background:var(--bg-surface); border:1px solid var(--border-strong); border-radius:var(--radius-sm);";
    for (const [id, texto] of Object.entries(opciones)) {
      const option = document.createElement("option");
      option.value = id;
      option.textContent = texto;
      select.appendChild(option);
    }
    select.value = config[clave];
    select.addEventListener("change", () => {
      config[clave] = select.value;
      writeLabsSection(config);
      render();
    });
    selects[clave] = select;
    label.appendChild(select);
    controles.appendChild(label);
  }

  for (const { gravedad, criterio } of REGLAS) {
    const regla = document.createElement("li");
    regla.textContent = `${NIVELES[gravedad]} · ${criterio}.`;
    reglas.appendChild(regla);
  }

  function render() {
    const resultado = evaluar(config);
    const total = resultado.hallazgos.length;
    feedback.textContent = `Nivel de riesgo · ${resultado.nivel}. ${total === 1 ? "1 hallazgo" : `${total} hallazgos`}.`;
    hallazgos.textContent = "";
    hallazgos.hidden = total === 0;
    for (const { nivel, criterio, motivo, cambio } of resultado.hallazgos) {
      const item = document.createElement("li");
      const titulo = document.createElement("strong");
      titulo.textContent = `${nivel} · ${criterio}. `;
      const explicacion = document.createElement("span");
      explicacion.textContent = `${motivo} ${cambio}`;
      item.append(titulo, explicacion);
      hallazgos.appendChild(item);
    }
    trace.textContent = construirMarkdown(config, resultado);
  }

  defaults.addEventListener("click", () => {
    for (const [clave, valor] of Object.entries(DEFAULTS_OPENCLAW)) {
      config[clave] = valor;
      selects[clave].value = valor;
    }
    writeLabsSection(config);
    render();
    feedback.textContent = `Valores por defecto cargados. ${feedback.textContent}`;
  });

  copiar.addEventListener("click", async () => {
    try {
      await copyTextWithFallback(trace.textContent);
      feedback.textContent = `Resultado copiado en Markdown. Nivel de riesgo actual · ${evaluar(config).nivel}.`;
    } catch {
      detalle.open = true;
      requestAnimationFrame(() => trace.focus());
      feedback.textContent = `No se pudo copiar. Selecciona el texto del resultado en Markdown. Nivel de riesgo actual · ${evaluar(config).nivel}.`;
    }
  });

  render();
}

function bootConfigAuditor() {
  const copyTextWithFallback = window.__CUADERNO__?.copyTextWithFallback;
  if (typeof copyTextWithFallback !== "function") return;
  for (const lab of document.querySelectorAll(`[data-sim="${SECTION}"]`)) {
    initConfigAuditor(lab, copyTextWithFallback);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootConfigAuditor, { once: true });
} else {
  bootConfigAuditor();
}
})();
