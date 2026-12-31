(() => {
  const chrome = document.getElementById("site-chrome");
  const primary = document.getElementById("nav-primary");
  const menu = document.getElementById("site-menu");
  const toggle = document.getElementById("menu-toggle");
  const fallback = document.getElementById("section-menu");
  const rail = document.getElementById("section-index");
  if (typeof menu.showModal !== "function") return;

  // The disclosure is also the complete, usable navigation without JavaScript.
  const stops = [...fallback.querySelectorAll(".section-links a")].map(link => {
    const section = document.getElementById(link.hash.slice(1));
    const tick = document.createElement("a");
    const label = document.createElement("span");
    tick.href = link.hash;
    label.textContent = link.textContent;
    tick.append(label);
    rail.append(tick);
    const links = [link, tick];
    if (link.hasAttribute("data-primary")) {
      const shortcut = link.cloneNode(true);
      primary.append(shortcut);
      links.push(shortcut);
    }
    return { section, links };
  });
  menu.append(fallback.querySelector(".menu-contents"));
  fallback.hidden = true;
  toggle.hidden = false;
  rail.hidden = false;
  menu.querySelector("#reduce-motion").closest("label").hidden = false;
  document.documentElement.dataset.siteNav = "";

  let current = null;
  function tone(element, value) {
    if (element.dataset.tone === value) return;
    if (value) element.dataset.tone = value;
    else delete element.dataset.tone;
  }
  function update() {
    chrome.toggleAttribute("data-floating", window.scrollY > 32);
    const bottom = chrome.getBoundingClientRect().bottom;
    const sections = stops.map(stop => ({ stop, top: stop.section.getBoundingClientRect().top }));
    const at = y => {
      let found = stops[0];
      for (const section of sections) {
        if (section.top > y) break;
        found = section.stop;
      }
      return found;
    };
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const active = atEnd ? stops[stops.length - 1] : at(bottom + 36);
    if (active !== current) {
      current?.links.forEach(link => link.removeAttribute("aria-current"));
      active.links.forEach(link => link.setAttribute("aria-current", "location"));
      current = active;
    }
    const headerTone = at(bottom / 2).section.dataset.navTone;
    const railTone = at(window.innerHeight / 2).section.dataset.navTone;
    tone(chrome, headerTone);
    tone(menu, headerTone);
    tone(rail, railTone);
  }
  let frame = 0;
  function scheduleUpdate() {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; update(); });
  }
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("pageshow", scheduleUpdate);
  window.addEventListener("load", scheduleUpdate);
  document.fonts?.ready.then(scheduleUpdate);
  update();

  let destination = null;
  toggle.addEventListener("click", () => {
    update();
    destination = null;
    toggle.setAttribute("aria-expanded", "true");
    rail.hidden = true;
    menu.showModal();
  });
  document.getElementById("menu-close").addEventListener("click", () => menu.close());
  menu.addEventListener("click", event => {
    const link = event.target.closest("a[href^='#']");
    if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      destination = document.getElementById(link.hash.slice(1));
      menu.close();
    } else if (event.target === menu) {
      const box = menu.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) menu.close();
    }
  });
  menu.addEventListener("close", () => {
    toggle.setAttribute("aria-expanded", "false");
    rail.hidden = false;
    (destination || toggle).focus({ preventScroll: true });
    destination = null;
    scheduleUpdate();
  });

  // A finger can slide along the index to read the labels before choosing a section.
  let finger = null;
  let hint = null;
  let lastTouch = -Infinity;
  function showHint(y) {
    const ticks = [...rail.children];
    const offset = y - rail.getBoundingClientRect().top;
    const index = Math.min(ticks.length - 1, Math.max(0, Math.floor(offset / ticks[0].getBoundingClientRect().height)));
    hint?.removeAttribute("data-hint");
    hint = ticks[index];
    hint.setAttribute("data-hint", "");
  }
  rail.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" || !event.isPrimary) return;
    finger = event.pointerId;
    rail.setPointerCapture(finger);
    showHint(event.clientY);
  });
  rail.addEventListener("pointermove", event => {
    if (event.pointerId === finger) showHint(event.clientY);
  });
  function endTouch(event) {
    if (event.pointerId !== finger) return;
    if (event.type === "pointerup") {
      lastTouch = performance.now();
      hint.click();
    }
    hint.removeAttribute("data-hint");
    finger = null;
    hint = null;
  }
  rail.addEventListener("pointerup", endTouch);
  rail.addEventListener("pointercancel", endTouch);
  rail.addEventListener("click", event => {
    if (event.isTrusted && event.detail > 0 && performance.now() - lastTouch < 500) event.preventDefault();
  });
})();
