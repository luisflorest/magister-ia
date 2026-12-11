;(function pyodideLab() {
"use strict";
// Python en el navegador con Pyodide, cargado solo al pulsar «Ejecutar».
// shortcut: corre en el hilo principal, un bucle infinito congela la pestaña; pasar a Web Worker si se agregan ejercicios largos.
const VERSION = "0.29.5";
const BASE = `https://cdn.jsdelivr.net/pyodide/v${VERSION}/full/`;
let cargando = null;

function cargarPyodide() {
  cargando ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = BASE + "pyodide.js";
    s.onload = () => window.loadPyodide({ indexURL: BASE }).then(resolve, reject);
    s.onerror = () => reject(new Error("No se pudo descargar Pyodide. Revisa tu conexión."));
    document.head.append(s);
  }).catch((e) => { cargando = null; throw e; });
  return cargando;
}

function iniciar(sec) {
  const codigo = sec.querySelector("[data-py-code]");
  const salida = sec.querySelector("[data-py-out]");
  const estado = sec.querySelector("[data-py-status]");
  const ejecutar = sec.querySelector("[data-py-run]");
  sec.querySelector("[data-py-reset]").addEventListener("click", () => {
    codigo.value = codigo.defaultValue;
    salida.textContent = "";
    estado.textContent = "";
  });
  ejecutar.addEventListener("click", async () => {
    ejecutar.disabled = true;
    salida.textContent = "";
    try {
      estado.textContent = "Cargando Python (unos 10 MB la primera vez; luego queda en caché del navegador)…";
      const py = await cargarPyodide();
      estado.textContent = "Ejecutando…";
      const lineas = [];
      py.setStdout({ batched: (t) => lineas.push(t) });
      py.setStderr({ batched: (t) => lineas.push(t) });
      const globales = py.globals.get("dict")();
      try {
        await py.runPythonAsync(codigo.value, { globals: globales });
        estado.textContent = "Listo.";
      } catch (e) {
        lineas.push(String(e.message).trim().split("\n").slice(-4).join("\n"));
        estado.textContent = "El código terminó con un error. Léelo abajo y corrígelo.";
      } finally {
        globales.destroy();
      }
      salida.textContent = lineas.join("\n");
    } catch (e) {
      estado.textContent = e.message;
    } finally {
      ejecutar.disabled = false;
    }
  });
}

function arrancar() { document.querySelectorAll('[data-sim="py-runner"]').forEach(iniciar); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
else arrancar();
})();
