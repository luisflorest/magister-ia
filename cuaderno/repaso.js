/* ==========================================================================
   Repaso espaciado · Cuaderno Magíster IA
   Las 200 preguntas de autoevaluación (repaso.json) se repasan con FSRS
   (ts-fsrs, MIT, vendor/ts-fsrs.umd.js, cargado solo al empezar).
   Estado por pregunta: una clave en `checks`, que ya se sincroniza entre
   dispositivos sin tocar /api/progress:
     rp-WWQQ-<vence>-<último>-<estabilidad×100>-<dificultad×100>-<repasos>-<fallos>
   (días = días desde 1970; FSRS sin pasos de aprendizaje, solo intervalos en días)
   ========================================================================== */
(() => {
  "use strict";

  const bridge = window.__CUADERNO__;
  const deskCard = document.querySelector(".desk-progress-card");
  if (!bridge?.store || !deskCard) return;
  const store = bridge.store;

  const DAY = 864e5;
  const DAILY_NEW = 5; // preguntas nuevas por día
  const SITTING = 15; // tope por sentada
  const RP_KEY = /^rp-(\d\d)(\d\d)-(\d+)-(\d+)-(\d+)-(\d+)-(\d+)-(\d+)$/;
  const GRADES = [
    ["Otra vez", 1],
    ["Difícil", 2],
    ["Bien", 3],
    ["Fácil", 4],
  ];

  const pad2 = (n) => String(n).padStart(2, "0");
  const today = () => {
    const d = new Date();
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
  };

  // id "w05-q3" -> { key, due, last, stab, diff, reps, lapses }
  function records(state) {
    const out = new Map();
    for (const key of Object.keys(state.checks)) {
      const m = RP_KEY.exec(key);
      if (!m) continue;
      const id = `w${m[1]}-q${+m[2]}`;
      const r = { key, due: +m[3], last: +m[4], stab: +m[5] / 100, diff: +m[6] / 100, reps: +m[7], lapses: +m[8] };
      if (!out.has(id) || r.reps > out.get(id).reps) out.set(id, r);
    }
    return out;
  }

  let bank = null;
  let fsrs = null;
  let queue = [];
  let pos = 0;
  let reviewed = 0;
  let session = false;
  let finished = false; // resumen "Listo: repasaste N" en pantalla: no pisarlo hasta la próxima sentada

  const card = document.createElement("section");
  card.className = "juego-repaso";
  card.setAttribute("aria-labelledby", "juego-repaso-title");
  card.innerHTML = `
    <h3 id="juego-repaso-title">🔁 Repaso espaciado</h3>
    <p class="juego-repaso-sum" data-rp-sum>Cargando preguntas…</p>
    <div data-rp-body></div>`;
  (document.querySelector(".juego-stack") || deskCard).append(card);
  card.hidden = window.__JUEGO__ ? !window.__JUEGO__.isOn() : false;
  const sumEl = card.querySelector("[data-rp-sum]");
  const body = card.querySelector("[data-rp-body]");

  function build(state) {
    const recs = records(state);
    const t = today();
    const maxWeek = Math.max(1, ...Object.keys(state.weeks).map(Number));
    const due = bank
      .filter((it) => recs.has(it[0]) && recs.get(it[0]).due <= t)
      .sort((a, b) => recs.get(a[0]).due - recs.get(b[0]).due);
    const newToday = [...recs.values()].filter((r) => r.reps === 1 && r.last === t).length;
    const fresh = bank
      .filter((it) => !recs.has(it[0]) && Number(it[0].slice(1, 3)) <= maxWeek)
      .slice(0, Math.max(0, DAILY_NEW - newToday));
    return { due, fresh, total: recs.size };
  }

  function idle(state) {
    session = false;
    const { due, fresh } = build(state);
    const n = due.length + fresh.length;
    sumEl.textContent = n
      ? `Hoy: ${due.length} por repasar y ${fresh.length} nuevas. Respondes de memoria y marcas qué tan bien te salió.`
      : "No tienes nada pendiente hoy. Las preguntas vuelven cuando el algoritmo calcula que estás por olvidarlas.";
    body.replaceChildren();
    if (!n) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-primary";
    btn.textContent = reviewed ? "Seguir repasando" : "Empezar repaso";
    btn.addEventListener("click", start);
    body.append(btn);
  }

  async function start() {
    finished = false;
    body.querySelector("button").disabled = true;
    try {
      if (!window.FSRS) {
        await new Promise((ok, fail) => {
          const s = document.createElement("script");
          s.src = "vendor/ts-fsrs.umd.js";
          s.onload = ok;
          s.onerror = fail;
          document.head.append(s);
        });
      }
    } catch {
      sumEl.textContent = "No se pudo cargar el repaso. Revisa tu conexión e inténtalo de nuevo.";
      body.querySelector("button").disabled = false;
      return;
    }
    const F = window.FSRS;
    fsrs = F.fsrs(F.generatorParameters({ enable_fuzz: false, enable_short_term: false }));
    const { due, fresh } = build(store.getState());
    queue = [...due, ...fresh].slice(0, SITTING);
    pos = 0;
    session = true;
    show();
  }

  function cardOf(id, recs, t) {
    const F = window.FSRS;
    const r = recs.get(id);
    if (!r) return F.createEmptyCard(new Date(t * DAY));
    return {
      due: new Date(r.due * DAY),
      stability: r.stab,
      difficulty: r.diff,
      scheduled_days: r.due - r.last,
      learning_steps: 0,
      reps: r.reps,
      lapses: r.lapses,
      state: F.State.Review,
      last_review: new Date(r.last * DAY),
    };
  }

  function show() {
    if (pos >= queue.length) {
      session = false;
      finished = true;
      sumEl.textContent = `Listo: repasaste ${queue.length} ${queue.length === 1 ? "pregunta" : "preguntas"}.`;
      body.replaceChildren();
      const left = build(store.getState());
      if (left.due.length + left.fresh.length) {
        const more = document.createElement("button");
        more.type = "button";
        more.className = "btn-secondary";
        more.textContent = "Seguir repasando";
        more.addEventListener("click", start);
        body.append(more);
      }
      return;
    }
    const [id, q, crit, anchor] = queue[pos];
    const t = today();
    const recs = records(store.getState());
    const preview = fsrs.repeat(cardOf(id, recs, t), new Date(t * DAY));
    sumEl.textContent = `Pregunta ${pos + 1} de ${queue.length} · Semana ${Number(id.slice(1, 3))}`;
    body.innerHTML = `
      <p class="juego-repaso-q"></p>
      <button type="button" class="btn-secondary" data-rp-reveal>Ver criterios clave</button>
      <div data-rp-answer hidden>
        <ul class="juego-repaso-crit"></ul>
        <p class="juego-repaso-grades"></p>
        <a class="juego-repaso-link"></a>
      </div>`;
    body.querySelector(".juego-repaso-q").textContent = q;
    body.querySelector(".juego-repaso-crit").append(
      ...crit.map((c) => Object.assign(document.createElement("li"), { textContent: c }))
    );
    const link = body.querySelector(".juego-repaso-link");
    link.href = `semana-${id.slice(1, 3)}.html${anchor}`;
    link.textContent = "Repasar en el apunte";
    const gradeBox = body.querySelector(".juego-repaso-grades");
    for (const [label, g] of GRADES) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = g === 1 ? "btn-secondary" : "btn-primary";
      const days = preview[g].card.scheduled_days;
      b.textContent = `${label} · ${days} ${days === 1 ? "día" : "días"}`;
      b.addEventListener("click", () => grade(id, g, preview[g].card, t));
      gradeBox.append(b);
    }
    body.querySelector("[data-rp-reveal]").addEventListener("click", (e) => {
      e.currentTarget.hidden = true;
      body.querySelector("[data-rp-answer]").hidden = false;
      gradeBox.querySelector("button").focus();
    });
  }

  function grade(id, g, next, t) {
    const old = records(store.getState()).get(id);
    const key =
      `rp-${id.slice(1, 3)}${pad2(Number(id.slice(5)))}-${t + next.scheduled_days}-${t}-` +
      `${Math.round(next.stability * 100)}-${Math.round(next.difficulty * 100)}-${next.reps}-${next.lapses}`;
    store.setCheck(key, true); // primero la nueva, luego se borra la vieja: nunca queda sin estado
    if (old && old.key !== key) store.setCheck(old.key, false);
    reviewed += 1;
    pos += 1;
    show();
    body.querySelector("[data-rp-reveal]")?.focus(); // el botón anterior desapareció: no perder el foco
  }

  fetch("repaso.json")
    .then((r) => r.json())
    .then((data) => {
      bank = data;
      idle(store.getState());
      // si llega avance desde la nube mientras no hay sentada, se actualiza el resumen
      store.subscribe((state) => {
        if (!session && !finished) idle(state);
      });
    })
    .catch(() => {
      sumEl.textContent = "No se pudo cargar el banco de preguntas.";
    });
})();
