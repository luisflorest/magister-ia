/* ==========================================================================
   Cuaderno de Estudio · Magíster IA Autodidacta
   Interactive study tracking, responsive navbar, theme toggle, native modal
   search, accordions, copy prompt, and progressive fallbacks.
   ========================================================================== */

(() => {
  "use strict";

  const COLOR_SCHEME_KEY = "color-scheme";
  const PROGRESS_KEY = "magister-ia:progress:v1";
  const TOTAL_WEEKS = 20;
  const VALID_STEPS = new Set([
    "lectura",
    "preguntas",
    "practica",
    "entregable",
    "quiz",
    "evaluador",
  ]);
  const STEPS_PER_WEEK = VALID_STEPS.size;
  const TOTAL_STEPS = TOTAL_WEEKS * STEPS_PER_WEEK;

  /* ------------------------------------------------------------------------
     1. Directional Cross-Document View Transitions
     ------------------------------------------------------------------------ */
  if ("onpagereveal" in window) {
    window.addEventListener("pagereveal", (event) => {
      if (!event.viewTransition || !window.navigation?.activation) return;
      const fromUrl = window.navigation.activation.from?.url;
      const toUrl = window.navigation.activation.entry?.url;
      if (!fromUrl || !toUrl) return;

      const extractWeek = (url) => {
        const match = /semana-(\d{2})\.html/i.exec(url);
        return match ? Number(match[1]) : null;
      };

      const fromWeek = extractWeek(fromUrl);
      const toWeek = extractWeek(toUrl);
      if (fromWeek !== null && toWeek !== null && fromWeek !== toWeek) {
        event.viewTransition.types.add(toWeek > fromWeek ? "next" : "previous");
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Scroll Progress Indicator (JS Fallback Only)
     ------------------------------------------------------------------------ */
  function initScrollProgressFallback() {
    const bar = document.getElementById("reading-progress");
    if (!bar) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const supportsScrollTimeline =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("animation-timeline", "scroll()");

    if (prefersReducedMotion || supportsScrollTimeline) return;

    let ticking = false;
    const update = () => {
      ticking = false;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const scheduleUpdate = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------------
     3. Two-State Dark Mode Toggle (MWG dark-mode-toggle)
     ------------------------------------------------------------------------ */
  function initThemeToggle() {
    const toggleBtn = document.getElementById("theme-toggle");
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (!meta) return;

    const getStoredScheme = () => {
      try {
        const value = localStorage.getItem(COLOR_SCHEME_KEY);
        return value === "light" || value === "dark" ? value : null;
      } catch {
        return null;
      }
    };

    const getSystemScheme = () =>
      window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

    const getRenderedScheme = () => {
      const currentMeta = meta.getAttribute("content");
      if (currentMeta === "light" || currentMeta === "dark") return currentMeta;
      return getSystemScheme();
    };

    const applySchemeMeta = (scheme) => {
      meta.setAttribute("content", scheme === "light" || scheme === "dark" ? scheme : "light dark");
    };

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const rendered = getRenderedScheme();
        const target = rendered === "dark" ? "light" : "dark";
        const system = getSystemScheme();

        if (target === system) {
          try {
            localStorage.removeItem(COLOR_SCHEME_KEY);
          } catch {
            // Apply theme even if storage is unavailable
          }
          applySchemeMeta(null);
        } else {
          try {
            localStorage.setItem(COLOR_SCHEME_KEY, target);
          } catch {
            // Apply theme even if storage is unavailable
          }
          applySchemeMeta(target);
        }
      });
    }

    // Cross-tab synchronization; NEVER clear stored override on matchMedia change
    window.addEventListener("storage", (event) => {
      if (event.key === COLOR_SCHEME_KEY || event.key === null) {
        applySchemeMeta(getStoredScheme());
      }
    });

    // bfcache resync on Back/Forward navigation
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        applySchemeMeta(getStoredScheme());
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Single-Tree Responsive Navbar (ResizeObserver + Popover Attribute)
     ------------------------------------------------------------------------ */
  function initResponsiveNavbar() {
    const header = document.querySelector(".site-header");
    const inner = header?.querySelector(".header-inner");
    const menu = document.getElementById("site-menu");
    if (!header || !inner || !menu) return;

    let lastHeaderWidth = 0;

    const isPopoverOpen = (el) => {
      try {
        return el.matches(":popover-open");
      } catch {
        return el.classList.contains(":popover-open");
      }
    };

    const measureAndUpdate = (force = false) => {
      const wasWide = header.classList.contains("is-wide");
      const currentWidth = header.getBoundingClientRect().width;

      // While collapsed, only remeasure when width grows (or when forced) to avoid thrashing
      if (!force && !wasWide && currentWidth <= lastHeaderWidth) {
        lastHeaderWidth = currentWidth;
        return;
      }

      const wasOpen = !wasWide && isPopoverOpen(menu);

      header.classList.add("is-measuring");
      menu.removeAttribute("popover");
      header.classList.add("is-wide");

      const fits = inner.scrollWidth <= inner.clientWidth + 1;

      if (!fits) {
        header.classList.remove("is-wide");
        menu.setAttribute("popover", "auto");
        if (wasOpen && typeof menu.showPopover === "function") {
          try {
            menu.showPopover();
          } catch {
            // Ignore if popover cannot be re-opened immediately
          }
        }
      }

      lastHeaderWidth = currentWidth;
      requestAnimationFrame(() => {
        header.classList.remove("is-measuring");
      });
    };

    if (typeof ResizeObserver === "function") {
      const headerObserver = new ResizeObserver(() => measureAndUpdate(false));
      headerObserver.observe(header);

      const menuObserver = new ResizeObserver(() => {
        if (header.classList.contains("is-wide")) {
          measureAndUpdate(true);
        }
      });
      menuObserver.observe(menu);
    } else {
      window.addEventListener("resize", () => measureAndUpdate(true), { passive: true });
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => measureAndUpdate(true));
    }

    // Close collapsed nav popover cleanly before opening search modal
    const openSearchBtn = document.getElementById("open-search");
    if (openSearchBtn) {
      openSearchBtn.addEventListener("click", () => {
        if (!header.classList.contains("is-wide") && isPopoverOpen(menu)) {
          try {
            menu.hidePopover();
          } catch {
            // Ignore if already hidden
          }
        }
      });
    }

    measureAndUpdate(true);
  }

  /* ------------------------------------------------------------------------
     5. Native <dialog> Fallbacks (closedby="any" + Invoker Commands)
     ------------------------------------------------------------------------ */
  function toggleAccordionAll(accordion, button) {
    if (!accordion || !button) return;
    const expand = button.getAttribute("aria-expanded") !== "true";
    const items = accordion.querySelectorAll(":scope > details");
    for (const details of items) {
      details.open = expand;
    }
    button.setAttribute("aria-expanded", String(expand));
  }

  function initDialogAndInvokerFallbacks() {
    // Fallback for dialog closedby="any" (e.g. Safari)
    if (
      typeof HTMLDialogElement !== "undefined" &&
      !("closedBy" in HTMLDialogElement.prototype)
    ) {
      const isOutsideDialog = (event, dialog) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };

      for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
        let pressedOutside = false;
        dialog.addEventListener("pointerdown", (event) => {
          pressedOutside = isOutsideDialog(event, dialog);
        });
        dialog.addEventListener("pointerup", (event) => {
          if (pressedOutside && isOutsideDialog(event, dialog) && dialog.open) {
            dialog.close();
          }
          pressedOutside = false;
        });
      }
    }

    // Fallback for Invoker Commands (command / commandfor)
    const supportsInvokers =
      typeof HTMLButtonElement !== "undefined" &&
      "commandForElement" in HTMLButtonElement.prototype;

    if (!supportsInvokers) {
      document.addEventListener("click", (event) => {
        const button = event.target instanceof Element
          ? event.target.closest("button[command][commandfor]")
          : null;
        if (!button) return;

        const targetId = button.getAttribute("commandfor");
        const command = button.getAttribute("command");
        const target = targetId ? document.getElementById(targetId) : null;
        if (!target) return;

        if (command === "show-modal" && target instanceof HTMLDialogElement) {
          if (!target.open) target.showModal();
        } else if (command === "close" && target instanceof HTMLDialogElement) {
          if (target.open) target.close();
        } else if (command === "--toggle-all") {
          toggleAccordionAll(target, button);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Native <details> Accordion Expand/Collapse All Sync
     ------------------------------------------------------------------------ */
  function initAccordionSync() {
    const syncButtonState = (accordion) => {
      const button = accordion.querySelector('[command="--toggle-all"]');
      if (!button) return;
      const items = accordion.querySelectorAll(":scope > details");
      if (!items.length) return;
      const allOpen = Array.prototype.every.call(items, (details) => details.open);
      button.setAttribute("aria-expanded", String(allOpen));
    };

    // Native Invoker Command handler (capture because command events do not bubble)
    document.addEventListener(
      "command",
      (event) => {
        if (event.command !== "--toggle-all") return;
        toggleAccordionAll(event.target, event.source);
      },
      { capture: true }
    );

    // Keep button aria-expanded synced when individual details toggle
    document.addEventListener(
      "toggle",
      (event) => {
        const target = event.target;
        if (!(target instanceof HTMLDetailsElement)) return;
        if (!target.matches(".accordion > details")) return;
        const accordion = target.parentElement;
        if (accordion) syncButtonState(accordion);
      },
      { capture: true }
    );

    for (const accordion of document.querySelectorAll(".accordion")) {
      syncButtonState(accordion);
    }
  }

  /* ------------------------------------------------------------------------
     7. Global Search Modal (Lazy busqueda.json + Spanish Accent Normalization)
     ------------------------------------------------------------------------ */
  function normalizeText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function initGlobalSearch() {
    const dialog = document.getElementById("buscar-dialog");
    const input = document.getElementById("buscar-input");
    const status = document.getElementById("buscar-status");
    const resultsList = document.getElementById("buscar-results");
    const openBtn = document.getElementById("open-search");
    if (!dialog || !input || !status || !resultsList) return;

    const filterChips = Array.from(dialog.querySelectorAll(".filter-chip[data-filter]"));
    const typeLabels = {
      week: "Semana",
      glossary: "Glosario",
      chapter: "Sección",
    };

    let activeFilter = "all";
    let indexItems = null;
    let loadingPromise = null;
    let loadError = false;

    const loadIndex = () => {
      if (indexItems) return Promise.resolve(indexItems);
      if (loadingPromise) return loadingPromise;

      status.textContent = "Cargando índice de búsqueda…";
      loadingPromise = fetch("busqueda.json")
        .then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        })
        .then((data) => {
          const rawItems = Array.isArray(data?.items) ? data.items : [];
          indexItems = rawItems.map((item) => {
            const titleNorm = normalizeText(item.title);
            const snippetNorm = normalizeText(item.snippet);
            const weekTitleNorm = normalizeText(item.weekTitle);
            const weekNorm = normalizeText(`semana ${item.week} ${Number(item.week || 0)}`);
            return {
              ...item,
              _title: titleNorm,
              _snippet: snippetNorm,
              _search: `${titleNorm} ${weekTitleNorm} ${weekNorm} ${snippetNorm}`,
            };
          });
          loadError = false;
          renderResults();
          return indexItems;
        })
        .catch(() => {
          loadError = true;
          loadingPromise = null;
          status.textContent =
            "No se pudo cargar busqueda.json. Si abriste el cuaderno como archivo local, ábrelo desde un servidor local.";
          return null;
        });

      return loadingPromise;
    };

    const scoreItem = (item, queryNorm, tokens) => {
      let score = 0;
      if (item._title === queryNorm) score += 100;
      else if (item._title.startsWith(queryNorm)) score += 70;
      else if (item._title.includes(queryNorm)) score += 45;

      for (const token of tokens) {
        if (item._title.includes(token)) score += 16;
        else if (item._snippet.includes(token)) score += 6;
        else score += 3;
      }

      if (item.type === "week") score += 10;
      if (item.type === "glossary") score += 8;
      return score;
    };

    const renderResults = () => {
      if (loadError) return;
      if (!indexItems) {
        loadIndex();
        return;
      }

      const rawQuery = input.value;
      const queryNorm = normalizeText(rawQuery);
      const tokens = queryNorm ? queryNorm.split(/\s+/).filter(Boolean) : [];

      resultsList.textContent = "";

      if (!tokens.length && activeFilter === "all") {
        status.textContent = `Escribe para buscar en ${indexItems.length} entradas de las 20 semanas y el glosario global.`;
        return;
      }

      let matches = indexItems.filter((item) => {
        if (activeFilter !== "all" && item.type !== activeFilter) return false;
        if (!tokens.length) return true;
        return tokens.every((token) => item._search.includes(token));
      });

      if (tokens.length) {
        matches = matches
          .map((item) => ({ item, score: scoreItem(item, queryNorm, tokens) }))
          .sort((a, b) => b.score - a.score || Number(a.item.week) - Number(b.item.week))
          .map((entry) => entry.item);
      }

      const totalMatches = matches.length;
      const shown = matches.slice(0, 40);

      if (totalMatches === 0) {
        status.textContent = `Sin resultados para «${rawQuery.trim()}». Prueba con otro término o quita el filtro.`;
        return;
      }

      status.textContent =
        totalMatches > shown.length
          ? `Mostrando ${shown.length} de ${totalMatches} resultados.`
          : `${totalMatches} ${totalMatches === 1 ? "resultado" : "resultados"}.`;

      const fragment = document.createDocumentFragment();
      for (const item of shown) {
        const li = document.createElement("li");
        const link = document.createElement("a");
        link.href = item.url;

        const meta = document.createElement("span");
        meta.className = "search-result-meta";

        const badge = document.createElement("span");
        badge.className = "search-result-type";
        badge.textContent = typeLabels[item.type] || "Resultado";
        meta.appendChild(badge);

        if (item.week) {
          const weekInfo = document.createElement("span");
          const weekNum = Number(item.week);
          weekInfo.textContent = item.weekTitle
            ? `Semana ${weekNum} · ${item.weekTitle}`
            : `Semana ${weekNum}`;
          meta.appendChild(weekInfo);
        }

        const title = document.createElement("span");
        title.className = "search-result-title";
        title.textContent = item.title || "";

        link.appendChild(meta);
        link.appendChild(title);

        if (item.snippet) {
          const snippet = document.createElement("span");
          snippet.className = "search-result-snippet";
          snippet.textContent = item.snippet;
          link.appendChild(snippet);
        }

        li.appendChild(link);
        fragment.appendChild(li);
      }

      resultsList.appendChild(fragment);
    };

    const openSearchDialog = () => {
      if (!dialog.open) {
        dialog.showModal();
      }
      loadIndex();
      input.focus();
      input.select();
    };

    if (openBtn) {
      openBtn.addEventListener("click", () => {
        loadIndex();
      });
    }

    input.addEventListener("focus", () => {
      if (!indexItems && !loadingPromise) loadIndex();
    });

    input.addEventListener("input", renderResults);

    for (const chip of filterChips) {
      chip.addEventListener("click", () => {
        activeFilter = chip.dataset.filter || "all";
        for (const other of filterChips) {
          other.setAttribute("aria-pressed", String(other === chip));
        }
        renderResults();
      });
    }

    // Close modal when navigating to an anchor on the same page
    resultsList.addEventListener("click", (event) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link) return;
      try {
        const dest = new URL(link.href, window.location.href);
        if (dest.origin === window.location.origin && dest.pathname === window.location.pathname) {
          dialog.close();
        }
      } catch {
        // Ignore malformed URLs
      }
    });

    // Global keyboard shortcuts: Ctrl+K / Cmd+K and "/"
    document.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();

      if ((event.ctrlKey || event.metaKey) && key === "k") {
        event.preventDefault();
        openSearchDialog();
        return;
      }

      if (
        event.key === "/" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !dialog.open &&
        !document.querySelector("dialog[open]")
      ) {
        const active = document.activeElement;
        const isTyping =
          active instanceof HTMLElement &&
          (active.isContentEditable ||
            active.tagName === "INPUT" ||
            active.tagName === "TEXTAREA" ||
            active.tagName === "SELECT");
        if (!isTyping) {
          event.preventDefault();
          openSearchDialog();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Study Progress Persistence (localStorage + Index/Week/Bitácora Sync)
     ------------------------------------------------------------------------ */
  function createEmptyProgress() {
    return { version: 1, updatedAt: null, weeks: {}, checks: {} };
  }

  function sanitizeProgress(raw) {
    const clean = createEmptyProgress();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clean;

    if (raw.weeks && typeof raw.weeks === "object" && !Array.isArray(raw.weeks)) {
      for (let w = 1; w <= TOTAL_WEEKS; w += 1) {
        const key = String(w).padStart(2, "0");
        const weekObj = raw.weeks[key];
        if (!weekObj || typeof weekObj !== "object" || Array.isArray(weekObj)) continue;
        const cleanWeek = {};
        let hasAny = false;
        for (const step of VALID_STEPS) {
          if (weekObj[step] === true) {
            cleanWeek[step] = true;
            hasAny = true;
          }
        }
        if (hasAny) clean.weeks[key] = cleanWeek;
      }
    }

    if (raw.checks && typeof raw.checks === "object" && !Array.isArray(raw.checks)) {
      for (const [key, val] of Object.entries(raw.checks)) {
        if (
          val === true &&
          typeof key === "string" &&
          key.length > 0 &&
          key.length <= 80 &&
          key !== "__proto__" &&
          key !== "constructor" &&
          key !== "prototype"
        ) {
          clean.checks[key] = true;
        }
      }
    }

    if (typeof raw.updatedAt === "string") {
      clean.updatedAt = raw.updatedAt;
    }

    return clean;
  }

  function loadProgress() {
    try {
      const stored = localStorage.getItem(PROGRESS_KEY);
      if (!stored) return createEmptyProgress();
      return sanitizeProgress(JSON.parse(stored));
    } catch {
      return createEmptyProgress();
    }
  }

  function saveProgress(state) {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  function countWeekSteps(state, weekKey) {
    const weekObj = state.weeks[weekKey];
    if (!weekObj) return 0;
    let count = 0;
    for (const step of VALID_STEPS) {
      if (weekObj[step] === true) count += 1;
    }
    return count;
  }

  function initStudyProgress() {
    let state = loadProgress();

    const globalBar = document.getElementById("global-progress");
    const globalText = document.getElementById("global-progress-text");
    const statusEl = document.getElementById("progress-status");
    const weekChecklists = Array.from(document.querySelectorAll("[data-week-checklist]"));
    const checkInputs = Array.from(
      document.querySelectorAll('input[type="checkbox"][data-check-key]')
    );
    const weekPills = Array.from(document.querySelectorAll("[data-week-progress]"));

    const announceStatus = (msg) => {
      if (statusEl) statusEl.textContent = msg;
    };

    const renderGlobalProgress = () => {
      let totalCompletedSteps = 0;
      let completedWeeks = 0;

      for (let w = 1; w <= TOTAL_WEEKS; w += 1) {
        const key = String(w).padStart(2, "0");
        const count = countWeekSteps(state, key);
        totalCompletedSteps += count;
        if (count === STEPS_PER_WEEK) completedWeeks += 1;
      }

      if (globalBar) {
        globalBar.max = TOTAL_STEPS;
        globalBar.value = totalCompletedSteps;
      }

      if (globalText) {
        globalText.textContent = `${completedWeeks} de ${TOTAL_WEEKS} semanas completadas (${totalCompletedSteps} de ${TOTAL_STEPS} hitos)`;
      }

      for (const pill of weekPills) {
        const weekKey = pill.dataset.weekProgress;
        if (!weekKey) continue;
        const count = countWeekSteps(state, weekKey);
        const isComplete = count === STEPS_PER_WEEK;
        const isStarted = count > 0 && !isComplete;

        pill.textContent = `${count}/${STEPS_PER_WEEK}`;
        pill.setAttribute(
          "aria-label",
          `Progreso semana ${Number(weekKey)}: ${count} de ${STEPS_PER_WEEK} pasos`
        );
        pill.classList.toggle("is-complete", isComplete);
        pill.classList.toggle("is-started", isStarted);

        const card = pill.closest("[data-week-card]");
        if (card) {
          card.classList.toggle("is-complete", isComplete);
          card.classList.toggle("is-started", isStarted);
        }
      }
    };

    const renderWeekChecklists = () => {
      for (const section of weekChecklists) {
        const weekKey = section.dataset.weekChecklist;
        if (!weekKey) continue;
        const weekObj = state.weeks[weekKey] || {};
        const stepInputs = section.querySelectorAll('input[type="checkbox"][data-step]');

        for (const checkbox of stepInputs) {
          const step = checkbox.dataset.step;
          checkbox.checked = Boolean(step && weekObj[step] === true);
        }

        const count = countWeekSteps(state, weekKey);
        const bar = section.querySelector(".week-progress-bar");
        const label = section.querySelector("[data-week-progress-label]");

        if (bar) {
          bar.max = STEPS_PER_WEEK;
          bar.value = count;
        }
        if (label) {
          label.textContent =
            count === STEPS_PER_WEEK
              ? `${count} de ${STEPS_PER_WEEK} pasos completados · Semana cerrada`
              : `${count} de ${STEPS_PER_WEEK} pasos completados`;
        }
      }
    };

    const renderCheckKeys = () => {
      for (const checkbox of checkInputs) {
        const key = checkbox.dataset.checkKey;
        const checked = Boolean(key && state.checks[key] === true);
        checkbox.checked = checked;

        const quizItem = checkbox.closest(".quiz-item");
        if (quizItem) {
          quizItem.classList.toggle("is-done", checked);
        }
      }
    };

    const renderAll = () => {
      renderWeekChecklists();
      renderCheckKeys();
      renderGlobalProgress();
    };

    // Listen to weekly cycle checkbox changes
    for (const section of weekChecklists) {
      const weekKey = section.dataset.weekChecklist;
      if (!weekKey) continue;

      section.addEventListener("change", (event) => {
        const input = event.target;
        if (!(input instanceof HTMLInputElement) || !input.matches('input[type="checkbox"][data-step]')) {
          return;
        }
        const step = input.dataset.step;
        if (!step || !VALID_STEPS.has(step)) return;

        if (!state.weeks[weekKey]) state.weeks[weekKey] = {};
        if (input.checked) {
          state.weeks[weekKey][step] = true;
        } else {
          delete state.weeks[weekKey][step];
          if (Object.keys(state.weeks[weekKey]).length === 0) {
            delete state.weeks[weekKey];
          }
        }

        saveProgress(state);
        renderWeekChecklists();
        renderGlobalProgress();
      });
    }

    // Listen to standalone data-check-key checkboxes (quiz, mapa, gaps, preconditions)
    for (const checkbox of checkInputs) {
      checkbox.addEventListener("change", () => {
        const key = checkbox.dataset.checkKey;
        if (!key) return;
        if (checkbox.checked) {
          state.checks[key] = true;
        } else {
          delete state.checks[key];
        }
        saveProgress(state);
        const quizItem = checkbox.closest(".quiz-item");
        if (quizItem) {
          quizItem.classList.toggle("is-done", checkbox.checked);
        }
      });
    }

    // Bitácora: Export progress JSON
    const exportBtn = document.getElementById("export-progress");
    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        const payload = {
          version: 1,
          exportedAt: new Date().toISOString(),
          weeks: state.weeks,
          checks: state.checks,
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const dateStamp = new Date().toISOString().slice(0, 10);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `magister-ia-avance-${dateStamp}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        announceStatus("Avance exportado en formato JSON.");
      });
    }

    // Bitácora: Import progress JSON
    const importBtn = document.getElementById("import-progress");
    const importInput = document.getElementById("import-progress-file");
    if (importBtn && importInput) {
      importBtn.addEventListener("click", () => {
        importInput.click();
      });

      importInput.addEventListener("change", async () => {
        const file = importInput.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          const isPlainObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
          if (
            !isPlainObj(parsed) ||
            (!isPlainObj(parsed.weeks) && !isPlainObj(parsed.checks))
          ) {
            throw new Error("Formato inválido");
          }
          state = sanitizeProgress(parsed);
          saveProgress(state);
          renderAll();
          announceStatus("Avance importado y sincronizado en este navegador.");
        } catch {
          announceStatus("No se pudo importar el archivo: verifica que sea un JSON de avance válido.");
        } finally {
          importInput.value = "";
        }
      });
    }

    // Bitácora: Reset progress via native confirm <dialog>
    const resetDialog = document.getElementById("reset-progress-dialog");
    if (resetDialog instanceof HTMLDialogElement) {
      resetDialog.addEventListener("close", () => {
        const choice = resetDialog.returnValue;
        // Always reset returnValue so stale values never leak on Esc/backdrop close
        resetDialog.returnValue = "";
        if (choice === "reset") {
          try {
            localStorage.removeItem(PROGRESS_KEY);
          } catch {
            // Ignore storage errors
          }
          state = createEmptyProgress();
          renderAll();
          announceStatus("Avance reiniciado en este navegador.");
        }
      });
    }

    // Cross-tab progress synchronization
    window.addEventListener("storage", (event) => {
      if (event.key === PROGRESS_KEY || event.key === null) {
        state = loadProgress();
        renderAll();
      }
    });

    // bfcache resync on Back/Forward navigation so stale state never overwrites newer progress
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        state = loadProgress();
        renderAll();
      }
    });

    renderAll();
  }

  /* ------------------------------------------------------------------------
     9. Copy Tutor Prompt Button
     ------------------------------------------------------------------------ */
  function initCopyPromptButtons() {
    const copyWithFallback = async (text) => {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      if (!copied) throw new Error("Copy failed");
    };

    for (const button of document.querySelectorAll(".copy-prompt-btn[data-copy-target]")) {
      const defaultLabel = button.textContent.trim();
      let resetTimer = null;

      button.addEventListener("click", async () => {
        const targetId = button.dataset.copyTarget;
        const source = targetId ? document.getElementById(targetId) : null;
        if (!source) return;

        const container = button.closest(".tutor-box") || button.parentElement;
        const liveStatus = container?.querySelector(".copy-status");
        const text = source.textContent.trim();

        try {
          await copyWithFallback(text);
          button.textContent = "Copiado";
          button.classList.add("is-copied");
          if (liveStatus) liveStatus.textContent = "Prompt copiado al portapapeles.";

          clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            button.textContent = defaultLabel;
            button.classList.remove("is-copied");
          }, 2200);
        } catch {
          if (liveStatus) {
            liveStatus.textContent = "No se pudo copiar automáticamente; selecciona el texto manualmente.";
          }
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Sidebar Active Section Tracking (Progressive Enhancement)
     ------------------------------------------------------------------------ */
  function initSidebarActiveTracking() {
    if (typeof IntersectionObserver !== "function") return;
    const links = Array.from(document.querySelectorAll('.sidebar nav a[href^="#"]'));
    if (!links.length) return;

    const sectionMap = new Map();
    for (const link of links) {
      const id = link.getAttribute("href")?.slice(1);
      const target = id ? document.getElementById(id) : null;
      if (target) sectionMap.set(target, link);
    }
    if (!sectionMap.size) return;

    const setActive = (activeLink) => {
      for (const link of links) {
        if (link === activeLink) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const link = sectionMap.get(visible[0].target);
          if (link) setActive(link);
        }
      },
      { rootMargin: "-15% 0px -70% 0px", threshold: 0 }
    );

    for (const section of sectionMap.keys()) {
      observer.observe(section);
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  initScrollProgressFallback();
  initThemeToggle();
  initResponsiveNavbar();
  initDialogAndInvokerFallbacks();
  initAccordionSync();
  initGlobalSearch();
  initStudyProgress();
  initCopyPromptButtons();
  initSidebarActiveTracking();
})();
