/* ============================================================
   blog-advanced.js
   Powers the interactive bits the advanced design system (css/style-v2-new.css)
   expects: cursor orb, click shockwave, shrinking header on scroll,
   mobile nav toggle, and the footer year. Used only by pages under /blogs/
   that link to ../css/style-v2-new.css — the main site's simpler pages keep
   using js/main.js untouched.
   ============================================================ */

(function () {
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Cursor orb ---------- */
  var orb = document.getElementById('cursorOrb');
  if (orb && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('mousemove', function (e) {
      orb.style.left = e.clientX + 'px';
      orb.style.top = e.clientY + 'px';
      orb.style.opacity = '1';
    });
    document.addEventListener('mouseleave', function () {
      orb.style.opacity = '0';
    });
  } else if (orb) {
    orb.style.display = 'none';
  }

  /* ---------- Click shockwave ---------- */
  if (!reduceMotion) {
    document.addEventListener('click', function (e) {
      var ripple = document.createElement('div');
      ripple.className = 'shockwave-ripple';
      ripple.style.left = e.clientX + 'px';
      ripple.style.top = e.clientY + 'px';
      document.body.appendChild(ripple);
      ripple.addEventListener('animationend', function () {
        ripple.remove();
      });
      setTimeout(function () { if (ripple.parentNode) ripple.remove(); }, 900);
    });
  }

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      if (a.parentElement && a.parentElement.classList.contains('dropdown') && a === a.parentElement.firstElementChild) return;  /* toggles expand, they don't close */
      a.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Dropdowns: hover (CSS) on desktop, tap-to-expand in the drawer ---------- */
  var drawerMQ = window.matchMedia('(max-width: 1100px)');
  var dds = Array.prototype.slice.call(document.querySelectorAll('.nav-links .dropdown'));
  function setDD(dd, open) {
    dd.classList.toggle('dropdown-open', open);
    var t = dd.querySelector(':scope > a');
    if (t) t.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  dds.forEach(function (dd) {
    var t = dd.querySelector(':scope > a');
    if (!t) return;
    t.addEventListener('click', function (e) {
      if (drawerMQ.matches) {            /* drawer: expand/collapse instead of navigating */
        e.preventDefault();
        var open = !dd.classList.contains('dropdown-open');
        dds.forEach(function (o) { if (o !== dd) setDD(o, false); });
        setDD(dd, open);
      }
    });
    dd.addEventListener('mouseenter', function () { if (!drawerMQ.matches) t.setAttribute('aria-expanded', 'true'); });
    dd.addEventListener('mouseleave', function () { if (!drawerMQ.matches) t.setAttribute('aria-expanded', 'false'); });
  });
  document.addEventListener('click', function (e) {
    if (drawerMQ.matches) return;
    dds.forEach(function (d) { if (!d.contains(e.target)) setDD(d, false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    dds.forEach(function (d) {
      var wasOpen = d.matches(':hover, :focus-within') || d.classList.contains('dropdown-open');
      setDD(d, false);
      if (wasOpen && !drawerMQ.matches) {
        d.classList.add('dropdown-esc');
        var t = d.querySelector(':scope > a'); if (t) t.focus();
        var clear = function () { d.classList.remove('dropdown-esc'); d.removeEventListener('mouseleave', clear); d.removeEventListener('focusout', clear); };
        d.addEventListener('mouseleave', clear); d.addEventListener('focusout', clear);
      }
    });
    if (navLinks && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      if (navToggle) { navToggle.setAttribute('aria-expanded', 'false'); navToggle.focus(); }
    }
  });
  drawerMQ.addEventListener('change', function (e) {
    if (!e.matches) { dds.forEach(function (d) { setDD(d, false); }); if (navLinks) navLinks.classList.remove('open'); if (navToggle) navToggle.setAttribute('aria-expanded', 'false'); }
  });

  /* ---------- Blog consultation form (was missing a submit handler: it reloaded the page and lost the lead) ----------
     Same flow as the Start Journey form: validate, open WhatsApp with the details, fire generate_lead. */
  var cForm = document.getElementById('consultForm');
  if (cForm) {
    var WA_NUMBER = '917837897701';
    var fb = cForm.querySelector('.form-feedback');
    function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
    function err(id, msg) { var s = document.getElementById(id + '-error'); if (s) s.textContent = msg || ''; }
    function say(msg, ok) { if (fb) { fb.textContent = msg; fb.style.color = ok ? '#22A06B' : '#c0392b'; } }
    cForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var hp = document.getElementById('website_url');
      if (hp && hp.value) return;                         /* honeypot: silently drop bots */
      var f = { name: val('name'), business: val('business'), phone: val('phone'), email: val('email'), message: val('message') };
      var cm = val('contact_method');
      ['name', 'business', 'phone', 'email', 'message'].forEach(function (k) { err(k, ''); });
      var bad = false;
      if (!f.name) { err('name', 'Please enter your name.'); bad = true; }
      if (!f.business) { err('business', 'Please enter your business name.'); bad = true; }
      if (!/^[+\d][\d\s\-()]{6,}$/.test(f.phone)) { err('phone', 'Please enter a valid WhatsApp or phone number.'); bad = true; }
      if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) { err('email', 'Please enter a valid email address.'); bad = true; }
      if (!f.message) { err('message', 'Please tell me a little about what you need.'); bad = true; }
      if (bad) { say('Please fix the highlighted fields.', false); return; }

      var msg = 'NEW CONSULTATION REQUEST (blog)\n\nName: ' + f.name + '\nBusiness: ' + f.business + '\nWhatsApp / Phone: ' + f.phone +
        (f.email ? '\nEmail: ' + f.email : '') + (cm ? '\nPreferred contact: ' + cm : '') +
        '\n\nRequirement:\n' + f.message + '\n\nSource: ' + document.title + '\n' + String(location.href).split('#')[0];
      var url = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);

      if (typeof window.RKV_sendLead === 'function') {
        try { window.RKV_sendLead({ name: f.name, whatsapp: f.phone, email: f.email, business: f.business, service: 'Blog enquiry', message: f.message, contact_method: cm || 'blog_form', page: String(location.href).split('#')[0] }); } catch (x) { /* WhatsApp still opens */ }
      }
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'generate_lead', service_name: 'blog_consultation', contact_method: 'whatsapp_form', page_type: 'blog', page_location: String(location.href).split('#')[0] });

      say('Opening WhatsApp with your details\u2026', true);
      var w = window.open(url, '_blank');
      if (w) { try { w.opener = null; } catch (x) { /* cross-origin: fine */ } }
      if (!w) {
        if (fb) { fb.textContent = ''; var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'WhatsApp could not open automatically. Tap here to continue.'; fb.appendChild(a); }
      } else { cForm.reset(); }
    });
  }

  /* ---------- Footer year ---------- */
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
