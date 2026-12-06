/* ==========================================================
   Visitor Sortation / "Find Your Growth Strategy"  — ONE shared component
   Lives in ONE place only: index.html#growth-assessment (right after the hero).
   Every other page links here instead of embedding it.
   Mount:  <div data-growth-assessment data-loc="home"></div>
   Needs:  css/assessment.css
   Tracking: dataLayer only (same route as the rest of the site, no gtag duplicates)
   Events:   assessment_start, assessment_step, assessment_complete,
             recommendation_view, package_click, service_click, consultation_click
   WhatsApp clicks are left to the site's existing delegated handler (click_whatsapp),
   so they are never fired twice.
   Deep link: index.html?goal=acquisition&budget=lt10&market=local#growth-assessment  (any subset)
   ========================================================== */
(function (root) {
  'use strict';

  var WA_NUMBER = '917837897701';
  var STORE_KEY = 'rkv_assessment';

  /* ---------- questions ---------- */
  var GOALS = {
    presence:   { label: "People can't find my business online", sub: 'Digital Presence' },
    acquisition:{ label: 'I need more customers and enquiries',  sub: 'Customer Acquisition' },
    expansion:  { label: 'I want to grow into new areas or bigger sales', sub: 'Business Expansion' },
    efficiency: { label: 'Too much of my work is still manual',  sub: 'Business Efficiency' }
  };
  var BUDGETS = {
    none: { label: 'No paid ads',        rank: 0 },
    lt10: { label: 'Below ₹10,000',      rank: 1 },
    '10_20': { label: '₹10,000–₹20,000', rank: 2 },
    '20_50': { label: '₹20,000–₹50,000', rank: 3 },
    '50p': { label: '₹50,000+',          rank: 4 }
  };
  var MARKETS = {
    local: { label: 'Local' },
    india: { label: 'Pan-India' },
    global:{ label: 'Global' }
  };

  /* ---------- packages (real pages + real prices already on the site) ---------- */
  var PKG = {
    meta:   { tag: 'Facebook & Instagram Ads', title: 'Facebook & Instagram Ads — Starter', price: '₹5,999/month · 2 campaigns, 6 ads (Growth: ₹8,999 · 5 campaigns, 12 ads)', desc: 'Setup included. Campaign management, audience targeting, performance monitoring, basic optimisation and reporting.', href: 'service-ads-management.html#pkg-meta', ads: true },
    google: { tag: 'Google Ads', title: 'Google Ads — Basic', price: 'Starting ₹8,999/month · up to 5 campaigns', desc: 'Setup included. Complete Google Ads management across Search, Display, YouTube and other relevant formats as per your objectives.', href: 'service-ads-management.html#pkg-google', ads: true },
    both:   { tag: 'Google + Meta Ads', title: 'Google Ads + Meta Ads', price: 'Starting ₹14,999/month · 5 Google + 5 Meta campaigns', desc: 'Setup included. Both platforms, one combined strategy and cross-platform performance analysis.', href: 'service-ads-management.html#pkg-both', ads: true },
    full:   { tag: 'Full Ads', title: 'Full Ads — Google + Meta', price: '₹24,999/month (ad spend up to ₹50,000) · ₹29,999 for ₹50,000–₹1,00,000', desc: 'Setup included. Both platforms, Google Business Ads, retargeting, conversion tracking, testing and weekly performance updates.', href: 'service-ads-management.html#pkg-full', ads: true },
    seoLocal:    { tag: 'SEO', title: 'Basic SEO', price: '₹8,999/month', desc: 'SEO audit, keyword research, on-page and technical SEO, competitor analysis and monthly reporting.', href: 'service-seo.html#pkg-basic-seo' },
    seoDomestic: { tag: 'SEO', title: 'Domestic SEO', price: '₹14,999/month', desc: 'Country-specific SEO strategy, advanced keyword research, content SEO, competitor gap analysis and 1 SEO article per month.', href: 'service-seo.html#pkg-domestic-seo' },
    seoGlobal:   { tag: 'SEO', title: 'Global SEO', price: '₹24,999/month', desc: 'International keyword strategy, country and language targeting, content clusters, advanced schema and AI-search-ready content. Multiple countries or languages are quoted separately.', href: 'service-seo.html#pkg-global-seo' },
    gbp:    { tag: 'Google Business Profile', title: 'Google Business Profile Management', price: 'From ₹4,999/month · Basic, Standard and Pro', desc: 'Get found on Google Maps with a managed profile: optimisation, regular posts and photos, review replies and a monthly report. No ad spend needed.', href: 'service-seo.html#gbp-packages' },
    web:    { tag: 'Website', title: 'Website & Landing Page', price: 'Landing page from ₹7,999', desc: 'A clear, fast, mobile-first page built to turn visitors into enquiries.', href: 'service-website-landing.html' },
    growth: { tag: 'Growth System', title: 'Complete Growth System', price: 'See packages & pricing', desc: 'Strategy, marketing and AI-powered support working together as one connected presence.', href: 'service-growth-system.html#packages' },
    linkedin:{ tag: 'LinkedIn', title: 'LinkedIn for Business', price: 'See packages & pricing', desc: 'Build professional authority and a B2B pipeline through positioning, content and outreach.', href: 'service-linkedin-solutions.html#packages' },
    wa:     { tag: 'WhatsApp', title: 'WhatsApp Setup & Auto Replies', price: 'From ₹5,999 one-time setup', desc: 'Your WhatsApp organised into services, FAQs and enquiries, so no lead is lost in a chat.', href: 'service-whatsapp-business-solutions.html#packages' },
    autoTask:   { tag: 'Automation', title: 'Single Task Automation', price: 'From ₹2,999 per task', desc: 'Remove one repetitive job at a time, such as enquiry alerts, form-to-sheet entry or reminders.', href: 'service-automation-starter.html' },
    autoFlow:   { tag: 'Automation', title: 'Workflow Automation', price: 'From ₹3,250 per task · 20% off with 6-month care plan', desc: 'Connected workflows for WhatsApp, lead management, customer management and daily operations.', href: 'service-automation-advanced.html' },
    autoCustom: { tag: 'Automation', title: 'Premium Automation System', price: 'Quoted after a requirement discussion', desc: 'A customised system built around how your business actually runs. The final scope and price are confirmed after we talk.', href: 'service-automation-premium.html' }
  };

  var GBP_TIERS = [
    { id: 'basic',    name: 'Basic',    price: '₹4,999/month', note: '4 posts a month, review replies, monthly report' },
    { id: 'standard', name: 'Standard', price: '₹8,999/month', note: '8 posts a month, Q&A, review-collection link, keyword mapping' },
    { id: 'pro',      name: 'Pro',      price: '₹14,999/month', note: 'Up to 3 locations, citation cleanup, competitor and call tracking' }
  ];

  var AUTO_HINT = {
    presence:    'A website enquiry alert, so every form submission reaches you instantly. Single Task Automation starts at ₹2,999 per task.',
    acquisition: 'WhatsApp auto-replies and lead capture, so no enquiry is missed. WhatsApp setup starts at ₹5,999.',
    expansion:   'Workflow automation to track leads and customers as you grow. Tasks start at ₹3,250 each.',
    efficiency:  'Automation is your main direction. See the three automation levels to pick the right depth.'
  };

  var DIRECTION = {
    none: 'No ad spend is needed to begin. Build visibility and enquiry handling first, then add ads when you are ready.',
    lt10: 'Keep ads focused: one platform, one clear offer and a tight audience.',
    '10_20': 'Enough room to test two platforms or a wider audience, as long as the offer stays focused.',
    '20_50': 'Enough budget to run Google and Meta together with proper testing and optimisation.',
    '50p': 'A budget that supports a multi-campaign structure with retargeting and regular optimisation.'
  };

  /* ---------- the rule table (pure function, testable) ---------- */
  function recommend(a) {
    var rank = BUDGETS[a.budget].rank;
    var seo = { local: 'seoLocal', india: 'seoDomestic', global: 'seoGlobal' }[a.market];
    var primary, support, notes = [];
    var gbp = a.budget === 'none' && a.goal !== 'efficiency' && a.market !== 'global';

    switch (a.goal) {
      case 'presence':
        if (gbp)       { primary = 'gbp'; support = ['web', seo]; }
        else if (rank <= 1) { primary = 'web'; support = [seo, 'wa']; }
        else           { primary = 'growth'; support = [seo, 'meta']; }
        if (a.market === 'global') notes.push('For international visibility, start with a clear website and Global SEO. Multiple countries or languages are quoted separately.');
        break;

      case 'acquisition':
        if (rank === 0) {
          if (gbp) {
            primary = 'gbp'; support = [seo, 'wa'];
            notes.push('Paid ads need a monthly ad budget. Without one, the best start is a well-managed Google Business Profile, so nearby customers can find, call and visit you on Google Maps. Add ads when you are ready.');
          } else {
            primary = seo; support = ['wa', 'web'];
            notes.push('Paid ads need a monthly ad budget. Without one, I would start with search visibility and WhatsApp enquiry handling, and add ads when you are ready.');
          }
        } else if (rank === 1) { primary = 'meta';  support = ['wa', seo]; }
        else if (rank === 2)   { primary = 'meta';  support = ['google', 'wa']; }
        else if (rank === 3)   { primary = 'both';  support = [seo, 'wa']; }
        else                   { primary = 'full';  support = [seo, 'wa']; }
        if (a.market === 'global' && rank >= 1 && rank <= 2) {
          notes.push('Reaching customers worldwide through ads usually needs a larger budget. A better start is one country or Pan-India, then widen later.');
        }
        break;

      case 'expansion':
        primary = 'growth';
        if (a.market === 'global')   support = [seo, 'linkedin'];
        else if (rank === 0)         support = [seo, 'web'];
        else if (rank <= 2)          support = ['meta', seo];
        else if (rank === 3)         support = ['both', seo];
        else                         support = ['full', seo];
        break;

      case 'efficiency':
        if (rank <= 1)      { primary = 'autoTask';   support = ['autoFlow', 'wa']; }
        else if (rank <= 3) { primary = 'autoFlow';   support = ['wa', 'autoCustom']; }
        else                { primary = 'autoCustom'; support = ['autoFlow', 'wa']; }
        notes.push('Automation is priced separately from advertising. Your ad budget is used only as a rough guide to the size of your business, and the final scope is confirmed after a short discussion.');
        break;
    }

    return {
      key: primary + '|' + support.join(','),
      primary: primary,
      support: support,
      notes: notes,
      gbp: gbp,
      investment: investment(a, PKG[primary]),
      direction: a.goal === 'efficiency'
        ? 'Automation does not need ad spend. Your service fee is the only cost for this direction.'
        : DIRECTION[a.budget],
      automation: AUTO_HINT[a.goal]
    };
  }

  function investment(a, p) {
    var b = BUDGETS[a.budget];
    var fee = p.price;
    var spend;
    if (p.ads)                      spend = 'Your ad budget: ' + b.label + ' per month, paid directly to the ad platform. It is separate from my service fee.';
    else if (a.goal === 'efficiency') spend = 'No ad spend is needed for this solution.';
    else if (a.budget === 'none')   spend = 'No ad spend needed for this direction.';
    else                            spend = 'Ad spend (' + b.label + ' per month) only applies if you add ads. It is paid directly to the platform and is separate from my service fee.';
    return { fee: fee, spend: spend };
  }

  /* ---------- helpers ---------- */
  function gbpBlock(loc) {
    return '<div class="ga-gbp"><span class="ga-label">No ad budget? Start on Google Maps</span>' +
      '<h4>Google Business Profile packages</h4>' +
      '<p>A free Google listing that brings calls and directions. We manage it for you every month.</p>' +
      '<div class="ga-gbp-tiers">' + GBP_TIERS.map(function (t) {
        return '<a class="ga-gbp-tier" href="service-seo.html#pkg-gbp-' + t.id + '" data-ga="package" data-pkg="gbp_' + t.id + '" data-loc="' + loc + '">' +
          '<b>' + esc(t.name) + '</b><span>' + esc(t.price) + '</span><small>' + esc(t.note) + '</small></a>';
      }).join('') + '</div></div>';
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function valid(a) { return a && GOALS[a.goal] && BUDGETS[a.budget] && MARKETS[a.market]; }
  function qs(a) { return 'goal=' + a.goal + '&budget=' + encodeURIComponent(a.budget) + '&market=' + a.market; }

  function waLink(a, r, name) {
    var p = PKG[r.primary];
    var who = name ? ('My name / business: ' + name + '\n') : '';
    var msg = 'Hi Rakesh, I used the Find Your Growth Strategy tool on your website.\n' + who +
      'Need: ' + GOALS[a.goal].sub + '\n' +
      'Ad budget: ' + BUDGETS[a.budget].label + (a.budget === 'none' ? '' : ' per month') + '\n' +
      'Market: ' + MARKETS[a.market].label + '\n' +
      'Suggested direction: ' + p.title + '\n' +
      'Can we discuss my business?';
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(msg);
  }

  function push(o) {
    try {
      var dl = (root.dataLayer = root.dataLayer || []);
      o.page_location = String(root.location.href).split('#')[0];
      dl.push(o);
    } catch (e) { /* tracking must never break the UI */ }
  }

  function writeStore(a) { try { root.sessionStorage.setItem(STORE_KEY, JSON.stringify(a)); } catch (e) { /* private mode */ } }
  function fromUrl() {
    var out = {};
    try {
      var sp = new URLSearchParams(root.location.search);
      if (GOALS[sp.get('goal')]) out.goal = sp.get('goal');
      if (BUDGETS[sp.get('budget')]) out.budget = sp.get('budget');
      if (MARKETS[sp.get('market')]) out.market = sp.get('market');
    } catch (e) { /* old browser: ignore */ }
    return out;
  }

  /* ---------- UI ---------- */
  var uid = 0;
  function init(el) {
    var loc = el.getAttribute('data-loc') || 'page';
    var id = 'ga' + (++uid);
    var ans = {};
    var started = false, completed = false, stepSeen = {}, lastKey = '', nameVal = '', phoneVal = '', emailVal = '', leadSent = false;
    var reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function group(name, num, text, hint, data, cls) {
      var html = '<fieldset class="ga-q" data-q="' + name + '"><legend><span>' + num + '.</span> ' + text + '</legend>';
      if (hint) html += '<p class="ga-hint">' + hint + '</p>';
      html += '<div class="ga-opts ' + cls + '">';
      Object.keys(data).forEach(function (k) {
        var d = data[k];
        html += '<button type="button" class="ga-opt" data-v="' + k + '" aria-pressed="false">' + esc(d.label) + (d.sub ? '<small>' + esc(d.sub) + '</small>' : '') + '</button>';
      });
      return html + '</div></fieldset>';
    }

    el.classList.add('ga');
    el.id = el.id || id;
    el.innerHTML =
      '<div class="ga-eyebrow">Free growth direction &middot; takes about 60 seconds</div>' +
      '<h2 class="ga-title">Find the Right Growth Direction for <em>Your Business.</em></h2>' +
      '<p class="ga-sub">Answer three simple questions to discover a suitable growth direction for your business.</p>' +
      '<ul class="ga-chips"><li>3 quick questions</li><li>Real package prices</li><li>No signup needed</li></ul>' +
      group('goal', 1, 'What does your business need most right now?', '', GOALS, 'ga-opts--goal') +
      group('budget', 2, 'What monthly advertising budget are you comfortable with?', 'Ad spend goes to the ad platform. My service fee is separate.', BUDGETS, 'ga-opts--pill') +
      group('market', 3, 'Where are your customers?', '', MARKETS, 'ga-opts--pill') +
      '<div class="ga-progress" aria-hidden="true"><div class="ga-bar"><i></i></div><span class="ga-count">0 of 3</span></div>' +
      '<div class="ga-result" aria-live="polite"></div>';

    var resultEl = el.querySelector('.ga-result');
    var barEl = el.querySelector('.ga-bar i');
    var countEl = el.querySelector('.ga-count');

    function syncButtons() {
      el.querySelectorAll('.ga-q').forEach(function (fs) {
        var v = ans[fs.getAttribute('data-q')];
        fs.querySelectorAll('.ga-opt').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === v)); });
      });
      var n = (ans.goal ? 1 : 0) + (ans.budget ? 1 : 0) + (ans.market ? 1 : 0);
      barEl.style.width = (n / 3 * 100) + '%';
      countEl.textContent = n + ' of 3';
    }

    function leadBlock(r, p) {
      if (leadSent) {
        return '<div class="ga-lead ga-lead--done"><b>Thank you' + (nameVal ? ', ' + esc(nameVal) : '') + '. Your plan has reached Rakesh.</b>' +
          '<p class="ga-lead-sub">I will contact you on WhatsApp (' + esc(phoneVal) + '), usually within one business day. Want to talk sooner? Use the WhatsApp button below.</p></div>';
      }
      return '<div class="ga-lead"><b>Get this plan from Rakesh personally</b>' +
        '<p class="ga-lead-sub">Share your details and I will review your business and contact you on WhatsApp. No spam.</p>' +
        '<div class="ga-fields">' +
          '<label class="ga-sr" for="' + id + '-name">Your name or business name</label>' +
          '<input id="' + id + '-name" class="ga-name" type="text" maxlength="60" autocomplete="name" placeholder="Your name or business name *" value="' + esc(nameVal) + '">' +
          '<label class="ga-sr" for="' + id + '-phone">WhatsApp number</label>' +
          '<input id="' + id + '-phone" class="ga-phone" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="WhatsApp number * (e.g. +91 98765 43210)" value="' + esc(phoneVal) + '">' +
          '<label class="ga-sr" for="' + id + '-email">Email (optional)</label>' +
          '<input id="' + id + '-email" class="ga-email" type="email" maxlength="80" autocomplete="email" placeholder="Email (optional)" value="' + esc(emailVal) + '">' +
          '<input type="text" class="ga-hp" name="website_hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '</div>' +
        '<p class="ga-err" role="alert"></p>' +
        '<button type="button" class="ga-btn ga-submit">Send My Plan to Rakesh</button>' +
        '<p class="ga-consent">Your details go only to Rakesh and are used only to reply to you. See the <a href="privacy-policy.html">Privacy Policy</a>.</p></div>';
    }

    function submitLead() {
      var errEl = el.querySelector('.ga-err'), hp = el.querySelector('.ga-hp');
      function bad(m) { if (errEl) errEl.textContent = m; }
      if (!valid(ans)) return;
      var digits = phoneVal.replace(/\D/g, '');
      if (nameVal.length < 2) { bad('Please enter your name or business name.'); return; }
      if (digits.length < 8 || digits.length > 15 || !/^[+\d][\d\s\-()]+$/.test(phoneVal)) { bad('Please enter a valid WhatsApp number.'); return; }
      if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) { bad('Please enter a valid email or leave it empty.'); return; }
      if (!(hp && hp.value) && (typeof root.RKV_sendLead !== 'function' || !root.RKV_leadReady)) {
        bad('Could not send online right now. Please tap the WhatsApp button below to send your plan to Rakesh.');
        return;
      }
      var r = recommend(ans), p = PKG[r.primary];
      if (!(hp && hp.value) && typeof root.RKV_sendLead === 'function') {
        try {
          root.RKV_sendLead({
            name: nameVal, whatsapp: phoneVal, email: emailVal, service: 'Assessment: ' + p.title, package: p.title,
            goal: GOALS[ans.goal].sub, budget: BUDGETS[ans.budget].label, market: MARKETS[ans.market].label, recommended: p.title, fee: p.price,
            message: 'Took the Growth Direction assessment. Need: ' + GOALS[ans.goal].sub + '. Ad budget: ' + BUDGETS[ans.budget].label + '. Market: ' + MARKETS[ans.market].label + '. Suggested: ' + p.title + ' (' + p.price + ').',
            contact_method: 'assessment_form'
          });
        } catch (x) { /* never block the visitor */ }
      }
      push({ event: 'generate_lead', assessment_location: loc, service_name: r.primary, contact_method: 'assessment_form' });
      leadSent = true;
      render(false);
    }

    function render(userAction) {
      if (!valid(ans)) { resultEl.className = 'ga-result'; resultEl.innerHTML = ''; return; }
      var r = recommend(ans), p = PKG[r.primary];
      var html = '<div class="ga-main">' +
        '<div class="ga-label">Your growth direction is ready</div>' +
        '<h3>' + esc(p.title) + '</h3>' +
        '<div class="ga-price">' + esc(r.investment.fee) + '</div>' +
        '<p class="ga-desc">' + esc(p.desc) + '</p>' +
        '<div class="ga-invest">' +
          '<div class="ga-box"><b>My service fee</b><span>' + esc(r.investment.fee) + '</span></div>' +
          '<div class="ga-box"><b>Advertising budget</b><span>' + esc(r.investment.spend) + '</span></div>' +
        '</div>' +
        '<p class="ga-direction">' + esc(r.direction) + '</p>' +
        r.notes.map(function (n) { return '<p class="ga-note">' + esc(n) + '</p>'; }).join('') +
        leadBlock(r, p) +
        '<div class="ga-actions">' +
          '<a class="ga-btn ga-btn--wa" href="' + waLink(ans, r, nameVal) + '" target="_blank" rel="noopener" data-cta="assessment_whatsapp" data-loc="' + loc + '">' + (leadSent ? 'Message Rakesh on WhatsApp Now' : 'Or Send This Plan on WhatsApp') + '</a>' +
          '<a class="ga-btn ga-btn--ghost" href="start-your-journey.html?' + qs(ans) + '#consultation" data-ga="consultation" data-loc="' + loc + '">Discuss My Business Goals</a>' +
          '<a class="ga-btn ga-btn--view" href="' + p.href + '" data-ga="package" data-pkg="' + r.primary + '" data-loc="' + loc + '">View This Solution</a>' +
        '</div>' +
      '</div>';

      html += '<div class="ga-more">' + r.support.map(function (k) {
        var s = PKG[k];
        return '<div class="ga-card"><span class="ga-label">Works well alongside</span><h4>' + esc(s.title) + '</h4><p>' + esc(s.price) + '. ' + esc(s.desc) + '</p>' +
          '<a href="' + s.href + '" data-ga="service" data-pkg="' + k + '" data-loc="' + loc + '">Explore this service</a></div>';
      }).join('') +
        '<div class="ga-card ga-card--auto"><span class="ga-label">Automation possibility</span><h4>Remove repetitive work</h4><p>' + esc(r.automation) + '</p>' +
        '<a href="service-ai-automation.html" data-ga="service" data-pkg="automation_overview" data-loc="' + loc + '">See automation levels</a></div>' +
      '</div>' +
      (r.gbp ? gbpBlock(loc) : '') +
      '<div class="ga-next"><b>Suggested next step:</b> share your details above, or message me on WhatsApp. I will review your business personally and confirm the right scope before anything starts.</div>';

      html += '<p class="ga-fine">This is a guide to a suitable direction, not a promise of results. Final scope and pricing are confirmed after a conversation about your business.</p>' +
        '<button type="button" class="ga-reset">Change my answers</button>';

      resultEl.innerHTML = html;
      resultEl.className = 'ga-result is-on';

      if (r.key !== lastKey) {
        lastKey = r.key;
        push({ event: 'recommendation_view', assessment_location: loc, recommended: r.primary, goal: ans.goal, budget: ans.budget, market: ans.market, carried: userAction ? 'no' : 'yes' });
      }
      if (userAction && !completed) {
        completed = true;
        if (typeof root.RKV_sendEvent === 'function') root.RKV_sendEvent({ event: 'assessment_complete', goal: GOALS[ans.goal].sub, budget: BUDGETS[ans.budget].label, market: MARKETS[ans.market].label, recommended: p.title, page: String(root.location.href).split('#')[0] });
        push({ event: 'assessment_complete', assessment_location: loc, goal: ans.goal, budget: ans.budget, market: ans.market, recommended: r.primary });
        resultEl.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
      }
    }

    el.addEventListener('input', function (e) {
      var c = e.target.classList;
      if (c.contains('ga-name'))  nameVal  = e.target.value.replace(/[\r\n]+/g, ' ').trim();
      else if (c.contains('ga-phone')) phoneVal = e.target.value.trim();
      else if (c.contains('ga-email')) emailVal = e.target.value.trim();
      else return;
      var wa = el.querySelector('a.ga-btn--wa');
      if (wa && valid(ans)) wa.href = waLink(ans, recommend(ans), nameVal);
    });

    el.addEventListener('click', function (e) {
      var opt = e.target.closest('.ga-opt');
      if (opt && el.contains(opt)) {
        var q = opt.closest('.ga-q').getAttribute('data-q'), v = opt.getAttribute('data-v');
        if (!started) { started = true; push({ event: 'assessment_start', assessment_location: loc }); if (typeof root.RKV_sendEvent === 'function') root.RKV_sendEvent({ event: 'assessment_start', page: String(root.location.href).split('#')[0] }); }
        ans[q] = v;
        if (!stepSeen[q]) { stepSeen[q] = true; push({ event: 'assessment_step', assessment_location: loc, step_name: q, step_number: { goal: 1, budget: 2, market: 3 }[q], step_value: v, goal: ans.goal, budget: ans.budget, market: ans.market }); }
        writeStore(ans); syncButtons(); render(true);
        return;
      }
      if (e.target.closest('.ga-submit')) { submitLead(); return; }
      var waBtn = e.target.closest('a.ga-btn--wa');
      if (waBtn && valid(ans) && typeof root.RKV_sendEvent === 'function') {
        var rr = recommend(ans);
        root.RKV_sendEvent({ event: 'assessment_whatsapp_click', goal: GOALS[ans.goal].sub, budget: BUDGETS[ans.budget].label, market: MARKETS[ans.market].label, recommended: PKG[rr.primary].title, name: nameVal, page: String(root.location.href).split('#')[0] });
      }
      if (e.target.closest('.ga-reset')) {
        ans = {}; completed = false; lastKey = ''; stepSeen = {}; leadSent = false; writeStore({});
        syncButtons(); render(false);
        el.querySelector('.ga-title').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
        return;
      }
      var a = e.target.closest('a[data-ga]');
      if (a && el.contains(a)) {
        var kind = a.getAttribute('data-ga');
        if (kind === 'package')      push({ event: 'package_click', assessment_location: loc, package_name: a.getAttribute('data-pkg') });
        else if (kind === 'service') push({ event: 'service_click', assessment_location: loc, service_name: a.getAttribute('data-pkg') });
        else if (kind === 'consultation') push({ event: 'consultation_click', assessment_location: loc, cta_name: 'assessment_result' });
      }
    });

    /* prefill from a deep link only, e.g. index.html?goal=acquisition#growth-assessment */
    var pre = fromUrl();
    ['goal', 'budget', 'market'].forEach(function (k) { if (pre[k]) ans[k] = pre[k]; });
    syncButtons();
    if (valid(ans)) { completed = true; render(false); }
    else if (Object.keys(pre).length) {
      /* partial deep link (e.g. ?goal=acquisition from a service page): count it as a started assessment
         and credit the pre-answered steps once, flagged prefilled, so the funnel is not understated */
      started = true; push({ event: 'assessment_start', assessment_location: loc, prefilled: 'yes' });
      ['goal', 'budget', 'market'].forEach(function (k) {
        if (!pre[k]) return;
        stepSeen[k] = true;
        push({ event: 'assessment_step', assessment_location: loc, step_name: k, step_number: { goal: 1, budget: 2, market: 3 }[k], step_value: pre[k], prefilled: 'yes', goal: ans.goal, budget: ans.budget, market: ans.market });
      });
    }
  }

  function boot() { Array.prototype.forEach.call(root.document.querySelectorAll('[data-growth-assessment]'), init); }

  var API = { recommend: recommend, PKG: PKG, GOALS: GOALS, BUDGETS: BUDGETS, MARKETS: MARKETS, waLink: waLink, init: init };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (root.document) {
    root.RKAssessment = API;
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', boot); else boot();
  }
})(typeof window !== 'undefined' ? window : this);
