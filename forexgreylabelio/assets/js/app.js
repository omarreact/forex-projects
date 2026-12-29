/* ForexGreyLabel.io: site interactivity (menu, header, slider, scroll animations, accordions, forms). */
(() => {
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  // Add or remove a space-separated list of classes (light + dark: pairs) in one go.
  const classes = (el, list, on) => list.split(' ').forEach(c => el?.classList.toggle(c, on));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Opened straight from disk: point folder links at their index.html.
  if (location.protocol === 'file:') {
    $$('a[href]').forEach(a => {
      const h = a.getAttribute('href');
      if (!/^(https?:|mailto:|tel:|#)/.test(h)) a.setAttribute('href', h.replace(/\/(#|$)/, '/index.html$1'));
    });
  }

  // Light/dark theme toggle: flips Tailwind's "dark" class on <html> (dark is the default).
  // The choice is saved and applied on every page by tailwind.config.js before the page is drawn.
  const root = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const syncTheme = () => {
    const light = !root.classList.contains('dark');
    $$('[data-theme-toggle]').forEach(b => b.setAttribute('aria-label', `Switch to ${light ? 'dark' : 'light'} theme`));
    themeMeta?.setAttribute('content', light ? '#F3F6F4' : '#111313');
  };
  $$('[data-theme-toggle]').forEach(btn => btn.addEventListener('click', () => {
    if (!still) root.classList.add('theme-switching');
    const light = !root.classList.toggle('dark');
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
    syncTheme();
    setTimeout(() => root.classList.remove('theme-switching'), 400);
  }));
  syncTheme();

  // Sticky header background, back-to-top button and (below xl) the quote bar after the first screen.
  const header = document.querySelector('[data-header]');
  const toTop = document.querySelector('[data-back-to-top]');
  const quoteBar = document.querySelector('[data-quote-bar]');
  const onScroll = () => {
    const scrolled = window.scrollY > 20;
    const deep = window.scrollY >= 600;
    classes(header, 'bg-mist-900/95 dark:bg-ink-900/95 backdrop-blur border-ink-900/10 dark:border-white/10', scrolled);
    toTop?.classList.toggle('hidden', !deep);
    toTop?.classList.toggle('flex', deep);
    if (quoteBar) {
      quoteBar.classList.toggle('translate-y-full', !deep);
      quoteBar.inert = !deep; // hidden bar stays out of the tab order
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Expand/collapse a button and the panel it controls.
  const toggle = (btn, panel, open) => {
    btn.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('hidden', !open);
    btn.querySelector('svg:last-child')?.classList.toggle('rotate-180', open);
  };

  // Mobile menu and its sub-menus.
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const menu = document.getElementById('mobile-menu');
  menuBtn?.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') !== 'true';
    toggle(menuBtn, menu, open);
    classes(header, 'bg-mist-900 dark:bg-ink-900', open);
  });
  $$('[data-submenu-toggle]').forEach(btn =>
    btn.addEventListener('click', () => toggle(btn, btn.nextElementSibling, btn.getAttribute('aria-expanded') !== 'true')));
  matchMedia('(min-width: 1280px)').addEventListener('change', e => {
    if (e.matches && menuBtn) { toggle(menuBtn, menu, false); classes(header, 'bg-mist-900 dark:bg-ink-900', false); }
  });

  // Hero slider: autoplay, arrows, dots and swipe; pauses on hover/focus.
  $$('[data-slider]').forEach(slider => {
    const slides = $$('[data-slide]', slider);
    const dots = $$('[data-slide-to]', slider);
    let current = 0, timer;
    const show = i => {
      current = (i + slides.length) % slides.length;
      slides.forEach((s, j) => {
        const on = j === current;
        s.classList.toggle('opacity-0', !on);
        s.classList.toggle('invisible', !on);
        s.setAttribute('aria-hidden', String(!on));
      });
      // Replay the entrance animation (text fade-up, photo zoom) on the slide now showing.
      $$('[data-anim]', slides[current]).forEach(el => {
        el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
      });
      dots.forEach((d, j) => {
        const on = j === current;
        classes(d, 'w-8 bg-brand', on);
        classes(d, 'w-2.5 bg-ink-900/30 dark:bg-white/30', !on);
        d.setAttribute('aria-current', String(on));
      });
    };
    const stop = () => clearInterval(timer);
    const play = () => { stop(); if (!still) timer = setInterval(() => show(current + 1), 6000); };
    const go = i => { show(i); play(); };
    slider.querySelector('[data-slide-prev]')?.addEventListener('click', () => go(current - 1));
    slider.querySelector('[data-slide-next]')?.addEventListener('click', () => go(current + 1));
    dots.forEach((d, j) => d.addEventListener('click', () => go(j)));
    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', play);
    slider.addEventListener('focusin', stop);
    let startX = null;
    slider.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - startX;
      if (startX !== null && Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1));
      startX = null;
    });
    show(0); play();
  });

  // Scroll reveal: headings, cards and photos fade up as they enter the viewport.
  // Children of a [data-reveal-group] follow one another with a short stagger.
  if (!still && 'IntersectionObserver' in window) {
    const delays = new Map();
    $$('[data-reveal]').forEach(el => delays.set(el, 0));
    $$('[data-reveal-group]').forEach(group =>
      [...group.children].forEach((el, i) => delays.set(el, Math.min(i, 5) * 90)));
    const io = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target: el }) => {
      if (!isIntersecting) return;
      io.unobserve(el);
      el.style.transitionDelay = `${delays.get(el)}ms`;
      el.style.opacity = '';
      el.style.transform = '';
      // Hand transitions back to the element's own classes (hover effects) once revealed.
      el.addEventListener('transitionend', function done(ev) {
        if (ev.target !== el || ev.propertyName !== 'transform') return;
        el.style.transition = el.style.transitionDelay = '';
        el.removeEventListener('transitionend', done);
      });
    }), { rootMargin: '0px 0px -8% 0px' });
    delays.forEach((_, el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(32px)';
      el.style.transition = 'opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1)';
      io.observe(el);
    });
  }

  // FAQ accordion: one open item per group.
  $$('[data-accordion]').forEach(btn => {
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      const group = btn.closest('[data-accordion-group]');
      if (open && group) $$('[data-accordion]', group).forEach(b => b !== btn &&
        toggle(b, document.getElementById(b.getAttribute('aria-controls')), false));
      toggle(btn, panel, open);
    });
  });

  // Forms: client-side validation. Without an action attribute the form shows a
  // success message (placeholder until a backend or form service is connected).
  $$('form[data-form]').forEach(form => {
    form.addEventListener('submit', ev => {
      let valid = true;
      $$('[required]', form).forEach(input => {
        const ok = input.type === 'checkbox' ? input.checked : input.checkValidity() && input.value.trim() !== '';
        input.classList.toggle('!border-red-400', !ok);
        input.closest('div')?.querySelector('[data-error]')?.classList.toggle('hidden', ok);
        if (!ok && valid) { input.focus(); valid = false; }
      });
      const hasAction = form.hasAttribute('action');
      if (!valid || !hasAction) ev.preventDefault();
      if (valid && !hasAction) {
        form.reset();
        form.querySelector('[data-form-success]')?.classList.remove('hidden');
      }
    });
  });
})();
