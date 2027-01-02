/* ============================================================
   tracking.js  (Step 7)  -  one shared tracking + consent script for every page.
   Route: dataLayer only. Nothing here calls gtag('event') or loads a tag,
   so GA4-direct and GTM can never both count the same event.

   Event names kept exactly as the site already used them (do not rename in GTM):
     click_whatsapp, click_phone, click_email, contact_intent,
     cta_click, select_service           (previously index.html only, now all pages)
   Added (spec):
     consultation_click, service_click    (from data-event / data-ga on links)
   Quiz + journey events live in assessment.js / journey.js (unchanged route).
   Form event generate_lead is pushed by the consultation-form handler in js/night.js.

   No personal data is ever pushed (no name, phone, email, message text).
   ============================================================ */
(function (w, d) {
  'use strict';
  if (w.__rkvTracking) return;           /* never bind twice */
  w.__rkvTracking = true;
  w.dataLayer = w.dataLayer || [];

  /* ---------- page type ---------- */
  var path = (w.location.pathname || '').toLowerCase();
  var file = path.split('/').pop() || 'index.html';
  if (file.indexOf('.') < 0) file += '.html';
  var pageType =
    path.indexOf('/blogs/') > -1 ? 'blog' :
    (file === '' || file === 'index.html') ? 'homepage' :
    file.indexOf('service-') === 0 ? 'service' :
    file === 'start-your-journey.html' ? 'journey' :
    file.replace(/\.html$/, '');

  function push(o) {
    try {
      o.page_type = pageType;
      o.page_location = String(w.location.href).split('#')[0];
      w.dataLayer.push(o);
    } catch (e) { /* tracking must never break the page */ }
  }
  w.rkvTrack = push;                     /* optional helper for other scripts */

  function slug(s, n) {
    return String(s || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, n || 40);
  }
  function where(a) {
    return a.getAttribute('data-loc') ||
      (a.closest('header') ? 'header' : a.closest('footer') ? 'footer' :
       a.closest('.floating-actions') ? 'floating' : a.closest('.ga-strip-wrap') ? 'growth_strip' : 'page');
  }

  /* ---------- delegated click tracking (one listener per page) ---------- */
  d.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    if (e.defaultPrevented && a.id === 'cbWa') return;   /* invalid custom-package form: nothing was sent */
    if (a.closest('[data-growth-assessment], #journeyDirection')) {
      /* quiz result links are tracked by assessment.js / journey.js (package_click, service_click...)
         but the WhatsApp button still goes through here so it is counted exactly once */
      if ((a.getAttribute('href') || '').indexOf('wa.me') === -1) return;
    }
    var h = a.getAttribute('href') || '';
    var loc = where(a);
    var evName = a.getAttribute('data-event') || '';
    var name = a.getAttribute('data-cta') || evName || slug(a.textContent);

    if (h.indexOf('wa.me') > -1) {
      push({ event: 'click_whatsapp', contact_method: 'whatsapp', cta_name: name, cta_location: loc });
      push({ event: 'contact_intent', contact_method: 'whatsapp', cta_location: loc });
      return;
    }
    if (h.indexOf('tel:') === 0) {
      push({ event: 'click_phone', contact_method: 'phone', cta_location: loc });
      push({ event: 'contact_intent', contact_method: 'phone', cta_location: loc });
      return;
    }
    if (h.indexOf('mailto:') === 0) {
      push({ event: 'click_email', contact_method: 'email', cta_location: loc });
      push({ event: 'contact_intent', contact_method: 'email', cta_location: loc });
      return;
    }

    /* homepage attributes that already existed */
    var fired = false;
    if (a.hasAttribute('data-service')) {
      push({ event: 'select_service', service_name: a.getAttribute('data-service'), service_category: 'solutions', cta_location: loc });
      fired = true;
    }
    if (a.hasAttribute('data-cta')) {
      push({ event: 'cta_click', cta_name: name, cta_location: loc });
      fired = true;
    }
    if (fired || !evName) return;

    /* data-event="..." markup that was in the HTML but never read before */
    var dest = h.split('#')[0].split('?')[0].replace(/^.*\//, '').replace(/\.html$/, '');
    if (/consultation|quote/.test(evName)) {
      push({ event: 'consultation_click', cta_name: evName, cta_location: loc, destination: dest });
    } else if (/service|explore|automation_(starter|advanced|premium|overview)/.test(evName) && /service-|\.html/.test(h)) {
      push({ event: 'service_click', service_name: dest || evName, cta_name: evName, cta_location: loc });
    } else {
      push({ event: 'cta_click', cta_name: evName, cta_location: loc, destination: dest });
    }
  });

  /* ---------- consent banner (previously homepage only) ---------- */
  function consentBanner() {
    var stored = null;
    try { stored = w.localStorage.getItem('rkv_consent_v2'); } catch (e) { /* private mode */ }
    if (stored || d.getElementById('rkvConsent') || !d.body) return;

    if (!d.getElementById('rkvConsentCss')) {
      var st = d.createElement('style');
      st.id = 'rkvConsentCss';
      st.textContent =
        '#rkvConsent{position:fixed;left:16px;right:16px;bottom:16px;max-width:560px;z-index:2147483000;background:#12151D!important;color:#fff;border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:18px;box-shadow:0 20px 50px -20px #000;font-family:Inter,system-ui,sans-serif}' +
        '#rkvConsent p{font-size:.84rem;line-height:1.55;color:rgba(255,255,255,.78);margin:0 0 12px}' +
        '#rkvConsent a{color:#E0A94F;text-decoration:underline}' +
        '#rkvConsent .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}' +
        '#rkvConsent button{font:600 .82rem Inter,system-ui,sans-serif;border-radius:10px;padding:9px 16px;cursor:pointer;min-height:40px}' +
        '#rkvConsent #rkvAccept{background:#E0A94F;color:#12151D;border:1px solid #E0A94F}' +
        '#rkvConsent #rkvReject{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.3)}';
      d.head.appendChild(st);
    }
    var priv = '/privacy-policy';
    var b = d.createElement('div');
    b.id = 'rkvConsent';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Cookie consent');
    b.innerHTML = '<p>I use cookies to measure site visits and ad results, and to show relevant ads. They stay off unless you accept. <a href="' + priv + '">Privacy policy</a>.</p>' +
      '<div class="row"><button type="button" id="rkvAccept">Accept</button><button type="button" id="rkvReject">Reject</button></div>';
    d.body.appendChild(b);
    function set(v) {
      try { w.localStorage.setItem('rkv_consent_v2', v); } catch (e) { /* ignore */ }
      if (typeof w.gtag === 'function') w.gtag('consent', 'update', { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
      if (v === 'granted' && w.rkvMetricool) w.rkvMetricool();
      if (v === 'granted' && w.rkvPixel) w.rkvPixel();
      b.remove();
    }
    d.getElementById('rkvAccept').addEventListener('click', function () { set('granted'); });
    d.getElementById('rkvReject').addEventListener('click', function () { set('denied'); });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', consentBanner); else consentBanner();
})(window, document);
