;(function temporizador() {
"use strict";
// Temporizador de sesión de 60 min (la ruta mínima de cada semana). Autónomo: no depende de cuaderno.js.
const KEY = "magister-ia:temporizador:v1";
const TOTAL = 60 * 60 * 1000;

const leer = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Number.isFinite(s.restante) && (s.fin === null || Number.isFinite(s.fin))) return s;
  } catch { /* estado corrupto: se reinicia */ }
  return { restante: TOTAL, fin: null };
};
const guardar = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sin almacenamiento: solo dura la página */ } };

let estado = leer();
const quedan = () => Math.max(0, estado.fin === null ? estado.restante : estado.fin - Date.now());
const fmt = (ms) => {
  const t = Math.ceil(ms / 1000);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

const css = document.createElement("style");
css.textContent = `
.temporizador{position:fixed;inset-block-end:1rem;inset-inline-start:1rem;z-index:40;display:flex;gap:.4rem;align-items:center;padding:.35rem .5rem;border:1px solid var(--border-subtle,#ccc);border-radius:999px;background:var(--surface,#fff);color:var(--ink-primary,#142236);font:600 .85rem/1.2 system-ui,sans-serif;box-shadow:0 2px 8px rgb(0 0 0/.15)}
.temporizador button{font:inherit;cursor:pointer;border:0;border-radius:999px;padding:.3rem .65rem;background:var(--accent,#0d736f);color:var(--accent-contrast,#fff)}
.temporizador button.sec{background:transparent;color:inherit;border:1px solid var(--border-subtle,#ccc)}
.temporizador[data-fin="true"]{border-color:var(--accent,#0d736f)}
.temporizador .msg{max-inline-size:16rem;font-weight:500}
@media print{.temporizador{display:none}}`;
document.head.append(css);

const caja = document.createElement("div");
caja.className = "temporizador";
caja.setAttribute("role", "group");
caja.setAttribute("aria-label", "Temporizador de sesión de 60 minutos");
caja.innerHTML = `<button type="button" data-t-main></button><button type="button" class="sec" data-t-reset aria-label="Reiniciar temporizador">↺</button><span class="msg" data-t-msg role="status" aria-live="polite"></span>`;
const main = caja.querySelector("[data-t-main]");
const msg = caja.querySelector("[data-t-msg]");
let avisado10 = false;

function pintar() {
  const q = quedan();
  const corre = estado.fin !== null;
  caja.dataset.fin = String(q === 0);
  main.textContent = q === 0 ? "⏱ Sesión terminada" : `${corre ? "⏸" : "▶"} ${fmt(q)}`;
  main.setAttribute("aria-label", q === 0 ? "Sesión terminada" : corre ? `Pausar. Quedan ${fmt(q)}` : `Iniciar sesión de estudio. Quedan ${fmt(q)}`);
  if (q === 0) {
    if (corre) { estado = { restante: 0, fin: null }; guardar(estado); }
    msg.textContent = "Pasaron 60 minutos: cierra con el quiz y anota la bitácora.";
  } else if (corre && q <= 10 * 60 * 1000 && !avisado10) {
    avisado10 = true;
    msg.textContent = "Quedan 10 minutos.";
  }
}

main.addEventListener("click", () => {
  if (quedan() === 0) return;
  estado = estado.fin === null ? { restante: estado.restante, fin: Date.now() + estado.restante } : { restante: quedan(), fin: null };
  msg.textContent = estado.fin === null ? "Sesión en pausa." : "Sesión iniciada.";
  guardar(estado); pintar();
});
caja.querySelector("[data-t-reset]").addEventListener("click", () => {
  estado = { restante: TOTAL, fin: null }; avisado10 = false; msg.textContent = "Temporizador reiniciado.";
  guardar(estado); pintar();
});
window.addEventListener("storage", (e) => { if (e.key === KEY) { estado = leer(); pintar(); } });

function montar() { document.body.append(caja); pintar(); setInterval(pintar, 1000); }
if (document.body) montar(); else document.addEventListener("DOMContentLoaded", montar);
})();
