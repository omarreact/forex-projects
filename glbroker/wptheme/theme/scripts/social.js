/* Social links in the header: shows as many round buttons as there is room for. The rest goes behind "+". */
const right = (element) => element.getBoundingClientRect().right;
const shown = (element) => element.getClientRects().length > 0;
const homes = new WeakMap(); // button -> the group it came from

function fit() {
  const bar = one("[data-social]"), menu = one("#menu");
  if (!bar || !menu) return;
  const more = one("details", bar), pop = more.lastElementChild, row = menu.parentElement, style = getComputedStyle(row);
  const links = all("[data-part=bar-chat] a, [data-social] a");
  links.forEach((link) => { if (!homes.has(link)) homes.set(link, link.parentElement); });
  const crowded = () => {
    const names = [...menu.children].filter((item) => shown(item) && getComputedStyle(item).position !== "absolute").map(right);
    const first = Math.min(...[...links, more].filter((item) => shown(item) && !pop.contains(item)).map((item) => item.getBoundingClientRect().left));
    const edge = right(row) - parseFloat(style.paddingRight) / 2 - parseFloat(style.borderRightWidth);
    return first < Math.max(...names) + 12 || Math.max(...[...row.children].filter(shown).map(right)) > edge + 1;
  };
  more.open = false;
  more.hidden = true;
  // Everything back in its place, in the order of the list. Chat buttons come first in "+" too
  [...all("a", pop)].forEach((link) => (homes.get(link) === bar ? more.before(link) : homes.get(link).append(link)));
  if (!shown(bar) || !crowded()) return;
  more.hidden = false;
  for (const link of all("[data-part=bar-chat] > a, [data-social] > a").filter(shown).reverse()) {
    if (!crowded()) break;
    pop.prepend(link);
  }
}

let last = innerWidth;
fit();
document.fonts.ready.then(fit);
addEventListener("load", fit);
addEventListener("resize", () => { if (innerWidth !== last) { last = innerWidth; fit(); } });
document.addEventListener("site-header", fit); // the live preview of the Site Panel put in a new header
document.addEventListener("click", ({ target }) => { const open = one(".sl-more[open]"); if (open && !open.contains(target)) open.open = false; });
document.addEventListener("keydown", ({ key }) => { const open = one(".sl-more[open]"); if (key === "Escape" && open) { open.open = false; open.firstElementChild.focus(); } });
