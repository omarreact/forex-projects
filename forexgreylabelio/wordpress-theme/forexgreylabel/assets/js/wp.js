/* ForexGreyLabel theme: the few things WordPress needs on top of the HTML site's app.js. No styles of its own. */
(() => {
  const cfg = window.fglWp || {};
  const home = cfg.home || '/';
  // Path of a URL inside the site, e.g. "/about-us/why-choose-us/".
  const sitePath = url => {
    try {
      const u = new URL(url, location.href);
      if (u.origin !== location.origin) return null;
      let p = u.pathname.startsWith(home) ? '/' + u.pathname.slice(home.length) : u.pathname;
      return p.endsWith('/') ? p : p + '/';
    } catch (e) { return null; }
  };

  // Main menu: highlight the current section, as every page of the HTML site does.
  const cur = sitePath(location.href) || '/';
  const parts = cur.split('/').filter(Boolean);
  const sectionRoot = parts.length > 1 ? '/' + parts[0] + '/' : cur;
  const ON = 'text-emerald-700 dark:text-brand'.split(' ');
  const OFF = 'text-ink-900/85 dark:text-white/85 hover:text-emerald-700 dark:hover:text-brand'.split(' ');
  document.querySelectorAll('header[data-header] nav[aria-label="Main"] > ul > li').forEach(li => {
    const top = li.querySelector(':scope > a, :scope > button');
    if (!top) return;
    const active = top.tagName === 'A'
      ? sitePath(top.href) === cur
      : [...li.querySelectorAll('a[href]')].some(a => sitePath(a.href) === sectionRoot);
    if (active) { top.classList.remove(...OFF); top.classList.add(...ON); }
  });

  // Logged in: the WordPress toolbar sits on top of the page, so the fixed header starts below it.
  const header = document.querySelector('header[data-header]');
  const bar = document.getElementById('wpadminbar');
  if (header && bar) {
    const place = () => { header.style.top = getComputedStyle(bar).position === 'fixed' ? bar.offsetHeight + 'px' : ''; };
    place();
    addEventListener('resize', place);
  }

  // Forms: app.js checks the fields and shows the thank-you message; the fields are sent here by email.
  const valid = form => [...form.querySelectorAll('[required]')].every(input =>
    input.type === 'checkbox' ? input.checked : input.checkValidity() && input.value.trim() !== '');
  document.addEventListener('submit', ev => {
    const form = ev.target;
    if (!form.matches || !form.matches('form[data-form]') || form.hasAttribute('action') || !valid(form)) return;
    const body = new URLSearchParams({ action: 'fgl_send_form', nonce: cfg.nonce || '', fgl_form: form.id || 'newsletter', fgl_page: location.href });
    new FormData(form).forEach((value, name) => body.append('fields[' + name + '][]', value));
    fetch(cfg.ajax, { method: 'POST', body, credentials: 'same-origin' })
      .then(r => r.json())
      .then(res => { if (!res || !res.success) throw new Error('failed'); })
      .catch(() => {
        const msg = form.querySelector('[data-form-success]');
        if (msg) msg.textContent = cfg.error;
      });
  }, true); // capture: read the fields before app.js clears the form
})();

/* Sitemap page: the filter box, as on the HTML site's /sitemap/ page. */
(() => {
  const input = document.querySelector('[data-sm-filter]');
  if (!input) return;
  const cols = document.querySelectorAll('.sm-col');
  const status = document.querySelector('[data-sm-status]');
  const empty = document.querySelector('[data-sm-empty]');
  const total = document.querySelectorAll('.sm-list li').length;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    let shown = 0;
    cols.forEach(col => {
      let n = 0;
      col.querySelectorAll('li').forEach(li => {
        const ok = !q || li.textContent.toLowerCase().includes(q);
        li.hidden = !ok;
        if (ok) { n++; shown++; }
      });
      col.hidden = !n;
    });
    if (status) status.textContent = q ? shown + ' of ' + total + ' pages' : '';
    if (empty) empty.hidden = !!shown || !q;
  });
})();
