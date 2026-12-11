(() => {
  "use strict";

  const months = 12;
  const contingency = 500000;
  const cachedInputPriceFactor = 0.10;

  function calculate(values) {
    const economicShare = values.economicShare / 100;
    const autonomousShare = values.autonomousShare / 100;
    const cacheFactor = 1 - values.cacheRate / 100 * (1 - cachedInputPriceFactor);
    const inputRate = values.inputRate * (1 - economicShare) + values.economicInputRate * economicShare;
    const outputRate = values.outputRate * (1 - economicShare) + values.economicOutputRate * economicShare;
    const tokens = values.queries * (values.inputTokens * cacheFactor / 1e6 * inputRate
      + values.outputTokens / 1e6 * outputRate);
    const review = values.queries * (1 - autonomousShare) * values.reviewCost;
    const risk = values.singleVendor ? contingency : 0;
    const monthlyCost = tokens + review + values.licenses + risk;
    const hoursPerQuery = values.savedHours * (1 - autonomousShare) + values.autonomousSavedHours * autonomousShare;
    const monthlyBenefit = values.queries * hoursPerQuery * values.hourlyCost;
    const monthlyNet = monthlyBenefit - monthlyCost;
    const totalCost = months * monthlyCost + values.implementation;
    const cumulative = months * monthlyNet - values.implementation;
    const roi = totalCost > 0 && Number.isFinite(totalCost) && Number.isFinite(cumulative)
      ? 100 * (cumulative / totalCost) : null;
    return { tokens, review, risk, monthlyCost, monthlyBenefit, monthlyNet, totalCost, cumulative, roi };
  }

  function roiDelta(base, scenario) {
    if (base === null || scenario === null) return null;
    const delta = scenario - base;
    return Number.isFinite(delta) ? delta : null;
  }

  function sensitivity(values, base, inputs) {
    return inputs.map((input) => {
      const { name, max, step } = input;
      const test = (factor) => {
        const value = Math.min(max === "" ? Infinity : Number(max), values[name] * factor);
        const adjusted = step === "1" ? Math.round(value) : value;
        return roiDelta(base, calculate({ ...values, [name]: adjusted }).roi);
      };
      const decrease = test(0.8);
      const increase = test(1.2);
      return { label: input.closest("label").querySelector("span").textContent, decrease, increase,
        impact: Math.max(Math.abs(decrease ?? 0), Math.abs(increase ?? 0)) };
    }).sort((first, second) => second.impact - first.impact);
  }

  const lab = document.querySelector('[data-sim="roi-finops"]');
  if (!lab) return;
  const form = lab.querySelector("form");
  const inputs = Array.from(form.querySelectorAll('input[type="number"]'));
  const result = lab.querySelector("[data-result]");
  const feedback = lab.querySelector("[data-feedback]");
  const copyButton = lab.querySelector("[data-copy]");
  const amount = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 });
  const signed = new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2, signDisplay: "exceptZero" });
  const money = (value) => `CLP ${amount.format(value)}`;
  const deltaText = (value) => value === null ? "sin dato" : `${signed.format(value)} pp`;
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

  function renderRows(table, rows) {
    const headers = Array.from(table.tHead.rows[0].cells, (cell) => cell.textContent);
    const body = table.tBodies[0];
    body.replaceChildren();
    for (const [label, ...values] of rows) {
      const row = body.insertRow();
      const header = document.createElement("th");
      header.scope = "row";
      header.textContent = label;
      row.append(header);
      values.forEach((value, index) => {
        const cell = row.insertCell();
        cell.dataset.label = headers[index + 1];
        cell.textContent = value;
      });
    }
  }

  form.addEventListener("input", (event) => {
    if (event.target.type === "number") setError(event.target, "");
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
    values.singleVendor = form.elements.singleVendor.checked;
    const scenario = calculate(values);
    if (Object.values(scenario).some((value) => value !== null && !Number.isFinite(value))) {
      feedback.textContent = "El cálculo supera el rango numérico. Reduce los montos o el volumen e intenta de nuevo.";
      return;
    }

    const balances = Array.from({ length: months + 1 }, (_, month) => month * scenario.monthlyNet - values.implementation);
    const recovery = balances.findIndex((balance) => balance >= 0);
    const recoveryText = values.implementation === 0 ? "Mes 0 (sin inversión inicial)"
      : recovery < 0 ? "Sin recuperación en 12 meses" : `Mes ${recovery}`;
    const roiText = scenario.roi === null ? "sin dato (costo total cero)" : `${amount.format(scenario.roi)} %`;
    const summary = [
      ["Tokens al mes", money(scenario.tokens)], ["Licencias al mes", money(values.licenses)],
      ["Revisión humana al mes", money(scenario.review)], ["Contingencia por proveedor único al mes", money(scenario.risk)],
      ["Costo mensual", money(scenario.monthlyCost)], ["Beneficio mensual estimado", money(scenario.monthlyBenefit)],
      ["Flujo neto mensual", money(scenario.monthlyNet)], ["Costo total a 12 meses", money(scenario.totalCost)],
      ["Flujo acumulado al mes 12", money(scenario.cumulative)], ["ROI a 12 meses", roiText], ["Recuperación", recoveryText],
    ];
    const flows = balances.map((balance, month) => [String(month), money(balance)]);
    const variations = sensitivity(values, scenario.roi, inputs).map(({ label, decrease, increase }) =>
      [label, deltaText(decrease), deltaText(increase)]);
    const alternativeRisk = calculate({ ...values, singleVendor: !values.singleVendor });
    const riskChange = `Cambio del ROI al ${values.singleVendor ? "desactivar" : "activar"} la contingencia por proveedor único: ${deltaText(roiDelta(scenario.roi, alternativeRisk.roi))}.`;
    renderRows(result.querySelector("[data-summary]"), summary);
    renderRows(result.querySelector("[data-flow]"), flows);
    renderRows(result.querySelector("[data-sensitivity]"), variations);
    result.querySelector("[data-risk-change]").textContent = riskChange;

    const tableLines = (rows) => rows.map((row) => `| ${row.join(" | ")} |`);
    markdown = [
      "## ROI a 12 meses con sensibilidad (FinOps)", "", "Banco Andino ficticio. Valores ilustrativos en CLP. Verifica los precios vigentes el día del cálculo.",
      "", "### Supuestos", ...inputs.map((input) => `- ${input.closest("label").querySelector("span").textContent}: ${input.value}.`),
      `- Proveedor único: ${values.singleVendor ? "sí" : "no"}.`,
      "", "| Indicador | Resultado |", "| --- | --- |", ...tableLines(summary),
      "", "| Mes | Flujo acumulado |", "| ---: | ---: |", ...tableLines(flows),
      "", "| Variable | −20 % (cambio del ROI en pp) | +20 % (cambio del ROI en pp) |", "| --- | ---: | ---: |", ...tableLines(variations),
      "", riskChange,
    ].join("\n");
    result.hidden = false;
    feedback.textContent = `Resultado actualizado. ROI a 12 meses: ${roiText}. ${recoveryText}.`;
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
