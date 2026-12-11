(() => {
  "use strict";

  const header = document.querySelector(".site-header");
  const menu = document.getElementById("site-menu");
  const wide = window.matchMedia("(min-width: 58rem)");
  function updateMenu() {
    header.classList.toggle("is-wide", wide.matches);
    if (wide.matches) menu.removeAttribute("popover");
    else menu.setAttribute("popover", "auto");
  }
  updateMenu();
  wide.addEventListener("change", updateMenu);
  menu.querySelector('a[href="#programa"]').addEventListener("click", () => {
    if (!wide.matches) menu.hidePopover?.();
  });

  const scheme = document.querySelector('meta[name="color-scheme"]');
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  document.getElementById("theme-toggle").addEventListener("click", () => {
    const systemScheme = system.matches ? "dark" : "light";
    const current = scheme.content === "light dark" ? systemScheme : scheme.content;
    const next = current === "dark" ? "light" : "dark";
    scheme.content = next === systemScheme ? "light dark" : next;
    try {
      if (next === systemScheme) localStorage.removeItem("color-scheme");
      else localStorage.setItem("color-scheme", next);
    } catch {}
  });

  const hasText = value => typeof value === "string" && Boolean(value.trim());
  function isDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function evidenceUrl(value) {
    if (!hasText(value)) return null;
    try {
      const url = new URL(value, document.baseURI);
      return ["https:", "http:"].includes(url.protocol) ? url.href : null;
    } catch {
      return null;
    }
  }

  function textElement(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  async function loadEvidence() {
    const status = document.getElementById("estado-evidencias");
    const list = document.getElementById("lista-evidencias");
    status.textContent = "Cargando evidencias…";
    try {
      const response = await fetch("portafolio-publico.json", { cache: "no-cache" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data?.version !== 1 || !isDate(data.actualizado) || !Array.isArray(data.evidencias)) {
        throw new Error("Formato de portafolio inválido");
      }

      const ids = new Set();
      const entries = document.createDocumentFragment();
      for (const entry of data.evidencias) {
        if (!entry || !Number.isInteger(entry.semana) || entry.semana < 1 || entry.semana > 20
          || ![entry.id, entry.tipo, entry.titulo, entry.resumen].every(hasText) || !isDate(entry.fecha)) continue;
        const id = entry.id.trim();
        const url = evidenceUrl(entry.url);
        if (ids.has(id) || (entry.url !== undefined && !url)) continue;

        const item = document.createElement("li");
        const date = textElement("time", entry.fecha);
        date.dateTime = entry.fecha;
        const meta = textElement("p", `Semana ${entry.semana} · ${entry.tipo} · `);
        meta.append(date);
        item.append(textElement("h3", entry.titulo), meta, textElement("p", entry.resumen));
        if (url) {
          const link = textElement("a", `Ver evidencia: ${entry.titulo}`);
          link.href = url;
          item.append(link);
        }
        entries.append(item);
        ids.add(id);
      }
      list.append(entries);
      list.hidden = ids.size === 0;
      status.textContent = ids.size === 0 ? "Se publican al cerrar cada entregable"
        : ids.size === 1 ? "1 evidencia publicada" : `${ids.size} evidencias publicadas`;
    } catch {
      status.textContent = "No se pudieron cargar las evidencias. Vuelve a intentarlo recargando la página.";
    }
  }

  loadEvidence();
})();
