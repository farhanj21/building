/* Haven & Co. Realty: site interactions
 * Everything here is plain JavaScript. GSAP is used only for the pinned
 * horizontal listings scroll; if it fails to load the site still works.
 */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Header, progress bar, back-to-top, hero parallax ---------- */
  const header = $('.site-header');
  const progress = $('.scroll-progress span');
  const toTop = $('.to-top');
  const stepsEl = $('.steps');
  const stepsLine = $('.steps-line span');
  let lastY = window.scrollY;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    header.classList.toggle('scrolled', y > 40);
    const menuOpen = header.classList.contains('menu-open') || $('.has-mega.open');
    header.classList.toggle('hide', !menuOpen && y > 700 && y > lastY);
    toTop.classList.toggle('show', y > 900);


    // Process timeline line fills as you scroll through it
    const r = stepsEl.getBoundingClientRect();
    const p = (window.innerHeight * 0.6 - r.top) / r.height;
    stepsLine.style.transform = `scaleY(${Math.min(1, Math.max(0, p))})`;

    lastY = y;
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('.menu-toggle');
  const mobileMenu = $('#mobile-menu');
  function setMobileMenu(open) {
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.hidden = !open;
    header.classList.toggle('menu-open', open);
  }
  menuBtn.addEventListener('click', () => setMobileMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  $$('a', mobileMenu).forEach((a) => a.addEventListener('click', () => setMobileMenu(false)));

  /* ---------- Mega menu (hover on desktop, click/keyboard everywhere) ---------- */
  $$('.has-mega').forEach((item) => {
    const btn = $('.nav-link', item);
    let closeTimer;
    const set = (open) => { item.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
    btn.addEventListener('click', () => set(!item.classList.contains('open')));
    item.addEventListener('mouseenter', () => { clearTimeout(closeTimer); set(true); });
    item.addEventListener('mouseleave', () => { closeTimer = setTimeout(() => set(false), 200); });
    item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && item.classList.contains('open')) { set(false); btn.focus(); } });
    $$('a', item).forEach((a) => a.addEventListener('click', () => set(false)));
  });

  // Any link with data-tab="sellers" etc. opens that solutions tab
  $$('[data-tab]').forEach((a) => a.addEventListener('click', () => activateTab($('#tab-' + a.dataset.tab))));

  /* ---------- Hero headline: word-by-word reveal ---------- */
  $$('.split').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w, i) =>
      `<span class="w" aria-hidden="true"><span style="animation-delay:${0.2 + i * 0.08}s">${w}</span></span>`
    ).join(' ');
  });

  /* ---------- Hero search ---------- */
  const searchForm = $('#hero-search');
  let searchMode = 'buy';
  $$('.search-tabs button', searchForm).forEach((b) => b.addEventListener('click', () => {
    $$('.search-tabs button', searchForm).forEach((x) => { x.classList.remove('active'); x.setAttribute('aria-selected', 'false'); });
    b.classList.add('active'); b.setAttribute('aria-selected', 'true');
    searchMode = b.dataset.mode;
    $('.search-btn span', searchForm).textContent = searchMode === 'sell' ? 'Get valuation' : 'Search';
    searchForm.elements.location.placeholder = searchMode === 'sell' ? 'Your property address' : 'City, neighborhood or ZIP';
  }));
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (searchMode === 'sell') {
      $('#contact-form input[value="Selling"]').checked = true;
      const msg = $('#contact-form textarea');
      if (searchForm.elements.location.value) msg.value = `Home valuation for: ${searchForm.elements.location.value}`;
      $('#contact').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    } else {
      // TODO: connect to your MLS/IDX search. For now, jump to featured listings.
      $('#listings').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  });

  /* ---------- Reveal on scroll ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => revealIO.observe(el));

  /* ---------- Solutions tabs ---------- */
  const tabs = $$('.tabs [role="tab"]');
  const indicator = $('.tab-indicator');
  function moveIndicator(tab) {
    indicator.style.width = tab.offsetWidth + 'px';
    indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
  }
  function activateTab(tab, focus) {
    if (!tab) return;
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      const panel = $('#' + t.getAttribute('aria-controls'));
      panel.hidden = !on;
      panel.classList.toggle('active', on);
    });
    moveIndicator(tab);
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => activateTab(t));
    t.addEventListener('keydown', (e) => {
      const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (dir) { e.preventDefault(); activateTab(tabs[(i + dir + tabs.length) % tabs.length], true); }
    });
  });
  window.addEventListener('load', () => moveIndicator($('.tabs .active')));
  window.addEventListener('resize', () => moveIndicator($('.tabs .active')));
  document.fonts && document.fonts.ready.then(() => moveIndicator($('.tabs .active')));

  /* ---------- Animated counters ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target;
      const to = parseFloat(el.dataset.to);
      const dec = parseInt(el.dataset.decimals || '0', 10);
      const prefix = el.dataset.prefix || '';
      const fmt = (v) => prefix + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (reduceMotion) { el.textContent = fmt(to); return; }
      const dur = 1800; const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = fmt(to * eased);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$('.count').forEach((el) => countIO.observe(el));

  /* ---------- Listings: render, filter, favorite ---------- */
  const track = $('#listings-track');
  const FAV_KEY = 'haven-favorites';
  let favs = [];
  try { favs = JSON.parse(localStorage.getItem(FAV_KEY)) || []; } catch (_) { /* storage blocked */ }
  const saveFavs = () => { try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (_) {} };
  const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 4.3 2.4.7-1.3 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>';

  track.innerHTML = (window.LISTINGS || []).map((l) => {
    const fav = favs.includes(l.title);
    return `
    <article class="card" data-tags="${l.tags.join(' ')}">
      <div class="card-media">
        <img src="${l.img}" alt="${l.title}" loading="lazy" />
        <span class="badge">${l.badge || ''}</span>
        <button class="fav" aria-pressed="${fav}" aria-label="Save ${l.title}" data-id="${l.title}">${heart}</button>
      </div>
      <div class="card-body">
        <div class="price">${money(l.price)}</div>
        <h3>${l.title}</h3>
        <p class="addr">${l.address}</p>
        <div class="specs"><span><b>${l.beds}</b> bd</span><span><b>${l.baths}</b> ba</span><span><b>${l.sqft.toLocaleString('en-US')}</b> sqft</span></div>
      </div>
    </article>`;
  }).join('');

  track.addEventListener('click', (e) => {
    const btn = e.target.closest('.fav');
    if (!btn) return;
    const id = btn.dataset.id;
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', on);
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    favs = on ? [...favs, id] : favs.filter((f) => f !== id);
    saveFavs();
  });

  $$('.chip').forEach((chip) => chip.addEventListener('click', () => {
    $$('.chip').forEach((c) => c.classList.toggle('active', c === chip));
    const f = chip.dataset.filter;
    $$('.card', track).forEach((card) => {
      card.classList.toggle('hidden', f !== 'all' && !card.dataset.tags.split(' ').includes(f));
    });
    $('.listings-viewport').scrollTo({ left: 0 });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }));

  /* ---------- Pinned horizontal scroll (GSAP, desktop only) ---------- */
  window.addEventListener('load', () => {
    if (!window.gsap || !window.ScrollTrigger || reduceMotion) return;
    gsap.registerPlugin(ScrollTrigger);
    const section = $('.listings');
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      section.classList.add('has-pin');
      $('.hint-text').textContent = 'Keep scrolling';
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => '+=' + distance(),
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
      return () => { section.classList.remove('has-pin'); $('.hint-text').textContent = 'Swipe to see more'; tween.scrollTrigger.kill(); tween.kill(); gsap.set(track, { clearProps: 'x' }); };
    });
  });

  /* ---------- Process steps light up as you scroll ---------- */
  const stepIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add('active');
      else if (e.boundingClientRect.top > 0) e.target.classList.remove('active');
    });
  }, { rootMargin: '0px 0px -40% 0px' });
  $$('.step').forEach((s) => stepIO.observe(s));

  /* ---------- Mortgage calculator ---------- */
  const calc = $('#calc');
  const inputs = { price: $('#c-price'), down: $('#c-down'), rate: $('#c-rate') };
  const TAX_RATE = 0.011;     // 1.1% of price per year: adjust for your area
  const INS_RATE = 0.0035;    // 0.35% of price per year
  function fill(r) { r.style.setProperty('--fill', ((r.value - r.min) / (r.max - r.min)) * 100 + '%'); }
  function updateCalc() {
    const price = +inputs.price.value;
    const downPct = +inputs.down.value;
    const rate = +inputs.rate.value / 100 / 12;
    const n = +calc.querySelector('input[name="term"]:checked').value * 12;
    const loan = price * (1 - downPct / 100);
    const pi = rate === 0 ? loan / n : (loan * rate) / (1 - Math.pow(1 + rate, -n));
    const tax = (price * TAX_RATE) / 12;
    const ins = (price * INS_RATE) / 12;
    const total = pi + tax + ins;

    $('#o-price').textContent = money(price);
    $('#o-down').textContent = `${downPct}% · ${money(price * downPct / 100)}`;
    $('#o-rate').textContent = (+inputs.rate.value).toFixed(2) + '%';
    $('#o-total').textContent = money(total) + '/mo';
    $('#o-pi').textContent = money(pi);
    $('#o-tax').textContent = money(tax);
    $('#o-ins').textContent = money(ins);
    $('.calc-bar .b-pi').style.flexGrow = pi;
    $('.calc-bar .b-tax').style.flexGrow = tax;
    $('.calc-bar .b-ins').style.flexGrow = ins;
    Object.values(inputs).forEach(fill);
  }
  calc.addEventListener('input', updateCalc);
  updateCalc();

  /* ---------- Testimonials carousel ---------- */
  const carousel = $('#carousel');
  const cTrack = $('.carousel-track', carousel);
  const slides = $$('.quote', carousel);
  const dotsWrap = $('.c-dots', carousel);
  let current = 0;
  let autoTimer;
  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.setAttribute('role', 'tab');
    d.setAttribute('aria-label', `Story ${i + 1}`);
    d.addEventListener('click', () => { go(i); restart(); });
    dotsWrap.appendChild(d);
  });
  function go(i) {
    current = (i + slides.length) % slides.length;
    cTrack.style.transform = `translateX(-${current * 100}%)`;
    $$('button', dotsWrap).forEach((d, j) => d.setAttribute('aria-selected', j === current));
    slides.forEach((s, j) => s.setAttribute('aria-hidden', j !== current));
  }
  function restart() {
    clearInterval(autoTimer);
    if (!reduceMotion) autoTimer = setInterval(() => go(current + 1), 6500);
  }
  $('.c-prev', carousel).addEventListener('click', () => { go(current - 1); restart(); });
  $('.c-next', carousel).addEventListener('click', () => { go(current + 1); restart(); });
  carousel.addEventListener('mouseenter', () => clearInterval(autoTimer));
  carousel.addEventListener('mouseleave', restart);
  let startX = null;
  cTrack.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  cTrack.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 50) { go(current + (dx < 0 ? 1 : -1)); restart(); }
    startX = null;
  });
  go(0); restart();

  /* ---------- Contact form ---------- */
  const form = $('#contact-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let ok = true;
    [form.elements.name, form.elements.email].forEach((input) => {
      const valid = input.value.trim() !== '' && input.checkValidity();
      input.closest('.field').classList.toggle('invalid', !valid);
      if (!valid && ok) { input.focus(); ok = false; }
    });
    if (!ok) return;

    const btn = $('button[type="submit"]', form);
    btn.disabled = true; btn.textContent = 'Sending…';
    const endpoint = form.getAttribute('action');
    try {
      // When you add a real endpoint (e.g. Formspree), the form posts there.
      if (endpoint && endpoint !== '#') {
        const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('Request failed');
      }
      form.reset();
      $('.form-success', form).hidden = false;
      btn.textContent = 'Sent ✓';
    } catch (err) {
      btn.disabled = false; btn.textContent = 'Send message';
      alert('Sorry, something went wrong. Please call or email us instead.');
    }
  });
  $$('input', form).forEach((i) => i.addEventListener('input', () => i.closest('.field')?.classList.remove('invalid')));
})();
