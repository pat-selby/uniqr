// A plain Mac setup link offers both chips. A link from an OS-specific
// download button starts that file, while leaving its ordinary link visible.
(() => {
  const os = document.body.dataset.os;
  const selected = os === "mac" ? new URLSearchParams(location.search).get("chip") : os;
  const download = [...document.querySelectorAll("[data-download]")].find(
    link => link.dataset.download === selected
  );
  if (!download) return;

  download.classList.add("primary");
  const notice = document.getElementById("started");
  notice.textContent = os === "mac"
    ? `Your ${download.textContent} download should start automatically. Use its button to try again.`
    : "Your download should start automatically. Use the button to try again.";
  notice.hidden = false;
  const timer = setTimeout(() => location.assign(download.href), 700);

  // A visitor can pick a different system or start the file immediately.
  document.addEventListener("click", event => {
    if (event.target.closest('a[href]:not([href^="#"])')) clearTimeout(timer);
  });
  window.addEventListener("pagehide", () => clearTimeout(timer), { once: true });
})();
