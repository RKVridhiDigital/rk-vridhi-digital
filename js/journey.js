/* Start Your Journey: shows the recommendation carried over from the homepage quiz.
   Uses the same rule table as the homepage (window.RKAssessment.recommend). It never
   builds a second quiz. If there are no answers, it invites the visitor to take the quiz.
   Tracking: dataLayer only (same route as the rest of the site). */
(function () {
  'use strict';
  var A = window.RKAssessment;
  var host = document.getElementById('journeyDirection');
  if (!host || !A) return;

  var STORE_KEY = 'rkv_assessment';
  var LOC = 'start_journey';
  var SERVICE_OPTION = {
    meta: 'Social Media Ads', google: 'Social Media Ads', both: 'Social Media Ads',
    seoLocal: 'SEO and Google Business', seoDomestic: 'SEO and Google Business', seoGlobal: 'SEO and Google Business',
    web: 'Website & Landing Page', growth: 'Complete Growth (All-in-One)', linkedin: 'LinkedIn for Business',
    wa: 'WhatsApp Setup & Auto Replies', autoTask: 'Single Task Automation', autoFlow: 'Workflow Automation', autoCustom: 'Premium Automation System'
  };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function valid(a) { return a && A.GOALS[a.goal] && A.BUDGETS[a.budget] && A.MARKETS[a.market]; }
  function push(o) { try { (window.dataLayer = window.dataLayer || []).push(o); } catch (e) {} }

  function readAnswers() {
    var a = {};
    try {
      var sp = new URLSearchParams(location.search);
      a = { goal: sp.get('goal'), budget: sp.get('budget'), market: sp.get('market') };
    } catch (e) {}
    if (valid(a)) return a;
    try { a = JSON.parse(sessionStorage.getItem(STORE_KEY) || '{}'); } catch (e) { a = {}; }
    return valid(a) ? a : null;
  }

  function prefillForm(a, r) {
    var sel = document.getElementById('service'), msg = document.getElementById('message');
    var wanted = SERVICE_OPTION[r.primary];
    if (sel && !sel.value && wanted) {
      Array.prototype.some.call(sel.options, function (o) {
        if (o.text.trim() === wanted) { sel.value = o.value || o.text; return true; }
        return false;
      });
    }
    if (msg && !msg.value) {
      msg.value = 'From the growth-direction tool. Need: ' + A.GOALS[a.goal].sub + '. Ad budget: ' + A.BUDGETS[a.budget].label +
        (a.budget === 'none' ? '' : ' per month') + '. Market: ' + A.MARKETS[a.market].label + '. Suggested: ' + A.PKG[r.primary].title +
        '.\nAbout my business: ';
    }
  }

  function renderEmpty() {
    host.innerHTML =
      '<div class="jr-empty">' +
        '<h3>Not sure which service fits your business?</h3>' +
        '<p>Answer 3 quick questions on the homepage. You get a suggested direction with real package prices, and it carries over here, so the form below is filled in for you.</p>' +
        '<div class="jr-actions">' +
          '<a class="ga-btn ga-btn--gold" href="index.html#growth-assessment" data-jr="quiz">Find Your Growth Strategy</a>' +
          '<a class="ga-btn ga-btn--ghost" href="#consultation" data-jr="form">Skip, go to the form</a>' +
        '</div>' +
      '</div>';
  }

  function renderResult(a) {
    var r = A.recommend(a), p = A.PKG[r.primary];
    var qs = 'goal=' + a.goal + '&budget=' + encodeURIComponent(a.budget) + '&market=' + a.market;
    var html =
      '<div class="jr-chips" aria-label="Your answers">' +
        '<span><b>Need</b> ' + esc(A.GOALS[a.goal].sub) + '</span>' +
        '<span><b>Ad budget</b> ' + esc(A.BUDGETS[a.budget].label) + '</span>' +
        '<span><b>Market</b> ' + esc(A.MARKETS[a.market].label) + '</span>' +
        '<a href="index.html?' + qs + '#growth-assessment" data-jr="change">Change my answers</a>' +
      '</div>' +
      '<div class="ga-main">' +
        '<div class="ga-label">Your recommended growth direction</div>' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<div class="ga-price">' + esc(r.investment.fee) + '</div>' +
        '<p class="ga-desc">' + esc(p.desc) + '</p>' +
        '<div class="ga-invest">' +
          '<div class="ga-box"><b>My service fee</b><span>' + esc(r.investment.fee) + '</span></div>' +
          '<div class="ga-box"><b>Advertising budget</b><span>' + esc(r.investment.spend) + '</span></div>' +
        '</div>' +
        '<p class="ga-direction">' + esc(r.direction) + '</p>' +
        r.notes.map(function (n) { return '<p class="ga-note">' + esc(n) + '</p>'; }).join('') +
        '<div class="ga-actions">' +
          '<a class="ga-btn ga-btn--gold" href="#consultation" data-jr="form">Book My Consultation</a>' +
          '<a class="ga-btn ga-btn--view" href="' + p.href + '" data-ga="package" data-pkg="' + r.primary + '">View This Solution</a>' +
        '</div>' +
      '</div>' +
      '<h3 class="jr-sub" id="supporting-services">Supporting Services</h3>' +
      '<div class="ga-more">' + r.support.map(function (k) {
        var s = A.PKG[k];
        return '<div class="ga-card"><span class="ga-label">Works well alongside</span><h4>' + esc(s.title) + '</h4><p>' + esc(s.price) + '. ' + esc(s.desc) + '</p>' +
          '<a href="' + s.href + '" data-ga="service" data-pkg="' + k + '">Explore this service</a></div>';
      }).join('') +
        '<div class="ga-card ga-card--auto"><span class="ga-label">Automation possibility</span><h4>Remove repetitive work</h4><p>' + esc(r.automation) + '</p>' +
        '<a href="service-ai-automation.html" data-ga="service" data-pkg="automation_overview">See automation levels</a></div>' +
      '</div>' +
      '<h3 class="jr-sub" id="next-steps">Suggested Next Steps</h3>' +
      '<ol class="jr-steps">' +
        '<li><b>Share your details below.</b> The form is already filled in with your answers. Add a line about your business.</li>' +
        '<li><b>I review your business personally.</b> You work with me directly, not with an account manager.</li>' +
        '<li><b>We confirm scope and price on a short call.</b> Nothing starts before you are comfortable with it.</li>' +
      '</ol>' +
      '<p class="ga-fine">This is a guide to a suitable direction, not a promise of results. Final scope and pricing are confirmed after a conversation about your business.</p>';
    host.innerHTML = html;
    prefillForm(a, r);
    push({ event: 'recommendation_view', assessment_location: LOC, recommended: r.primary, goal: a.goal, budget: a.budget, market: a.market, carried: 'yes', page_location: location.href.split('#')[0] });
  }

  host.addEventListener('click', function (e) {
    var el = e.target.closest('a'); if (!el) return;
    var ga = el.getAttribute('data-ga'), jr = el.getAttribute('data-jr');
    if (ga === 'package') push({ event: 'package_click', assessment_location: LOC, package_name: el.getAttribute('data-pkg') });
    else if (ga === 'service') push({ event: 'service_click', assessment_location: LOC, service_name: el.getAttribute('data-pkg') });
    else if (jr === 'form') push({ event: 'consultation_click', assessment_location: LOC, cta_name: 'journey_form_jump' });
  });

  var answers = readAnswers();
  if (answers) renderResult(answers); else renderEmpty();
})();
