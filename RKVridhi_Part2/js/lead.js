/* ============================================================
   lead.js - ONE place that sends every website lead to Rakesh's own
   Google Sheet + Gmail (rakesh8972@gmail.com) via a Google Apps Script web app.
   Used by: the consultation form on start-your-journey (handler in js/night.js) and funnel click events on every page.

   >>> Web App URL below = the deployed Apps Script (see google-apps-script.gs, kept OUT of the website folder). <<<

   Leak protection:
   - every lead is saved in this browser first, and removed only after the send call succeeds
   - if the network fails, it is retried on the next page load / when the connection returns
   - ad source (utm_*, gclid, fbclid, referrer) is stored on the first visit and sent with the lead
   - WhatsApp still opens separately, so a failed send never blocks the visitor
   Note: the browser cannot read the Apps Script reply (no-cors). Server-side failures are
   covered inside google-apps-script.gs (email first, backup alert email on any error).
   ============================================================ */
(function (w, d) {
  'use strict';
  var ENDPOINT = "https://script.google.com/macros/s/AKfycbw6H3IihiUJV4rabqhjhvwPH02y08ZSJoTfHhWNyLr-lq0UsA3CjUTfQcoDxI-ofWip1g/exec";   /* Apps Script web app (Leads + Events sheet, Gmail alert) */
  var QKEY = 'rkv_lead_queue', SKEY = 'rkv_source';

  w.RKV_leadReady = !!ENDPOINT;           /* forms check this so they never show a false "sent" message */
  if (!ENDPOINT && w.console) console.error('[RKV] Lead endpoint is empty in js/lead.js - leads are NOT being saved to Sheet/email.');

  function lsGet(k) { try { return JSON.parse(w.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v) { try { w.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }

  /* first-touch ad source, kept for the visit */
  (function captureSource() {
    try {
      var p = new URLSearchParams(w.location.search), s = lsGet(SKEY) || {}, keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'gbraid', 'wbraid', 'fbclid'], found = false;
      keys.forEach(function (k) { if (p.get(k)) { s[k] = p.get(k).slice(0, 200); found = true; } });
      if (!s.referrer && d.referrer) { s.referrer = d.referrer.slice(0, 300); found = true; }
      if (!s.landing) { s.landing = w.location.pathname; found = true; }
      if (found) lsSet(SKEY, s);
    } catch (e) { /* ignore */ }
  })();

  /* queue survives even when storage is blocked (memory copy) */
  var mem = [], inflight = {}, timer, waiting = '', who = '';

  /* short confetti burst: gravity, drag, tumble; skipped if the visitor prefers reduced motion */
  function burst() {
    if (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = d.createElement('canvas'), x = c.getContext && c.getContext('2d');
    if (!x || !w.requestAnimationFrame) return;
    var W = w.innerWidth, H = w.innerHeight, r = Math.min(w.devicePixelRatio || 1, 2);
    c.id = 'rkvBurst'; c.setAttribute('aria-hidden', 'true');
    c.width = W * r; c.height = H * r;
    c.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147483647;pointer-events:none;background:transparent!important';
    d.body.appendChild(c); x.scale(r, r);
    var col = ['#ff4d8d', '#f59e0b', '#22c55e', '#06b6d4', '#a78bfa', '#ffe066'], bits = [], i, a, v;
    for (i = 0; i < 160; i++) {
      a = Math.random() * Math.PI * 2; v = 4 + Math.random() * 11;
      bits.push({ x: W / 2, y: H / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, s: 6 + Math.random() * 6, a: a, t: Math.random() * 6, c: col[i % col.length] });
    }
    var start = null, last = null;
    function step(now) {
      if (start === null) start = last = now;
      var k = Math.min((now - last) / 16.7, 3), age = now - start; last = now;
      x.clearRect(0, 0, W, H);
      x.globalAlpha = Math.max(0, Math.min(1, (2600 - age) / 700));
      bits.forEach(function (b) {
        b.vx *= Math.pow(0.97, k); b.vy = b.vy * Math.pow(0.97, k) + 0.3 * k;
        b.x += b.vx * k; b.y += b.vy * k; b.a += 0.1 * k; b.t += 0.2 * k;
        x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.fillStyle = b.c;
        x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2 * Math.cos(b.t)); x.restore();
      });
      if (age < 2600) w.requestAnimationFrame(step); else c.remove();
    }
    w.requestAnimationFrame(step);
  }

  /* on-screen confirmation for form leads; "received" is shown only after the server says ok */
  function thanks(saved) {
    var box = d.getElementById('rkvThanks');
    if (!box) {
      box = d.createElement('div'); box.id = 'rkvThanks';
      box.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.8)!important;display:flex;align-items:center;justify-content:center;padding:20px';
      box.innerHTML = '<div role="dialog" aria-modal="true" aria-live="polite" style="background:#fff!important;border:0!important;opacity:1!important;transform:none!important;border-radius:20px;padding:28px 24px;max-width:420px;width:100%;text-align:center;font-family:sans-serif">' +
        '<b style="display:block;margin:0 0 10px;font-size:1.4rem;line-height:1.3;color:#111827!important;-webkit-text-fill-color:#111827!important;background:none!important"></b><p style="margin:0 0 18px;line-height:1.55;color:#374151!important;-webkit-text-fill-color:#374151!important;background:none!important"></p>' +
        '<button type="button" style="padding:12px 30px;border:0;border-radius:99px;background:#ffe066!important;color:#111827!important;font:700 1rem sans-serif;cursor:pointer">OK</button></div>';
      d.body.appendChild(box);
      box.querySelector('button').onclick = function () { box.remove(); waiting = ''; };
    }
    box.querySelector('b').textContent = saved ? '\u{1F389} Thank you' + (who ? ', ' + who : '') + '!' : 'Sending your enquiry\u2026';
    box.querySelector('p').textContent = saved ?
      'Your enquiry has been received. I will contact you on WhatsApp. You can also press Send in the WhatsApp window that opened.' :
      'Please wait a moment. To be sure it reaches me, also press Send in the WhatsApp window that opened.';
    if (saved) { burst(); var f = d.getElementById('consultForm'); if (f) f.reset(); }
    box.querySelector('button').focus();
  }
  function load() {
    var disk = lsGet(QKEY) || [], ids = {};
    disk.forEach(function (x) { ids[x.id] = 1; });
    return disk.concat(mem.filter(function (x) { return !ids[x.id]; }));
  }
  function save(q) { mem = q; lsSet(QKEY, q); }
  function drop(id) { save(load().filter(function (x) { return x.id !== id; })); }

  /* a lead leaves the queue ONLY when the server answers {ok:true}. Server drops repeats by uid. */
  function post(payload) {
    return w.fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), keepalive: true })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || j.ok !== true) throw new Error('not saved'); });
  }
  function retry(item) {
    var q = load();
    q.forEach(function (x) { if (x.id === item.id) x.n = (x.n || 0) + 1; });
    if (item.p.kind === 'event') q = q.filter(function (x) { return x.id !== item.id || x.n < 5; });
    save(q);
    clearTimeout(timer);
    timer = setTimeout(flush, Math.min(15000 * Math.pow(2, item.n || 0), 900000));
  }
  function flush() {
    if (!ENDPOINT || !w.fetch) return;
    load().forEach(function (item) {
      if (inflight[item.id]) return;
      inflight[item.id] = 1;
      post(item.p).then(function () { drop(item.id); delete inflight[item.id]; if (item.id === waiting) thanks(true); })
        .catch(function () { delete inflight[item.id]; retry(item); });
    });
  }

  /* payload: name, whatsapp, email, business, service, package, date, time, message, contact_method, page */
  w.RKV_sendLead = function (p) {
    var s = lsGet(SKEY) || {};
    p = p || {};
    p.page = p.page || String(w.location.href).split('#')[0];
    p.source = s.utm_source || ((s.gclid || s.gbraid || s.wbraid) ? 'google-ads' : (s.fbclid ? 'meta-ads' : (s.referrer ? 'referral' : 'direct')));
    p.medium = s.utm_medium || ''; p.campaign = s.utm_campaign || ''; p.term = s.utm_term || '';
    p.content = s.utm_content || ''; p.click_id = s.gclid || s.gbraid || s.wbraid || s.fbclid || '';
    p.referrer = s.referrer || ''; p.landing = s.landing || '';
    var id = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    p.uid = id;                                        /* lets the server drop an accidental repeat */
    var q = load(); q.push({ id: id, p: p }); save(q);            /* save first */
    if (!p.kind && p.contact_method === 'form') { waiting = id; who = p.name || ''; thanks(false); }
    flush();
  };

  /* anonymous funnel events (no name/phone/email): assessment_start, assessment_complete, whatsapp/call/email clicks.
     Sent once per visit per event so the Sheet shows where visitors drop off. Never emailed. */
  var seen = {};
  w.RKV_sendEvent = function (o) {
    try {
      o = o || {};
      var key = (o.event || '') + '|' + (o.recommended || '') + '|' + (o.once || '');
      if (seen[key]) return; seen[key] = 1;
      delete o.once;
      o.kind = 'event';
      w.RKV_sendLead(o);
    } catch (e) { /* never break the page */ }
  };
  d.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.closest('[data-growth-assessment]')) return;
    if (a.id === 'cbWa') return;   /* counted by tracking.js after the form is validated */       /* quiz sends its own, richer event */
    var h = a.getAttribute('href') || '', ev = '';
    if (h.indexOf('wa.me') > -1) ev = 'click_whatsapp'; else if (h.indexOf('tel:') === 0) ev = 'click_phone'; else if (h.indexOf('mailto:') === 0) ev = 'click_email';
    var ref = '';
    if (ev === 'click_whatsapp') {
      ref = a.getAttribute('data-ref');
      if (!ref) {
        ref = 'RK' + Math.random().toString(36).slice(2, 7).toUpperCase();
        a.setAttribute('data-ref', ref);
        a.setAttribute('href', h + (h.indexOf('text=') > -1 ? '' : (h.indexOf('?') > -1 ? '&text=' : '?text=')) + encodeURIComponent(' (Ref: ' + ref + ')'));
      }
    }
    if (ev) w.RKV_sendEvent({ event: ev, ref: ref, once: String(w.location.pathname), page: String(w.location.href).split('#')[0] });
  }, true);

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', flush); else flush();
  w.addEventListener('online', flush);
  d.addEventListener('visibilitychange', flush);
})(window, document);
