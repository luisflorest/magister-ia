/* ==========================================================================
   Modo juego · Cuaderno Magíster IA (prototipo)
   Puntos (XP), niveles, insignias, racha semanal y término del día.
   Todo se calcula desde el avance que ya guarda cuaderno.js
   (window.__CUADERNO__.store). Los únicos datos nuevos son claves de fecha
   en `checks` ("d-AAAAMMDD" = día con estudio, "t-AAAAMMDD" = término del
   día respondido), que pasan el saneo actual y se sincronizan con la nube
   sin cambiar /api/progress.
   ========================================================================== */
(() => {
  "use strict";

  const bridge = window.__CUADERNO__;
  if (!bridge || !bridge.store) return;
  const store = bridge.store;

  const PREFS_KEY = "magister-ia:juego:v1";
  const TOTAL_WEEKS = 20;
  const STEPS = ["lectura", "preguntas", "practica", "entregable", "quiz", "evaluador"];
  const BLOCKS = [
    { id: "b1", name: "Fundamentos y gobierno", weeks: [1, 2, 3, 4] },
    { id: "b2", name: "Agentes y evaluación", weeks: [5, 6, 7, 8, 9] },
    { id: "b3", name: "Automatización", weeks: [10, 11, 12, 13] },
    { id: "b4", name: "IA en la empresa", weeks: [14, 15, 16] },
    { id: "b5", name: "Prototipado y proyecto final", weeks: [17, 18, 19, 20] },
  ];
  const XP = {
    step: 50,
    evaluador: 100,
    capitulo: 10,
    pregunta: 15,
    flashcard: 5,
    brecha: 40,
    otro: 10,
    semana: 150,
    bloque: 300,
    dia: 20,
    termino: 15,
    desafio: 100, // desafío semanal cumplido (clave dc-AAAAMMDD del lunes)
    labMax: 40, // por laboratorio: round(mejor % x 0,4)
    repaso: 3, // por repaso espaciado hecho
  };
  const LEVELS = [
    { min: 0, badges: 0, name: "Curioso de la IA" },
    { min: 400, badges: 1, name: "Aprendiz de prompts" },
    { min: 1200, badges: 2, name: "Explorador de modelos" },
    { min: 2500, badges: 3, name: "Constructor de agentes" },
    { min: 4500, badges: 4, name: "Automatizador" },
    { min: 7000, badges: 6, name: "Integrador empresarial" },
    { min: 10000, badges: 8, name: "Estratega de IA" },
    { min: 14000, badges: 10, name: "Arquitecto de agentes" },
  ];
  const GOAL_DEFAULT = 2; // días de estudio por semana si Luis no eligió otra meta (clave mg-N)
  const FREEZE_EVERY = 3; // semanas cumplidas seguidas para ganar un congelamiento
  const FREEZE_MAX = 2;
  const goalDays = (state) => {
    const k = Object.keys(state.checks).find((x) => /^mg-[1-5]$/.test(x) && state.checks[x] === true);
    return k ? +k.slice(3) : GOAL_DEFAULT;
  };
  // Pasos por semana: 5 x XP.step + XP.evaluador, más XP.semana al completarla
  const WEEK_XP = STEPS.reduce((a, st) => a + (st === "evaluador" ? XP.evaluador : XP.step), 0) + XP.semana;
  const WEEK_HOURS = 5; // suma de las duraciones de los pasos 1 a 5 en cuaderno.js (1 h + 45 min + 1,5 h + 1,25 h + 30 min)
  // Hitos del mapa: semana -> nombre del examen (programa.md, sección Exámenes)
  const EXAMS = { 4: "Examen del bloque 1", 9: "Examen del bloque 2", 13: "Examen del bloque 3", 16: "Examen del bloque 4", 20: "Examen final" };

  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d) => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
  const todayKey = () => dayKey(new Date());

  /* ---------------- Preferencias (solo en este dispositivo) ---------------- */
  const loadPrefs = () => {
    try {
      return JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") || {};
    } catch {
      return {};
    }
  };
  const savePrefs = (prefs) => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      /* sin espacio: se ignora */
    }
  };
  let prefs = loadPrefs();
  const isOn = () => prefs.off !== true;
  window.__JUEGO__ = { isOn }; // repaso.js lo lee en vez de duplicar la preferencia (__CUADERNO__ está congelado)

  /* ---------------- Cálculo de puntos, insignias y racha ---------------- */
  // Mejor puntaje por laboratorio: clave "ls-NN-<lab>-<pct>"; si hay varias, vale la mayor
  const LAB_KEY = /^ls-(\d\d)-([a-z0-9-]+)-(\d{1,3})$/;
  function labBest(state) {
    const best = {};
    for (const key of Object.keys(state.checks)) {
      const m = LAB_KEY.exec(key);
      if (!m) continue;
      const id = `${m[1]}-${m[2]}`;
      best[id] = Math.max(best[id] || 0, Math.min(100, +m[3]));
    }
    return best;
  }

  // Repaso espaciado (repaso.js): "rp-WWQQ-..-..-..-..-<repasos>-<fallos>"; por pregunta vale el estado con más repasos
  const RP_KEY = /^rp-(\d\d\d\d)-\d+-\d+-\d+-\d+-(\d+)-\d+$/;
  function repasos(state) {
    const best = {};
    for (const key of Object.keys(state.checks)) {
      const m = RP_KEY.exec(key);
      if (m) best[m[1]] = Math.max(best[m[1]] || 0, +m[2]);
    }
    return Object.values(best).reduce((a, b) => a + b, 0);
  }

  function weekDone(state, w) {
    const obj = state.weeks[pad2(w)];
    return Boolean(obj) && STEPS.every((s) => obj[s] === true);
  }

  function studyDays(state) {
    return Object.keys(state.checks)
      .filter((k) => /^d-\d{8}$/.test(k))
      .map((k) => k.slice(2))
      .sort();
  }

  function mondayOf(yyyymmdd) {
    const d = new Date(+yyyymmdd.slice(0, 4), +yyyymmdd.slice(4, 6) - 1, +yyyymmdd.slice(6, 8));
    const shift = (d.getDay() + 6) % 7;
    d.setDate(d.getDate() - shift);
    return dayKey(d);
  }

  // Recorre las semanas en orden. Cumplir la meta suma 1 a la racha y cada FREEZE_EVERY
  // seguidas regala un congelamiento (tope FREEZE_MAX); fallar una semana gasta uno en vez
  // de cortar la racha. Todo se deriva del historial: no hay nada que sincronizar.
  function streakInfo(state) {
    const goal = goalDays(state);
    const perWeek = new Map();
    for (const day of studyDays(state)) {
      const m = mondayOf(day);
      perWeek.set(m, (perWeek.get(m) || 0) + 1);
    }
    const thisMonday = mondayOf(todayKey());
    const daysThisWeek = perWeek.get(thisMonday) || 0;
    let streak = 0;
    let best = 0;
    let bank = 0;
    const first = [...perWeek.keys()].sort()[0];
    if (first) {
      const cursor = new Date(+first.slice(0, 4), +first.slice(4, 6) - 1, +first.slice(6, 8));
      for (let guard = 0; guard < 600; guard += 1) {
        const m = dayKey(cursor);
        const current = m >= thisMonday;
        const days = perWeek.get(m) || 0;
        // semanas ya cerradas se juzgan con min(meta, base): subir la meta no reescribe el pasado
        if (days >= (current ? goal : Math.min(goal, GOAL_DEFAULT))) {
          streak += 1;
          if (streak % FREEZE_EVERY === 0) bank = Math.min(FREEZE_MAX, bank + 1);
          best = Math.max(best, streak);
        } else if (!current) {
          if (streak > 0 && bank > 0) bank -= 1;
          else streak = 0;
        }
        if (current) break;
        cursor.setDate(cursor.getDate() + 7);
      }
    }
    return { daysThisWeek, streak, best, goal, freezes: bank, totalDays: studyDays(state).length };
  }

  // Un desafío por semana (rota entre 3). El progreso sale del historial; al cumplirlo se
  // guarda dc-<lunes> para cobrar el XP una sola vez y que sincronice entre dispositivos.
  function challengeInfo(state) {
    const monday = mondayOf(todayKey());
    const start = new Date(+monday.slice(0, 4), +monday.slice(4, 6) - 1, +monday.slice(6, 8));
    const days = new Set();
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      days.add(dayKey(d));
    }
    const e0 = Math.floor(Date.UTC(start.getFullYear(), start.getMonth(), start.getDate()) / 864e5);
    const idx = Math.floor(e0 / 7) % 3;
    const keys = Object.keys(state.checks);
    const goal = goalDays(state);
    let text;
    let target;
    let progress;
    if (idx === 0) {
      target = Math.min(5, goal + 1);
      text = `Estudia ${target} días esta semana`;
      progress = keys.filter((k) => /^d-\d{8}$/.test(k) && days.has(k.slice(2))).length;
    } else if (idx === 1) {
      target = 3;
      text = "Responde el término del día 3 veces esta semana";
      progress = keys.filter((k) => /^t-\d{8}$/.test(k) && days.has(k.slice(2))).length;
    } else {
      target = 10;
      text = "Repasa 10 preguntas distintas esta semana";
      const seen = new Set();
      for (const k of keys) {
        const m = /^rp-(\d{4})-\d+-(\d+)-/.exec(k);
        if (m && +m[2] >= e0 && +m[2] <= e0 + 6) seen.add(m[1]);
      }
      progress = seen.size;
    }
    const key = `dc-${monday}`;
    return { key, text, target, progress, done: state.checks[key] === true || progress >= target, saved: state.checks[key] === true };
  }

  function compute(state) {
    let xp = 0;
    let weeksDone = 0;
    let bestQuiz = 0;
    let fullReadWeeks = 0;
    let evaluadorCount = 0;

    for (let w = 1; w <= TOTAL_WEEKS; w += 1) {
      const obj = state.weeks[pad2(w)] || {};
      for (const s of STEPS) {
        if (obj[s] === true) xp += s === "evaluador" ? XP.evaluador : XP.step;
      }
      if (obj.evaluador === true) evaluadorCount += 1;
      if (weekDone(state, w)) {
        weeksDone += 1;
        xp += XP.semana;
      }
    }

    const quizPerWeek = {};
    const readPerWeek = {};
    let flashcards = 0;
    let gaps = 0;
    for (const key of Object.keys(state.checks)) {
      let m;
      if ((m = /^w(\d\d)-q\d+$/.exec(key))) {
        xp += XP.pregunta;
        quizPerWeek[m[1]] = (quizPerWeek[m[1]] || 0) + 1;
      } else if ((m = /^w(\d\d)-capitulo-/.exec(key))) {
        xp += XP.capitulo;
        readPerWeek[m[1]] = (readPerWeek[m[1]] || 0) + 1;
      } else if (key.startsWith("fc-")) {
        xp += XP.flashcard;
        flashcards += 1;
      } else if (/^gap-\d\d$/.test(key)) {
        xp += XP.brecha;
        gaps += 1;
      } else if (/^d-\d{8}$/.test(key)) {
        xp += XP.dia;
      } else if (/^t-\d{8}$/.test(key)) {
        xp += XP.termino;
      } else if (/^dc-\d{8}$/.test(key)) {
        xp += XP.desafio;
      } else if (/^mg-[1-5]$/.test(key)) {
        /* meta semanal elegida: no da XP */
      } else if (LAB_KEY.test(key) || RP_KEY.test(key)) {
        /* se puntúan aparte, solo el mejor por laboratorio y por pregunta */
      } else {
        xp += XP.otro;
      }
    }
    const labPcts = Object.values(labBest(state));
    for (const p of labPcts) xp += Math.round((p * XP.labMax) / 100);
    const reviews = repasos(state);
    xp += reviews * XP.repaso;
    for (const n of Object.values(quizPerWeek)) bestQuiz = Math.max(bestQuiz, n);
    for (const n of Object.values(readPerWeek)) if (n >= 10) fullReadWeeks += 1;

    const blocksDone = BLOCKS.filter((b) => b.weeks.every((w) => weekDone(state, w)));
    xp += blocksDone.length * XP.bloque;

    const streak = streakInfo(state);
    const terms = Object.keys(state.checks).filter((k) => /^t-\d{8}$/.test(k)).length;
    const anyActivity = Object.keys(state.weeks).length > 0 || Object.keys(state.checks).length > 0;

    const badges = [
      { id: "inicio", icon: "🚀", name: "Primer paso", hint: "Marca cualquier avance", ok: anyActivity },
      { id: "semana", icon: "📘", name: "Semana lograda", hint: "Completa los 6 hitos de una semana", ok: weeksDone >= 1 },
      { id: "lector", icon: "📖", name: "Lector de punta a punta", hint: "Marca leídas todas las secciones de una semana", ok: fullReadWeeks >= 1 },
      { id: "sinmirar", icon: "🎯", name: "Sin mirar", hint: "Domina las 10 preguntas de autoevaluación de una semana", ok: bestQuiz >= 10 },
      { id: "nota", icon: "🧑‍⚖️", name: "Aprobado por el evaluador", hint: "Registra tu primera nota del evaluador externo", ok: evaluadorCount >= 1 },
      { id: "memoria", icon: "🧠", name: "Memoria de elefante", hint: "Marca 50 términos del glosario como sabidos", ok: flashcards >= 50 },
      { id: "brechas", icon: "🧩", name: "Cazador de brechas", hint: "Cierra las 11 brechas de la bitácora", ok: gaps >= 11 },
      { id: "labs5", icon: "🧪", name: "Laboratorista", hint: "Logra 80 % o más en 5 laboratorios", ok: labPcts.filter((p) => p >= 80).length >= 5 },
      { id: "labperfecto", icon: "🏅", name: "Pulso perfecto", hint: "Logra 100 % en un laboratorio", ok: labPcts.some((p) => p === 100) },
      { id: "repasador", icon: "🔁", name: "Repasador", hint: "Haz 50 repasos espaciados", ok: reviews >= 50 },
      { id: "racha3", icon: "🔥", name: "Racha de 3 semanas", hint: `Cumple tu meta semanal (${streak.goal} días de estudio), 3 semanas seguidas`, ok: streak.streak >= 3 },
      { id: "terminos", icon: "💡", name: "Siete términos del día", hint: "Responde 7 términos del día", ok: terms >= 7 },
      ...BLOCKS.map((b, i) => ({
        id: b.id,
        major: true,
        short: i === BLOCKS.length - 1 ? "Final" : `B${i + 1}`,
        icon: ["🏛️", "🤖", "⚙️", "🏢", "🎓"][i],
        name: `Bloque ${i + 1}: ${b.name}`,
        hint: `Completa las semanas ${b.weeks[0]} a ${b.weeks[b.weeks.length - 1]}`,
        ok: blocksDone.includes(b),
      })),
    ];

    const earned = badges.filter((b) => b.ok).length;
    let levelIdx = 0;
    LEVELS.forEach((l, i) => {
      if (xp >= l.min && earned >= l.badges) levelIdx = i;
    });
    const level = LEVELS[levelIdx];
    const next = LEVELS[levelIdx + 1] || null;
    const labAvg = labPcts.length ? Math.round(labPcts.reduce((a, b) => a + b, 0) / labPcts.length) : 0;
    const challenge = challengeInfo(state);
    return { xp, levelIdx, level, next, badges, earned, streak, challenge, weeksDone, labCount: labPcts.length, labAvg };
  }

  /* ---------------- Emblemas SVG ---------------- */
  // Los colores salen del nivel (tono HSL), así no hay una imagen por nivel.
  function levelEmblem(idx) {
    const hue = 175 - idx * 17; // verde azulado a violeta
    return `<svg viewBox="0 0 40 40" role="img" aria-hidden="true"><polygon points="20,2 36,11 36,29 20,38 4,29 4,11" fill="hsl(${hue} 55% 38%)" stroke="hsl(${hue} 60% 24%)" stroke-width="2"/><polygon points="20,7 31,13.5 31,26.5 20,33 9,26.5 9,13.5" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1"/><text x="20" y="25" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="inherit">${idx + 1}</text></svg>`;
  }
  function medalEmblem(ok, final) {
    const fill = ok ? (final ? "#c9992b" : "#2f8f83") : "none";
    const line = ok ? (final ? "#8a6612" : "#1d5e56") : "currentColor";
    const star = ok ? "#fff" : "currentColor";
    return `<svg viewBox="0 0 40 40" role="img" aria-hidden="true"><path d="M12 3h6l2 8-5 3zM28 3h-6l-2 8 5 3z" fill="${ok ? "#b3392f" : "none"}" stroke="${ok ? "#7d2019" : "currentColor"}" stroke-width="1.5"/><circle cx="20" cy="25" r="12" fill="${fill}" stroke="${line}" stroke-width="2" ${ok ? "" : 'stroke-dasharray="3 3"'}/><path d="M20 18l2.2 4.5 4.9.7-3.6 3.4.9 4.9-4.4-2.3-4.4 2.3.9-4.9-3.6-3.4 4.9-.7z" fill="${ok ? star : "none"}" stroke="${star}" stroke-width="${ok ? 0 : 1.2}"/></svg>`;
  }

  /* ---------------- Celebraciones (toast + confeti) ---------------- */
  // La región aria-live existe desde el inicio: los lectores de pantalla no anuncian
  // el primer mensaje de una región recién insertada.
  const toastBox = document.createElement("div");
  toastBox.className = "juego-toasts";
  toastBox.setAttribute("role", "status");
  toastBox.setAttribute("aria-live", "polite");
  document.body.append(toastBox);
  function toast(text, big = false) {
    if (!isOn()) return;
    const el = document.createElement("div");
    el.className = big ? "juego-toast is-big" : "juego-toast";
    el.textContent = text;
    toastBox.append(el);
    window.setTimeout(() => el.classList.add("is-out"), big ? 3600 : 1800);
    window.setTimeout(() => el.remove(), big ? 4200 : 2400);
  }

  let confettiPromise = null;
  function loadConfetti() {
    if (window.confetti) return Promise.resolve(window.confetti);
    if (!confettiPromise) {
      confettiPromise = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "vendor/confetti.browser.js";
        s.onload = () => resolve(window.confetti);
        s.onerror = reject;
        document.head.append(s);
      });
    }
    return confettiPromise;
  }
  function celebrate() {
    if (!isOn()) return;
    loadConfetti()
      .then((confetti) =>
        confetti({ particleCount: 120, spread: 75, origin: { y: 0.7 }, disableForReducedMotion: true })
      )
      .catch(() => {});
  }

  /* ---------------- Registro de días de estudio ---------------- */
  store.onLocalChange((state) => {
    const key = `d-${todayKey()}`;
    if (state.checks[key] !== true && (Object.keys(state.checks).some((k) => k !== key) || Object.keys(state.weeks).length > 0)) {
      queueMicrotask(() => store.setCheck(key, true));
    }
  });

  store.onLocalChange((state) => {
    const c = challengeInfo(state);
    if (c.progress >= c.target && !c.saved) queueMicrotask(() => store.setCheck(c.key, true));
  });

  /* ---------------- Puntaje de laboratorios ---------------- */
  // Los labs ya muestran su puntaje en texto ("Puntaje: 3 de 5", "7/8 — ...", "80%"):
  // se lee ese texto en vez de tocar cada lab. shortcut: depende de la redacción
  // visible; si un lab la cambia, hay que sumar el patrón aquí.
  function readLabScore(lab) {
    const own = lab.querySelector("[data-score]")?.textContent || "";
    const txt = `${own}\n${lab.textContent}`;
    let m =
      /Punt(?:aje|uación)[^0-9\n%]{0,30}(\d+)\s*(?:de|\/)\s*(\d+)/i.exec(txt) ||
      /^\s*(\d+)\s*de\s*(\d+)\s*$/m.exec(own) ||
      /(\d+)\/(\d+) —/.exec(txt) ||
      /(\d+) de (\d+) políticas válidas/.exec(txt);
    if (m && +m[2] > 0) return Math.round((100 * +m[1]) / +m[2]);
    m = /Puntaje:\s*(\d+)\s*%/i.exec(txt);
    return m ? +m[1] : null;
  }

  function trackLab(lab) {
    const week = /semana-(\d\d)/.exec(location.pathname)?.[1];
    const sim = (lab.dataset.sim || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 40);
    if (!week || !sim) return;
    let timer = 0;
    let touched = false; // al abrir la página el lab restaura su estado: eso no es un intento nuevo
    for (const ev of ["pointerdown", "keydown", "input", "change"]) lab.addEventListener(ev, () => { touched = true; }, true);
    const check = () => {
      if (!touched) return;
      const pct = readLabScore(lab);
      if (pct === null || pct <= 0 || pct > 100) return;
      const prefix = `ls-${week}-${sim}-`;
      const olds = Object.keys(store.getState().checks).filter((k) => k.startsWith(prefix));
      const best = Math.max(0, ...olds.map((k) => +k.slice(prefix.length)));
      if (pct <= best) return;
      store.setCheck(`${prefix}${pct}`, true);
      for (const k of olds) store.setCheck(k, false);
    };
    new MutationObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(check, 500);
    }).observe(lab, { subtree: true, childList: true, characterData: true });
  }
  document.querySelectorAll(".interactive-lab[data-sim]").forEach(trackLab);

  /* ---------------- Panel en el escritorio de estudio (index) ---------------- */
  const deskCard = document.querySelector(".desk-progress-card");
  let panel = null;
  let stack = null;
  let termCard = null;
  let mapCard = null;
  let calCard = null;

  function buildPanel() {
    panel = document.createElement("section");
    panel.className = "juego-panel";
    panel.setAttribute("aria-labelledby", "juego-title");
    panel.innerHTML = `
      <div class="juego-head">
        <h3 id="juego-title">Tu nivel</h3>
        <button type="button" class="juego-switch" data-juego-switch></button>
      </div>
      <div class="juego-body" data-juego-body>
        <p class="juego-level"><span class="juego-emblem" data-juego-emblem></span><span><strong data-juego-level></strong> <span data-juego-xp></span></span></p>
        <div class="juego-bar" aria-hidden="true"><span data-juego-bar></span></div>
        <p class="juego-next" data-juego-next></p>
        <p class="juego-streak juego-ico juego-ico-racha" data-juego-streak></p>
        <p class="juego-streak juego-goal"><label>Meta semanal <select data-juego-goal aria-label="Días de estudio por semana"><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option></select> días</label> <span class="juego-ico juego-ico-hielo" data-juego-freeze></span></p>
        <p class="juego-streak juego-ico juego-ico-meta" data-juego-challenge></p>
        <p class="juego-streak juego-ico juego-ico-lab" data-juego-labs></p>
        <p class="juego-streak"><label><input type="checkbox" data-juego-sound> Sonidos</label></p>
        <ul class="juego-majors" data-juego-majors aria-label="Insignias mayores: un examen por bloque"></ul>
        <details class="juego-badges-wrap"><summary>Insignias <span data-juego-badges-count></span></summary><ul class="juego-badges" data-juego-badges></ul></details>
      </div>`;
    stack.append(panel);
    panel.querySelector("[data-juego-switch]").addEventListener("click", () => {
      prefs = { ...prefs, off: isOn() };
      savePrefs(prefs);
      render(store.getState());
    });
    panel.querySelector("[data-juego-sound]").addEventListener("change", (e) => {
      window.JuegoSonidos?.setEnabled(e.target.checked);
      window.JuegoSonidos?.play("xp");
    });
    panel.querySelector("[data-juego-goal]").addEventListener("change", (e) => {
      const n = Number(e.target.value);
      for (const k of Object.keys(store.getState().checks)) if (/^mg-[1-5]$/.test(k)) store.setCheck(k, false);
      if (n !== GOAL_DEFAULT) store.setCheck(`mg-${n}`, true);
    });
  }

  function buildMap() {
    mapCard = document.createElement("section");
    mapCard.className = "juego-map";
    mapCard.setAttribute("aria-labelledby", "juego-map-title");
    mapCard.innerHTML = `
      <h3 id="juego-map-title">Mapa del recorrido</h3>
      <p class="juego-map-sum" data-map-sum></p>
      <ol class="juego-map-blocks" data-map-blocks style="--cols: ${BLOCKS.map((b) => `${b.weeks.length}fr`).join(" ")}"></ol>`;
    stack.append(mapCard);
  }

  // Calendario de días estudiados (claves d-AAAAMMDD): últimas 20 semanas, lunes a domingo.
  // Sin librería: los datos son solo "estudió ese día", no hay intensidad que graficar.
  const CAL_WEEKS = 20;
  function buildCal() {
    calCard = document.createElement("section");
    calCard.className = "juego-cal";
    calCard.setAttribute("aria-labelledby", "juego-cal-title");
    calCard.innerHTML = `
      <h3 id="juego-cal-title">Días de estudio</h3>
      <p class="juego-cal-sum" data-cal-sum></p>
      <ol class="juego-cal-grid" data-cal-grid aria-hidden="true"></ol>`;
    stack.append(calCard);
  }

  function renderCal(state, on) {
    if (!calCard) return;
    calCard.hidden = !on;
    if (!on) return;
    const studied = new Set(studyDays(state));
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - 7 * (CAL_WEEKS - 1));
    const cells = [];
    let count = 0;
    for (let i = 0; i < CAL_WEEKS * 7; i += 1) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const key = dayKey(d);
      const li = document.createElement("li");
      if (d > today) li.className = "is-future";
      else if (studied.has(key)) {
        li.className = "is-study";
        count += 1;
      }
      if (key === todayKey()) li.classList.add("is-today");
      li.title = `${d.toLocaleDateString("es-CL", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" })}${studied.has(key) ? ": estudiaste" : ""}`;
      cells.push(li);
    }
    calCard.querySelector("[data-cal-grid]").replaceChildren(...cells);
    const info = streakInfo(state);
    calCard.querySelector("[data-cal-sum]").textContent =
      `${count} ${count === 1 ? "día estudiado" : "días estudiados"} en las últimas ${CAL_WEEKS} semanas · ${info.daysThisWeek} ${info.daysThisWeek === 1 ? "día" : "días"} esta semana`;
  }

  function renderMap(state, on) {
    if (!mapCard) return;
    mapCard.hidden = !on;
    if (!on) return;
    let current = 0;
    for (let w = 1; w <= TOTAL_WEEKS; w += 1) {
      if (!weekDone(state, w)) {
        current = w;
        break;
      }
    }
    const done = Array.from({ length: TOTAL_WEEKS }, (_, i) => weekDone(state, i + 1)).filter(Boolean).length;
    mapCard.querySelector("[data-map-sum]").textContent =
      done === TOTAL_WEEKS ? "Recorrido completo. ¡Felicitaciones!" : `${done} de ${TOTAL_WEEKS} semanas completas · Vas en la semana ${current}`;
    mapCard.querySelector("[data-map-blocks]").replaceChildren(
      ...BLOCKS.map((b, i) => {
        const li = document.createElement("li");
        li.className = "juego-map-block";
        const doneInBlock = b.weeks.filter((w) => weekDone(state, w)).length;
        li.classList.toggle("is-complete", doneInBlock === b.weeks.length);
        const nodes = b.weeks
          .map((w, k) => {
            const ok = weekDone(state, w);
            const started = !ok && Object.keys(state.weeks[pad2(w)] || {}).length > 0;
            const cls = ["juego-node", ok ? "is-done" : w === current ? "is-current" : started ? "is-started" : "", EXAMS[w] ? "is-exam" : ""]
              .filter(Boolean)
              .join(" ");
            const status = ok ? "completa" : w === current ? "en curso" : started ? "con avance" : "pendiente";
            const name = EXAMS[w] ? `Semana ${w}, ${EXAMS[w]}, ${status}` : `Semana ${w}, ${status}`;
            const tip = `Semana ${w}${EXAMS[w] ? ` · ${EXAMS[w]}` : ""} · hasta +${WEEK_XP} XP · ~${WEEK_HOURS} h`;
            const note = [EXAMS[w] ? (w === TOTAL_WEEKS ? "Examen final" : "Examen") : "", w === current ? "Estás aquí" : ""].filter(Boolean).join(" · ");
            const lit = k > 0 && weekDone(state, b.weeks[k - 1]) ? " is-lit" : "";
            return `<li class="juego-st${lit}"><a class="${cls}" href="semana-${pad2(w)}.html" aria-label="${name}. ${tip}" title="${tip}"${w === current ? ' aria-current="step"' : ""}><span>${ok ? "✓" : w}</span></a><span class="juego-st-note${w === current ? " is-here" : ""}">${note}</span></li>`;
          })
          .join("");
        li.innerHTML = `<div class="juego-map-head"><p class="juego-map-name"><strong>Bloque ${i + 1}</strong> ${b.name}</p><span class="juego-map-count">${doneInBlock} de ${b.weeks.length}</span></div><div class="juego-map-bar" style="--p: ${Math.round((doneInBlock / b.weeks.length) * 100)}%"></div><ol class="juego-map-nodes">${nodes}</ol>`;
        return li;
      })
    );
  }

  function render(state) {
    if (!panel) return;
    renderMap(state, isOn());
    renderCal(state, isOn());
    const info = compute(state);
    const on = isOn();
    panel.classList.toggle("is-off", !on);
    panel.querySelector("[data-juego-switch]").textContent = on ? "Ocultar" : "Activar";
    panel.querySelector("[data-juego-body]").hidden = !on;
    if (termCard) termCard.hidden = !on;
    document.querySelector(".juego-repaso")?.toggleAttribute("hidden", !on);
    if (!on) return;

    panel.querySelector("[data-juego-level]").textContent = `Nivel ${info.levelIdx + 1} · ${info.level.name}`;
    panel.querySelector("[data-juego-emblem]").innerHTML = levelEmblem(info.levelIdx);
    panel.querySelector("[data-juego-xp]").textContent = `${info.xp.toLocaleString("es-CL")} XP`;
    const span = info.next ? info.next.min - info.level.min : 1;
    const pct = info.next ? Math.min(100, Math.max(0, Math.round(((info.xp - info.level.min) / span) * 100))) : 100;
    panel.querySelector("[data-juego-bar]").style.inlineSize = `${pct}%`;
    const needXp = info.next ? Math.max(0, info.next.min - info.xp) : 0;
    const needBadges = info.next ? Math.max(0, info.next.badges - info.earned) : 0;
    const needs = [needXp && `${needXp.toLocaleString("es-CL")} XP`, needBadges && `${needBadges} ${needBadges === 1 ? "insignia" : "insignias"}`].filter(Boolean);
    panel.querySelector("[data-juego-next]").textContent = info.next
      ? `Para ${info.next.name}: ${needs.length ? `faltan ${needs.join(" y ")}` : "ya cumples los requisitos"}`
      : "Llegaste al nivel máximo";
    const s = info.streak;
    panel.querySelector("[data-juego-streak]").textContent =
      `Racha: ${s.streak} ${s.streak === 1 ? "semana" : "semanas"} · mejor: ${s.best} · Esta semana: ${Math.min(s.daysThisWeek, s.goal)} de ${s.goal} días de estudio`;
    const sel = panel.querySelector("[data-juego-goal]");
    if (document.activeElement !== sel) sel.value = String(s.goal);
    const fz = panel.querySelector("[data-juego-freeze]");
    fz.textContent = `Congelamientos: ${s.freezes} de ${FREEZE_MAX}`;
    fz.title = `Ganas uno cada ${FREEZE_EVERY} semanas cumplidas seguidas y se usa solo si fallas una semana`;

    const ch = info.challenge;
    panel.querySelector("[data-juego-challenge]").textContent = ch.done
      ? `Desafío de la semana cumplido: ${ch.text} (+${XP.desafio} XP)`
      : `Desafío de la semana: ${ch.text} (${Math.min(ch.progress, ch.target)}/${ch.target}) · +${XP.desafio} XP`;
    const snd = panel.querySelector("[data-juego-sound]");
    snd.disabled = !window.JuegoSonidos;
    snd.checked = Boolean(window.JuegoSonidos?.isEnabled());
    panel.querySelector("[data-juego-labs]").textContent = info.labCount
      ? `Laboratorios con puntaje: ${info.labCount} · promedio ${info.labAvg} %`
      : "Laboratorios: aún sin puntaje. Revisa tus respuestas en uno para guardarlo.";

    panel.querySelector("[data-juego-badges-count]").textContent = `${info.earned} de ${info.badges.length}`;
    panel.querySelector("[data-juego-majors]").replaceChildren(
      ...info.badges.filter((b) => b.major).map((b) => {
        const li = document.createElement("li");
        li.className = b.ok ? "juego-major is-earned" : "juego-major";
        li.title = b.ok ? `${b.name} (obtenida)` : `${b.name}: ${b.hint}`;
        li.setAttribute("aria-label", b.ok ? `${b.name}, obtenida` : `${b.name}, pendiente: ${b.hint}`);
        li.innerHTML = `${medalEmblem(b.ok, b.short === "Final")}<span>${b.short}</span>`;
        return li;
      })
    );
    const list = panel.querySelector("[data-juego-badges]");
    list.replaceChildren(
      ...info.badges.filter((b) => !b.major).map((b) => {
        const li = document.createElement("li");
        li.className = b.ok ? "juego-badge is-earned" : "juego-badge";
        li.title = b.ok ? b.name : `${b.name}: ${b.hint}`;
        li.innerHTML = `<span class="juego-badge-icon" aria-hidden="true"></span><span class="juego-badge-name"></span>`;
        li.querySelector(".juego-badge-icon").textContent = b.ok ? b.icon : "🔒";
        li.querySelector(".juego-badge-name").textContent = b.name;
        li.setAttribute("aria-label", b.ok ? `${b.name}, obtenida` : `${b.name}, pendiente: ${b.hint}`);
        return li;
      })
    );
  }

  /* ---------------- Término del día (repaso del glosario) ---------------- */
  async function buildTermOfDay() {
    let items = [];
    try {
      const res = await fetch("busqueda.json");
      const data = await res.json();
      items = (data.items || []).filter((i) => i.type === "glossary");
    } catch {
      return;
    }
    const state = store.getState();
    let active = 1;
    for (let w = 1; w <= TOTAL_WEEKS; w += 1) {
      if (state.weeks[pad2(w)]) active = w;
    }
    const pool = items.filter((i) => Number(i.week) <= Math.max(active, 1));
    if (!pool.length) return;
    const today = todayKey();
    let seed = 0;
    for (const ch of today) seed = (seed * 31 + ch.charCodeAt(0)) % 100003;
    const item = pool[seed % pool.length];

    termCard = document.createElement("section");
    termCard.className = "juego-term";
    termCard.setAttribute("aria-labelledby", "juego-term-title");
    termCard.innerHTML = `
      <h3 id="juego-term-title">Término del día</h3>
      <p class="juego-term-word"></p>
      <p class="juego-term-hint">Explícalo en voz alta antes de mirar la definición.</p>
      <button type="button" class="btn-secondary" data-term-reveal>Ver definición</button>
      <div data-term-answer hidden>
        <p class="juego-term-def"></p>
        <p class="juego-term-actions">
          <button type="button" class="btn-primary" data-term-ok>Lo recordé (+${XP.termino} XP)</button>
          <a class="btn-secondary" data-term-link>Repasar en el apunte</a>
        </p>
      </div>
      <p class="juego-term-done" data-term-done hidden>Ya respondiste el término de hoy. Mañana viene otro.</p>`;
    termCard.querySelector(".juego-term-word").textContent = `${item.title} · Semana ${Number(item.week)}`;
    termCard.querySelector(".juego-term-def").textContent = item.snippet;
    termCard.querySelector("[data-term-link]").href = item.url;
    const answered = () => store.getState().checks[`t-${today}`] === true;
    const sync = () => {
      termCard.querySelector("[data-term-done]").hidden = !answered();
      termCard.querySelector("[data-term-ok]").disabled = answered();
    };
    termCard.querySelector("[data-term-reveal]").addEventListener("click", (e) => {
      e.currentTarget.hidden = true;
      termCard.querySelector("[data-term-answer]").hidden = false;
      termCard.querySelector("[data-term-ok]").focus();
    });
    termCard.querySelector("[data-term-ok]").addEventListener("click", () => {
      store.setCheck(`t-${today}`, true);
      sync();
    });
    store.subscribe(sync);
    sync();
    panel ? panel.before(termCard) : stack.append(termCard);
    termCard.hidden = !isOn();
  }

  /* ---------------- Avisos al marcar avance (todas las páginas) ---------------- */
  // store.notify() (subscribe) corre antes que onLocalChange: se compara contra
  // el estado previo y solo se resincroniza "last" si el cambio vino de la nube.
  let last = compute(store.getState());
  let localSeen = false;
  store.onLocalChange((state) => {
    localSeen = true;
    const now = compute(state);
    const gained = now.xp - last.xp;
    const dayJustLogged = state.checks[`d-${todayKey()}`] === true && last.streak.totalDays < now.streak.totalDays;
    const play = (n) => isOn() && window.JuegoSonidos?.play(n);
    if (gained > 0) play("xp");
    if (now.challenge.done && !last.challenge.done) play("desafio");
    if (gained > 0) toast(dayJustLogged ? `+${gained} XP por estudiar hoy` : `+${gained} XP`);
    const newBadges = now.badges.filter((b) => b.ok && !last.badges.find((o) => o.id === b.id && o.ok));
    if (now.levelIdx > last.levelIdx) {
      play("nivel");
      toast(`¡Subiste a nivel ${now.levelIdx + 1}: ${now.level.name}!`, true);
      celebrate();
    } else if (newBadges.length) {
      play("insignia");
      celebrate();
    }
    for (const b of newBadges) toast(`${b.icon} Insignia nueva: ${b.name}`, true);
    last = now;
  });
  store.subscribe((state) => {
    render(state);
    localSeen = false;
    queueMicrotask(() => {
      if (!localSeen) last = compute(store.getState());
    });
  });

  const snd = document.createElement("script");
  snd.src = "sonidos.js";
  snd.async = true;
  snd.onload = () => render(store.getState());
  document.head.append(snd);

  if (deskCard) {
    stack = document.createElement("div");
    stack.className = "juego-stack";
    deskCard.after(stack);
    const rp = document.createElement("script");
    rp.src = "repaso.js";
    rp.async = true;
    document.head.append(rp);
    buildPanel();
    // repaso.js hace append al stack cuando carga: se mueve al inicio
    new MutationObserver(() => {
      const r = stack.querySelector(".juego-repaso");
      if (r && stack.firstElementChild !== r) stack.prepend(r);
    }).observe(stack, { childList: true });
    buildTermOfDay().finally(() => {
      buildMap();
      buildCal();
      render(store.getState());
    });
    render(store.getState());
  }
})();
