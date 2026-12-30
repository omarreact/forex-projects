/* Article page: the "Copy link" button. The contents list is part 12 of site.js. */
all("[data-copy]").forEach((button) => button.addEventListener("click", async () => {
  const label = one("span", button), text = label.textContent;
  try { await navigator.clipboard.writeText(button.dataset.copy); label.textContent = button.dataset.done; } catch { prompt(text, button.dataset.copy); }
  setTimeout(() => { label.textContent = text; }, 2000);
}));
