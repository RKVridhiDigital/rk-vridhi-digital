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
      var p = new URLSearchParams(w.location.search), s = lsGet(SKEY) || {}, keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'], found = false;
      keys.forEach(function (k) { if (p.get(k)) { s[k] = p.get(k).slice(0, 200); found = true; } });
      if (!s.referrer && d.referrer) { s.referrer = d.referrer.slice(0, 300); found = true; }
      if (!s.landing) { s.landing = w.location.pathname; found = true; }
      if (found) lsSet(SKEY, s);
    } catch (e) { /* ignore */ }
  })();

  function post(payload) {
    return w.fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), keepalive: true });
  }
  var inflight = {};
  function flush() {
    if (!ENDPOINT || !w.fetch) return;
    var q = lsGet(QKEY) || [];
    q.forEach(function (item) {
      if (inflight[item.id]) return;                    /* never send the same item twice at once */
      inflight[item.id] = 1;
      post(item.p).then(function () {
        lsSet(QKEY, (lsGet(QKEY) || []).filter(function (x) { return x.id !== item.id; }));
        delete inflight[item.id];
      }).catch(function () { delete inflight[item.id]; /* stays queued, retried later */ });
    });
  }

  /* payload: name, whatsapp, email, business, service, package, date, time, message, contact_method, page */
  w.RKV_sendLead = function (p) {
    var s = lsGet(SKEY) || {};
    p = p || {};
    p.page = p.page || String(w.location.href).split('#')[0];
    p.source = s.utm_source || (s.gclid ? 'google-ads' : (s.fbclid ? 'meta-ads' : (s.referrer ? 'referral' : 'direct')));
    p.medium = s.utm_medium || ''; p.campaign = s.utm_campaign || ''; p.term = s.utm_term || '';
    p.content = s.utm_content || ''; p.click_id = s.gclid || s.fbclid || '';
    p.referrer = s.referrer || ''; p.landing = s.landing || '';
    var id = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    p.uid = id;                                        /* lets the server drop an accidental repeat */
    var q = lsGet(QKEY) || []; q.push({ id: id, p: p }); lsSet(QKEY, q);   /* save first */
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
    if (!a || a.closest('[data-growth-assessment]')) return;       /* quiz sends its own, richer event */
    var h = a.getAttribute('href') || '', ev = '';
    if (h.indexOf('wa.me') > -1) ev = 'click_whatsapp'; else if (h.indexOf('tel:') === 0) ev = 'click_phone'; else if (h.indexOf('mailto:') === 0) ev = 'click_email';
    if (ev) w.RKV_sendEvent({ event: ev, once: String(w.location.pathname), page: String(w.location.href).split('#')[0] });
  }, true);

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', flush); else flush();
  w.addEventListener('online', flush);
})(window, document);
