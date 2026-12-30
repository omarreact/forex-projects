/* Article page: progress line, the heading you are reading in the contents list, the "Copy link" button */
{
  const article = one("[data-article]"), line = one(".ps-progress");
  const links = all("[data-contents] a"), heads = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))));
  let waiting = false;
  const update = () => {
    waiting = false;
    const { top, height } = article.getBoundingClientRect(), way = height - innerHeight * 0.6;
    line?.style.setProperty("--p", Math.min(1, Math.max(0, -top / (way > 0 ? way : 1))).toFixed(3));
    const current = Math.max(0, heads.findLastIndex((head) => head?.getBoundingClientRect().top < 160));
    links.forEach((link, i) => link.classList.toggle("is-on", i === current));
  };
  addEventListener("scroll", () => { if (!waiting) { waiting = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}
all("[data-copy]").forEach((button) => button.addEventListener("click", async () => {
  const label = button.getAttribute("aria-label");
  try { await navigator.clipboard.writeText(button.dataset.copy); button.setAttribute("aria-label", button.dataset.done); button.classList.add("is-done"); } catch { prompt(label, button.dataset.copy); }
  setTimeout(() => { button.setAttribute("aria-label", label); button.classList.remove("is-done"); }, 1800);
}));
