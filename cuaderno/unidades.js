(() => {
  "use strict";

  const template = document.querySelector("[data-unidad-riel]");
  const navigation = document.querySelector(".unidad-navegacion");
  const closing = document.getElementById("cierre-semana");
  if (!template || !navigation || !closing) return;

  const rail = template.content.querySelector(".unidad-riel");
  const links = Array.from(rail.querySelectorAll(".unidad-enlace"));
  const controls = [rail, navigation].map(container => [
    container.querySelector(".unidad-anterior"),
    container.querySelector(".unidad-siguiente"),
  ]);
  const units = Array.from(document.querySelectorAll("[data-unidad-chequeo]"), check => {
    const chapter = check.closest(".study-chapter");
    return { chapter, check, readButton: chapter.querySelector(".chapter-read-btn") };
  });
  const views = [...units.map(({ chapter }) => chapter), closing];
  const closingHeading = closing.querySelector("h2");
  const glossary = document.getElementById(links.at(-1).getAttribute("href").slice(1));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeView;
  let activeLink;

  function isComplete(unit) {
    return unit.readButton.getAttribute("aria-pressed") === "true";
  }

  function updateRail() {
    units.forEach((unit, index) => {
      const status = links[index].querySelector(".unidad-estado");
      const label = isComplete(unit) ? "Completada" : unit.chapter === activeView ? "En curso" : "Pendiente";
      if (status.textContent !== label) status.textContent = label;
      links[index].dataset.estado = isComplete(unit) ? "completada" : unit.chapter === activeView ? "en-curso" : "pendiente";
    });
    for (const link of links) {
      if (link === activeLink) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    }
  }

  function setNeighbor(link, view) {
    link.hidden = !view;
    if (view) link.href = `#${view.id}`;
    else link.removeAttribute("href");
  }

  function reveal(target, move = true) {
    const view = target
      ? views.find(section => section.contains(target))
      : units.find(unit => !isComplete(unit))?.chapter ?? closing;
    if (!view) return;

    const changed = view !== activeView;
    if (changed && activeView) {
      document.querySelector("[data-tts-bar] [data-tts-stop]:not([hidden])")?.click();
    }
    activeView = view;
    for (const section of views) section.hidden = section !== activeView;

    const index = views.indexOf(view);
    activeLink = glossary.contains(target) ? links.at(-1) : links[index];
    updateRail();
    for (const [previous, next] of controls) {
      setNeighbor(previous, views[index - 1]);
      setNeighbor(next, views[index + 1]);
    }

    if (!move) return;
    const heading = view.querySelector("h2");
    const destination = target && target !== view ? target : heading;
    for (let details = destination.parentElement.closest("details"); details; details = details.parentElement.closest("details")) {
      details.open = true;
    }
    if (changed || destination === heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    destination.scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "auto" : "smooth" });
  }

  function revealHash(initial = false) {
    const hash = window.location.hash;
    let target = null;
    if (hash) {
      try {
        target = document.getElementById(decodeURIComponent(hash.slice(1)));
      } catch {
        // An invalid escape in a URL fragment has no target.
      }
      if (!target && !initial) return;
      if (target && !views.some(view => view.contains(target))) {
        if (!initial) return;
        target = null;
      }
    }
    reveal(target, Boolean(target) || (!initial && !hash));
  }

  // Mover cada etiqueta completa conserva el valor original que usa la corrección.
  function shuffleOptions(field) {
    const options = Array.from(field.querySelectorAll(".unidad-opcion"));
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    const explanation = field.querySelector(".unidad-explicacion");
    for (const option of options) field.insertBefore(option, explanation);
  }

  function initCheck({ check, readButton }) {
    const form = check.querySelector("form");
    const fields = Array.from(form.querySelectorAll("fieldset"));
    const result = form.querySelector(".unidad-resultado");
    const submit = form.querySelector('button[type="submit"]');
    const retry = form.querySelector('button[type="reset"]');
    const continueLink = form.querySelector(".unidad-continuar");
    fields.forEach(shuffleOptions);
    submit.hidden = false;

    form.addEventListener("submit", event => {
      event.preventDefault();
      if (submit.hidden || !form.reportValidity()) return;
      let score = 0;
      for (const field of fields) {
        const selected = field.querySelector("input:checked");
        const correct = selected.value === field.dataset.correcta;
        if (correct) score += 1;
        const explanation = field.querySelector(".unidad-explicacion");
        explanation.querySelector("[data-unidad-veredicto]").textContent = correct ? "Correcta." : "Incorrecta.";
        explanation.dataset.veredicto = correct ? "ok" : "no";
        explanation.hidden = false;
        field.setAttribute("aria-describedby", explanation.id);
        field.disabled = true;
      }
      const passed = score === fields.length;
      if (passed && readButton.getAttribute("aria-pressed") === "false") readButton.click();
      result.textContent = passed
        ? `${score} de ${fields.length} correctas. Unidad completada.`
        : `${score} de ${fields.length} correctas. Revisa las explicaciones y vuelve a intentar.`;
      submit.hidden = true;
      retry.hidden = passed;
      continueLink.hidden = !passed;
      result.tabIndex = -1;
      result.focus();
    });

    form.addEventListener("reset", () => {
      for (const field of fields) {
        field.disabled = false;
        shuffleOptions(field);
        field.querySelector(".unidad-explicacion").hidden = true;
        delete field.querySelector(".unidad-explicacion").dataset.veredicto;
        field.removeAttribute("aria-describedby");
      }
      result.textContent = "";
      submit.hidden = false;
      retry.hidden = true;
      continueLink.hidden = true;
      fields[0].querySelector("input").focus();
    });
  }

  for (const view of views) view.classList.add("unidad-vista");
  template.previousElementSibling.replaceWith(rail);
  template.remove();
  closingHeading.hidden = false;
  navigation.hidden = false;
  const readObserver = new MutationObserver(updateRail);
  for (const unit of units) {
    initCheck(unit);
    readObserver.observe(unit.readButton, { attributeFilter: ["aria-pressed"] });
  }

  revealHash(true);
  window.addEventListener("hashchange", () => revealHash());
  document.addEventListener("click", event => {
    if (event.target.closest(".quiz-return-pill")) {
      // The existing return control scrolls and focuses the original question.
      const quiz = document.getElementById("autoevaluacion");
      if (quiz && activeView !== closing) {
        window.history.pushState(null, "", `#${quiz.id}`);
        reveal(quiz, false);
      }
    }
  }, { capture: true });
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey
        || event.shiftKey || event.altKey || !link.hash || link.href !== window.location.href) return;
    revealHash();
  });
})();
