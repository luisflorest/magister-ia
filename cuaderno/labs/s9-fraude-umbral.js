(() => {
  "use strict";

  const scoreSteps = 1000;
  const total = 2000;
  const fraudTotal = 40;

  function buildPortfolio() {
    let seed = 90421;
    const random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    const fraudScores = Array(scoreSteps).fill(0);
    const legitimateScores = Array(scoreSteps).fill(0);
    for (let index = 0; index < total; index += 1) {
      const fraud = index < fraudTotal;
      const mean = (random() + random()) / 2;
      const score = fraud ? 0.30 + 0.70 * mean : 0.80 * mean;
      (fraud ? fraudScores : legitimateScores)[Math.floor(score * scoreSteps)] += 1;
    }

    const outcomes = [];
    let tp = 0;
    let fp = 0;
    for (let step = scoreSteps; step >= 0; step -= 1) {
      tp += fraudScores[step] ?? 0;
      fp += legitimateScores[step] ?? 0;
      outcomes[step] = { threshold: step / scoreSteps, tp, fp, fn: fraudTotal - tp,
        tn: total - fraudTotal - fp, alerts: tp + fp };
    }
    return outcomes;
  }

  const portfolio = buildPortfolio();

  function calculate({ threshold, missedCost, reviewCost, frictionCost, dailyCapacity, days }) {
    const capacity = dailyCapacity * days;
    const scenario = (outcome) => {
      const missed = outcome.fn * missedCost;
      const review = outcome.alerts * reviewCost;
      const friction = outcome.fp * frictionCost;
      return { ...outcome, missed, review, friction, cost: missed + review + friction };
    };
    // El barrido descendente conserva el umbral más alto cuando dos costos empatan.
    let minimum = scenario(portfolio[scoreSteps]);
    let feasible = minimum;
    for (let step = scoreSteps - 1; step >= 0; step -= 1) {
      const candidate = scenario(portfolio[step]);
      if (candidate.cost < minimum.cost) minimum = candidate;
      if (candidate.alerts <= capacity && candidate.cost < feasible.cost) feasible = candidate;
    }
    return { current: scenario(portfolio[Math.round(threshold * scoreSteps)]), minimum, feasible, capacity };
  }

  const lab = document.querySelector('[data-sim="fraude-umbral"]');
  if (!lab) return;
  const form = lab.querySelector("form");
  const inputs = Array.from(form.querySelectorAll('input[type="number"]'));
  const result = lab.querySelector("[data-result]");
  const feedback = lab.querySelector("[data-feedback]");
  const copyButton = lab.querySelector("[data-copy]");
  const number = new Intl.NumberFormat("es-CL");
  const amount = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 });
  const thresholdNumber = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 3 });
  const money = (value) => `CLP ${amount.format(value)}`;
  let markdown = "";

  function setError(input, message) {
    input.closest("label").querySelector("[data-error]").textContent = message;
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function clearResult() {
    result.hidden = true;
    feedback.textContent = "";
    markdown = "";
    copyButton.disabled = true;
  }

  form.addEventListener("input", (event) => {
    setError(event.target, "");
    clearResult();
  });
  form.addEventListener("reset", () => {
    inputs.forEach((input) => setError(input, ""));
    clearResult();
    feedback.textContent = "Laboratorio reiniciado.";
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearResult();
    let firstInvalid;
    for (const input of inputs) {
      const valid = input.validity.valid && Number.isFinite(input.valueAsNumber);
      setError(input, valid ? "" : input.dataset.validation);
      if (!valid) firstInvalid ??= input;
    }
    if (firstInvalid) {
      feedback.textContent = "Corrige los campos marcados y vuelve a calcular.";
      firstInvalid.focus();
      return;
    }

    const values = Object.fromEntries(inputs.map((input) => [input.name, input.valueAsNumber]));
    const { current, minimum, feasible, capacity } = calculate(values);
    if (![current.cost, minimum.cost, feasible.cost, capacity].every(Number.isFinite)) {
      feedback.textContent = "El cálculo supera el rango numérico. Reduce los montos o la capacidad e intenta de nuevo.";
      return;
    }

    const { tp, fp, fn, tn, alerts } = current;
    const recall = `${amount.format(100 * tp / fraudTotal)} %`;
    const precision = alerts ? `${amount.format(100 * tp / alerts)} %` : "sin dato (0 alertas)";
    const capacityStatus = (count) => count > capacity ? "excede la capacidad" : "dentro de la capacidad";
    const capacityText = `${number.format(alerts)} alertas / ${number.format(capacity)} cupos en el período (${capacityStatus(alerts)}).`;
    const costText = `${money(current.cost)} de costo esperado — ${money(current.missed)} por fraudes omitidos, ${money(current.review)} por revisión y ${money(current.friction)} por fricción.`;
    const describe = (option) => `umbral ${thresholdNumber.format(option.threshold)}, ${money(option.cost)} y ${number.format(option.alerts)} alertas (${capacityStatus(option.alerts)}).`;
    const comparison = `Costo mínimo del barrido con pasos de 0,001 en todo el rango: ${describe(minimum)} Costo mínimo dentro de la capacidad: ${describe(feasible)}`;
    for (const [key, value] of Object.entries({ tp, fp, fn, tn, recall, precision, capacityText, costText, comparison })) {
      result.querySelector(`[data-value="${key}"]`).textContent = typeof value === "number" ? number.format(value) : value;
    }
    markdown = [
      "## Umbral de fraude: costo del error y capacidad de revisión",
      "", `Cartera ficticia de 2.000 transacciones, 40 fraudes y ${number.format(values.days)} días. Umbral ${thresholdNumber.format(current.threshold)}.`,
      `Costos unitarios: fraude omitido ${money(values.missedCost)}, revisión ${money(values.reviewCost)}, fricción ${money(values.frictionCost)}.`,
      "", "| Real | Alerta | Sin alerta |", "| --- | ---: | ---: |",
      `| Fraude | ${tp} | ${fn} |`, `| Legítima | ${fp} | ${tn} |`,
      "", `- Exhaustividad (recall): ${recall}.`, `- Precisión: ${precision}.`,
      `- ${capacityText}`, `- ${costText}`, `- ${comparison}`,
    ].join("\n");
    result.hidden = false;
    feedback.textContent = `Resultado actualizado. ${capacityText} ${money(current.cost)} de costo esperado.`;
    copyButton.disabled = false;
  });

  copyButton.addEventListener("click", async () => {
    const text = markdown;
    const copy = window.__CUADERNO__?.copyTextWithFallback ?? ((value) => navigator.clipboard.writeText(value));
    try {
      await copy(text);
      if (text === markdown) feedback.textContent = "Resultado copiado en Markdown.";
    } catch {
      if (text === markdown) feedback.textContent = "No se pudo copiar el resultado. Intenta de nuevo.";
    }
  });
  form.querySelector('button[type="submit"]').disabled = false;
  form.requestSubmit();
})();
