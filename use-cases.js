(() => {
  const slot = document.querySelector(".case-intro-slot");
  const intro = slot.querySelector(".case-intro");
  const bar = document.getElementById("site-chrome");
  const desktop = window.matchMedia("(min-width: 1021px) and (min-height: 641px) and (prefers-reduced-motion: no-preference)");
  let frame = 0;

  function update() {
    frame = 0;
    if (!desktop.matches || document.documentElement.hasAttribute("data-reduce-motion")) {
      intro.removeAttribute("data-pin");
      return;
    }

    const box = slot.getBoundingClientRect();
    const top = bar.getBoundingClientRect().bottom + 20;
    // Measure at the slot's current width, including when a pinned panel is resized.
    intro.style.setProperty("--case-width", box.width + "px");
    const height = intro.offsetHeight;
    if (box.top >= top || box.height <= height || height > window.innerHeight - top - 16) {
      intro.removeAttribute("data-pin");
    } else if (box.bottom <= top + height) {
      intro.dataset.pin = "end";
    } else {
      intro.style.setProperty("--case-top", top + "px");
      intro.style.setProperty("--case-left", box.left + "px");
      intro.dataset.pin = "fixed";
    }
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("pageshow", schedule);
  desktop.addEventListener("change", schedule);
  bar.addEventListener("transitionend", schedule);
  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(schedule);
    for (const el of [slot, intro, bar]) observer.observe(el);
  }
  new MutationObserver(schedule).observe(document.documentElement, { attributeFilter: ["data-reduce-motion"] });
  document.fonts?.ready.then(schedule);
  update();
})();
