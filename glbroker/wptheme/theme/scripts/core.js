/* Helpers, the menu button, the folding footer. The menu panels come after this, from glb-site.js of the website. */
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const one = (selector, root = document) => root.querySelector(selector);
const doc = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || doc.hasAttribute("data-calm"); // visitor or owner asked for less movement

{
  const bar = one("[data-header]"), burger = one("[data-burger]");
  const open = (state) => { bar.classList.toggle("is-open", state); burger.setAttribute("aria-expanded", state); };
  burger?.addEventListener("click", () => open(!bar.classList.contains("is-open")));
  document.addEventListener("keydown", ({ key }) => { if (key === "Escape" && bar?.classList.contains("is-open")) { open(false); burger.focus(); } });

  // Footer groups fold up on phones and stay open on wider screens
  const folds = all(".ft-col"), narrow = matchMedia("(max-width: 767px)");
  const fold = () => folds.forEach((group) => { group.open = !narrow.matches; });
  fold();
  narrow.addEventListener("change", fold);
}
