/* RK Vridhi Digital - site-wide motion layer (pairs with css/rk-motion.css). No libraries.
   1) Detects card-like boxes on every page -> colourful animated cards (rotating palette).
   2) Cursor glow on card hover, staggered scroll entrance.
   3) Particle Trail Engine (nodes repel from the pointer) injected into hero / CTA / offer bands.
   4) Scroll progress bar. All of it respects prefers-reduced-motion. */
(function (w, d) {
  'use strict';
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = w.matchMedia && w.matchMedia('(pointer: coarse)').matches;

  /* ---------- 1. card detection ---------- */
  var CARD_RE = /(^|[\s_-])(card|tcard|tile|box|panel|col|step|tt|stat|pillar|block)($|[\s_-])|-card|-tile|-box|-panel|-col\b|-step\b/i;
  var SKIP_ANCESTOR = 'footer, nav, dialog, form, .cp-dialog, .gp-modal, .modal, [role="dialog"], .cookie, [class*="cookie"], .cp-offer, .cp-cmp';
  var LITE_RE = /(^|\s)(gp-card|pk-card|anniversary-offer__panel|anniversary-offer)(\s|$)/;
  var SKIP_CLS = /(^|\s)(faq-item|author-block|date-reading-block|card-grid|cards|card-tag|btn-block|two-col|auto-two-col|footer-col|loc-pills|cs-tiles|anniversary-offer__cards|anniversary-offer__card-text|gp-pi|gp-pt|stat-ic|stat-num|stat-lab|stat-wave|cta-box|consult-card-inner|service-card-box)(\s|$)/;

  function isCard(el) {
    var cn = el.getAttribute('class') || '';
    if (!cn || SKIP_CLS.test(cn)) return false;
    var hit = false, parts = cn.split(/\s+/);
    for (var i = 0; i < parts.length; i++) { if (CARD_RE.test(parts[i])) { hit = true; break; } }
    if (!hit || el.closest(SKIP_ANCESTOR)) return false;
    var r = el.getBoundingClientRect();
    if (r.width < 140 || r.height < 56 || r.width > 1100) return false;
    var cs = getComputedStyle(el);
    if ((parseFloat(cs.borderTopLeftRadius) || 0) < 6) return false;
    var hasBg = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.backgroundImage !== 'none';
    return hasBg || parseFloat(cs.borderTopWidth) > 0;
  }

  function decorate() {
    var cand = d.querySelectorAll('[class*="card"],[class*="tile"],[class*="box"],[class*="panel"],[class*="-col"],[class*="step"],[class~="tt"],[class~="tcard"],[class*="stat"],[class*="pillar"],[class*="block"]');
    var counters = new Map(), cards = [];
    cand.forEach(function (el) {
      if (el.hasAttribute('data-rk-done')) return;
      var cn = el.getAttribute('class') || '';
      var lite = LITE_RE.test(cn);
      if (!lite && !isCard(el)) return;
      el.setAttribute('data-rk-done', '1');
      var p = el.parentNode, n = counters.get(p) || 0; counters.set(p, n + 1);
      el.classList.add(lite ? 'rk-lite' : 'rk-card');
      if (!lite) el.setAttribute('data-rk', String(n % 6));
      el.style.setProperty('--i', String(Math.min(n, 8)));
      cards.push(el);
      if (!coarse) {
        el.addEventListener('pointermove', function (e) {
          var b = el.getBoundingClientRect();
          el.style.setProperty('--mx', (e.clientX - b.left) + 'px');
          el.style.setProperty('--my', (e.clientY - b.top) + 'px');
        }, { passive: true });
      }
    });
    entrance(cards);
  }

  /* ---------- 2. staggered entrance ---------- */
  function entrance(cards) {
    if (reduce || !('IntersectionObserver' in w)) return;
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        var el = x.target; io.unobserve(el);
        el.style.transitionDelay = (Number(el.style.getPropertyValue('--i')) || 0) * 70 + 'ms';
        el.classList.remove('rk-pre'); el.classList.add('rk-in');
        setTimeout(function () { el.style.transitionDelay = ''; }, 1000);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    cards.forEach(function (el) {
      if (el.classList.contains('reveal')) return;          /* existing reveal system handles these */
      var b = el.getBoundingClientRect();
      if (b.top < w.innerHeight * 0.92 && b.bottom > 0) return;   /* already in view: no hide/flash */
      el.classList.add('rk-pre'); io.observe(el);
    });
  }

  /* ---------- 3. Particle Trail Engine ---------- */
  function Field(canvas, rgb) {
    var host = canvas.parentElement, g = canvas.getContext('2d');
    if (!g) return;
    var W = 0, H = 0, dpr = 1, P = [], raf = 0, running = false, visible = true, lastT = 0;
    var ptr = { x: -999, y: -999, vx: 0, vy: 0, on: false };
    var LINK = 118, R = 130;
    function size() {
      var b = host.getBoundingClientRect();
      W = Math.max(1, b.width); H = Math.max(1, b.height);
      dpr = Math.min(w.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(W * H / 9500); n = Math.max(16, Math.min(coarse || W < 640 ? 30 : 60, n));
      while (P.length < n) P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22, r: .8 + Math.random() * 1.5 });
      P.length = n; if (!running) draw();
    }
    function step() {
      for (var i = 0, p; i < P.length; i++) {
        p = P[i];
        if (ptr.on) {
          var dx = p.x - ptr.x, dy = p.y - ptr.y, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < R && dist > .01) { var f = 1 - dist / R; f *= f; p.vx += (dx / dist) * f * 1.9 + ptr.vx * f * .02; p.vy += (dy / dist) * f * 1.9 + ptr.vy * f * .02; }
        }
        p.vx *= .965; p.vy *= .965; p.vx += (Math.random() - .5) * .018; p.vy += (Math.random() - .5) * .018;
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
      }
      ptr.vx *= .85; ptr.vy *= .85;
    }
    function draw() {
      g.clearRect(0, 0, W, H); g.lineWidth = 1;
      var i, j, a, b, dx, dy, dd;
      for (i = 0; i < P.length; i++) { a = P[i];
        for (j = i + 1; j < P.length; j++) { b = P[j]; dx = a.x - b.x; dy = a.y - b.y; dd = dx * dx + dy * dy;
          if (dd < LINK * LINK) { g.strokeStyle = 'rgba(' + rgb + ',' + ((1 - Math.sqrt(dd) / LINK) * .34).toFixed(3) + ')'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } } }
      g.fillStyle = 'rgba(' + rgb + ',.75)';
      for (i = 0; i < P.length; i++) { a = P[i]; g.beginPath(); g.arc(a.x, a.y, a.r, 0, 6.2832); g.fill(); }
    }
    function loop(t) { if (!running) return; if (t - lastT > 14) { lastT = t; step(); draw(); } raf = w.requestAnimationFrame(loop); }
    function start() { if (reduce || running || !visible || d.hidden) return; running = true; raf = w.requestAnimationFrame(loop); }
    function stop() { running = false; if (raf) w.cancelAnimationFrame(raf); }
    function move(e) { var b = host.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (ptr.on) { ptr.vx = x - ptr.x; ptr.vy = y - ptr.y; } ptr.x = x; ptr.y = y; ptr.on = true; }
    function leave() { ptr.on = false; }
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerleave', leave, { passive: true });
    if ('ResizeObserver' in w) new ResizeObserver(size).observe(host); else w.addEventListener('resize', size);
    if ('IntersectionObserver' in w) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; visible ? start() : stop(); }).observe(host);
    d.addEventListener('visibilitychange', function () { d.hidden ? stop() : start(); });
    size(); if (reduce) { for (var k = 0; k < 40; k++) step(); draw(); } else start();
  }

  /* is the band dark enough for light particles? walk up to the first opaque background */
  function lum(el) {
    for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
      var m = getComputedStyle(n).backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (m) { var v = m[1].split(',').map(parseFloat); if (v.length < 4 || v[3] > .5) return (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255; }
    }
    return 0.05;
  }
  var HOSTS = '.page-hero, section.hero, header.hero, .bm-hero, .cs-hero, .cs-cta, .an-cta, .rk-leak-cta, .pw-cta, .anniversary-offer, .blog-cta-footer, .cta-box';
  function particles() {
    d.querySelectorAll(HOSTS).forEach(function (h) {
      if (h.querySelector(':scope > .rk-pf') || h.closest('.rk-pf-host') && h.closest('.rk-pf-host') !== h && h.matches('.cta-box')) return;
      if (h.getBoundingClientRect().height > 1000 || lum(h) > 0.55) return;
      var c = d.createElement('canvas'); c.className = 'rk-pf'; c.setAttribute('aria-hidden', 'true');
      h.classList.add('rk-pf-host'); h.insertBefore(c, h.firstChild);
      Field(c, '245,205,110');
    });
  }

  /* ---------- 4. scroll progress ---------- */
  function progress() {
    if (reduce) return;
    var bar = d.createElement('div'); bar.className = 'rk-progress'; bar.setAttribute('aria-hidden', 'true'); d.body.appendChild(bar);
    var tick = false;
    function upd() { var h = d.documentElement.scrollHeight - w.innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, w.scrollY / h) : 0) + ')'; tick = false; }
    w.addEventListener('scroll', function () { if (!tick) { tick = true; w.requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  function init() { try { decorate(); particles(); progress(); } catch (e) { if (w.console) console.warn('rk-motion', e); } }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
  w.addEventListener('load', function () { try { decorate(); } catch (e) {} });
})(window, document);
