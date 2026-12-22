/* ==========================================================================
   Cuaderno de Estudio · Magíster IA Autodidacta (Core Global)
   Lean global core loaded across all 22 pages: View Transitions, scroll
   progress fallback, dark mode toggle, reading prefs (A−/A/A+, focus mode),
   responsive navbar, <dialog>/Invoker fallbacks, accordions, global search
   (busqueda.json), localStorage progress store + dynamic active-week sync,
   chapter read tracking, YouTube facades, glossary flashcards, copy prompt,
   sidebar tracking, and frozen `window.__CUADERNO__` bridge for modular labs.
   ========================================================================== */

(() => {
  "use strict";

  const notes = document.querySelector("details.week-notes");
  if (notes) {
    const revealNotes = () => {
      if (location.hash === "#" + notes.id) notes.open = true;
    };
    revealNotes();
    window.addEventListener("hashchange", revealNotes);
    // El mismo enlace debe volver a abrir las notas si se cerraron manualmente.
    for (const link of document.querySelectorAll('a[href="#' + notes.id + '"]')) {
      link.addEventListener("click", () => { notes.open = true; });
    }
  }

  const COLOR_SCHEME_KEY = "color-scheme";
  const PROGRESS_KEY = "magister-ia:progress:v1";
  const PREFS_KEY = "magister-ia:prefs:v1";
  const SYNC_KEY_STORAGE = "magister-ia:sync-key:v1";
  const SYNC_ENDPOINT = "/api/progress";
  const TOTAL_WEEKS = 20;
  const TOTAL_GAPS = 11;
  const VALID_FONT_SCALES = new Set(["sm", "md", "lg"]);
  const STEP_ORDER = [
    "lectura",
    "preguntas",
    "practica",
    "entregable",
    "quiz",
    "evaluador",
  ];
  const VALID_STEPS = new Set(STEP_ORDER);
  const STEP_LABELS = {
    lectura: "1. Lectura del apunte y ruta mínima (1 h)",
    preguntas: "2. Sesión de preguntas y autoevaluación con tutor (45 min)",
    practica: "3. Práctica guiada en herramienta real (1,5 h)",
    entregable: "4. Entregable + evidencia + revisión de riesgos (1,25 h)",
    quiz: "5. Quiz de 6 preguntas y cierre en bitácora (30 min)",
    evaluador: "6. Nota del evaluador externo (chat separado, mínimo 5,0)",
  };
  const STUDY_STATE_LABELS = {
    idle: "Sin iniciar",
    active: "En curso",
    done: "Lograda",
  };
  const STEPS_PER_WEEK = VALID_STEPS.size;
  const TOTAL_STEPS = TOTAL_WEEKS * STEPS_PER_WEEK;

  /* ------------------------------------------------------------------------
     Shared Utilities
     ------------------------------------------------------------------------ */
  function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function pad2(num) {
    return String(num).padStart(2, "0");
  }

  async function copyTextWithFallback(text) {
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
  }

  function syncRangeProgress(slider, value, defaultMin = 0, defaultMax = 100) {
    if (!(slider instanceof HTMLInputElement)) return;
    const rawMin = slider.min === "" ? NaN : Number(slider.min);
    const rawMax = slider.max === "" ? NaN : Number(slider.max);
    const min = Number.isFinite(rawMin) ? rawMin : defaultMin;
    const max = Number.isFinite(rawMax) ? rawMax : defaultMax;
    const current = Number.isFinite(value) ? value : Number(slider.value);
    const safeVal = Number.isFinite(current) ? current : min;
    const ratio = max > min ? ((safeVal - min) / (max - min)) * 100 : 0;
    const clamped = Math.min(100, Math.max(0, ratio));
    slider.style.setProperty("--progress", `${clamped.toFixed(1)}%`);
  }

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
     4. Reading Comfort Preferences (Font Scale + Scoped Focus Mode)
     ------------------------------------------------------------------------ */
  function initReadingPrefs() {
    const root = document.documentElement;
    const scaleButtons = Array.from(document.querySelectorAll("[data-font-scale-btn]"));
    const focusToggle = document.getElementById("focus-mode-toggle");

    const loadPrefs = () => {
      const defaults = { fontScale: "md", focusMode: false };
      try {
        const raw = localStorage.getItem(PREFS_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        if (!isPlainObject(parsed)) return defaults;
        const fontScale = VALID_FONT_SCALES.has(parsed.fontScale) ? parsed.fontScale : "md";
        const focusMode = parsed.focusMode === true;
        return { fontScale, focusMode };
      } catch {
        return defaults;
      }
    };

    const savePrefs = (prefs) => {
      try {
        localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      } catch {
        // Apply preference even if storage is unavailable
      }
    };

    let prefs = loadPrefs();

    const applyPrefs = () => {
      root.dataset.fontScale = prefs.fontScale;
      root.dataset.focusMode = String(Boolean(focusToggle) && prefs.focusMode);

      for (const btn of scaleButtons) {
        const isCurrent = btn.dataset.fontScaleBtn === prefs.fontScale;
        btn.setAttribute("aria-pressed", String(isCurrent));
      }

      if (focusToggle) {
        focusToggle.setAttribute("aria-pressed", String(prefs.focusMode));
      }
    };

    for (const btn of scaleButtons) {
      btn.addEventListener("click", () => {
        const nextScale = btn.dataset.fontScaleBtn;
        if (!nextScale || !VALID_FONT_SCALES.has(nextScale)) return;
        prefs = { ...prefs, fontScale: nextScale };
        savePrefs(prefs);
        applyPrefs();
      });
    }

    if (focusToggle) {
      focusToggle.addEventListener("click", () => {
        prefs = { ...prefs, focusMode: !prefs.focusMode };
        savePrefs(prefs);
        applyPrefs();
      });
    }

    window.addEventListener("storage", (event) => {
      if (event.key === PREFS_KEY || event.key === null) {
        prefs = loadPrefs();
        applyPrefs();
      }
    });

    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        prefs = loadPrefs();
        applyPrefs();
      }
    });

    applyPrefs();
  }

  /* ------------------------------------------------------------------------
     5. Single-Tree Responsive Navbar (ResizeObserver + Popover Attribute)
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
     6. Native <dialog> Fallbacks (closedby="any" + Invoker Commands)
     ------------------------------------------------------------------------ */
  function findAccordionToggleButton(accordion) {
    if (!accordion) return null;
    if (accordion.id) {
      const escapedId =
        typeof CSS !== "undefined" && typeof CSS.escape === "function"
          ? CSS.escape(accordion.id)
          : accordion.id.replace(/[^A-Za-z0-9_-]/g, "");
      const byCommandFor = document.querySelector(
        `button[command="--toggle-all"][commandfor="${escapedId}"]`
      );
      if (byCommandFor) return byCommandFor;
    }
    return accordion.querySelector('button[command="--toggle-all"]');
  }

  function toggleAccordionAll(accordion, button) {
    const toggleBtn = button || findAccordionToggleButton(accordion);
    if (!accordion || !toggleBtn) return;
    const items = accordion.querySelectorAll(":scope > details");
    if (!items.length) return;
    const expand = toggleBtn.getAttribute("aria-expanded") !== "true";
    for (const details of items) {
      details.open = expand;
    }
    toggleBtn.setAttribute("aria-expanded", String(expand));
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
        const button =
          event.target instanceof Element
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
     7. Native <details> Accordion Expand/Collapse All Sync
     ------------------------------------------------------------------------ */
  function initAccordionSync() {
    const syncButtonState = (accordion) => {
      const button = findAccordionToggleButton(accordion);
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
        const target = event.target instanceof Element ? event.target : null;
        const source = event.source instanceof Element ? event.source : null;
        if (!target) return;
        toggleAccordionAll(target, source || findAccordionToggleButton(target));
      },
      { capture: true }
    );

    // Keep button aria-expanded synced when individual top-level details toggle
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
     8. Global Search Modal (Lazy busqueda.json + Spanish Accent Normalization)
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
     9. Study Progress Store (localStorage + Study Desk + Week + Bitácora Sync)
     ------------------------------------------------------------------------ */
  function createEmptyProgress() {
    return { version: 1, updatedAt: null, weeks: {}, checks: {} };
  }

  function sanitizeProgress(raw) {
    const clean = createEmptyProgress();
    if (!isPlainObject(raw)) return clean;

    if (isPlainObject(raw.weeks)) {
      for (let w = 1; w <= TOTAL_WEEKS; w += 1) {
        const key = pad2(w);
        const weekObj = raw.weeks[key];
        if (!isPlainObject(weekObj)) continue;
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

    if (isPlainObject(raw.checks)) {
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

  function countWeekChaptersRead(state, weekKey) {
    const prefix = `w${weekKey}-capitulo-`;
    let count = 0;
    for (const [key, val] of Object.entries(state.checks || {})) {
      if (val === true && key.startsWith(prefix)) count += 1;
    }
    return count;
  }

  function countWeekQuizDone(state, weekKey) {
    const pattern = new RegExp(`^w${weekKey}-q\\d+$`);
    let count = 0;
    for (const [key, val] of Object.entries(state.checks || {})) {
      if (val === true && pattern.test(key)) count += 1;
    }
    return count;
  }

  function hasWeekActivity(state, weekKey) {
    if (countWeekSteps(state, weekKey) > 0) return true;
    const prefixA = `w${weekKey}-`;
    const prefixB = `fc-w${weekKey}-`;
    for (const [key, val] of Object.entries(state.checks || {})) {
      if (val === true && (key.startsWith(prefixA) || key.startsWith(prefixB))) {
        return true;
      }
    }
    return false;
  }

  function countClosedGaps(state) {
    let closed = 0;
    for (let i = 1; i <= TOTAL_GAPS; i += 1) {
      const key = `gap-${pad2(i)}`;
      if (state.checks[key] === true) closed += 1;
    }
    return closed;
  }

  function findActiveWeekNumber(state) {
    for (let w = 1; w <= TOTAL_WEEKS; w += 1) {
      if (countWeekSteps(state, pad2(w)) < STEPS_PER_WEEK) {
        return w;
      }
    }
    return null;
  }

  function loadWeeksMeta() {
    const map = new Map();
    const scriptEl = document.getElementById("weeks-meta");

    if (scriptEl) {
      try {
        const parsed = JSON.parse(scriptEl.textContent || "{}");
        const source = Array.isArray(parsed)
          ? parsed
          : isPlainObject(parsed) && Array.isArray(parsed.weeks)
            ? parsed.weeks
            : parsed;

        if (Array.isArray(source)) {
          source.forEach((entry, idx) => {
            if (typeof entry === "string" && entry.trim()) {
              map.set(pad2(idx + 1), { title: entry.trim(), block: "" });
            } else if (isPlainObject(entry)) {
              const rawNum = entry.week ?? entry.num ?? entry.number ?? entry.id ?? idx + 1;
              const num = Number(rawNum);
              if (Number.isInteger(num) && num >= 1 && num <= TOTAL_WEEKS) {
                const title = String(entry.title ?? entry.titulo ?? entry.name ?? "").trim();
                const block = String(entry.block ?? entry.bloque ?? "").trim();
                if (title || block) map.set(pad2(num), { title, block });
              }
            }
          });
        } else if (isPlainObject(source)) {
          for (const [k, entry] of Object.entries(source)) {
            const num = Number(k);
            if (!Number.isInteger(num) || num < 1 || num > TOTAL_WEEKS) continue;
            if (typeof entry === "string" && entry.trim()) {
              map.set(pad2(num), { title: entry.trim(), block: "" });
            } else if (isPlainObject(entry)) {
              const title = String(entry.title ?? entry.titulo ?? entry.name ?? "").trim();
              const block = String(entry.block ?? entry.bloque ?? "").trim();
              if (title || block) map.set(pad2(num), { title, block });
            }
          }
        }
      } catch {
        // Ignore malformed weeks-meta JSON and fall back cleanly
      }
    }

    // Fallback: collect titles from index.html week cards when #weeks-meta is absent
    for (const card of document.querySelectorAll("[data-week-card]")) {
      const key = card.dataset.weekCard;
      if (!key || map.has(key)) continue;
      const title = card.querySelector(".week-title")?.textContent?.trim() || "";
      if (title) map.set(key, { title, block: "" });
    }

    return map;
  }

  const progressListeners = new Set();
  const localChangeListeners = new Set();

  function createProgressStore() {
    let state = loadProgress();

    const notify = () => {
      for (const fn of progressListeners) {
        fn(state);
      }
    };

    const notifyLocalChange = () => {
      for (const fn of localChangeListeners) {
        fn(state);
      }
    };

    const getState = () => state;

    const setCheck = (key, checked) => {
      if (
        typeof key !== "string" ||
        !key.length ||
        key.length > 80 ||
        key === "__proto__" ||
        key === "constructor" ||
        key === "prototype"
      ) {
        return;
      }
      if (checked) {
        state.checks[key] = true;
      } else {
        delete state.checks[key];
      }
      saveProgress(state);
      notify();
      notifyLocalChange();
    };

    const setWeekStep = (weekKey, step, checked) => {
      if (!weekKey || !VALID_STEPS.has(step)) return;
      if (!state.weeks[weekKey]) state.weeks[weekKey] = {};
      if (checked) {
        state.weeks[weekKey][step] = true;
      } else {
        delete state.weeks[weekKey][step];
        if (Object.keys(state.weeks[weekKey]).length === 0) {
          delete state.weeks[weekKey];
        }
      }
      saveProgress(state);
      notify();
      notifyLocalChange();
    };

    const replaceState = (nextState, persist = true) => {
      state = sanitizeProgress(nextState);
      if (persist) saveProgress(state);
      notify();
      if (persist) notifyLocalChange();
    };

    const applyRemoteState = (nextState) => {
      state = sanitizeProgress(nextState);
      try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
      } catch {
        // Ignore storage errors
      }
      notify();
    };

    const resetState = () => {
      state = createEmptyProgress();
      saveProgress(state);
      notify();
      notifyLocalChange();
    };

    const reloadFromStorage = () => {
      state = loadProgress();
      notify();
    };

    // Cross-tab progress synchronization
    window.addEventListener("storage", (event) => {
      if (event.key === PROGRESS_KEY || event.key === null) {
        reloadFromStorage();
      }
    });

    // bfcache resync on Back/Forward navigation so stale state never overwrites newer progress
    window.addEventListener("pageshow", (event) => {
      if (event.persisted) {
        reloadFromStorage();
      }
    });

    return {
      getState,
      setCheck,
      setWeekStep,
      replaceState,
      applyRemoteState,
      resetState,
      notify,
      subscribe(fn) {
        progressListeners.add(fn);
      },
      onLocalChange(fn) {
        localChangeListeners.add(fn);
      },
    };
  }

  function initStudyProgress(store) {
    const globalBar = document.getElementById("global-progress");
    const globalText = document.getElementById("global-progress-text");
    const statusEl = document.getElementById("progress-status");
    const deskCard = document.querySelector(".desk-progress-card");
    const statWeeksEls = Array.from(document.querySelectorAll("[data-stat-weeks]"));
    const statStepsEls = Array.from(document.querySelectorAll("[data-stat-steps]"));
    const statGapsEls = Array.from(document.querySelectorAll("[data-stat-gaps]"));
    const activeWeekLinks = Array.from(document.querySelectorAll("[data-active-week-link]"));
    const deskWeekKickers = Array.from(document.querySelectorAll("[data-desk-week-kicker]"));
    const deskWeekCtas = Array.from(document.querySelectorAll("[data-desk-week-cta]"));
    const deskNextStepEl = document.getElementById("desk-next-step");
    const weekCards = Array.from(document.querySelectorAll("[data-week-card]"));
    const weekChecklists = Array.from(document.querySelectorAll("[data-week-checklist]"));
    const checkInputs = Array.from(
      document.querySelectorAll('input[type="checkbox"][data-check-key]')
    );
    const weekPills = Array.from(document.querySelectorAll("[data-week-progress]"));

    const weeksMeta = loadWeeksMeta();
    const rawBodyWeek = (document.body?.dataset?.week || "").trim();
    const currentWeekKey = /^\d+$/.test(rawBodyWeek) ? pad2(Number(rawBodyWeek)) : "";

    const announceStatus = (msg) => {
      if (statusEl) statusEl.textContent = msg;
    };

    const renderActiveWeekSync = (state) => {
      const activeWeekNum = findActiveWeekNumber(state);
      const activeKey = activeWeekNum !== null ? pad2(activeWeekNum) : null;
      const meta = activeKey ? weeksMeta.get(activeKey) : null;

      // Update navbar active week link across all 22 pages
      for (const link of activeWeekLinks) {
        if (activeWeekNum !== null && activeKey) {
          link.setAttribute("href", `semana-${activeKey}.html`);
          link.textContent = activeWeekNum === 1 ? "Semana actual" : `Semana ${activeKey}`;
          if (currentWeekKey === activeKey) {
            link.setAttribute("aria-current", "page");
          } else {
            link.removeAttribute("aria-current");
          }
        } else {
          link.setAttribute("href", "bitacora.html");
          link.textContent = "Programa logrado";
          link.removeAttribute("aria-current");
        }
      }

      // Update index.html Study Desk active week callout
      for (const kicker of deskWeekKickers) {
        if (activeWeekNum !== null) {
          const label = meta?.block || meta?.title;
          kicker.textContent = label
            ? `Semana ${activeWeekNum} en curso · ${label}`
            : `Semana ${activeWeekNum} en curso`;
        } else {
          kicker.textContent = `Programa completado · ${TOTAL_WEEKS} de ${TOTAL_WEEKS} semanas`;
        }
      }

      for (const cta of deskWeekCtas) {
        if (activeWeekNum !== null && activeKey) {
          cta.setAttribute("href", `semana-${activeKey}.html`);
          cta.textContent = `Continuar Semana ${activeWeekNum}`;
        } else {
          cta.setAttribute("href", "bitacora.html");
          cta.textContent = "Ver bitácora final";
        }
      }

      if (deskNextStepEl) {
        if (activeWeekNum !== null && activeKey) {
          const activeWeekObj = state.weeks[activeKey] || {};
          const nextStep = STEP_ORDER.find((step) => activeWeekObj[step] !== true) || STEP_ORDER[0];
          deskNextStepEl.textContent =
            activeWeekNum === 1
              ? `Siguiente paso: ${STEP_LABELS[nextStep]}`
              : `Siguiente paso (Sem. ${activeWeekNum}): ${STEP_LABELS[nextStep]}`;
        } else {
          deskNextStepEl.textContent = `¡Programa completo! Has cerrado las ${TOTAL_WEEKS} semanas.`;
        }
      }
    };

    const renderGlobalProgress = (state) => {
      let totalCompletedSteps = 0;
      let completedWeeks = 0;

      for (let w = 1; w <= TOTAL_WEEKS; w += 1) {
        const key = pad2(w);
        const count = countWeekSteps(state, key);
        totalCompletedSteps += count;
        if (count === STEPS_PER_WEEK) completedWeeks += 1;
      }

      const closedGaps = countClosedGaps(state);

      if (globalBar) {
        globalBar.max = TOTAL_STEPS;
        globalBar.value = totalCompletedSteps;
      }
      if (deskCard) {
        const avance = TOTAL_STEPS ? Math.round((totalCompletedSteps / TOTAL_STEPS) * 100) : 0;
        deskCard.style.setProperty("--avance", String(avance));
      }

      if (globalText) {
        globalText.textContent = deskCard
          ? `${completedWeeks} de ${TOTAL_WEEKS} semanas logradas · ${totalCompletedSteps} de ${TOTAL_STEPS} hitos`
          : `${completedWeeks} de ${TOTAL_WEEKS} semanas completadas (${totalCompletedSteps} de ${TOTAL_STEPS} hitos)`;
      }

      for (const el of statWeeksEls) {
        el.textContent = `${completedWeeks}/${TOTAL_WEEKS}`;
      }
      for (const el of statStepsEls) {
        el.textContent = `${totalCompletedSteps}/${TOTAL_STEPS}`;
      }
      for (const el of statGapsEls) {
        el.textContent = `${closedGaps}/${TOTAL_GAPS}`;
      }

      renderActiveWeekSync(state);

      const handledPills = new Set();

      for (const card of weekCards) {
        const weekKey = card.dataset.weekCard;
        if (!weekKey) continue;
        const count = countWeekSteps(state, weekKey);
        const chaptersRead = countWeekChaptersRead(state, weekKey);
        const quizDone = countWeekQuizDone(state, weekKey);
        const activeActivity = hasWeekActivity(state, weekKey);
        const studyState =
          count === STEPS_PER_WEEK ? "done" : count > 0 || activeActivity ? "active" : "idle";
        const isComplete = studyState === "done";
        const isStarted = studyState === "active";

        card.dataset.studyState = studyState;
        card.classList.toggle("is-complete", isComplete);
        card.classList.toggle("is-started", isStarted);

        const stateBadge = card.querySelector(`[data-week-state="${weekKey}"]`);
        if (stateBadge) {
          stateBadge.textContent = STUDY_STATE_LABELS[studyState];
        }

        const pill = card.querySelector(`[data-week-progress="${weekKey}"]`);
        if (pill) {
          handledPills.add(pill);
          pill.textContent = `${count}/${STEPS_PER_WEEK} hitos`;
          pill.setAttribute(
            "aria-label",
            `Progreso semana ${Number(weekKey)}: ${count} de ${STEPS_PER_WEEK} hitos del ciclo`
          );
          pill.classList.toggle("is-complete", isComplete);
          pill.classList.toggle("is-started", isStarted);
        }

        const metaRow = card.querySelector(".week-meta-row");
        if (metaRow) {
          let readChip = metaRow.querySelector(`[data-week-read="${weekKey}"]`);
          if (!readChip) {
            readChip = document.createElement("span");
            readChip.className = "week-read-chip";
            readChip.dataset.weekRead = weekKey;
            readChip.hidden = true;
            metaRow.appendChild(readChip);
          }
          const parts = [];
          if (chaptersRead > 0) {
            const totalChapters = Number(card.dataset.chapterTotal);
            parts.push(
              totalChapters
                ? `${chaptersRead}/${totalChapters} lecturas`
                : `${chaptersRead} ${chaptersRead === 1 ? "lectura" : "lecturas"}`
            );
          }
          if (quizDone > 0) {
            parts.push(`${quizDone}/10 autoeval.`);
          }
          if (parts.length > 0) {
            readChip.textContent = parts.join(" · ");
            readChip.hidden = false;
          } else {
            readChip.textContent = "";
            readChip.hidden = true;
          }
        }

        const barFill = card.querySelector(`[data-week-bar="${weekKey}"]`);
        if (barFill) {
          let barPct = 0;
          if (count > 0) {
            barPct = Math.round((count / STEPS_PER_WEEK) * 100);
          } else if (chaptersRead > 0) {
            const totalChapters = Number(card.dataset.chapterTotal) || 7;
            barPct = Math.max(6, Math.round((Math.min(chaptersRead, totalChapters) / totalChapters) * 16));
          } else if (activeActivity) {
            barPct = 6;
          }
          barFill.style.width = `${barPct}%`;
        }
      }

      // Sync any standalone progress pills outside [data-week-card]
      for (const pill of weekPills) {
        if (handledPills.has(pill)) continue;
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
      }
    };

    const renderWeekChecklists = (state) => {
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

    const renderCheckKeys = (state) => {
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

    const renderAll = (state) => {
      renderWeekChecklists(state);
      renderCheckKeys(state);
      renderGlobalProgress(state);
    };

    store.subscribe(renderAll);

    // Listen to weekly cycle checkbox changes
    for (const section of weekChecklists) {
      const weekKey = section.dataset.weekChecklist;
      if (!weekKey) continue;

      section.addEventListener("change", (event) => {
        const input = event.target;
        if (
          !(input instanceof HTMLInputElement) ||
          !input.matches('input[type="checkbox"][data-step]')
        ) {
          return;
        }
        const step = input.dataset.step;
        if (!step || !VALID_STEPS.has(step)) return;
        store.setWeekStep(weekKey, step, input.checked);
      });
    }

    // Listen to standalone data-check-key checkboxes (quiz, mapa, gaps, preconditions)
    for (const checkbox of checkInputs) {
      checkbox.addEventListener("change", () => {
        const key = checkbox.dataset.checkKey;
        if (!key) return;
        store.setCheck(key, checkbox.checked);
      });
    }

    // Bitácora: Export progress JSON
    const exportBtn = document.getElementById("export-progress");
    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        const state = store.getState();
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

    // Bitácora: Import progress JSON (strict plain-object validation)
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
          if (
            !isPlainObject(parsed) ||
            (!isPlainObject(parsed.weeks) && !isPlainObject(parsed.checks))
          ) {
            throw new Error("Formato inválido");
          }
          store.replaceState(parsed, true);
          announceStatus("Avance importado y sincronizado en este navegador.");
        } catch {
          announceStatus(
            "No se pudo importar el archivo: verifica que sea un JSON de avance válido."
          );
        } finally {
          importInput.value = "";
        }
      });
    }

    // Bitácora: Reset progress via native confirm <dialog>
    const resetDialog = document.getElementById("reset-progress-dialog");
    const confirmResetBtn = document.getElementById("confirm-reset-progress");
    if (resetDialog instanceof HTMLDialogElement) {
      if (confirmResetBtn) {
        confirmResetBtn.addEventListener("click", () => {
          resetDialog.returnValue = "reset";
        });
      }
      resetDialog.addEventListener("close", () => {
        const choice = resetDialog.returnValue;
        // Always reset returnValue so stale values never leak on Esc/backdrop close
        resetDialog.returnValue = "";
        if (choice === "reset") {
          store.resetState();
          announceStatus("Avance reiniciado en este navegador.");
        }
      });
    }

    renderAll(store.getState());
  }

  /* ------------------------------------------------------------------------
     9b. Cloud Sync (PC <-> Mobile via Vercel Blob + Personal Sync Key)
     ------------------------------------------------------------------------ */
  function initCloudSync(store) {
    if (window.location.protocol === "file:") return;

    const form = document.getElementById("cloud-sync-form");
    const keyInput = document.getElementById("sync-key-input");
    const connectBtn = document.getElementById("sync-connect-btn");
    const syncNowBtn = document.getElementById("sync-now-btn");
    const disconnectBtn = document.getElementById("sync-disconnect-btn");
    const syncStatusEl = document.getElementById("sync-status");

    const getSavedKey = () => {
      try {
        return (localStorage.getItem(SYNC_KEY_STORAGE) || "").trim();
      } catch {
        return "";
      }
    };

    const setSavedKey = (value) => {
      try {
        if (value) localStorage.setItem(SYNC_KEY_STORAGE, value);
        else localStorage.removeItem(SYNC_KEY_STORAGE);
      } catch {
        // Ignore storage errors
      }
    };

    const hasProgressData = (state) =>
      Boolean(
        state &&
          (Object.keys(state.weeks || {}).length > 0 || Object.keys(state.checks || {}).length > 0)
      );

    const parseTs = (iso) => {
      if (typeof iso !== "string") return 0;
      const ts = Date.parse(iso);
      return Number.isFinite(ts) ? ts : 0;
    };

    const setStatus = (msg) => {
      if (syncStatusEl) syncStatusEl.textContent = msg;
    };

    const formatClock = () =>
      new Date().toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" });

    const refreshPanelUI = (statusMessage = null) => {
      const key = getSavedKey();
      const connected = Boolean(key);
      if (keyInput) {
        keyInput.value = connected ? key : "";
        keyInput.disabled = connected;
      }
      if (connectBtn) connectBtn.hidden = connected;
      if (syncNowBtn) syncNowBtn.hidden = !connected;
      if (disconnectBtn) disconnectBtn.hidden = !connected;

      if (statusMessage !== null) {
        setStatus(statusMessage);
      } else if (!connected) {
        setStatus("Solo local (este navegador).");
      }
    };

    let pushTimer = null;
    let isSyncing = false;
    let lastPullAt = 0;

    const pushToCloud = async (state, { keepalive = false } = {}) => {
      const key = getSavedKey();
      if (!key) return false;
      const response = await fetch(SYNC_ENDPOINT, {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({ state }),
        cache: "no-store",
        keepalive,
      });
      if (response.status === 401) {
        setSavedKey("");
        refreshPanelUI("Clave de sincronización inválida.");
        return false;
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      lastPullAt = Date.now();
      setStatus(`Sincronizado · ${formatClock()}`);
      return true;
    };

    const syncWithCloud = async ({ interactive = false, keyOverride = "" } = {}) => {
      const key = (keyOverride || getSavedKey()).trim();
      if (!key || isSyncing) return false;
      isSyncing = true;
      if (interactive) setStatus("Sincronizando…");

      try {
        const response = await fetch(SYNC_ENDPOINT, {
          method: "GET",
          headers: { authorization: `Bearer ${key}` },
          cache: "no-store",
        });

        if (response.status === 401) {
          setSavedKey("");
          refreshPanelUI(
            interactive
              ? "Clave incorrecta. Revisa y vuelve a intentar."
              : "Clave de sincronización inválida."
          );
          return false;
        }
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        if (keyOverride) setSavedKey(key);
        const payload = await response.json();
        const remote = payload?.exists && payload?.state ? payload.state : null;
        const local = store.getState();
        const remoteTs = parseTs(remote?.updatedAt);
        const localTs = parseTs(local?.updatedAt);
        const localHasData = hasProgressData(local);
        const remoteHasData = hasProgressData(remote);

        if (
          remote &&
          ((!localHasData && remoteHasData) || remoteTs > localTs)
        ) {
          store.applyRemoteState(remote);
          setStatus(`Sincronizado desde la nube · ${formatClock()}`);
        } else if (
          (localHasData || localTs > 0) &&
          (!remote || localTs > remoteTs)
        ) {
          await pushToCloud(local);
        } else {
          setStatus(`Sincronizado · ${formatClock()}`);
        }

        lastPullAt = Date.now();
        refreshPanelUI(null);
        return true;
      } catch {
        setStatus("Sin conexión · guardado localmente.");
        return false;
      } finally {
        isSyncing = false;
      }
    };

    const schedulePush = () => {
      if (!getSavedKey()) return;
      if (pushTimer !== null) window.clearTimeout(pushTimer);
      pushTimer = window.setTimeout(() => {
        pushTimer = null;
        pushToCloud(store.getState()).catch(() => {
          setStatus("Sin conexión · pendiente de sincronizar.");
        });
      }, 600);
    };

    store.onLocalChange(() => {
      schedulePush();
    });

    window.addEventListener("pagehide", () => {
      if (pushTimer !== null && getSavedKey()) {
        window.clearTimeout(pushTimer);
        pushTimer = null;
        pushToCloud(store.getState(), { keepalive: true }).catch(() => {});
      }
    });

    document.addEventListener("visibilitychange", () => {
      if (
        document.visibilityState === "visible" &&
        getSavedKey() &&
        Date.now() - lastPullAt >= 15000
      ) {
        syncWithCloud({ interactive: false });
      }
    });

    window.addEventListener("storage", (event) => {
      if (event.key === SYNC_KEY_STORAGE || event.key === null) {
        refreshPanelUI(null);
        if (getSavedKey()) syncWithCloud({ interactive: false });
      }
    });

    if (form && keyInput) {
      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const candidate = keyInput.value.trim();
        if (!candidate) {
          setStatus("Ingresa tu clave personal para conectar.");
          keyInput.focus();
          return;
        }
        await syncWithCloud({ interactive: true, keyOverride: candidate });
      });
    }

    if (syncNowBtn) {
      syncNowBtn.addEventListener("click", () => {
        syncWithCloud({ interactive: true });
      });
    }

    if (disconnectBtn) {
      disconnectBtn.addEventListener("click", () => {
        if (pushTimer !== null) {
          window.clearTimeout(pushTimer);
          pushTimer = null;
        }
        setSavedKey("");
        refreshPanelUI("Desconectado · solo local (este navegador).");
        if (keyInput) keyInput.focus();
      });
    }

    refreshPanelUI(getSavedKey() ? "Conectado · comprobando nube…" : "Solo local (este navegador).");
    if (getSavedKey()) {
      syncWithCloud({ interactive: false });
    }
  }

  /* ------------------------------------------------------------------------
     10. Chapter Read Tracking (All 20 Weeks: Footers + Comfort Bar + Sidebar)
     ------------------------------------------------------------------------ */
  function initChapterReadTracking(store) {
    const buttons = Array.from(document.querySelectorAll("button[data-chapter-read]"));
    const summaryEl = document.getElementById("chapter-read-summary");
    if (!buttons.length && !summaryEl) return;

    const getLabelSpan = (btn) =>
      btn.querySelector("span:not(.chapter-check)") || btn;

    const syncChapters = (state) => {
      let readCount = 0;

      for (const btn of buttons) {
        const key = btn.dataset.chapterRead;
        const anchor = btn.dataset.chapterAnchor;
        const isRead = Boolean(key && state.checks[key] === true);
        if (isRead) readCount += 1;

        btn.setAttribute("aria-pressed", String(isRead));
        const labelEl = getLabelSpan(btn);
        if (labelEl) {
          labelEl.textContent = isRead ? "Sección leída" : "Marcar sección leída";
        }

        if (anchor) {
          const escapedAnchor =
            typeof CSS !== "undefined" && typeof CSS.escape === "function"
              ? CSS.escape(anchor)
              : anchor.replace(/[^A-Za-z0-9_-]/g, "");
          const tocLink = document.querySelector(`.sidebar nav a[href="#${escapedAnchor}"]`);
          if (tocLink) {
            tocLink.classList.toggle("is-read", isRead);
          }
        }
      }

      if (summaryEl && buttons.length > 0) {
        const total = buttons.length;
        summaryEl.textContent = `${readCount} de ${total} secciones leídas`;
      }
    };

    for (const btn of buttons) {
      btn.addEventListener("click", () => {
        const key = btn.dataset.chapterRead;
        if (!key) return;
        const next = store.getState().checks[key] !== true;
        store.setCheck(key, next);
      });
    }

    store.subscribe(syncChapters);
    syncChapters(store.getState());
  }

  /* ------------------------------------------------------------------------
     11. YouTube Facade Lazy Player (Privacy-Enhanced Embed)
     ------------------------------------------------------------------------ */
  function initYouTubeFacades() {
    const facades = Array.from(document.querySelectorAll(".yt-facade"));
    if (!facades.length) return;

    const YT_ID_RE = /^[A-Za-z0-9_-]{11}$/;

    for (const facade of facades) {
      const trigger = facade.querySelector(".yt-trigger");
      if (!trigger) continue;

      trigger.addEventListener("click", () => {
        const id = (facade.dataset.ytId || "").trim();
        if (!YT_ID_RE.test(id)) return;

        const title = facade.dataset.ytTitle || "Video educativo";
        const embed = document.createElement("div");
        embed.className = "yt-embed";

        const iframe = document.createElement("iframe");
        iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
        iframe.title = title;
        iframe.allow =
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = "strict-origin-when-cross-origin";

        embed.appendChild(iframe);
        trigger.replaceWith(embed);
        iframe.tabIndex = -1;
        iframe.focus();
      });
    }
  }

  /* ------------------------------------------------------------------------
     12. Glossary Table / Flashcards Mode (All 20 Weeks: fc-w01-..fc-w20-)
     ------------------------------------------------------------------------ */
  function initGlossaryFlashcards(store) {
    const deck = document.querySelector("[data-flashcards]");
    if (!deck) return;

    const section = deck.closest("section") || document;
    const modeButtons = Array.from(section.querySelectorAll("[data-glossary-mode]"));
    const tableWrap = section.querySelector("[data-glossary-table]");
    const flipBtn = deck.querySelector("[data-flashcard-flip]");
    const prevBtn = deck.querySelector("[data-fc-prev]");
    const nextBtn = deck.querySelector("[data-fc-next]");
    const counterEl = deck.querySelector("[data-fc-counter]");
    const knownCheckbox = deck.querySelector("[data-fc-known]");

    // Parse card data from embedded JSON script, falling back to table rows
    const loadCards = () => {
      const dataScript = deck.querySelector("script[data-flashcards-data]");
      if (dataScript) {
        try {
          const parsed = JSON.parse(dataScript.textContent || "[]");
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed
              .map((entry) => ({
                term: String(entry?.term ?? entry?.termino ?? "").trim(),
                definition: String(entry?.definition ?? entry?.definicion ?? "").trim(),
              }))
              .filter((entry) => entry.term && entry.definition);
          }
        } catch {
          // Fall through to table parsing
        }
      }

      if (tableWrap) {
        const rows = Array.from(tableWrap.querySelectorAll("tbody tr"));
        return rows
          .map((row) => {
            const term = row.querySelector("th")?.textContent?.trim() || "";
            const definition = row.querySelector("td")?.textContent?.trim() || "";
            return { term, definition };
          })
          .filter((entry) => entry.term && entry.definition);
      }

      return [];
    };

    const cards = loadCards();
    if (!cards.length) return;

    // Switch between table view and flashcards view
    const setGlossaryMode = (mode) => {
      const showCards = mode === "cards";
      for (const other of modeButtons) {
        other.setAttribute("aria-pressed", String(other.dataset.glossaryMode === mode));
      }
      if (tableWrap) tableWrap.hidden = showCards;
      deck.hidden = !showCards;
    };

    for (const btn of modeButtons) {
      btn.addEventListener("click", () => {
        setGlossaryMode(btn.dataset.glossaryMode === "cards" ? "cards" : "table");
      });
    }

    const revealGlossaryHash = () => {
      if (window.location.hash.startsWith("#glosario-")) {
        setGlossaryMode("table");
      }
    };
    revealGlossaryHash();
    window.addEventListener("hashchange", revealGlossaryHash);

    if (!flipBtn) return;

    // Ensure clean front/back DOM elements exist inside flipBtn
    let frontEl = flipBtn.querySelector(".flashcard-front");
    let backEl = flipBtn.querySelector(".flashcard-back");
    if (!frontEl) {
      frontEl = document.createElement("span");
      frontEl.className = "flashcard-front";
      flipBtn.appendChild(frontEl);
    }
    if (!backEl) {
      backEl = document.createElement("span");
      backEl.className = "flashcard-back";
      flipBtn.appendChild(backEl);
    }

    const ensureTextSlot = (container, attr, hintText) => {
      let slot = container.querySelector(`[${attr}]`);
      if (!slot) {
        const existingHint = container.querySelector(".flashcard-hint");
        slot = document.createElement("span");
        slot.setAttribute(attr, "");
        if (existingHint) {
          container.insertBefore(slot, existingHint);
        } else {
          container.textContent = "";
          container.appendChild(slot);
          const hint = document.createElement("span");
          hint.className = "flashcard-hint";
          hint.textContent = hintText;
          container.appendChild(hint);
        }
      }
      return slot;
    };

    const termSlot = ensureTextSlot(
      frontEl,
      "data-fc-term",
      "Toca o presiona Enter para ver la definición"
    );
    const defSlot = ensureTextSlot(backEl, "data-fc-def", "Toca para volver al término");

    let masteredBadge = flipBtn.querySelector(".flashcard-mastered-badge");
    if (!masteredBadge) {
      masteredBadge = document.createElement("span");
      masteredBadge.className = "flashcard-mastered-badge";
      masteredBadge.textContent = "Dominado";
      masteredBadge.hidden = true;
      flipBtn.appendChild(masteredBadge);
    }

    let currentIndex = 0;
    let isFlipped = false;

    const rawWeek = (document.body?.dataset?.week || "01").trim();
    const paddedWeek = /^\d+$/.test(rawWeek) ? pad2(Number(rawWeek)) : rawWeek;
    const fcPrefix = deck.dataset.fcPrefix || `fc-w${paddedWeek}-`;
    const getCardKey = (idx) => `${fcPrefix}${idx}`;

    const renderCard = (state = store.getState()) => {
      const card = cards[currentIndex];
      const key = getCardKey(currentIndex);
      const isKnown = state.checks[key] === true;

      termSlot.textContent = card.term;
      defSlot.textContent = card.definition;

      flipBtn.setAttribute("aria-pressed", String(isFlipped));
      flipBtn.classList.toggle("is-known", isKnown);
      masteredBadge.hidden = !isKnown;

      if (knownCheckbox instanceof HTMLInputElement) {
        knownCheckbox.checked = isKnown;
      }

      if (counterEl) {
        let masteredCount = 0;
        for (let i = 0; i < cards.length; i += 1) {
          if (state.checks[getCardKey(i)] === true) masteredCount += 1;
        }
        counterEl.textContent = `${currentIndex + 1} de ${cards.length} · ${masteredCount} dominados`;
      }
    };

    flipBtn.addEventListener("click", () => {
      isFlipped = !isFlipped;
      renderCard();
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        currentIndex = (currentIndex - 1 + cards.length) % cards.length;
        isFlipped = false;
        renderCard();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        currentIndex = (currentIndex + 1) % cards.length;
        isFlipped = false;
        renderCard();
      });
    }

    if (knownCheckbox instanceof HTMLInputElement) {
      knownCheckbox.addEventListener("change", () => {
        store.setCheck(getCardKey(currentIndex), knownCheckbox.checked);
      });
    }

    store.subscribe(renderCard);
    renderCard(store.getState());
  }

  /* ------------------------------------------------------------------------
     13. Copy Tutor Prompt Button (+ Auto-fill Pending Quiz Questions)
     ------------------------------------------------------------------------ */
  function initCopyPromptButtons(store) {
    for (const button of document.querySelectorAll(".copy-prompt-btn[data-copy-target]")) {
      const defaultLabel = button.textContent.trim();
      let resetTimer = null;

      button.addEventListener("click", async () => {
        const targetId = button.dataset.copyTarget;
        const source = targetId ? document.getElementById(targetId) : null;
        if (!source) return;

        const container = button.closest(".tutor-box") || button.parentElement;
        const liveStatus = container?.querySelector(".copy-status");
        let text = source.textContent.trim();
        let statusMsg = "Prompt copiado al portapapeles.";

        if (text.includes("[tus dudas]") && store) {
          const quizInputs = Array.from(
            document.querySelectorAll('.quiz-item input[type="checkbox"][data-check-key]')
          );
          if (quizInputs.length > 0) {
            const checks = store.getState().checks || {};
            const pendingNums = [];
            let checkedCount = 0;
            quizInputs.forEach((input, idx) => {
              const key = input.dataset.checkKey;
              if (key && checks[key] === true) {
                checkedCount += 1;
              } else {
                pendingNums.push(idx + 1);
              }
            });

            if (checkedCount > 0 && pendingNums.length > 0) {
              const listStr = pendingNums.join(", ");
              text = text.replace(
                "[tus dudas]",
                `repasar las preguntas ${listStr} de la autoevaluación`
              );
              statusMsg = `Prompt copiado (incluye preguntas pendientes: ${listStr}).`;
            } else if (checkedCount === quizInputs.length) {
              text = text.replace(
                "[tus dudas]",
                "ninguna pendiente en la autoevaluación; pasemos directo a profundizar y al caso aplicado"
              );
              statusMsg = "Prompt copiado (autoevaluación completa).";
            }
          }
        }

        try {
          await copyTextWithFallback(text);
          button.textContent = "Copiado";
          button.classList.add("is-copied");
          if (liveStatus) liveStatus.textContent = statusMsg;

          clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            button.textContent = defaultLabel;
            button.classList.remove("is-copied");
          }, 2200);
        } catch {
          if (liveStatus) {
            liveStatus.textContent =
              "No se pudo copiar automáticamente; selecciona el texto manualmente.";
          }
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     13b. Quiz Review Links & Floating Return Pill
     ------------------------------------------------------------------------ */
  function initQuizReviewReturn() {
    const reviewLinks = Array.from(document.querySelectorAll("[data-quiz-review]"));
    if (!reviewLinks.length) return;

    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "quiz-return-pill";
    pill.hidden = true;
    document.body.appendChild(pill);

    let activeQuizId = "";
    let flashTimer = null;
    let flashedEl = null;

    const clearFlash = () => {
      if (flashTimer !== null) {
        window.clearTimeout(flashTimer);
        flashTimer = null;
      }
      if (flashedEl) {
        flashedEl.classList.remove("is-review-target");
        flashedEl = null;
      }
    };

    for (const link of reviewLinks) {
      link.addEventListener("click", () => {
        const quizId = link.dataset.quizReview || "";
        const quizNum = link.dataset.quizNum || "";
        if (!quizId || !quizNum) return;

        activeQuizId = quizId;
        pill.textContent = `← Volver a Pregunta ${quizNum}`;
        pill.setAttribute("aria-label", `Volver a la pregunta ${quizNum} de la autoevaluación`);
        pill.hidden = false;

        const href = link.getAttribute("href") || "";
        const targetId = href.startsWith("#") ? href.slice(1) : "";
        const targetEl = targetId ? document.getElementById(targetId) : null;
        if (targetEl) {
          clearFlash();
          flashedEl = targetEl;
          targetEl.classList.add("is-review-target");
          flashTimer = window.setTimeout(clearFlash, 2200);
        }
      });
    }

    pill.addEventListener("click", () => {
      if (!activeQuizId) return;
      const details = document.querySelector(`.quiz-item[data-quiz-id="${activeQuizId}"]`);
      pill.hidden = true;
      clearFlash();
      if (!(details instanceof HTMLDetailsElement)) return;
      details.open = true;
      const reducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      try {
        details.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "center",
        });
      } catch {
        details.scrollIntoView();
      }
      const summary = details.querySelector("summary");
      if (summary instanceof HTMLElement) {
        try {
          summary.focus({ preventScroll: true });
        } catch {
          summary.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     14. Sidebar Active Section Tracking (Progressive Enhancement)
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
     15. Built-in Speech Reader (Web Speech API, Semanas 1–4)
     ------------------------------------------------------------------------ */
  function initSpeechReader() {
    const ttsBar = document.querySelector("[data-tts-bar]");
    if (!ttsBar) return;

    const primaryToggleBtn = ttsBar.querySelector("[data-tts-toggle]");
    const toggleButtons = Array.from(document.querySelectorAll("[data-tts-toggle]"));
    const stopButtons = Array.from(document.querySelectorAll("[data-tts-stop]"));
    const rateButtons = Array.from(document.querySelectorAll("[data-tts-rate]"));
    const statusBar = document.querySelector("[data-tts-status-bar]");
    const statusText = document.querySelector("[data-tts-status]");
    const announceEl = document.querySelector("[data-tts-announce]");
    const prevBtn = document.querySelector("[data-tts-prev]");
    const nextBtn = document.querySelector("[data-tts-next]");
    const sectionButtons = Array.from(document.querySelectorAll("[data-tts-section]"));
    const article = document.querySelector("article.reading");

    const supported =
      typeof window.speechSynthesis === "object" &&
      window.speechSynthesis !== null &&
      typeof window.SpeechSynthesisUtterance === "function";

    if (!supported || !article || !primaryToggleBtn) {
      ttsBar.hidden = true;
      if (statusBar) statusBar.hidden = true;
      for (const btn of sectionButtons) btn.hidden = true;
      return;
    }

    const synth = window.speechSynthesis;
    const RATES = [1, 1.25, 1.5, 0.85];
    const RATE_STORAGE_KEY = "cuaderno-tts-rate";
    const SKIP_SELECTOR = [
      "[data-tts-skip='true']",
      "[hidden]",
      "details:not([open])",
      "table",
      "pre",
      "nav",
      "button",
      ".interactive-lab",
      ".chapter-footer",
      ".yt-grid",
      ".yt-facade",
      ".view-switch",
      ".flashcard-deck",
      ".study-source",
    ].join(", ");

    let rateIndex = 0;
    try {
      const savedRate = Number(window.localStorage.getItem(RATE_STORAGE_KEY));
      const idx = RATES.indexOf(savedRate);
      if (idx >= 0) rateIndex = idx;
    } catch {
      // Storage unavailable
    }

    let selectedVoice = null;
    let queue = [];
    let currentIndex = 0;
    let isPlaying = false;
    let isPaused = false;
    let activeScopeId = null;
    let activeElement = null;
    let currentUtterance = null;
    let sessionId = 0;

    const announce = (msg) => {
      if (!announceEl || !msg) return;
      announceEl.textContent = "";
      window.setTimeout(() => {
        announceEl.textContent = msg;
      }, 20);
    };

    const formatRate = (rate) => `${String(rate).replace(".", ",")}×`;

    const syncRateButton = () => {
      if (!rateButtons.length) return;
      const rate = RATES[rateIndex];
      const text = formatRate(rate);
      for (const btn of rateButtons) {
        btn.textContent = text;
        btn.setAttribute("aria-label", `Velocidad de lectura: ${text}`);
      }
    };

    const pickSpanishVoice = () => {
      let voices = [];
      try {
        voices = synth.getVoices() || [];
      } catch {
        voices = [];
      }
      if (!voices.length) return;
      const score = (voice) => {
        const lang = (voice.lang || "").toLowerCase();
        if (!lang.startsWith("es")) return -1;
        const name = (voice.name || "").toLowerCase();
        const isNatural = /natural|neural|online|google/.test(name);
        let pts = 30;
        if (lang === "es-cl") pts += 40;
        else if (lang === "es-419" || lang === "es-mx" || lang === "es-us") pts += 25;
        else if (lang === "es-es") pts += 20;
        else pts += 10;
        if (isNatural) pts += 50;
        return pts;
      };
      let best = null;
      let bestScore = -1;
      for (const voice of voices) {
        const pts = score(voice);
        if (pts > bestScore) {
          bestScore = pts;
          best = voice;
        }
      }
      if (best) selectedVoice = best;
    };

    pickSpanishVoice();
    if (typeof synth.addEventListener === "function") {
      synth.addEventListener("voiceschanged", pickSpanishVoice);
    } else if ("onvoiceschanged" in synth) {
      synth.onvoiceschanged = pickSpanishVoice;
    }

    const cleanSpeechText = (raw) =>
      String(raw || "")
        .replace(/https?:\/\/\S+/gi, "")
        .replace(/\s+/g, " ")
        .trim();

    const extractVisibleText = (el) => {
      if (!el.querySelector("details:not([open]), [data-tts-skip='true'], [hidden], button, nav")) {
        return cleanSpeechText(el.textContent);
      }
      const clone = el.cloneNode(true);
      for (const hiddenDetails of clone.querySelectorAll("details:not([open])")) {
        for (const child of Array.from(hiddenDetails.children)) {
          if (child.tagName !== "SUMMARY") child.remove();
        }
      }
      for (const skipped of clone.querySelectorAll("[data-tts-skip='true'], [hidden], button, nav")) {
        skipped.remove();
      }
      return cleanSpeechText(clone.textContent);
    };

    const splitIntoChunks = (text, maxLen = 155) => {
      if (text.length <= maxLen) return [text];
      const sentences = text.split(/(?<=[.!?…;:])\s+/).filter(Boolean);
      const chunks = [];
      let buffer = "";
      for (const sentence of sentences) {
        if (sentence.length > maxLen) {
          if (buffer) {
            chunks.push(buffer);
            buffer = "";
          }
          const words = sentence.split(/\s+/);
          let line = "";
          for (const word of words) {
            const candidate = line ? `${line} ${word}` : word;
            if (candidate.length > maxLen && line) {
              chunks.push(line);
              line = word;
            } else {
              line = candidate;
            }
          }
          if (line) chunks.push(line);
          continue;
        }
        const candidate = buffer ? `${buffer} ${sentence}` : sentence;
        if (candidate.length > maxLen && buffer) {
          chunks.push(buffer);
          buffer = sentence;
        } else {
          buffer = candidate;
        }
      }
      if (buffer) chunks.push(buffer);
      return chunks;
    };

    const collectSections = (scopeSection) => {
      if (scopeSection) return [scopeSection];
      return Array.from(
        article.querySelectorAll("section.study-chapter.concept, section#esquema, section#caso, section.takeaway")
      ).filter((section) => !section.closest("[data-tts-skip='true']") && section.dataset.ttsSkip !== "true");
    };

    const pushItemChunks = (items, text, element, sectionId, sectionTitle) => {
      if (!text || text.length < 2) return;
      for (const chunk of splitIntoChunks(text)) {
        items.push({ text: chunk, element, sectionId, sectionTitle });
      }
    };

    const buildQueue = (scopeSection = null) => {
      const items = [];
      const sections = collectSections(scopeSection);
      for (const section of sections) {
        const headingEl = section.querySelector(":scope > h2");
        const sectionTitle = cleanSpeechText(headingEl?.textContent || section.id || "Lectura");
        const isExplicitGlossary = Boolean(scopeSection && section.querySelector("[data-flashcards]"));
        const nodes = section.querySelectorAll("h2, h3, h4, p, li, dt, dd, figcaption, .viz-card, .viz-lane, .viz-outside");
        for (const el of nodes) {
          if (el.closest(SKIP_SELECTOR)) continue;
          if (el.tagName === "P" && el.closest("li, .viz-card, .viz-lane")) continue;
          if (el.matches(".viz-card, .viz-lane")) {
            const strongText = cleanSpeechText(el.querySelector("strong")?.textContent);
            const rest = cleanSpeechText(el.querySelector("span")?.textContent);
            const combined = strongText && rest ? `${strongText}: ${rest}` : extractVisibleText(el);
            pushItemChunks(items, combined, el, section.id || "", sectionTitle);
            continue;
          }
          pushItemChunks(items, extractVisibleText(el), el, section.id || "", sectionTitle);
        }
        if (isExplicitGlossary) {
          const rows = section.querySelectorAll("table tbody tr");
          for (const row of rows) {
            const term = cleanSpeechText(row.querySelector("th")?.textContent);
            const def = Array.from(row.querySelectorAll("td"))
              .map((td) => cleanSpeechText(td.textContent))
              .filter(Boolean)
              .join(". ");
            const line = term && def ? `${term}: ${def}` : term || def;
            pushItemChunks(items, line, row, section.id || "", sectionTitle);
          }
        }
      }
      return items;
    };

    const clearHighlight = () => {
      if (activeElement) {
        activeElement.classList.remove("is-tts-reading");
        activeElement = null;
      }
    };

    const highlightElement = (el) => {
      if (activeElement === el) return;
      clearHighlight();
      if (!el) return;
      activeElement = el;
      activeElement.classList.add("is-tts-reading");
      const reducedMotion =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      try {
        activeElement.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "center",
        });
      } catch {
        activeElement.scrollIntoView();
      }
    };

    const syncUI = (customMessage = null) => {
      const state = isPlaying ? "playing" : isPaused ? "paused" : "idle";
      const labelText = isPlaying ? "Pausar" : isPaused ? "Continuar" : "Escuchar";
      const ariaLabel = isPlaying
        ? "Pausar lectura en voz alta"
        : isPaused
          ? "Continuar lectura en voz alta"
          : "Escuchar lectura en voz alta";

      for (const btn of toggleButtons) {
        btn.dataset.ttsState = state;
        const label = btn.querySelector("[data-tts-label]");
        if (label) label.textContent = labelText;
        btn.setAttribute("aria-label", ariaLabel);
      }

      for (const btn of stopButtons) {
        btn.hidden = !isPlaying && !isPaused;
      }

      const currentItem = queue[currentIndex] || null;
      const activeSectionId = isPlaying || isPaused ? (currentItem?.sectionId || activeScopeId) : null;

      for (const btn of sectionButtons) {
        const isActiveSection = Boolean(activeSectionId && btn.dataset.ttsSection === activeSectionId && isPlaying);
        btn.dataset.ttsState = isActiveSection ? "playing" : "idle";
        const textSpan = btn.querySelector("span:last-child");
        if (textSpan) {
          textSpan.textContent = isActiveSection ? "Pausar sección" : "Escuchar sección";
        }
      }

      if (statusBar && statusText) {
        const visible = isPlaying || isPaused || Boolean(customMessage);
        statusBar.hidden = !visible;
        if (customMessage) {
          statusText.textContent = customMessage;
        } else if (currentItem) {
          const prefix = isPlaying ? "Leyendo" : "En pausa";
          const voiceTag = selectedVoice ? ` · ${selectedVoice.lang}` : "";
          statusText.textContent = `${prefix} (${currentIndex + 1}/${queue.length}): ${currentItem.sectionTitle}${voiceTag}`;
        }
      }

      if (prevBtn) prevBtn.disabled = !queue.length || currentIndex <= 0;
      if (nextBtn) nextBtn.disabled = !queue.length || currentIndex >= queue.length - 1;
    };

    const stopPlayback = (message = null, shouldAnnounce = false) => {
      sessionId += 1;
      currentUtterance = null;
      try {
        synth.cancel();
      } catch {
        // Ignore cancel errors
      }
      isPlaying = false;
      isPaused = false;
      activeScopeId = null;
      queue = [];
      currentIndex = 0;
      clearHighlight();
      syncUI(message);
      if (shouldAnnounce && message) announce(message);
    };

    const pausePlayback = () => {
      if (!isPlaying) return;
      sessionId += 1;
      currentUtterance = null;
      try {
        synth.cancel();
      } catch {
        // Ignore cancel errors
      }
      isPlaying = false;
      isPaused = true;
      syncUI();
      announce("Lectura en pausa.");
    };

    const speakFromCurrent = () => {
      if (!queue.length || currentIndex >= queue.length) {
        stopPlayback("Lectura finalizada.", true);
        return;
      }
      const mySession = ++sessionId;
      currentUtterance = null;
      try {
        synth.cancel();
      } catch {
        // Ignore cancel errors
      }

      const item = queue[currentIndex];
      isPlaying = true;
      isPaused = false;
      highlightElement(item.element);
      syncUI();

      const utterance = new window.SpeechSynthesisUtterance(item.text);
      currentUtterance = utterance;
      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang || "es-CL";
      } else {
        utterance.lang = "es-CL";
      }
      utterance.rate = RATES[rateIndex];

      utterance.onend = () => {
        if (mySession !== sessionId || !isPlaying) return;
        currentUtterance = null;
        currentIndex += 1;
        if (currentIndex < queue.length) {
          speakFromCurrent();
        } else {
          stopPlayback("Lectura finalizada.", true);
        }
      };

      utterance.onerror = (event) => {
        if (mySession !== sessionId) return;
        currentUtterance = null;
        const code = event?.error || "";
        if (code === "canceled" || code === "interrupted") {
          isPlaying = false;
          isPaused = true;
          syncUI();
          announce("Lectura interrumpida.");
          return;
        }
        stopPlayback("No se pudo reproducir el audio en este navegador.", true);
      };

      try {
        synth.speak(utterance);
      } catch {
        stopPlayback("No se pudo iniciar la lectura en voz alta.", true);
      }
    };

    const startScope = (sectionId = null) => {
      const scopeEl = sectionId ? document.getElementById(sectionId) : null;
      const items = buildQueue(scopeEl);
      if (!items.length) {
        stopPlayback("No hay texto narrable en esta sección.", true);
        return;
      }
      queue = items;
      currentIndex = 0;
      activeScopeId = sectionId;
      announce(`Iniciando lectura en voz alta: ${items[0].sectionTitle}.`);
      speakFromCurrent();
    };

    const jumpElement = (direction) => {
      if (!queue.length) return;
      const currentEl = queue[currentIndex]?.element;
      let target = currentIndex + direction;
      while (target >= 0 && target < queue.length && queue[target].element === currentEl) {
        target += direction;
      }
      if (direction < 0 && target >= 0) {
        const prevEl = queue[target].element;
        while (target > 0 && queue[target - 1].element === prevEl) {
          target -= 1;
        }
      }
      target = Math.max(0, Math.min(queue.length - 1, target));
      currentIndex = target;
      if (isPlaying) {
        speakFromCurrent();
      } else {
        highlightElement(queue[currentIndex].element);
        syncUI();
      }
    };

    for (const btn of toggleButtons) {
      btn.addEventListener("click", () => {
        if (isPlaying) {
          pausePlayback();
        } else if (isPaused && queue.length) {
          announce("Reanudando lectura.");
          speakFromCurrent();
        } else {
          startScope(null);
        }
      });
    }

    for (const btn of stopButtons) {
      btn.addEventListener("click", () => {
        try {
          primaryToggleBtn.focus({ preventScroll: true });
        } catch {
          primaryToggleBtn.focus();
        }
        stopPlayback(null);
        announce("Lectura detenida.");
      });
    }

    for (const btn of rateButtons) {
      btn.addEventListener("click", () => {
        rateIndex = (rateIndex + 1) % RATES.length;
        try {
          window.localStorage.setItem(RATE_STORAGE_KEY, String(RATES[rateIndex]));
        } catch {
          // Ignore storage error
        }
        syncRateButton();
        if (isPlaying && queue.length) {
          speakFromCurrent();
        }
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => jumpElement(-1));
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => jumpElement(1));
    }

    for (const btn of sectionButtons) {
      btn.addEventListener("click", () => {
        const targetId = btn.dataset.ttsSection;
        if (!targetId) return;
        const currentSectionId = queue[currentIndex]?.sectionId || activeScopeId;
        if (isPlaying && currentSectionId === targetId) {
          pausePlayback();
        } else if (isPaused && currentSectionId === targetId && queue.length) {
          announce("Reanudando sección.");
          speakFromCurrent();
        } else {
          startScope(targetId);
        }
      });
    }

    window.addEventListener("pagehide", () => stopPlayback(null));

    syncRateButton();
    syncUI(null);
  }

  /* ------------------------------------------------------------------------
     16. PWA Service Worker Registration (Offline Support & App Install)
     ------------------------------------------------------------------------ */
  function initServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    const isSecureOrigin =
      window.location.protocol === "https:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    if (!isSecureOrigin) return;

    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap & Modular Labs Bridge
     ------------------------------------------------------------------------ */
  const progressStore = createProgressStore();

  window.__CUADERNO__ = Object.freeze({
    store: progressStore,
    copyTextWithFallback,
    syncRangeProgress,
    isPlainObject,
  });

  initScrollProgressFallback();
  initThemeToggle();
  initReadingPrefs();
  initResponsiveNavbar();
  initDialogAndInvokerFallbacks();
  initAccordionSync();
  initGlobalSearch();
  initStudyProgress(progressStore);
  initCloudSync(progressStore);
  initChapterReadTracking(progressStore);
  initYouTubeFacades();
  initGlossaryFlashcards(progressStore);
  initCopyPromptButtons(progressStore);
  initQuizReviewReturn();
  initSidebarActiveTracking();
  initSpeechReader();
  initServiceWorker();

  // Modo juego (XP, niveles, insignias, racha): módulo aparte que usa el bridge
  const juegoScript = document.createElement("script");
  juegoScript.src = "juego.js";
  juegoScript.async = true;
  document.head.append(juegoScript);
})();
