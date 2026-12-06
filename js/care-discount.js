/* RK Vridhi Digital - Pricing + Loyalty Reward engine (single source of truth for every package)
   Two independent pricing models:
     fixed_monthly      one fixed monthly price, no setup fee.  months x price.  No automatic reward.
     setup_maintenance  one-time setupFee + optional monthlyMaintenanceFee (from month 2).
                        Three separate values are shown - they are never added together:
                          Initial Investment      = setupFee
                          6-Month Maintenance     = fee x 6  (minus Loyalty Reward when eligible)
                          Annual Maintenance      = fee x 12 (minus Loyalty Reward when eligible)
   Card attributes on .cp-offer:
     data-cp-type="fixed_monthly|setup_maintenance"   data-cp-name   data-cp-price (monthly fee)
     data-cp-setup (setup_maintenance only)   data-cp-from="1" ("From" prefix)   data-cp-required="1" (maintenance mandatory)
     data-cp-setup-label / data-cp-fee-label / data-cp-enquire
   Rounding: final value = whole rupees; reward = subtotal - final, so figures always add up exactly.
*/
(function (w, d) {
  'use strict';

  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function track(o) { try { (w.dataLayer = w.dataLayer || []).push(o); } catch (e) {} }
  function inr(n) { return '\u20B9' + Number(n).toLocaleString('en-IN'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------------- pricing engine ---------------- */
  var ELIGIBLE_FROM = 14999;
  var REWARD_PCT = { 6: 10, 12: 20 };

  function calculateFixedMonthly(monthlyPrice, months) { return monthlyPrice * months; }

  function isLoyaltyEligible(p) {
    return p.pricingType === 'setup_maintenance' && p.setupFee >= ELIGIBLE_FROM && p.monthlyMaintenanceFee > 0;
  }

  function maintenanceValue(p, months) {
    var subtotal = p.monthlyMaintenanceFee * months;
    var pct = (isLoyaltyEligible(p) && REWARD_PCT[months]) || 0;
    var final = Math.floor((subtotal * (100 - pct) + 50) / 100);
    return { months: months, subtotal: subtotal, pct: pct, reward: subtotal - final, final: final };
  }

  function quote(p) {
    if (p.pricingType === 'fixed_monthly') {
      return { type: 'fixed_monthly', m1: p.monthlyPrice, m6: calculateFixedMonthly(p.monthlyPrice, 6), m12: calculateFixedMonthly(p.monthlyPrice, 12) };
    }
    return {
      type: 'setup_maintenance',
      initialInvestment: p.setupFee,
      eligible: isLoyaltyEligible(p),
      hasMaintenance: p.monthlyMaintenanceFee > 0,
      six: p.monthlyMaintenanceFee > 0 ? maintenanceValue(p, 6) : null,
      annual: p.monthlyMaintenanceFee > 0 ? maintenanceValue(p, 12) : null
    };
  }

  w.RKV_PRICING = { quote: quote, isLoyaltyEligible: isLoyaltyEligible, maintenanceValue: maintenanceValue, calculateFixedMonthly: calculateFixedMonthly };

  /* read a package config from data attributes (nothing is hard-coded in the pages' scripts) */
  function cfgFrom(el) {
    var type = el.getAttribute('data-cp-type') || (el.hasAttribute('data-cp-setup') ? 'setup_maintenance' : 'fixed_monthly');
    var price = parseInt(el.getAttribute('data-cp-price'), 10) || 0;
    var setup = parseInt(el.getAttribute('data-cp-setup'), 10) || 0;
    var card = el.closest ? el.closest('.gp-card, .pkg-card, .trend-col, .monthly-pkg-card, .dev-pkg-card') : null;
    var go = card && card.querySelector('a.gp-go, .pkg-ctas a.btn-primary, a.btn-primary');
    var p = { pricingType: type, name: el.getAttribute('data-cp-name') || 'Package' };
    if (type === 'fixed_monthly') p.monthlyPrice = price; else { p.setupFee = setup; p.monthlyMaintenanceFee = price; }
    p.from = el.getAttribute('data-cp-from') === '1';
    p.required = el.getAttribute('data-cp-required') === '1';
    p.setupLabel = el.getAttribute('data-cp-setup-label') || 'One-time setup & deployment';
    p.feeLabel = el.getAttribute('data-cp-fee-label') || 'Pricing';
    p.enquire = el.getAttribute('data-cp-enquire') || (go ? go.getAttribute('href') : '');
    return p;
  }

  function withPlan(href, plan) {
    if (!href || href.indexOf('package=') === -1) return href;
    var h = href.indexOf('#'), hash = h > -1 ? href.slice(h) : '', base = h > -1 ? href.slice(0, h) : href;
    base = base.replace(/(package=)([^&]*)/, function (m, k, v) {
      return k + v.split('%20%E2%80%94%20')[0] + (plan ? '%20%E2%80%94%20' + encodeURIComponent(plan) : '');
    });
    return base + hash;
  }

  /* ---------------- labels ---------------- */
  function pre(p) { return p.from ? 'From ' : ''; }
  function plus(p) { return p.from ? '+' : ''; }
  function rewardTag(pct) { return pct + '% Loyalty Reward'; }

  /* ================= Dialog (one shared instance) ================= */
  var dlg, ctx = null, sel = 6, lastFocus = null, Q = null;

  function buildDialog() {
    if (dlg) return;
    dlg = d.createElement('dialog');
    dlg.className = 'cp-dialog';
    dlg.setAttribute('aria-labelledby', 'cpTitle');
    dlg.innerHTML =
      '<div class="cp-dlg__head">' +
        '<canvas class="pf-canvas" data-particlefield data-pf-color="245,215,110" aria-hidden="true"></canvas>' +
        '<button type="button" class="cp-dlg__x" aria-label="Close">&times;</button>' +
        '<p class="cp-dlg__eyebrow" id="cpEyebrow"></p>' +
        '<h3 id="cpTitle" class="cp-dlg__title"></h3>' +
        '<p class="cp-dlg__plan" id="cpPlan"></p>' +
      '</div>' +
      '<div class="cp-dlg__body">' +
        '<div class="cp-plans" id="cpPlans" role="radiogroup" aria-label="Choose your pricing"></div>' +
        '<div class="cp-faq" id="cpFaq"></div>' +
        '<div class="cp-dlg__cta"><a class="cp-dlg__go" id="cpGo" href="#">Enquire about this package</a>' +
          '<a class="cp-dlg__close cp-dlg__wa" id="cpWa" href="#" target="_blank" rel="noopener">Discuss price on WhatsApp</a>' +
          '<button type="button" class="cp-dlg__close">Close</button></div>' +
      '</div>';
    d.body.appendChild(dlg);

    dlg.querySelectorAll('.cp-dlg__x, button.cp-dlg__close').forEach(function (b) { b.addEventListener('click', close); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener('close', function () {
      d.documentElement.classList.remove('cp-lock');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    });
    dlg.querySelector('#cpPlans').addEventListener('change', function (e) {
      if (e.target && e.target.name === 'cpPlan') setSel(parseInt(e.target.value, 10), true);
    });
    dlg.querySelector('#cpGo').addEventListener('click', function () {
      track({ event: 'pricing_enquire_click', package_name: ctx.name, plan_months: sel });
    });
    dlg.querySelector('#cpWa').addEventListener('click', function () {
      track({ event: 'pricing_whatsapp_click', package_name: ctx.name, plan_months: sel });
    });
    if (w.RKV_PF) w.RKV_PF.scan(dlg);
  }

  function row(label, val, cls) { return '<div class="cp-row' + (cls ? ' ' + cls : '') + '"><span>' + label + '</span><b>' + val + '</b></div>'; }

  /* sel: 0 = initial investment (setup_maintenance), 1 / 6 / 12 = months */
  function planCard(m) {
    var p = ctx, head, body = '', tag = '', P = pre(p), Z = plus(p);
    if (p.pricingType === 'fixed_monthly') {
      var months = m, tot = calculateFixedMonthly(p.monthlyPrice, months);
      head = m === 1 ? '1 Month' : (m === 6 ? '6 Months' : '1 Year (12 Months)');
      body = row('Monthly price', P + inr(p.monthlyPrice) + ' <small>/ month</small>') +
             row('Duration', months + (months === 1 ? ' month' : ' months')) +
             '<div class="cp-total' + (m === 1 ? ' cp-total--plain' : '') + '"><span>Estimated total for ' + months + (months === 1 ? ' month' : ' months') + '</span><b data-to="' + tot + '">' + P + inr(tot) + '</b><i>Fixed monthly price &middot; no setup fee</i></div>';
      return '<label class="cp-plan" data-m="' + m + '">' + tag + '<input type="radio" name="cpPlan" value="' + m + '"><span class="cp-plan__head">' + head + '</span>' + body + '</label>';
    }
    if (m === 0) {
      head = 'Initial Investment';
      body = row(esc(p.setupLabel), P + inr(p.setupFee) + Z) +
             '<div class="cp-total cp-total--plain"><span>One-time amount</span><b>' + P + inr(p.setupFee) + Z + '</b><i>Charged once &middot; maintenance is shown separately</i></div>';
    } else {
      var r = maintenanceValue(p, m);
      head = m === 6 ? '6-Month Maintenance Value' : 'Annual Maintenance Value';
      if (m === 12 && r.pct) tag = '<em class="cp-tag">Best value</em>';
      body = row('Maintenance <small>' + P + inr(p.monthlyMaintenanceFee) + Z + ' &times; ' + m + ' months, from month 2</small>', P + inr(r.subtotal) + Z);
      if (r.pct) body += row(rewardTag(r.pct), '&minus; ' + inr(r.reward), 'cp-row--off');
      body += '<div class="cp-total"><span>' + (r.pct ? 'Final estimated maintenance value' : 'Estimated maintenance value') + '</span><b data-to="' + r.final + '">' + P + inr(r.final) + Z + '</b>' +
              '<i>' + (r.pct ? rewardTag(r.pct) + ' included' : 'Standard rate') + ' &middot; setup not included</i></div>';
    }
    return '<label class="cp-plan" data-m="' + m + '">' + tag + '<input type="radio" name="cpPlan" value="' + m + '"><span class="cp-plan__head">' + head + '</span>' + body + '</label>';
  }

  function renderPlans() {
    var list = ctx.pricingType === 'fixed_monthly' ? [1, 6, 12] : (ctx.monthlyMaintenanceFee > 0 ? [0, 6, 12] : [0]);
    dlg.querySelector('#cpPlans').innerHTML = list.map(planCard).join('');
  }

  function renderHead() {
    var p = ctx, eyebrow, title, faq = '';
    if (p.pricingType === 'fixed_monthly') {
      eyebrow = 'Pricing &middot; fixed monthly';
      title = 'Choose <span>1 month</span>, <span>6 months</span> or <span>1 year</span>';
      faq = '<details><summary>Is there a setup fee?</summary><p>No. This package has one fixed monthly price with no separate setup or deployment fee.</p></details>';
    } else if (!(p.monthlyMaintenanceFee > 0)) {
      eyebrow = 'Pricing &middot; initial investment';
      title = 'Your <span>one-time</span> initial investment';
      faq = '<details><summary>What about ongoing management?</summary><p>Optional ongoing management, where applicable, is confirmed in your written proposal. It is never added to the initial investment.</p></details>';
    } else if (isLoyaltyEligible(p)) {
      eyebrow = 'Pricing &middot; Loyalty Reward on maintenance';
      title = '<span>10% Loyalty Reward</span> on 6 months &middot; <span>20% Loyalty Reward</span> on 12 months';
      faq = '<details><summary>What does the Loyalty Reward cover?</summary><p>The reward applies only to the optional monthly maintenance for the plan you choose. Setup, deployment, ad budgets and third-party charges are never part of it.</p></details>';
    } else {
      eyebrow = 'Pricing &middot; setup and maintenance shown separately';
      title = 'Initial investment, then <span>6 months</span> or <span>1 year</span> of maintenance';
    }
    dlg.querySelector('#cpEyebrow').innerHTML = eyebrow;
    dlg.querySelector('#cpTitle').innerHTML = title;
    dlg.querySelector('#cpPlan').textContent = p.name;
    faq += '<details><summary>' + (p.pricingType === 'setup_maintenance' ? 'Is maintenance compulsory?' : 'What is not included?') + '</summary><p>' +
      (p.pricingType === 'setup_maintenance'
        ? (p.required ? 'Maintenance is required for this package, with a 6-month minimum. ' : 'Maintenance is optional and starts from month 2. The estimates are not an advance payment. ') + 'Ad budgets, API usage, messaging and other third-party charges are separate. GST extra.'
        : 'Ad budgets, API usage, messaging and other third-party charges are separate. GST extra.') +
      '</p></details>';
    dlg.querySelector('#cpFaq').innerHTML = faq;
  }

  function countUp(el) {
    if (!el) return;
    var to = parseInt(el.getAttribute('data-to'), 10);
    var txt = el.textContent, P = txt.indexOf('From') === 0 ? 'From ' : '', Z = /\+$/.test(txt) ? '+' : '';
    if (!to || reduce) return;
    var t0 = null, dur = 900;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var pr = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - pr, 3);
      el.textContent = P + inr(Math.round(to * e)) + Z;
      if (pr < 1) w.requestAnimationFrame(step); else el.textContent = P + inr(to) + Z;
    }
    w.requestAnimationFrame(step);
  }

  function setSel(m, fromUser) {
    sel = m;
    dlg.querySelectorAll('.cp-plan').forEach(function (c) {
      var on = parseInt(c.getAttribute('data-m'), 10) === m;
      c.classList.toggle('is-on', on);
      c.querySelector('input').checked = on;
      if (on) countUp(c.querySelector('.cp-total b[data-to]'));
    });
    var plan;
    if (ctx.pricingType === 'fixed_monthly') plan = m === 1 ? 'Monthly' : m + '-Month plan';
    else if (m === 0) plan = 'Initial Investment';
    else { var r = maintenanceValue(ctx, m); plan = (m === 6 ? '6-Month' : 'Annual') + ' Maintenance' + (r.pct ? ' (' + rewardTag(r.pct) + ')' : ''); }
    var go = dlg.querySelector('#cpGo');
    go.setAttribute('href', withPlan(ctx.enquire, plan));
    go.textContent = 'Enquire about this package';
    dlg.querySelector('#cpWa').setAttribute('href', 'https://wa.me/917837897701?text=' + encodeURIComponent('Hi, I am interested in ' + ctx.name + ' (' + plan + '). I would like to discuss the pricing.'));
    if (fromUser) track({ event: 'pricing_option_select', package_name: ctx.name, plan_months: m });
  }

  function open(p, start) {
    buildDialog();
    ctx = p;
    lastFocus = d.activeElement;
    renderHead();
    renderPlans();
    setSel(start, false);
    d.documentElement.classList.add('cp-lock');
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    track({ event: 'pricing_details_open', package_name: p.name });
  }
  function close() { if (dlg.close) dlg.close(); else { dlg.removeAttribute('open'); d.documentElement.classList.remove('cp-lock'); } }

  /* ================= Inline price block (cards) ================= */
  function valHtml(p, r) {
    var P = pre(p), Z = plus(p);
    return (r.pct ? '<s>' + P + inr(r.subtotal) + Z + '</s>' : '') + '<b>' + P + inr(r.final) + Z + '</b>';
  }

  function buildCompare(el) {
    var p = cfgFrom(el), P = pre(p), Z = plus(p), rows = '', note, title, first;
    if (p.pricingType === 'fixed_monthly') {
      if (!p.monthlyPrice) return;
      title = esc(p.feeLabel) + ' <small>1 month &middot; 6 months &middot; 1 year</small>';
      rows =
        '<button type="button" class="cp-r" data-m="1"><span class="cp-r__l"><b>1 Month</b><i>Fixed monthly price</i></span><span class="cp-r__v cp-r__v--plain"><b>' + P + inr(p.monthlyPrice) + '</b></span></button>' +
        '<button type="button" class="cp-r" data-m="6"><span class="cp-r__l"><b>6 Months</b><i>' + inr(p.monthlyPrice) + ' &times; 6</i></span><span class="cp-r__v"><b>' + P + inr(calculateFixedMonthly(p.monthlyPrice, 6)) + '</b></span></button>' +
        '<button type="button" class="cp-r" data-m="12"><span class="cp-r__l"><b>1 Year</b><i>' + inr(p.monthlyPrice) + ' &times; 12</i></span><span class="cp-r__v"><b>' + P + inr(calculateFixedMonthly(p.monthlyPrice, 12)) + '</b></span></button>';
      note = 'One fixed monthly price. No separate setup or deployment fee. GST extra.';
      first = 1;
    } else {
      title = 'Pricing <small>setup and maintenance shown separately</small>';
      rows = '<button type="button" class="cp-r" data-m="0"><span class="cp-r__l"><b>Initial Investment</b><i>' + esc(p.setupLabel) + '</i></span><span class="cp-r__v cp-r__v--plain"><b>' + P + inr(p.setupFee) + Z + '</b></span></button>';
      if (p.monthlyMaintenanceFee > 0) {
        var r6 = maintenanceValue(p, 6), r12 = maintenanceValue(p, 12);
        rows +=
          '<button type="button" class="cp-r" data-m="6"><span class="cp-r__l"><b>6-Month Maintenance</b>' + (r6.pct ? '<em>' + rewardTag(r6.pct) + '</em>' : '<i>Standard rate</i>') + '</span><span class="cp-r__v">' + valHtml(p, r6) + '</span></button>' +
          '<button type="button" class="cp-r' + (r12.pct ? ' cp-r--best' : '') + '" data-m="12"><span class="cp-r__l"><b>Annual Maintenance</b>' + (r12.pct ? '<em>' + rewardTag(r12.pct) + '</em>' : '<i>Standard rate</i>') + '</span><span class="cp-r__v">' + valHtml(p, r12) + '</span></button>';
        note = 'Maintenance ' + P + inr(p.monthlyMaintenanceFee) + Z + '/month ' + (p.required ? '(required, 6-month minimum)' : '(optional)') + ', from month 2. Estimates cover maintenance only and are not an advance payment. Setup is charged once. GST extra.';
      } else {
        note = 'Optional ongoing management, where applicable, is confirmed in your written proposal and is never added to the initial investment. GST extra.';
      }
      first = 0;
    }
    el.innerHTML =
      '<div class="cp-cmp">' +
        '<p class="cp-cmp__t">' + title + '</p>' + rows +
        '<p class="cp-cmp__n">' + note + '</p>' +
        '<button type="button" class="cp-cmp__go" aria-haspopup="dialog">View full pricing details <i aria-hidden="true">&rsaquo;</i></button>' +
      '</div>';
    el.querySelectorAll('.cp-r').forEach(function (b) {
      b.addEventListener('click', function () { open(p, parseInt(b.getAttribute('data-m'), 10)); });
    });
    el.querySelector('.cp-cmp__go').addEventListener('click', function () { open(p, p.pricingType === 'fixed_monthly' ? 6 : (p.monthlyMaintenanceFee > 0 ? 6 : 0)); });
  }

  /* one-line prices inside each task block (never a combined total) */
  function buildLine(el) {
    var p = cfgFrom(el);
    if (p.pricingType !== 'setup_maintenance' || !(p.monthlyMaintenanceFee > 0)) return;
    var r6 = maintenanceValue(p, 6), r12 = maintenanceValue(p, 12);
    el.innerHTML = 'Setup <b>' + inr(p.setupFee) + '</b> one-time &middot; Maintenance <b>' + inr(p.monthlyMaintenanceFee) + '</b>/month from month 2<br>' +
      '<span class="cp-line__tot">Maintenance only: 6 months <b>' + inr(r6.final) + '</b> &middot; 1 year <b>' + inr(r12.final) + '</b></span>' +
      (r6.pct ? ' <small>(' + rewardTag(r6.pct) + ' / ' + rewardTag(r12.pct) + ' included)</small>' : '');
  }

  /* ================= Particle Trail Engine ================= */
  function Field(canvas) {
    var host = canvas.parentElement, g = canvas.getContext('2d');
    if (!g) return;
    var rgb = canvas.getAttribute('data-pf-color') || '110,160,255';
    var W = 0, H = 0, dpr = 1, P = [], raf = 0, running = false, visible = true;
    var ptr = { x: -999, y: -999, vx: 0, vy: 0, on: false }, lastT = 0;
    var coarse = w.matchMedia && w.matchMedia('(pointer: coarse)').matches;
    var LINK = 118, R = 130;

    function size() {
      var b = host.getBoundingClientRect();
      W = Math.max(1, b.width); H = Math.max(1, b.height);
      dpr = Math.min(w.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(W * H / 9500); n = Math.max(18, Math.min(coarse || W < 640 ? 34 : 64, n));
      while (P.length < n) P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22, r: .8 + Math.random() * 1.5 });
      P.length = n;
      if (!running) draw();
    }

    function step() {
      var i, p;
      for (i = 0; i < P.length; i++) {
        p = P[i];
        if (ptr.on) {
          var dx = p.x - ptr.x, dy = p.y - ptr.y, dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < R && dist > .01) {
            var f = (1 - dist / R); f = f * f;
            p.vx += (dx / dist) * f * 1.9 + ptr.vx * f * .02;   /* repel + drag along the pointer = wake */
            p.vy += (dy / dist) * f * 1.9 + ptr.vy * f * .02;
          }
        }
        p.vx *= .965; p.vy *= .965;
        p.vx += (Math.random() - .5) * .018; p.vy += (Math.random() - .5) * .018;
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
        if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
      }
      ptr.vx *= .85; ptr.vy *= .85;
    }

    function draw() {
      g.clearRect(0, 0, W, H);
      var i, j, a, b, dx, dy, dd, al;
      g.lineWidth = 1;
      for (i = 0; i < P.length; i++) {
        a = P[i];
        for (j = i + 1; j < P.length; j++) {
          b = P[j]; dx = a.x - b.x; dy = a.y - b.y; dd = dx * dx + dy * dy;
          if (dd < LINK * LINK) {
            al = (1 - Math.sqrt(dd) / LINK) * .34;
            g.strokeStyle = 'rgba(' + rgb + ',' + al.toFixed(3) + ')';
            g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
          }
        }
      }
      for (i = 0; i < P.length; i++) {
        a = P[i];
        g.fillStyle = 'rgba(' + rgb + ',.75)';
        g.beginPath(); g.arc(a.x, a.y, a.r, 0, 6.2832); g.fill();
      }
    }

    function loop(t) {
      if (!running) return;
      if (t - lastT > 14) { lastT = t; step(); draw(); }
      raf = w.requestAnimationFrame(loop);
    }
    function start() { if (reduce || running || !visible || d.hidden) return; running = true; raf = w.requestAnimationFrame(loop); }
    function stop() { running = false; if (raf) w.cancelAnimationFrame(raf); }

    function move(e) {
      var b = host.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      if (ptr.on) { ptr.vx = x - ptr.x; ptr.vy = y - ptr.y; }
      ptr.x = x; ptr.y = y; ptr.on = true;
    }
    function leave() { ptr.on = false; }
    host.addEventListener('pointermove', move, { passive: true });
    host.addEventListener('pointerleave', leave, { passive: true });
    host.addEventListener('pointercancel', leave, { passive: true });

    if ('ResizeObserver' in w) new ResizeObserver(size).observe(host); else w.addEventListener('resize', size);
    if ('IntersectionObserver' in w) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; visible ? start() : stop(); }).observe(host);
    }
    d.addEventListener('visibilitychange', function () { d.hidden ? stop() : start(); });
    size(); if (reduce) { for (var k = 0; k < 40; k++) step(); draw(); } else start();
  }

  w.RKV_PF = {
    scan: function (root) {
      (root || d).querySelectorAll('canvas[data-particlefield]:not([data-pf-ready])').forEach(function (c) {
        c.setAttribute('data-pf-ready', '1'); Field(c);
      });
    }
  };


  function init() {
    d.querySelectorAll('.cp-offer[data-cp-price], .cp-offer[data-cp-setup]').forEach(buildCompare);
    d.querySelectorAll('[data-cp-line]').forEach(buildLine);
    w.RKV_PF.scan(d);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})(window, document);
