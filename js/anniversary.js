/* RK Vridhi Digital – 2 Year Celebration Special Offer
   Shared logic for every page. No libraries.
   - RKV_OFFER.calc(P): the ONE place discounts are calculated.
   - Selectors are rendered from data attributes on .subscription-selector[data-sub-price].
   - Updating a price or a discount rate here (or in the data attribute) updates every page.
*/
(function (w, d) {
  'use strict';

  var TERMS = [
    { months: 1,  pct: 0,  label: 'Monthly',  sub: 'No discount' },
    { months: 6,  pct: 10, label: '6 Months', sub: '10% OFF' },
    { months: 12, pct: 20, label: '1 Year',   sub: '20% OFF' }
  ];

  /* Integer maths only: total = round(P x months x (100 - pct) / 100) */
  function calc(P, term) {
    var gross = P * term.months;
    var total = Math.round(gross * (100 - term.pct) / 100);
    return {
      months: term.months,
      pct: term.pct,
      regularMonthly: P,
      regularTotal: gross,
      total: total,
      monthlyEquivalent: Math.round(total / term.months),
      savings: gross - total
    };
  }

  function inr(n) { return '\u20B9' + Number(n).toLocaleString('en-IN'); }

  w.RKV_OFFER = { terms: TERMS, calc: calc, inr: inr };

  function track(obj) {
    try { (w.dataLayer = w.dataLayer || []).push(obj); } catch (e) {}
  }

  /* ---------- Selector rendering ---------- */
  var uid = 0;

  function planText(name, term, res) {
    if (term.months === 1) return name + ' \u2014 Monthly';
    return name + ' \u2014 ' + term.months + '-Month Subscription (' + term.pct + '% off)';
  }

  function withPlan(href, plan) {
    // Appends the selected plan to the "package" query value (works for start-your-journey.html links).
    if (!href || href.indexOf('package=') === -1) return href;
    var hashAt = href.indexOf('#');
    var hash = hashAt > -1 ? href.slice(hashAt) : '';
    var base = hashAt > -1 ? href.slice(0, hashAt) : href;
    base = base.replace(/(package=)([^&]*)/, function (m, k, v) {
      var clean = v.split('%20%E2%80%94%20')[0]; // drop any previous plan suffix
      return k + clean + (plan ? '%20%E2%80%94%20' + encodeURIComponent(plan) : '');
    });
    return base + hash;
  }

  function build(el) {
    var P = parseInt(el.getAttribute('data-sub-price'), 10);
    if (!P || P < 1) return;
    var name = el.getAttribute('data-sub-name') || 'Package';
    var from = el.getAttribute('data-sub-from') === '1';
    var basis = el.getAttribute('data-sub-basis') || 'Monthly price';
    var note = el.getAttribute('data-sub-note') || '';
    var enquire = el.getAttribute('data-sub-enquire') || '';
    var id = 'subsel' + (++uid);
    var card = el.closest('.gp-card, .trend-col, .tt, [data-sub-scope]');
    var prefix = from ? 'From ' : '';

    var opts = TERMS.map(function (t, i) {
      var best = t.months === 12 ? '<em class="subscription-option__best">BEST SAVINGS</em>' : '';
      return '<button type="button" class="subscription-option" role="radio" data-term="' + t.months + '" aria-checked="' + (i === 0 ? 'true' : 'false') + '" tabindex="' + (i === 0 ? '0' : '-1') + '">' + best + t.label + '<span>' + t.sub + '</span></button>';
    }).join('');

    el.innerHTML =
      '<p class="subscription-selector__title" id="' + id + '-t">Choose subscription length</p>' +
      '<div class="subscription-selector__options" role="radiogroup" aria-labelledby="' + id + '-t">' + opts + '</div>' +
      '<div class="subscription-price" aria-live="polite" aria-atomic="true">' +
        '<span class="subscription-price__badge" hidden></span>' +
        '<div class="subscription-price__main"></div>' +
        '<div class="subscription-price__ref"></div>' +
        '<div class="subscription-price__total"></div>' +
        '<div class="subscription-savings" hidden></div>' +
      '</div>' +
      (note ? '<p class="subscription-selector__note">' + note + '</p>' : '') +
      (enquire ? '<a class="subscription-selector__enquire" href="#" data-event="subscription_enquire_click"></a>' : '');

    var radios = el.querySelectorAll('.subscription-option');
    var badge = el.querySelector('.subscription-price__badge');
    var main = el.querySelector('.subscription-price__main');
    var ref = el.querySelector('.subscription-price__ref');
    var total = el.querySelector('.subscription-price__total');
    var save = el.querySelector('.subscription-savings');
    var enq = el.querySelector('.subscription-selector__enquire');
    var cardLink = card ? card.querySelector('a.gp-go') : null;
    var cardLinkBase = cardLink ? cardLink.getAttribute('href') : '';
    var current = TERMS[0];

    function render(term, fromUser) {
      current = term;
      var r = calc(P, term);
      radios.forEach(function (b) {
        var on = parseInt(b.getAttribute('data-term'), 10) === term.months;
        b.setAttribute('aria-checked', on ? 'true' : 'false');
        b.setAttribute('tabindex', on ? '0' : '-1');
      });
      if (term.months === 1) {
        badge.hidden = true; save.hidden = true;
        main.innerHTML = prefix + inr(P) + ' <small>/ month</small>';
        ref.textContent = basis + ' \u00B7 standard monthly billing, no discount';
        total.innerHTML = '';
      } else {
        badge.hidden = false; badge.textContent = term.pct + '% OFF \u00B7 ' + term.months + '-MONTH SUBSCRIPTION';
        main.innerHTML = prefix + inr(r.monthlyEquivalent) + ' <small>/ month equivalent</small>';
        ref.innerHTML = basis + ': <s>' + inr(P) + '</s> / month';
        total.innerHTML = 'Total payable for ' + term.months + ' months: <b>' + prefix.toLowerCase() + inr(r.total) + '</b>';
        save.hidden = false; save.textContent = 'You save ' + inr(r.savings) + ' (' + term.pct + '% off)';
      }
      var plan = planText(name, term, r);
      if (cardLink && cardLinkBase) {
        cardLink.setAttribute('href', term.months === 1 ? cardLinkBase : withPlan(cardLinkBase, plan.replace(name + ' \u2014 ', '')));
        cardLink.setAttribute('data-sub-term', String(term.months));
      }
      if (enq) {
        var shortPlan = term.months === 1 ? 'Monthly plan' : term.months + '-Month Subscription (' + term.pct + '% off)';
        enq.setAttribute('href', withPlan(enquire, term.months === 1 ? '' : shortPlan));
        enq.textContent = term.months === 1 ? 'Enquire about this plan' : 'Enquire about the ' + term.months + '-month plan';
      }
      if (fromUser) {
        track({ event: 'subscription_option_select', package_name: name, subscription_months: term.months, discount_percent: term.pct, payable_total: r.total });
      }
    }

    radios.forEach(function (b, i) {
      b.addEventListener('click', function () { render(TERMS[i], true); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, n = -1;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % 3;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i + 2) % 3;
        else if (k === 'Home') n = 0;
        else if (k === 'End') n = 2;
        if (n > -1) { e.preventDefault(); radios[n].focus(); render(TERMS[n], true); }
      });
    });

    el.__rkvRender = function () { return current; };
    render(TERMS[0], false);
    el.setAttribute('data-ready', '1');
  }

  /* The package-details dialog on service pages has its own CTA (#gpModalCta).
     Keep it in step with the duration chosen on the card that opened it. */
  function wireModal() {
    d.addEventListener('click', function (e) {
      var opener = e.target.closest && e.target.closest('.gp-open');
      if (!opener) return;
      var pkg = opener.getAttribute('data-pkg');
      var card = pkg && d.getElementById(pkg);
      var sel = card && card.querySelector('.subscription-selector[data-ready]');
      if (!sel) return;
      setTimeout(function () {
        var cta = d.getElementById('gpModalCta');
        var linked = card.querySelector('a.gp-go');
        if (cta && linked && linked.getAttribute('data-sub-term') && linked.getAttribute('data-sub-term') !== '1') {
          cta.setAttribute('href', linked.getAttribute('href'));
        }
      }, 0);
    }, false);
  }

  /* ---------- Offer section: entrance + count-up ---------- */
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function countUp(el) {
    var to = parseInt(el.getAttribute('data-count'), 10);
    if (!to || reduce) return;
    var start = null, dur = 1100;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(to * eased));
      if (p < 1) w.requestAnimationFrame(step); else el.textContent = String(to);
    }
    el.textContent = '0';
    w.requestAnimationFrame(step);
  }

  function reveal(sec) {
    if (sec.classList.contains('is-in')) return;
    sec.classList.add('is-in');
    sec.querySelectorAll('[data-count]').forEach(countUp);
  }

  function initOffer(sec) {
    if (reduce || !('IntersectionObserver' in w)) { sec.classList.add('is-in'); return; }
    sec.classList.add('ao-ready');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.18 });
    io.observe(sec);
  }

  function init() {
    d.querySelectorAll('.subscription-selector[data-sub-price]').forEach(build);
    d.querySelectorAll('.anniversary-offer').forEach(initOffer);
    wireModal();
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})(window, document);
