(function () {
  'use strict';

  // Query "?static" disables scroll animations (used for testing/print).
  var staticMode = /[?&]static\b/.test(location.search);
  if (staticMode) return;

  document.documentElement.classList.add('js');

  var header = document.querySelector('header.site');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll('a')) : [];

  // Sticky header state
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    navLinks.forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    document.addEventListener('click', function (e) {
      if (toggle.getAttribute('aria-expanded') === 'true' &&
          !nav.contains(e.target) && !toggle.contains(e.target)) {
        setMenu(false);
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 760) setMenu(false);
    });
  }

  // Scrollspy: highlight the nav link of the section in view.
  // When a nav link is tapped, set it active immediately and freeze the
  // scrollspy until the scroll settles, so the underline does not flick
  // through every section it passes on the way.
  var spyFrozen = false;
  var spySettleTimer = null;
  // Liquid indicator: a violet blob glides between nav links, stretching toward the target.
  var navEl = document.getElementById('site-nav');
  var blob = null, blobLeft = -1, blobPlaced = false;
  var mqDesk = window.matchMedia ? window.matchMedia('(min-width: 901px)') : null;
  function placeBlob(link, animate) {
    if (!navEl) return;
    if (!blob) {
      blob = document.createElement('span');
      blob.className = 'nav-blob';
      blob.setAttribute('aria-hidden', 'true');
      blob.appendChild(document.createElement('i'));
      navEl.insertBefore(blob, navEl.firstChild);
      navEl.classList.add('has-blob');
    }
    if (!link || (mqDesk && !mqDesk.matches)) { blob.classList.remove('on'); return; }
    var l = link.offsetLeft, w = link.offsetWidth;
    var movingRight = blobLeft >= 0 ? l > blobLeft : true;
    blob.classList.toggle('to-right', movingRight);
    blob.classList.toggle('to-left', !movingRight);
    if (!blobPlaced || !animate) {
      blob.classList.add('no-anim');
      blob.style.width = w + 'px'; blob.style.transform = 'translateX(' + l + 'px)';
      void blob.offsetWidth;
      blob.classList.remove('no-anim');
    } else {
      blob.classList.remove('squish'); void blob.offsetWidth; blob.classList.add('squish');
      blob.style.width = w + 'px'; blob.style.transform = 'translateX(' + l + 'px)';
    }
    blob.classList.add('on');
    blobLeft = l; blobPlaced = true;
  }
  function currentLink() {
    for (var i = 0; i < navLinks.length; i++) {
      if (navLinks[i].classList.contains('active') || navLinks[i].classList.contains('cur')) return navLinks[i];
    }
    return null;
  }
  window.addEventListener('resize', function () { placeBlob(currentLink(), false); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placeBlob(currentLink(), false); });
  window.addEventListener('load', function () { placeBlob(currentLink(), false); });
  function setActive(id) {
    if (id === 'top-hero') id = 'services';
    navLinks.forEach(function (a) {
      var h = a.getAttribute('href') || '';
      a.classList.toggle('active', h === '#' + id || (id === 'lab' && /^(\.\.\/)?lab\/$/.test(h)));
    });
    placeBlob(currentLink(), true);
  }
  window.addEventListener('scroll', function () {
    if (!spyFrozen) return;
    if (spySettleTimer) clearTimeout(spySettleTimer);
    spySettleTimer = setTimeout(function () { spyFrozen = false; spySettleTimer = null; }, 180);
  }, { passive: true });
  navLinks.forEach(function (a) {
    a.addEventListener('click', function () {
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) !== '#') return;
      setActive(href.slice(1));
      spyFrozen = true;
      if (spySettleTimer) clearTimeout(spySettleTimer);
      // Safety net: never stay frozen longer than 1.6s.
      spySettleTimer = setTimeout(function () { spyFrozen = false; spySettleTimer = null; }, 1600);
    });
  });
  var heroEl = document.querySelector('.hero');
  if (heroEl && !heroEl.id) heroEl.id = 'top-hero';
  if (document.getElementById('services') && !currentLink()) setActive('services');
  placeBlob(currentLink(), false);
  var sections = ['top-hero', 'services', 'process', 'about', 'lab', 'contact']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      if (spyFrozen) return;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        setActive(entry.target.id);
      });
    }, { rootMargin: '-38% 0px -55% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  // Scroll fallback: the nav always has one active item (bottom of page keeps the last section).
  if (sections.length) {
    var spyTick = false;
    var spyUpdate = function () {
      spyTick = false;
      if (spyFrozen) return;
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var atBottom = (window.scrollY + vh) >= (document.documentElement.scrollHeight - 6);
      var cur = sections[0];
      sections.forEach(function (sec) {
        if (sec.getBoundingClientRect().top <= vh * 0.4) cur = sec;
      });
      if (atBottom) cur = sections[sections.length - 1];
      setActive(cur.id);
    };
    window.addEventListener('scroll', function () {
      if (!spyTick) { spyTick = true; requestAnimationFrame(spyUpdate); }
    }, { passive: true });
    window.addEventListener('resize', spyUpdate);
    spyUpdate();
  }

  // Promo video: respect reduced motion (keep poster frame still).
  var promo = document.querySelector('video.promo');
  if (promo && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    promo.removeAttribute('autoplay');
    promo.pause();
  }

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('visible'); });
  }

  // Step numerals: ease-count up to their value when revealed (skipped for reduced motion).
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nums = [];
  if (!reduce && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target, end = parseInt(el.getAttribute('data-n'), 10), t0 = null;
        cio.unobserve(el);
        function tick(t) {
          if (t0 === null) t0 = t;
          var p = Math.min((t - t0) / 1300, 1), e = 1 - Math.pow(1 - p, 3);
          el.textContent = ('0' + Math.round(e * end)).slice(-2);
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (el) { el.setAttribute('data-n', parseInt(el.textContent, 10)); cio.observe(el); });
  }
})();

/* v11: wandering flight with hover steam trail (canvas, decorative, paused when hidden, off for reduced motion) */
(function () {
  'use strict';
  var svg = document.querySelector('.hero-panel svg.robot');
  if (!svg) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hero = svg.closest('.hero') || svg.parentNode, bobEl = svg.querySelector('.r-bob');
  var cv = document.createElement('canvas');
  cv.className = 'robot-steam'; cv.setAttribute('aria-hidden', 'true');
  hero.insertBefore(cv, hero.firstChild);
  var ctx = cv.getContext('2d');
  if (!ctx) return;
  var dpr = Math.min(window.devicePixelRatio || 1, 1.5), W = 0, H = 0, sc = 1, small = false;
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  var sprites = [];
  for (var s = 0; s < 5; s++) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d');
    for (var b = 0; b < 7; b++) {
      var bx = 64 + (rnd() - 0.5) * 46, by = 64 + (rnd() - 0.5) * 46, br = 26 + rnd() * 26;
      var gr = g.createRadialGradient(bx, by, 0, bx, by, br);
      gr.addColorStop(0, 'rgba(255,255,255,0.8)');
      gr.addColorStop(0.45, 'rgba(225,208,255,0.4)');
      gr.addColorStop(1, 'rgba(190,160,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    }
    sprites.push(c);
  }
  var base = { x: 0, y: 0 }; /* svg center in hero coords, without flight offset */
  var fx = 0, fy = 0, rot = 0, pfx = 0, pfy = 0;
  function layout() {
    var hr = hero.getBoundingClientRect(), sr = svg.getBoundingClientRect();
    W = hr.width; H = hr.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    sc = svg.clientWidth / 920 || sr.width / 920;
    small = window.innerWidth < 900;
  }
  function baseCenter() {
    var hr = hero.getBoundingClientRect(), sr = svg.getBoundingClientRect();
    base.x = sr.left - hr.left + sr.width / 2 - fx;
    base.y = sr.top - hr.top + sr.height / 2 - fy;
  }
  var feet = [272, 654], parts = [], acc = 0, tNow = 0, bobPrev = 0, running = false, last = null, visible = true;
  var bobCache = 0, bobAt = -1e9;
  function bobY() {
    if (!bobEl) return 0;
    var now = performance.now();
    if (now - bobAt < 120) return bobCache;
    bobAt = now;
    var t = getComputedStyle(bobEl).transform;
    if (!t || t === 'none') { bobCache = 0; return 0; }
    try { bobCache = new DOMMatrix(t).m42 * sc; } catch (e) { bobCache = 0; }
    return bobCache;
  }
  function wander(t, dt) {
    var ax = small ? 34 : Math.min(190, W * 0.14), ay = small ? 26 : 70;
    var nx = -ax * 0.5 + ax * 0.5 * (Math.sin(t * 0.21) + 0.45 * Math.sin(t * 0.53 + 1.3)) / 1.45;
    var ny = ay * (Math.sin(t * 0.27 + 0.6) + 0.4 * Math.sin(t * 0.71 + 2.1)) / 1.4;
    pfx = fx; pfy = fy; fx = nx; fy = ny;
    var vx = (fx - pfx) / dt;
    var target = Math.max(-6, Math.min(6, vx * 0.09));
    rot += (target - rot) * Math.min(1, dt * 2.2);
    svg.style.transform = 'translate(' + fx.toFixed(2) + 'px,' + fy.toFixed(2) + 'px) rotate(' + rot.toFixed(2) + 'deg)';
  }
  function emit(by, vy0) {
    var f = rnd() < 0.5 ? 0 : 1, rr = rot * Math.PI / 180;
    var dx = (feet[f] - 460) * sc, dy = (1214 - 650) * sc + by;
    var x = base.x + fx + dx * Math.cos(rr) - dy * Math.sin(rr) + (rnd() - 0.5) * 36 * sc;
    var y = base.y + fy + dx * Math.sin(rr) + dy * Math.cos(rr) + 6 * sc;
    parts.push({ x: x, y: y, vx: (rnd() - 0.5) * 60 * sc + (f === 0 ? -10 : 10) * sc, vy: (330 + rnd() * 140) * sc - vy0 * 0.25,
      age: 0, life: 1.5 + rnd() * 1.0, r0: (14 + rnd() * 12) * sc, grow: 2.4 + rnd() * 1.8,
      sp: sprites[(rnd() * 5) | 0], p1: rnd() * 6.28, p2: rnd() * 6.28, rot: rnd() * 6.28 });
  }
  function step(dt) {
    tNow += dt;
    wander(tNow, dt);
    baseCenter();
    var by = bobY(), vy0 = ((by - bobPrev) + (fy - pfy)) / dt; bobPrev = by;
    if (vy0 > 400 * sc || vy0 < -400 * sc) vy0 = 0;
    acc += dt * 80;
    while (acc >= 1) { acc -= 1; emit(by, vy0); }
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i]; p.age += dt;
      if (p.age >= p.life) { parts.splice(i, 1); continue; }
      var l = p.age / p.life;
      p.vy *= Math.pow(0.28, dt);
      p.vy -= 22 * sc * l * dt;
      var turb = Math.sin(p.y * 0.05 / sc + tNow * 1.4 + p.p1) + 0.7 * Math.sin(p.y * 0.021 / sc - tNow * 0.9 + p.p2);
      p.vx += turb * 230 * sc * Math.sqrt(l) * dt;
      p.vx *= Math.pow(0.7, dt);
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var hx = base.x + fx, hy = base.y + fy + 130 * sc, R = 680 * sc;
    ctx.save(); ctx.translate(hx, hy); ctx.scale(1, 0.92);
    var hg = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.05);
    hg.addColorStop(0, 'rgba(205,184,255,0.95)'); hg.addColorStop(0.5, 'rgba(160,118,248,0.75)'); hg.addColorStop(0.78, 'rgba(115,66,225,0.3)'); hg.addColorStop(1, 'rgba(90,40,200,0)');
    ctx.restore();
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], l = p.age / p.life;
      ctx.globalAlpha = Math.min(l / 0.12, 1) * Math.pow(1 - l, 1.4) * 0.3;
      var r = p.r0 * (1 + p.grow * Math.pow(l, 0.7));
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + l * 0.6);
      ctx.drawImage(p.sp, -r, -r, r * 2, r * 2); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  var lastDraw = -1e9;
  function frame(ts) {
    if (!running) return;
    if (ts - lastDraw < 32) { requestAnimationFrame(frame); return; }
    lastDraw = ts;
    if (last === null) last = ts;
    var dt = Math.min((ts - last) / 1000, 0.05); last = ts;
    if (dt <= 0) { requestAnimationFrame(frame); return; }
    var n = Math.max(1, Math.round(dt / (1 / 60))), h = dt / n;
    for (var k = 0; k < n; k++) step(h);
    draw();
    requestAnimationFrame(frame);
  }
  function start() { if (running || !visible || document.hidden) return; running = true; last = null; requestAnimationFrame(frame); }
  function stop() { running = false; }
  layout(); window.addEventListener('resize', layout);
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; visible ? start() : stop(); }).observe(hero);
  }
  start();
})();


/* v11: menu overlay and section dots */
(function () {
  'use strict';
  var btn = document.querySelector('.rail-menu'), ov = document.getElementById('menu-overlay'), nav = document.getElementById('site-nav');
  if (btn && ov && nav) {
    var box = ov.querySelector('nav');
    nav.querySelectorAll('a:not(.nav-cta)').forEach(function (a) { var c = a.cloneNode(true); box.appendChild(c); });
    var cta = nav.querySelector('.nav-cta'); if (cta) box.appendChild(cta.cloneNode(true));
    box.querySelectorAll('a').forEach(function (a) { a.className = ''; a.addEventListener('click', close); });
    function open() { ov.hidden = false; btn.setAttribute('aria-expanded', 'true'); var f = box.querySelector('a'); if (f) f.focus(); }
    function close() { ov.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    btn.addEventListener('click', open);
    ov.querySelector('.menu-close').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ov.hidden) close(); });
  }
  var dots = document.querySelectorAll('.dots a');
  if (dots.length && 'IntersectionObserver' in window) {
    var map = {};
    dots.forEach(function (d) { map[d.getAttribute('data-s')] = d; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id || 'top';
        dots.forEach(function (d) { d.classList.remove('on'); });
        if (map[id]) map[id].classList.add('on');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    var hero = document.querySelector('.hero'); if (hero) { hero.id = hero.id || 'top-hero'; map['top-hero'] = map.top; io.observe(hero); }
    ['services', 'process', 'about'].forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
})();

/* v24: press animation, flat ripple from the pointer, short delay so a link click shows it */
(function () {
  'use strict';
  var sel = '.btn, .nav-toggle, .lb-back, .lb-watch, .menu-close, .menu-overlay nav a, #site-nav a';
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest ? e.target.closest(sel) : null;
    if (!el) return;
    var r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
    var s = document.createElement('span');
    s.className = 'rip';
    s.style.width = s.style.height = d + 'px';
    s.style.left = (e.clientX - r.left - d / 2) + 'px';
    s.style.top = (e.clientY - r.top - d / 2) + 'px';
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    if (el.classList.contains('lb-watch')) { el.style.overflow = 'hidden'; }
    el.appendChild(s);
    el.classList.add('pressed');
    setTimeout(function () { el.classList.remove('pressed'); }, 180);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 650);
  }, { passive: true });
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a || !a.matches(sel)) return;
    var h = a.getAttribute('href') || '';
    if (!h || h.charAt(0) === '#' || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    setTimeout(function () { window.location.href = a.href; }, 230);
  });
})();

/* v26: floating jump-to-bottom / back-to-top button */
(function () {
  'use strict';
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'jump';
  b.setAttribute('aria-label', 'Scroll to the bottom of the page');
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';
  document.body.appendChild(b);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function update() {
    var doc = document.documentElement, max = doc.scrollHeight - window.innerHeight, y = window.pageYOffset;
    var canScroll = max > 160;
    var atBottom = y >= max - 120;
    b.classList.toggle('show', canScroll);
    b.classList.toggle('up', atBottom);
    b.setAttribute('aria-label', atBottom ? 'Scroll back to the top' : 'Scroll to the bottom of the page');
  }
  b.addEventListener('click', function () {
    var doc = document.documentElement, max = doc.scrollHeight - window.innerHeight;
    var up = window.pageYOffset >= max - 120;
    window.scrollTo({ top: up ? 0 : max, behavior: reduce ? 'auto' : 'smooth' });
  });
  b.addEventListener('pointerdown', function (e) {
    b.classList.add('pressed'); setTimeout(function () { b.classList.remove('pressed'); }, 180);
    if (reduce) return;
    var r = b.getBoundingClientRect(), d = r.width * 2, s = document.createElement('span');
    s.className = 'rip'; s.style.width = s.style.height = d + 'px';
    s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(s); setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 650);
  }, { passive: true });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* v26: dark / light switch, remembered in localStorage */
(function () {
  'use strict';
  var wrap = document.querySelector('header.site .nav-wrap');
  if (!wrap) return;
  var root = document.documentElement;
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'theme-switch'; b.setAttribute('role', 'switch');
  b.innerHTML = '<span class="ts-ico ts-l"><svg  viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></span><span class="ts-ico ts-r"><svg  viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 14.5A9 9 0 1 1 9.5 3a7 7 0 0 0 11.5 11.5z"/></svg></span><span class="knob"><svg class="moon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 14.5A9 9 0 1 1 9.5 3a7 7 0 0 0 11.5 11.5z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></span>';
  function sync() {
    var light = root.classList.contains('light');
    b.setAttribute('aria-checked', light ? 'true' : 'false');
    b.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
  }
  b.addEventListener('click', function () {
    var light = root.classList.toggle('light');
    try { localStorage.setItem('velqora-theme', light ? 'light' : 'dark'); } catch (e) {}
    sync();
  });
  function place() {
    var mobile = window.matchMedia('(max-width:860px)').matches;
    var brand = wrap.querySelector('.brand');
    if (mobile && brand) { if (brand.nextElementSibling !== b) wrap.insertBefore(b, brand.nextSibling); }
    else if (wrap.lastElementChild !== b) wrap.appendChild(b);
  }
  place();
  window.addEventListener('resize', place);
  sync();
})();

/* v38: the floating jump button never covers a number, a title or a button */
(function () {
  'use strict';
  var b = null, queued = false, cache = null;
  function measure() {
    var out = [], sy = window.scrollY || window.pageYOffset;
    document.querySelectorAll('.service').forEach(function (el) {
      var r = el.getBoundingClientRect(), cs = getComputedStyle(el, '::before');
      var fs = parseFloat(cs.fontSize) || 0;
      if (!fs) return;
      var right = parseFloat(cs.right), top = parseFloat(cs.top);
      if (isNaN(right) || isNaN(top)) return;
      var w = fs * 1.25;
      out.push({ left: r.right - right - w, right: r.right - right, top: r.top + sy + top, bottom: r.top + sy + top + fs });
    });
    document.querySelectorAll('.service .icon, .btn, .social a').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width && r.height) out.push({ left: r.left, right: r.right, top: r.top + sy, bottom: r.bottom + sy });
    });
    cache = out;
  }
  function check() {
    b = b || document.querySelector('.jump');
    if (!b) return;
    if (!b.classList.contains('show')) { b.classList.remove('ovl'); return; }
    if (!cache) measure();
    var r = b.getBoundingClientRect(), sy = window.scrollY || window.pageYOffset;
    var t = r.top + sy, bo = r.bottom + sy, hit = false;
    for (var i = 0; i < cache.length; i++) {
      var x = cache[i];
      if (!(x.right < r.left || x.left > r.right || x.bottom < t || x.top > bo)) { hit = true; break; }
    }
    b.classList.toggle('ovl', hit);
  }
  function sched() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; check(); }); }
  function remeasure() { cache = null; sched(); }
  window.addEventListener('scroll', sched, { passive: true });
  window.addEventListener('resize', remeasure);
  window.addEventListener('load', remeasure);
  window.addEventListener('orientationchange', remeasure);
  setTimeout(remeasure, 400);
  setTimeout(remeasure, 1600);
})();

/* v39 perf: stop the mascot loops while the character is offscreen */
(function () {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  var moving = document.querySelectorAll('.r-bob, .r-head, .r-head2, .r-ant, .r-eye, .r-arm-r, .r-arm-l, .r-shadow');
  var roots = [];
  moving.forEach(function (n) { var svg = n.closest('svg'); if (svg && roots.indexOf(svg) === -1) roots.push(svg); });
  roots.forEach(function (svg) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { svg.classList.toggle('anim-pause', !e.isIntersecting); });
    }, { rootMargin: '150px' }).observe(svg);
  });
})();
