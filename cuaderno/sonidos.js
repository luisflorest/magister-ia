(function () {
  "use strict";

  var CLAVE = "magister-ia:juego:sonido:v1";
  var VOL = 0.08;
  // Cada nota: [frecuencia Hz, inicio s, duración s]
  var SONIDOS = {
    xp: [[1568, 0, 0.12]],
    insignia: [[784, 0, 0.14], [1175, 0.14, 0.22]],
    nivel: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1047, 0.36, 0.16]],
    desafio: [[659, 0, 0.12], [784, 0.12, 0.12], [1047, 0.24, 0.35]]
  };
  var ctx = null;

  function isEnabled() {
    try { return window.localStorage.getItem(CLAVE) === "1"; } catch (e) { return false; }
  }

  function setEnabled(v) {
    try { window.localStorage.setItem(CLAVE, v ? "1" : "0"); } catch (e) {}
  }

  function play(name) {
    try {
      var notas = SONIDOS[name];
      if (!notas || !isEnabled()) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (!ctx) ctx = new AC();
      if (ctx.state === "suspended") ctx.resume();
      var t0 = ctx.currentTime;
      notas.forEach(function (n) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        var ini = t0 + n[1];
        osc.type = "sine";
        osc.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, ini);
        g.gain.linearRampToValueAtTime(VOL, ini + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, ini + n[2]);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(ini);
        osc.stop(ini + n[2] + 0.02);
      });
    } catch (e) {}
  }

  window.JuegoSonidos = { play: play, isEnabled: isEnabled, setEnabled: setEnabled };
})();
