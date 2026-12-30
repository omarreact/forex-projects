/* ---------- Loader: brings in only the parts this page needs ----------
   A part is a small file for one feature. PARTS is filled in by build-wptheme.js:
     attrs   the page needs the part when it holds one of these attributes
     near    load it when the visitor comes close to it, not at once
     moving  leave it out for visitors who asked for less movement
     wide    leave it out on screens smaller than this                        */
const PARTS = "{{PARTS}}";
const load = async (name) => {
  try { await import(`./${name}.js?v={{VERSION}}`); } catch (error) { console.error(`Part "${name}" did not load`, error); }
};
Object.entries(PARTS).forEach(([name, { attrs, near, moving, wide }]) => {
  if ((moving && calm) || innerWidth < (wide ?? 0)) return;
  const found = all(attrs.map((attr) => `[${attr}]`).join());
  if (!found.length) return;
  if (!near) return load(name);
  const observer = new IntersectionObserver((list) => {
    if (!list.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    load(name);
  }, { rootMargin: "900px 0px" });
  found.forEach((element) => observer.observe(element));
});
