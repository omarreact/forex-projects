/* Article page: marks the heading you are reading in the contents list, and the "Copy link" button. */
all("[data-contents]").forEach((contents) => {
  const links = all("a", contents), heads = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))));
  scrollJobs.push(() => {
    const current = heads.findLastIndex((head) => head?.getBoundingClientRect().top < innerHeight * 0.35);
    links.forEach((link, i) => (i === Math.max(0, current) ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current")));
  });
  queueScroll();
});
all("[data-copy]").forEach((button) => button.addEventListener("click", async () => {
  const label = one("span", button), text = label.textContent;
  try { await navigator.clipboard.writeText(button.dataset.copy); label.textContent = button.dataset.done; } catch { prompt(text, button.dataset.copy); }
  setTimeout(() => { label.textContent = text; }, 2000);
}));
