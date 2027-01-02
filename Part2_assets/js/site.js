(function(){var M={};
M["tracking"]=function(){
try{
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

}catch(e){setTimeout(function(){throw e})}
;
};
M["fx"]=function(){
try{
/* RK Vridhi - scroll reveal for headings/text + hero parallax */
(function(){
  window.__gc=1;
  var els=[].slice.call(document.querySelectorAll('main section>h2,main section>p,main section>.chips,main .two>div'));
  els.forEach(function(e){e.classList.add('rv')});
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1,rootMargin:'0px 0px -4% 0px'});
    els.forEach(function(e){io.observe(e)});
  }else els.forEach(function(e){e.classList.add('in')});
  var h=document.querySelector('.hero');
  if(h&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    h.addEventListener('pointermove',function(e){var r=h.getBoundingClientRect();
      h.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*2);h.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*2)});
  }
})();

/* cursor orb: inertial glow that follows the pointer; light glow on dark surfaces, dark glow on light surfaces */
(function(){
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var list=matchMedia('(hover:hover) and (pointer:fine)').matches?[].slice.call(document.querySelectorAll('.hero,#map,main>section,.foot')):[];
  var S=[];
  list.forEach(function(el){
    var dark=el.matches('.hero,#map,.foot,.dark');
    if(getComputedStyle(el).position==='static')el.style.position='relative';
    var g=document.createElement('span');g.className='cglow';g.setAttribute('aria-hidden','true');el.insertBefore(g,el.firstChild);
    var o={el:el,g:g,dark:dark,x:0,y:0,tx:null,ty:null,hot:0,th:0,vis:false};
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();o.tx=e.clientX-r.left;o.ty=e.clientY-r.top;o.th=1});
    el.addEventListener('pointerleave',function(){o.tx=null;o.th=0});
    S.push(o);
  });
  if(!('IntersectionObserver' in window))S.forEach(function(o){o.vis=true});
  else{var io=new IntersectionObserver(function(es){es.forEach(function(e){S.forEach(function(o){if(o.el===e.target)o.vis=e.isIntersecting})})});S.forEach(function(o){io.observe(o.el)})}
  var t0=performance.now();
  function frame(now){
    var t=now-t0,h=(t/45)%360;
    var live=S.filter(function(o){return o.vis}),dim=live.map(function(o){return[o.el.offsetWidth,o.el.offsetHeight]});
    live.forEach(function(o,i){
      var w=dim[i][0],hh=dim[i][1],tx,ty;
      if(o.tx==null||calm){tx=w*(.5+.3*Math.cos(t/2600+w));ty=hh*(.5+.28*Math.sin(t/2000))}else{tx=o.tx;ty=o.ty}
      if(!o.x&&!o.y){o.x=tx;o.y=ty}
      o.x+=(tx-o.x)*.08;o.y+=(ty-o.y)*.08;o.hot+=(o.th-o.hot)*.08;
      var c=o.dark?'hsla('+h.toFixed(0)+',95%,72%,'+(.2+.22*o.hot).toFixed(3)+')'
                  :'hsla('+((h+180)%360).toFixed(0)+',75%,24%,'+(.1+.1*o.hot).toFixed(3)+')';
      o.g.style.setProperty('--gx',o.x.toFixed(1)+'px');o.g.style.setProperty('--gy',o.y.toFixed(1)+'px');o.g.style.setProperty('--gc',c);
    });
    if(!calm)requestAnimationFrame(frame);
  }
  if(S.length)requestAnimationFrame(frame);
})();

/* multicolor scroll spine + image reveal */
(function(){var s=document.createElement('div');s.className='spine';s.setAttribute('aria-hidden','true');s.innerHTML='<i></i><b></b>';document.body.appendChild(s);
var t=0;function u(){t=0;var d=document.documentElement,m=d.scrollHeight-innerHeight;s.style.setProperty('--p',m>0?Math.min(1,scrollY/m):0)}
addEventListener('scroll',function(){if(!t){t=1;requestAnimationFrame(u)}},{passive:true});addEventListener('resize',u);u();
var p=[].slice.call(document.querySelectorAll('.pic'));if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}})},{threshold:.2});p.forEach(function(e){o.observe(e)})}else p.forEach(function(e){e.classList.add('in')})})();
/* section dividers, profile reveal, footer particle field */
(function(){
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var ms=[].slice.call(document.querySelectorAll('main>section')),first=document.querySelector('main>section[id^="challenge"]')||ms[1];
function dv(big){var d=document.createElement('div');d.className='sdiv'+(big?'':' sm');d.setAttribute('aria-hidden','true');d.innerHTML='<i></i><b></b><i></i>';return d}
ms.slice(1).forEach(function(s){s.parentNode.insertBefore(dv(s===first||s.hasAttribute('data-big')),s)});
var fq=document.querySelector('main>section.faq');if(fq)fq.parentNode.insertBefore(dv(true),fq.nextSibling);
var rdc=document.getElementById('readers-digest');if(rdc&&rdc.parentNode)rdc.parentNode.insertBefore(dv(true),rdc.nextSibling);
var pr=document.querySelectorAll('.profile,.ig');if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}})},{threshold:.25});pr.forEach(function(p){o.observe(p)})}else pr.forEach(function(p){p.classList.add('in')});
var f=document.querySelector('.foot');if(!f)return;var c=document.createElement('canvas');c.className='foot-fx';c.setAttribute('aria-hidden','true');f.insertBefore(c,f.firstChild);
var x=c.getContext('2d'),W,H,P=[],m={x:-999,y:-999},dpr=Math.min(devicePixelRatio||1,2);
function size(){W=f.offsetWidth;H=f.offsetHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);var n=Math.min(innerWidth<700?22:90,Math.round(W*H/14000));P=[];for(var i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3,ox:0,oy:0})}
f.addEventListener('pointermove',function(e){var r=f.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top});f.addEventListener('pointerleave',function(){m.x=m.y=-999});
var vis=true;if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(f);
var lt=0,sm=innerWidth<700;function step(now){if(!vis||(sm&&now-lt<66)){requestAnimationFrame(step);return}lt=now;if(vis){x.clearRect(0,0,W,H);for(var i=0;i<P.length;i++){var p=P[i];if(!calm){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1}
var dx=p.x-m.x,dy=p.y-m.y,d=Math.sqrt(dx*dx+dy*dy);if(d<120){var k=(120-d)/120*28;p.ox+=(dx/d*k-p.ox)*.15;p.oy+=(dy/d*k-p.oy)*.15}else{p.ox*=.92;p.oy*=.92}}
for(i=0;i<P.length;i++){var a=P[i],ax=a.x+a.ox,ay=a.y+a.oy;for(var j=i+1;j<P.length;j++){var b=P[j],bx=b.x+b.ox,by=b.y+b.oy,q=(ax-bx)*(ax-bx)+(ay-by)*(ay-by);if(q<16000){x.strokeStyle='rgba(120,150,255,'+(.28*(1-q/16000))+')';x.lineWidth=1;x.beginPath();x.moveTo(ax,ay);x.lineTo(bx,by);x.stroke()}}
x.fillStyle='rgba(150,180,255,.75)';x.beginPath();x.arc(ax,ay,1.8,0,6.3);x.fill()}}requestAnimationFrame(step)}
size();addEventListener('resize',size);requestAnimationFrame(step);
})();

}catch(e){setTimeout(function(){throw e})}
;
};
M["pkglinks"]=function(){
try{
window.PKG={"Facebook & Instagram Ads Starter": "service-advertisement#p-facebook-instagram-ads-starter", "Facebook & Instagram Ads Growth": "service-advertisement#p-facebook-instagram-ads-growth", "Google Ads Basic": "service-advertisement#p-google-ads-basic", "Pinterest Ads": "service-advertisement#p-pinterest-ads", "X (Twitter) Ads": "service-advertisement#p-x-twitter-ads", "Snapchat Ads": "service-advertisement#p-snapchat-ads", "Google Ads + Meta Ads": "service-advertisement#p-google-ads-meta-ads", "Full Ads Google + Meta": "service-advertisement#p-full-ads-google-meta", "Single Task Automation": "service-automation#p-single-task-automation", "Workflow: WhatsApp Lead Desk": "service-automation#p-workflow-whatsapp-lead-desk", "Workflow: Lead Capture & Routing": "service-automation#p-workflow-lead-capture-routing", "Workflow: Customer Journey": "service-automation#p-workflow-customer-journey", "Workflow: Business Operations": "service-automation#p-workflow-business-operations", "WhatsApp AI Assistant": "service-automation#p-whatsapp-ai-assistant", "Custom Workflow and Premium Automation": "service-automation#p-custom-workflow-and-premium-automation", "Complete Growth System": "service-complete-digital-marketing#p-complete-growth-system", "Advanced Digital Infrastructure": "service-complete-digital-marketing#p-advanced-digital-infrastructure", "Customized Digital Infrastructure": "service-complete-digital-marketing#p-customized-digital-infrastructure", "LinkedIn Organic Marketing": "service-linkedin#p-linkedin-organic-marketing", "LinkedIn Business Growth": "service-linkedin#p-linkedin-business-growth", "Professional LinkedIn Marketing": "service-linkedin#p-professional-linkedin-marketing", "LinkedIn Profile Standard": "service-linkedin#p-linkedin-profile-standard", "LinkedIn Profile Executive": "service-linkedin#p-linkedin-profile-executive", "Basic SEO": "service-local-visibility#p-basic-seo", "Domestic SEO": "service-local-visibility#p-domestic-seo", "Global SEO": "service-local-visibility#p-global-seo", "Google Business Basic": "service-local-visibility#p-google-business-basic", "Google Business Standard": "service-local-visibility#p-google-business-standard", "Google Business Pro": "service-local-visibility#p-google-business-pro", "Personal Branding Page Handling": "market-leadership#p-personal-full", "Personal Brand Accelerator": "market-leadership#p-personal-full", "Personal Brand Expansion": "market-leadership#p-personal-full", "Personal Branding Elite": "market-leadership#p-personal-full", "Brand Management Page Handling": "market-leadership#p-brand-full", "Brand Positioning Accelerator": "market-leadership#p-brand-full", "Brand Management Expansion": "market-leadership#p-brand-full", "Brand Management Elite": "market-leadership#p-brand-full", "Advanced Personal Branding": "market-leadership#p-personal-full", "Advanced Brand Positioning": "market-leadership#p-brand-full", "Page Handling": "service-social-media#p-page-handling", "Presence Starter": "service-social-media#p-presence-starter", "Presence Growth": "service-social-media#p-presence-growth", "Presence Pro": "service-social-media#p-presence-pro", "Landing Starter": "service-website-landing#p-landing-starter", "Landing Custom UI/UX": "service-website-landing#p-landing-custom-ui-ux", "Landing Starter Care": "service-website-landing#p-landing-starter-care", "Landing Custom UI/UX Care": "service-website-landing#p-landing-custom-ui-ux-care", "Basic Website": "service-website-landing#p-basic-website", "Advanced Website": "service-website-landing#p-advanced-website", "Custom-Coded Website": "service-website-landing#p-custom-coded-website", "Basic Website Care": "service-website-landing#p-basic-website-care", "Advanced Website Care": "service-website-landing#p-advanced-website-care", "WhatsApp Business Starter": "service-whatsapp#p-whatsapp-business-starter", "WhatsApp Business Growth": "service-whatsapp#p-whatsapp-business-growth", "WhatsApp Business Pro": "service-whatsapp#p-whatsapp-business-pro", "WhatsApp CRM Starter": "service-whatsapp#p-whatsapp-crm-starter", "WhatsApp CRM Growth": "service-whatsapp#p-whatsapp-crm-growth", "WhatsApp CRM Advanced": "service-whatsapp#p-whatsapp-crm-advanced", "WhatsApp Automation Starter": "service-whatsapp#p-whatsapp-automation-starter", "WhatsApp Automation Growth": "service-whatsapp#p-whatsapp-automation-growth", "WhatsApp Automation Advanced": "service-whatsapp#p-whatsapp-automation-advanced", "YouTube Essential": "service-youtube#p-youtube-essential", "YouTube Growth": "service-youtube#p-youtube-growth", "YouTube Professional": "service-youtube#p-youtube-professional", "YouTube Channel Audit": "service-youtube#p-youtube-channel-audit", "Fresh YouTube Channel Setup": "service-youtube#p-fresh-youtube-channel-setup", "YouTube Channel SEO": "service-youtube#p-youtube-channel-seo", "YouTube SEO + Competitor Analysis": "service-youtube#p-youtube-seo-competitor-analysis", "Facebook & Instagram Ads — Starter": "service-advertisement#p-facebook-instagram-ads-starter", "Google Ads — Basic": "service-advertisement#p-google-ads-basic", "Google Business Profile — Pro": "service-local-visibility#p-google-business-pro", "Advanced Digital Infrastructure Management": "service-complete-digital-marketing#p-advanced-digital-infrastructure", "Customised Digital Infrastructure Management": "service-complete-digital-marketing#p-customized-digital-infrastructure", "WhatsApp Automation — Advanced": "service-whatsapp#p-whatsapp-automation-advanced"};
}catch(e){setTimeout(function(){throw e})}
;
};
M["night"]=function(){
try{
(function(){
var a=document.createElement('a');a.className='syj';a.href='/start-your-journey';a.textContent='🚀 Start Your Journey';document.body.appendChild(a);
var names={'near-me':'Near Me',gbp:'Google Business','gbp-importance':'Why It Matters','gbp-packages':'Business Profile Packages',challenge:'Challenge',challenges:'Challenge',solution:'My Solution',packages:'Package',compare:'Compare',faq:'FAQ',organic:'Organic',social:'Social',paid:'Paid Ads',smart:'Smart Marketing',leaks:'Drop-off',profile:'About',talk:'Talk'};
var secs=[].slice.call(document.querySelectorAll('main>section')).filter(function(s){return names[s.id]});
if(document.getElementById('gbp')){names.packages='SEO Packages';names.solution='My Solution'}
if(document.getElementById('website')){names.packages='Landing Page';names.website='Website';names.compare='Compare';secs=[].slice.call(document.querySelectorAll('main>section')).filter(function(s){return names[s.id]})}
/* homepage has its own five menu items */
var homeMenu=document.getElementById('paths')&&document.getElementById('problems');
if(homeMenu){names={problems:'Business Challenge',approach:'My Approach',results:'My Solution Results',paths:'Your Growth Direction',faq:'FAQ'};secs=[].slice.call(document.querySelectorAll('main>section')).filter(function(s){return names[s.id]})}
/* a page can declare its own menu: <main data-menu="id:Label|id:Label"> */
var dm=document.getElementById('main');dm=dm&&dm.getAttribute('data-menu');
if(dm){names={};dm.split('|').forEach(function(p){var i=p.indexOf(':');if(i>0)names[p.slice(0,i)]=p.slice(i+1)});secs=[].slice.call(document.querySelectorAll('main>section')).filter(function(s){return names[s.id]})}
/* Reader's Digest sits last in <main>, so it lands right after FAQ in the pill menu */
var rdc=document.getElementById('readers-digest');
if(!homeMenu&&secs.length>1&&rdc&&rdc.parentNode&&rdc.parentNode.tagName==='MAIN'&&secs.indexOf(rdc)<0){names['readers-digest']='Reader\u2019s Digest';secs.push(rdc)}
/* pages without a listed menu: build it from their own headings */
var main=document.getElementById('main'),auto=false;
if(main&&secs.length<2&&!document.getElementById('cdmMenu')&&!main.querySelector('.mtabs')){
 var hs=[].slice.call(main.querySelectorAll('h2')).filter(function(h){return !h.closest('dialog,details,.px-card,[hidden],.foot,.mtabs,a')});
 names={};secs=hs.map(function(h,i){var sec=h.closest('section'),el=sec&&sec!==main&&sec.querySelector('h2')===h?sec:h;if(!el.id)el.id='sec-'+(i+1);
  var t=h.textContent.replace(/^[^A-Za-z0-9\u20B9]+/,'').split(/[:,?(]/)[0].trim(),w=t.split(/\s+/);
  names[el.id]=el.id==='faq'||/questions|^faq/i.test(t)?'FAQ':el.id==='readers-digest'?'Reader\u2019s Digest':w.length>4?w.slice(0,4).join(' ')+'\u2026':t;el.style.scrollMarginTop='120px';return el});
 auto=true}
if(secs.length>1&&!document.getElementById('cdmMenu')){
 var n=document.createElement('div');n.className='mtabs';n.innerHTML='<i></i>'+secs.map(function(s){return '<a href="#'+s.id+'">'+names[s.id]+'</a>'}).join('');
 var at=secs[0];if(auto)while(at.parentNode!==main)at=at.parentNode;at.parentNode.insertBefore(n,at);
 var ink=n.firstChild,ls=[].slice.call(n.querySelectorAll('a')),cur;
 var spy=function(){var k=0;secs.forEach(function(s,i){if(s.getBoundingClientRect().top<innerHeight*.4)k=i});var l=ls[k];ink.style.width=l.offsetWidth+'px';ink.style.transform='translateX('+l.offsetLeft+'px)';if(l!==cur){ls.forEach(function(x){x.classList.toggle('on',x===l)});n.scrollTo({left:l.offsetLeft-n.clientWidth/2+l.offsetWidth/2,behavior:'smooth'});cur=l}};
 addEventListener('scroll',spy,{passive:true});addEventListener('resize',spy);spy();
}
/* particle field on the first section: dots move away from the pointer */
var h=document.querySelector('.hero')||document.querySelector('main>section');
if(!h)return;
if(getComputedStyle(h).position==='static')h.style.position='relative';
var c=document.createElement('canvas');c.className='pfx';c.setAttribute('aria-hidden','true');h.appendChild(c);
var x=c.getContext('2d'),W,H,P,m={x:-999,y:-999},calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function size(){W=c.width=h.offsetWidth;H=c.height=h.offsetHeight;P=[];for(var i=0,N=Math.min(innerWidth<700?18:80,W*H/12000);i<N;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:Math.random()*.4-.2,vy:Math.random()*.4-.2})}
h.addEventListener('pointermove',function(e){var r=h.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top});
h.addEventListener('pointerleave',function(){m.x=m.y=-999});
var on=true;if('IntersectionObserver' in window)new IntersectionObserver(function(e){on=e[0].isIntersecting}).observe(h);
var lt=0,sm=innerWidth<700;function draw(now){if(!on||(sm&&now-lt<66)){requestAnimationFrame(draw);return}lt=now;x.clearRect(0,0,W,H);P.forEach(function(p,i){
 if(!calm){p.x=(p.x+p.vx+W)%W;p.y=(p.y+p.vy+H)%H;var dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy);if(d<130&&d){p.x+=dx/d*2.4;p.y+=dy/d*2.4}}
 for(var j=i+1;j<P.length;j++){var q=P[j],D=Math.hypot(p.x-q.x,p.y-q.y);if(D<130){x.strokeStyle='rgba(120,160,255,'+.3*(1-D/130)+')';x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke()}}
 x.fillStyle='rgba(160,190,255,.8)';x.beginPath();x.arc(p.x,p.y,1.7,0,7);x.fill()});if(!calm)requestAnimationFrame(draw)}
size();addEventListener('resize',size);draw();
})();

/* package popup: 50% text, 50% animated infographic built from the package's own details */
[].forEach.call(document.querySelectorAll('.px-open'),function(b){b.textContent='See full details'});
[].forEach.call(document.querySelectorAll('.px-dlg'),function(d){
 var heads=[].slice.call(d.querySelectorAll('h4'));
 var find=function(t){return heads.filter(function(h){return h.textContent.trim()===t})[0]};
 var dup=find('What is included');if(dup&&find("What's Included")){dup.nextElementSibling.remove();dup.remove()}
 var inc=find("What's Included")||find('What is included'),count=inc?inc.nextElementSibling.querySelectorAll('li').length:0;
 var tl=find('Timeline & Budget'),steps=tl?[].map.call(tl.nextElementSibling.querySelectorAll('li'),function(l){return l.textContent}).filter(function(t){return !/budget/i.test(t.split(':')[0])}):[];
 var wrap=document.createElement('div'),left=document.createElement('div'),viz=document.createElement('div');wrap.className='px-split';viz.className='px-viz';
 [].slice.call(d.childNodes).forEach(function(n){if(!(n.matches&&n.matches('.px-x,h3:first-of-type')))left.appendChild(n)});
 if(count)viz.innerHTML+='<div class="vbox"><div class="vring"><strong>'+count+'</strong></div><b>items included</b></div>';
 if(steps.length){var v=document.createElement('div');v.className='vbox';steps.forEach(function(t,i){var s=document.createElement('div');s.className='vstep';s.style.setProperty('--i',i);s.textContent=t;v.appendChild(s)});viz.appendChild(v)}
 if(viz.children.length){wrap.appendChild(left);wrap.appendChild(viz);d.appendChild(wrap)}else d.appendChild(left);
});

/* consultation form: save lead (queued + retried), fire generate_lead, then open WhatsApp */
(function(){var f=document.getElementById('consultForm');if(!f)return;
var busy=false,btn=f.querySelector('button[type="submit"]'),st=document.getElementById('formStatus');
if(st){st.setAttribute('role','status');st.setAttribute('aria-live','polite')}
f.addEventListener('submit',function(e){e.preventDefault();
 var v=function(i){return document.getElementById(i).value.trim()};
 var hp=f.elements['website_hp'];if(hp&&hp.value)return;   /* honeypot: bots only */
 if(busy)return;                                     /* ignore double clicks */
 if(!v('fullName')||!v('whatsappNumber')||!v('service')||!v('message')){st.textContent='Please fill in all required fields.';return}
 var digits=v('whatsappNumber').replace(/\D/g,'');
 if(digits.length<10||digits.length>15){st.textContent='Please enter a valid WhatsApp number (10 digits, or with country code).';return}
 if(v('email')&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))){st.textContent='Please enter a valid email address.';return}
 busy=true;if(btn)btn.disabled=true;setTimeout(function(){busy=false;if(btn)btn.disabled=false},8000);
 var p={name:v('fullName'),whatsapp:v('whatsappNumber'),email:v('email'),service:v('service'),journey:window.RKV_journey||'',date:v('prefDate'),time:v('prefTime'),message:v('message'),contact_method:'form'};
 /* 1) lead goes to the local queue first, then to Sheet + email. Survives network failure and page navigation. */
 if(window.RKV_sendLead)window.RKV_sendLead(p);
 /* 2) conversion event for GA4 / Google Ads via GTM. No name, phone, email or message is pushed. */
 try{var ev={event:'generate_lead',lead_source:'consultation_form',service_name:p.service};
  if(window.rkvTrack)window.rkvTrack(ev);else{(window.dataLayer=window.dataLayer||[]).push(ev)}}catch(_){}
 /* 3) WhatsApp opens with the same details, so the lead reaches Rakesh even if Sheet/email is down */
 var msg='New consultation request\nName: '+p.name+'\nWhatsApp: '+p.whatsapp+(p.email?'\nEmail: '+p.email:'')+'\nService: '+p.service+(p.date||p.time?'\nPreferred: '+p.date+' '+p.time:'')+'\nRequirement: '+p.message;
 st.textContent='Opening WhatsApp. Press Send there to complete your request.';
 var u='https://wa.me/917837897701?text='+encodeURIComponent(msg);if(!window.open(u,'_blank'))location.href=u;
});})();

/* pricing cards: move price below benefits, show billing note, mark one recommended plan */
[].forEach.call(document.querySelectorAll('.px-card'),function(c){
 var p=c.querySelector(':scope>.px-price'),btn=c.querySelector(':scope>.px-btn');if(!p||!btn)return;
 var m=p.textContent.trim().match(/^(₹[\d,]+\+?)\s*(\/\s*\w+)?\s*(.*)$/);
 if(m){p.textContent=m[1];var u=document.createElement('em');u.textContent=[m[2]||'',m[3]||''].join(' ').trim();p.appendChild(u)}
 var h=[].filter.call(c.querySelectorAll('.px-dlg h4'),function(x){return x.textContent.trim()==='Price and budget'})[0];
 if(h&&h.nextElementSibling){var t=h.nextElementSibling.textContent,k=t.indexOf('. ');if(k>-1){var n=document.createElement('span');n.className='pn';n.textContent=t.slice(k+2);p.appendChild(n)}}
 c.insertBefore(p,btn);var nt=c.querySelector(':scope>.px-note,:scope>.gs-term');if(nt)c.insertBefore(nt,p.nextSibling);
});
[].forEach.call(document.querySelectorAll('.px-grid'),function(g){
 var cs=g.querySelectorAll(':scope>.px-card');if(cs.length<3||g.hasAttribute('data-norec')||g.closest('[data-k="Hourly"]'))return;
 var r=g.querySelector(':scope>.px-hot')||cs[1];r.classList.add('rec');
 if(!r.querySelector('.px-tag')){var s=document.createElement('span');s.className='px-rib';s.textContent='Recommended';r.appendChild(s)}
});

/* every package name: bold and linked to its card */
(function(){var M=window.PKG;if(!M)return;
var keys=Object.keys(M).sort(function(a,b){return b.length-a.length});
var re=new RegExp('('+keys.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')(?![\\w])','g');
var w=document.createTreeWalker(document.querySelector('main')||document.body,NodeFilter.SHOW_TEXT),list=[],n;
while((n=w.nextNode()))if(!n.parentNode.closest('a,button,h1,select,textarea,script,style,.px-card>h3,dialog>h3,.sys-card,.dlv,.mtabs,#aq'))list.push(n);
list.forEach(function(t){var p=t.nodeValue.split(re);if(p.length<2)return;var own=t.parentNode.closest('.px-card'),f=document.createDocumentFragment();
 p.forEach(function(x,i){if(i%2&&!(own&&M[x].split('#')[1]===own.id)){var a=document.createElement('a');a.className='plink';a.href='/'+M[x];a.textContent=x;f.appendChild(a)}else f.appendChild(document.createTextNode(x))});
 t.parentNode.replaceChild(f,t)});
function go(){var c=document.getElementById(location.hash.slice(1));if(!c||!c.classList.contains('px-card'))return;
 var g=c.closest('.px-group');if(g&&g.hidden){var b=document.querySelector('.px-tabs button[data-k="'+g.dataset.k+'"]');if(b)b.click()}
 [].forEach.call(document.querySelectorAll('dialog[open]'),function(d){d.close()});
 setTimeout(function(){c.classList.remove('wait');c.scrollIntoView({behavior:'smooth',block:'center'});c.classList.add('found')},150)}
addEventListener('hashchange',go);go();
})();

}catch(e){setTimeout(function(){throw e})}
;
};
M["market"]=function(){
try{
(function(){function run(s){s.classList.add('in');s.querySelectorAll('[data-v]').forEach(function(e){var v=+e.dataset.v,suf=e.dataset.s||'',t0=null,d=1100;function f(t){t0=t0||t;var p=Math.min((t-t0)/d,1);e.textContent=(v%1?(v*p).toFixed(1):Math.round(v*p))+suf;if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f);var r=e.parentNode.querySelector('.rg i');if(r)r.style.width=Math.min(v,100)+'%'})}
document.querySelectorAll('.mkt').forEach(function(s){if(!('IntersectionObserver'in window))return run(s);new IntersectionObserver(function(e,o){if(e[0].isIntersecting){run(s);o.disconnect()}},{threshold:.3}).observe(s)})})();

}catch(e){setTimeout(function(){throw e})}
;
};
M["cardcolors"]=function(){
try{
/* Every coloured card in a section gets its own vivid colour pair (no repeats next to each other),
   a slow animated gradient, and white text that always passes 4.5:1 contrast. */
(function(){
/* 16 pairs, every colour checked: white text contrast >= 4.9:1 */
var P=[['#2563eb','#7c3aed'],['#be185d','#7e22ce'],['#0f766e','#0369a1'],['#c2410c','#be123c'],['#15803d','#0f766e'],['#6d28d9','#1d4ed8'],['#b91c1c','#a21caf'],['#a16207','#c2410c'],['#0369a1','#4338ca'],['#be123c','#c2410c'],['#4d7c0f','#0f766e'],['#9333ea','#be185d'],['#0e7490','#15803d'],['#4f46e5','#a21caf'],['#b45309','#b91c1c'],['#1e40af','#0e7490']];
var F='.xig>li,.steps>li,.cp-path>li,.qc,.gs-card,.dur-two>div,.px-card';
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(x){var a=x.target._cca;if(!a)return;x.isIntersecting?a.play():a.pause()})},{rootMargin:'120px'}):null;
function rgb(s){var m=s.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]}
function coloured(e){var s=getComputedStyle(e);if(/gradient/.test(s.backgroundImage)){return (s.backgroundImage.match(/rgba?\([^)]+\)/g)||[]).some(function(c){c=rgb(c);return c[3]!==0&&(c[3]===undefined||c[3]>.6)})}
 var c=rgb(s.backgroundColor);return (c[3]===undefined||c[3]>.6)&&Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2])>60}
function light(e){var s=getComputedStyle(e),c=rgb(s.backgroundColor);return (c[3]===undefined||c[3]>.6)&&c[0]+c[1]+c[2]>500}
function white(e){[].forEach.call(e.children,function(k){if(light(k)||k.tagName==='DIALOG'||k.namespaceURI.indexOf('svg')>-1)return;k.style.setProperty('color','#fff','important');k.style.setProperty('-webkit-text-fill-color','#fff','important');white(k)})}
function paint(e,c,i){
 e.dataset.cc=i+1;
 e.style.setProperty('background-color',c[0],'important');
 e.style.setProperty('background-image','linear-gradient(135deg,'+c[0]+','+c[1]+','+c[0]+')','important');
 e.style.setProperty('background-size','240% 240%','important');
 if(!e._cca&&!reduce&&e.animate){
  e._cca=e.animate([{backgroundPosition:'0% 50%'},{backgroundPosition:'100% 50%'}],{duration:9000+(i%5)*1500,iterations:Infinity,direction:'alternate',easing:'ease-in-out'});
  if(io)io.observe(e);
 }
 e.style.setProperty('color','#fff','important');white(e);
}
function run(){
 var groups=new Map();
 [].forEach.call(document.querySelectorAll('main [class],main .xig>li,main .steps>li,main .cp-path>li,main .dur-two>div,footer [class]'),function(e){
  if(/^(SECTION|MAIN|NAV|HEADER|FOOTER|BUTTON|DIALOG|INPUT|SELECT|TABLE|TR|TD|TH)$/.test(e.tagName)||e.namespaceURI.indexOf('svg')>-1||e.closest('dialog,.pm,.mtabs,.px-toc,.nocc,.lv,#ways'))return;
  if(!e.dataset.cc&&!e.classList.contains('ccf')&&!e.matches(F)&&(e.offsetWidth<150||e.offsetHeight<90||!coloured(e)))return;
  var box=e.closest('section,footer,main'),key=e.classList[0]||('li-'+(e.parentNode.className||e.parentNode.tagName));
  if(!groups.has(box))groups.set(box,{});(groups.get(box)[key]=groups.get(box)[key]||[]).push(e)});
 groups.forEach(function(g){var n=0,list=[];Object.keys(g).forEach(function(k){if(g[k].length>1)list=list.concat(g[k])});
  list.sort(function(a,b){return a.compareDocumentPosition(b)&4?-1:1});
  list.forEach(function(e){if(list.some(function(o){return o!==e&&o.contains(e)}))return;
   var i=n++,c=i<P.length?P[i]:['hsl('+(i*137)%360+',65%,32%)','hsl('+((i*137)+40)%360+',65%,28%)'];
   paint(e,c,i)})})
}
var t;function later(){clearTimeout(t);t=setTimeout(run,150)}
addEventListener('load',later);addEventListener('click',later,true);addEventListener('toggle',later,true);later();
})();

}catch(e){setTimeout(function(){throw e})}
;
};
M["colorize"]=function(){
try{
(function(){
var SKIP='#ways,#aq,#ba2,.xf,#packages,#compare,.ig-grid,[class*=price],[class*=pricing],[class*=pack],table,nav,header,footer,form,.vz3,.vz-box,.dv,.faq,.ob-sec,#different,.sx,[class*=cookie],[class*=consent],[role=dialog],.px-toc';
function dark(s){var src=s.backgroundImage.indexOf('gradient')>-1?s.backgroundImage:s.backgroundColor,m=src.match(/rgba?\([^)]+\)/g);if(!m)return false;
var n=0,sum=0,al=0;m.forEach(function(c){var v=c.match(/[\d.]+/g).map(Number),a=v.length>3?v[3]:1;if(!a)return;n++;al=Math.max(al,a);sum+=a<.25?0:.2126*v[0]+.7152*v[1]+.0722*v[2]});
return n>0&&al>0&&sum/n<75}
function card(e){if(e.closest('.pm')||e.closest(SKIP)||e.matches('input,select,textarea,section,main,body'))return false;var w=e.offsetWidth,h=e.offsetHeight,q=e.tagName==='DETAILS'&&!e.open&&e.querySelector('summary'),t=(q||e).textContent.trim();
if(w<140||h<44||h>900||w>innerWidth*.96&&h>300||t.length<8||t.length>900||/(₹|Rs\.? ?)[\d,]+.{0,14}(month|one.time|hour)|starting (at|from) (₹|Rs)/i.test(t))return false;
var s=getComputedStyle(e),top=parseFloat(s.borderTopWidth),boxed=top>0&&(parseFloat(s.borderLeftWidth)>0||top>=2)&&s.borderTopColor!=='rgba(0, 0, 0, 0)',clear=s.backgroundColor==='rgba(0, 0, 0, 0)'&&s.backgroundImage==='none';
if(clear)return boxed;return (boxed||parseFloat(s.borderTopLeftRadius)>=8)&&dark(s)}
var busy=0;function run(){if(busy)return;busy=1;var all=[].slice.call(document.querySelectorAll('main div,main li,main a,main article,main details,main button,main blockquote,main p'));
var c=[],pos=0;function scan(){var t=performance.now();while(pos<all.length&&performance.now()-t<8){var e=all[pos++];if(!e.closest('.k16')&&card(e))c.push(e)}if(pos<all.length)setTimeout(scan,16);else{busy=0;fin()}}
function fin(){
c.filter(function(e){return !c.some(function(o){return o!==e&&e.contains(o)})}).forEach(function(e){
var i=[].indexOf.call(e.parentNode.children,e),sec=e.closest('section'),off=sec?[].indexOf.call(document.querySelectorAll('section'),sec)*3:0;
e.classList.add('k16','k'+(i+off)%16);
(function paint(n){[].forEach.call(n.children,function(x){var s=getComputedStyle(x);if(x.tagName!=='svg'&&s.backgroundColor==='rgba(0, 0, 0, 0)'&&s.backgroundImage==='none'){x.classList.add('kt');paint(x)}})})(e)})}
scan()}
var idle=window.requestIdleCallback?function(f){requestIdleCallback(f,{timeout:1500})}:function(f){setTimeout(f,200)};
addEventListener('load',function(){idle(run)});document.addEventListener('click',function(){setTimeout(run,100)});
})();

}catch(e){setTimeout(function(){throw e})}
;
};
M["motion"]=function(){
try{
(function(){
/* category card: open its tab first if the group is hidden */
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.catc');if(!a)return;var t=document.querySelector(a.getAttribute('href')),g=t&&t.closest('.px-group');if(g&&g.hidden){var b=document.querySelector('.px-tabs button[data-k="'+g.dataset.k+'"]');if(b)b.click()}});
if(matchMedia('(prefers-reduced-motion:reduce)').matches||!('IntersectionObserver' in window))return;
var d=document,st=d.createElement('style');
st.textContent='.rk-bar{position:fixed;left:0;top:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#ff4d8d,#ffd60a,#22d3ee);z-index:9999;pointer-events:none}'
+'.bg ol.bg-grid li{transition:box-shadow .4s,filter .4s}.bg ol.bg-grid li.rk-lit{box-shadow:0 0 0 2px var(--c),0 0 24px var(--c);filter:brightness(1.2)}'
+'.bg-row>p{cursor:pointer}.bg-row>a{transition:transform .3s,box-shadow .3s}.bg-row>a.rk-pick{transform:scale(1.04);box-shadow:0 0 0 3px #fff,0 0 28px var(--c)}'
+'@keyframes rk-pulse{from{box-shadow:0 0 0 0 #25d366cc}to{box-shadow:0 0 0 18px #25d36600}}.fab-wa.rk-pulse{animation:rk-pulse 1.2s ease-out 2}';
d.head.appendChild(st);
/* scroll progress line */
var bar=d.createElement('div');bar.className='rk-bar';d.body.appendChild(bar);
function prog(){var max=d.documentElement.scrollHeight-innerHeight;bar.style.transform='scaleX('+(max>innerHeight?Math.min(1,scrollY/max):0)+')'}
addEventListener('scroll',prog,{passive:true});addEventListener('resize',prog);prog();
/* count-up for result numbers such as 1,000+ or +25% (never prices) */
var re=/^(\+?)(\d[\d,]*)([+%])/;
function count(el){var n=el.firstChild,full=n.nodeValue,m=full.match(re),end=+m[2].replace(/,/g,''),t0;
 function step(t){t0=t0||t;var k=Math.min(1,(t-t0)/1200);n.nodeValue=k<1?m[1]+Math.round(end*(1-Math.pow(1-k,3))).toLocaleString('en-IN')+m[3]+full.slice(m[0].length):full;if(k<1)requestAnimationFrame(step)}
 requestAnimationFrame(step)}
var co=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){co.unobserve(e.target);count(e.target)}})},{threshold:.6});
[].forEach.call(d.querySelectorAll('main b,main strong'),function(el){var n=el.firstChild;if(n&&n.nodeType===3&&re.test(n.nodeValue)&&!el.closest('dialog'))co.observe(el)});
/* steps light up one by one */
[].forEach.call(d.querySelectorAll('.bg ol.bg-grid'),function(ol){var o=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;o.disconnect();[].forEach.call(ol.children,function(li,i){setTimeout(function(){li.classList.add('rk-lit');setTimeout(function(){li.classList.remove('rk-lit')},900)},600+i*700)})},{threshold:.5});o.observe(ol)});
/* tap a challenge, its package lights up */
var rows=d.querySelectorAll('.bg-row:not(.bg-head)');
[].forEach.call(rows,function(r){var p=r.querySelector('p'),a=r.querySelector('a');if(!p||!a)return;p.tabIndex=0;p.setAttribute('role','button');
 function pick(){[].forEach.call(rows,function(x){var y=x.querySelector('a');if(y)y.classList.remove('rk-pick')});a.classList.add('rk-pick');if(window.gtag)gtag('event','business_challenge_click',{label:p.textContent})}
 p.addEventListener('click',pick);p.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}})});
/* WhatsApp button pulses twice, once */
setTimeout(function(){var w=d.querySelector('.fab-wa');if(w)w.classList.add('rk-pulse')},5000);
})();

}catch(e){setTimeout(function(){throw e})}
};
M["cards"]=function(){
try{
/* RK Vridhi - card reveal + pointer tilt/glow */
(function(){
  window.__gc=1;
  var cards=[].slice.call(document.querySelectorAll('.gcard'));
  if(!cards.length)return;
  if(!('IntersectionObserver' in window)){cards.forEach(function(c){c.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}});
  },{threshold:.12,rootMargin:'0px 0px -5% 0px'});
  cards.forEach(function(c){io.observe(c)});
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!fine||calm)return;
  cards.forEach(function(c){
    c.addEventListener('pointermove',function(e){
      var r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
      c.style.setProperty('--mx',x+'px');c.style.setProperty('--my',y+'px');
      c.style.setProperty('--ry',((x/r.width-.5)*9).toFixed(2)+'deg');
      c.style.setProperty('--rx',((.5-y/r.height)*7).toFixed(2)+'deg');
    });
    c.addEventListener('pointerleave',function(){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')});
  });
})();

}catch(e){setTimeout(function(){throw e})}
;
};
M["packages"]=function(){
try{
/* Business type selector for the Social Media Presence packages */
(function(){
  var sec=document.getElementById('social');if(!sec)return;
  var chips=[].slice.call(sec.querySelectorAll('.pk-chip')),
      items=[].slice.call(sec.querySelectorAll('[data-fit]')),
      sug=document.getElementById('pk-sug'),
      btns=[].slice.call(sec.querySelectorAll('.pk-btn[data-msg]'));
  var LABEL={local:'a local shop',clinic:'a clinic',coaching:'a coaching or classes business',d2c:'a D2C or online store',b2b:'a B2B or service company'};
  function setLinks(k){
    btns.forEach(function(a){
      var m=a.getAttribute('data-msg')+(k?' My business: '+LABEL[k].replace(/^an? /,'')+'.':'');
      a.href='https://wa.me/917837897701?text='+encodeURIComponent(m);
    });
  }
  function apply(k){
    chips.forEach(function(c){c.setAttribute('aria-pressed',String(c.getAttribute('data-biz')===k))});
    sec.classList.toggle('pk-sel',!!k);
    var names=[];
    items.forEach(function(el){
      var hit=!!k&&(' '+el.getAttribute('data-fit')+' ').indexOf(' '+k+' ')>-1;
      el.classList.toggle('pk-hit',hit);
      if(hit&&el.tagName==='ARTICLE')names.push(el.getAttribute('data-name'));
    });
    sug.textContent=k?('Best fit for '+LABEL[k]+': '+names.join(', ')+'.'):'';
    setLinks(k);
    try{(window.dataLayer=window.dataLayer||[]).push({event:'package_business_select',business:k||'all'})}catch(e){}
  }
  chips.forEach(function(c){c.addEventListener('click',function(){
    var k=c.getAttribute('data-biz');
    apply(c.getAttribute('aria-pressed')==='true'?'':k);
  })});
  var reset=sec.querySelector('.pk-reset');
  if(reset)reset.addEventListener('click',function(){apply('')});
  setLinks('');
})();

/* open the package group a nav link points to */
(function(){
  function go(){
    var id=decodeURIComponent(location.hash.slice(1));if(!id)return;
    var el=document.getElementById(id);if(!el)return;
    if(el.tagName==='DETAILS')el.open=true;
    setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'start'})},60);
  }
  addEventListener('hashchange',go);go();
})();

}catch(e){setTimeout(function(){throw e})}
;
};
M["case"]=function(){
try{
(function(){
var o=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;o.unobserve(e.target);e.target.classList.add('go');
var s=e.target.querySelector('[data-n]');if(!s||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var n=+s.dataset.n,t0=performance.now();(function step(t){var k=Math.min(1,(t-t0)/1400);s.textContent=s.dataset.p+Math.round(n*k).toLocaleString('en-IN')+s.dataset.s;if(k<1)requestAnimationFrame(step)})(t0)})},{threshold:.2});
document.querySelectorAll('.an').forEach(function(el){o.observe(el)})})();

}catch(e){setTimeout(function(){throw e})}
;
};
M["journey"]=function(){
try{
/* Journey cards: remember choice, highlight card, scroll to the EXISTING #consultForm. No new form, no new submit logic. */
(function(){
 var cards=[].slice.call(document.querySelectorAll('.jcard'));if(!cards.length)return;
 var form=document.getElementById('consultForm'),msg=document.getElementById('message');
 var PRE='Selected journey: ',auto=null;
 function note(j){
  if(!form)return;var n=document.getElementById('jchosen');
  if(!n){n=document.createElement('p');n.id='jchosen';n.className='jchosen';n.setAttribute('role','status');form.insertBefore(n,form.firstChild)}
  n.textContent='Selected journey: '+j;n.className='jchosen on';
 }
 function choose(card){
  var j=card.getAttribute('data-journey');
  cards.forEach(function(c){var on=c===card;c.classList.toggle('sel',on);c.setAttribute('aria-current',on?'true':'false')});
  window.RKV_journey=j;
  try{sessionStorage.setItem('rkv_journey',j)}catch(e){}
  if(msg&&(!msg.value.trim()||msg.value===auto)){auto=PRE+j+'\n';msg.value=auto}
  else if(msg&&auto&&msg.value.indexOf(auto)===0){var rest=msg.value.slice(auto.length);auto=PRE+j+'\n';msg.value=auto+rest}
  note(j);
  if(window.dataLayer)window.dataLayer.push({event:'journey_selected',journey:j});
  var t=document.getElementById('consultation')||form;
  if(t){var r=matchMedia('(prefers-reduced-motion:reduce)').matches;t.scrollIntoView({behavior:r?'auto':'smooth',block:'start'});
   setTimeout(function(){var f=document.getElementById('fullName');if(f)f.focus({preventScroll:true})},700)}
 }
 cards.forEach(function(c){c.addEventListener('click',function(){choose(c)})});
})();

}catch(e){setTimeout(function(){throw e})}
;
};
M["viz"]=function(){
try{
(function(){
if(!document.getElementById('av-cust'))document.body.insertAdjacentHTML('afterbegin',"<svg aria-hidden=\"true\" height=\"0\" style=\"position:absolute\" width=\"0\"><defs><symbol id=\"av-shop\" viewbox=\"0 0 64 64\"><rect fill=\"#D98779\" height=\"24\" rx=\"12\" width=\"36\" x=\"14\" y=\"38\"></rect><circle cx=\"32\" cy=\"26\" fill=\"#F2B9A7\" r=\"13\"></circle><path d=\"M19 22c2-12 24-12 26 0-6-5-20-5-26 0z\" fill=\"#202B45\"></path><path d=\"M26 33q6 4 12 0\" fill=\"none\" stroke=\"#202B45\" stroke-width=\"2\"></path><path d=\"M25 31q7 3 14 0\" fill=\"none\" stroke=\"#202B45\" stroke-width=\"2.5\"></path><g class=\"eye\"><circle cx=\"27\" cy=\"26\" fill=\"#202B45\" r=\"1.8\"></circle><circle cx=\"37\" cy=\"26\" fill=\"#202B45\" r=\"1.8\"></circle></g></symbol><symbol id=\"av-owner\" viewbox=\"0 0 64 64\"><rect fill=\"#C9A15B\" height=\"24\" rx=\"12\" width=\"36\" x=\"14\" y=\"38\"></rect><path d=\"M14 40q18 10 36 0v-4H14z\" fill=\"#E5E0EF\"></path><circle cx=\"32\" cy=\"26\" fill=\"#F2B9A7\" r=\"13\"></circle><path d=\"M18 28c-2-16 26-18 28 0-3-8-9-10-14-10s-11 2-14 10z\" fill=\"#202B45\"></path><circle cx=\"32\" cy=\"19\" fill=\"#D98779\" r=\"1.6\"></circle><g class=\"eye\"><circle cx=\"27\" cy=\"27\" fill=\"#202B45\" r=\"1.8\"></circle><circle cx=\"37\" cy=\"27\" fill=\"#202B45\" r=\"1.8\"></circle></g><path d=\"M28 33q4 3 8 0\" fill=\"none\" stroke=\"#D98779\" stroke-width=\"2\"></path></symbol><symbol id=\"av-cust\" viewbox=\"0 0 64 64\"><rect fill=\"#8AB4D6\" height=\"24\" rx=\"12\" width=\"36\" x=\"14\" y=\"38\"></rect><circle cx=\"32\" cy=\"26\" fill=\"#E8B9A0\" r=\"13\"></circle><path d=\"M19 23c2-12 24-12 26 0-8-3-18-3-26 0z\" fill=\"#3b2a24\"></path><g class=\"eye\"><circle cx=\"27\" cy=\"27\" fill=\"#202B45\" r=\"1.8\"></circle><circle cx=\"37\" cy=\"27\" fill=\"#202B45\" r=\"1.8\"></circle></g><path d=\"M28 33q4 3 8 0\" fill=\"none\" stroke=\"#202B45\" stroke-width=\"2\"></path><rect fill=\"#202B45\" height=\"16\" rx=\"2\" width=\"10\" x=\"40\" y=\"44\"></rect><rect fill=\"#D9EFF0\" height=\"10\" width=\"6\" x=\"42\" y=\"46\"></rect></symbol><symbol id=\"av-strat\" viewbox=\"0 0 64 64\"><rect fill=\"#202B45\" height=\"24\" rx=\"12\" width=\"36\" x=\"14\" y=\"38\"></rect><circle cx=\"32\" cy=\"26\" fill=\"#F2B9A7\" r=\"13\"></circle><path d=\"M19 22c2-12 24-12 26 0-8-4-18-4-26 0z\" fill=\"#202B45\"></path><g fill=\"none\" stroke=\"#C9A15B\" stroke-width=\"2\"><circle cx=\"27\" cy=\"27\" r=\"4.5\"></circle><circle cx=\"37\" cy=\"27\" r=\"4.5\"></circle><path d=\"M31.5 27h1\"></path></g><g class=\"eye\"><circle cx=\"27\" cy=\"27\" fill=\"#202B45\" r=\"1.4\"></circle><circle cx=\"37\" cy=\"27\" fill=\"#202B45\" r=\"1.4\"></circle></g><path d=\"M28 34q4 3 8 0\" fill=\"none\" stroke=\"#202B45\" stroke-width=\"2\"></path></symbol><symbol id=\"av-pro\" viewbox=\"0 0 64 64\"><rect fill=\"#6ea8a0\" height=\"24\" rx=\"12\" width=\"36\" x=\"14\" y=\"38\"></rect><circle cx=\"32\" cy=\"26\" fill=\"#E8B9A0\" r=\"13\"></circle><path d=\"M19 24c0-14 26-14 26 0-4-6-22-6-26 0z\" fill=\"#202B45\"></path><g class=\"eye\"><circle cx=\"27\" cy=\"27\" fill=\"#202B45\" r=\"1.8\"></circle><circle cx=\"37\" cy=\"27\" fill=\"#202B45\" r=\"1.8\"></circle></g><path d=\"M28 33q4 3 8 0\" fill=\"none\" stroke=\"#202B45\" stroke-width=\"2\"></path><rect fill=\"#202B45\" height=\"9\" rx=\"2\" width=\"12\" x=\"38\" y=\"46\"></rect></symbol><symbol id=\"av-robot\" viewbox=\"0 0 64 64\"><g class=\"hand\"><circle cx=\"56\" cy=\"46\" fill=\"#D9EFF0\" r=\"5\" stroke=\"#202B45\" stroke-width=\"2\"></circle></g><path d=\"M32 4v8\" stroke=\"#C9A15B\" stroke-width=\"3\"></path><circle cx=\"32\" cy=\"4\" fill=\"#D98779\" r=\"3\"></circle><rect fill=\"#D9EFF0\" height=\"30\" rx=\"12\" stroke=\"#202B45\" stroke-width=\"2\" width=\"40\" x=\"12\" y=\"12\"></rect><g class=\"eye\"><circle cx=\"24\" cy=\"26\" fill=\"#202B45\" r=\"4\"></circle><circle cx=\"40\" cy=\"26\" fill=\"#202B45\" r=\"4\"></circle></g><path d=\"M26 35q6 4 12 0\" fill=\"none\" stroke=\"#202B45\" stroke-width=\"2\"></path><rect fill=\"#E5E0EF\" height=\"16\" rx=\"8\" stroke=\"#202B45\" stroke-width=\"2\" width=\"28\" x=\"18\" y=\"44\"></rect></symbol></defs></svg>");
function av(n){return '<svg class="vz-av" viewBox="0 0 64 64" aria-hidden="true"><use href="#'+n+'"></use></svg>'}
document.querySelectorAll('.ig-card').forEach(function(c,i){
 var p=[].find.call(c.querySelectorAll('p'),function(x){return /Best for/.test(x.textContent)});
 if(p){p.className='vz-say';p.innerHTML=av(['av-owner','av-shop','av-pro','av-cust'][i%4])+'<span>'+p.textContent.replace(/^.*Best for:\s*/,'')+'</span>'}
 var u=c.querySelector('.eo ul');if(u)u.className='vz-steps'});
var f=document.querySelector('#faq h2');if(f)f.insertAdjacentHTML('beforebegin','<div class="vz-ask">'+av('av-cust')+'<b>?</b>'+av('av-strat')+'</div>');
document.querySelectorAll('#compare details[open]').forEach(function(d){d.open=false});
})();
}catch(e){setTimeout(function(){throw e})}
;
};
M["automation"]=function(){
try{
/* System cards: open and close the full-details dialog */
(function(){
  document.addEventListener('click',function(e){
    var t=e.target;
    var open=t.closest&&t.closest('.sys-open');
    if(open){var d=open.closest('.sys-card').querySelector('dialog');if(d&&d.showModal)d.showModal();return}
    if(t.closest&&(t.closest('.sys-x')||t.closest('.sd-close'))){var c=t.closest('dialog');if(c)c.close();return}
    if(t.tagName==='DIALOG'&&t.classList.contains('sys-dlg')){
      var r=t.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)t.close();
    }
  });
  /* open the card a link like /service-automation-premium#s-4 points to */
  function go(){var id=decodeURIComponent(location.hash.slice(1));var el=id&&document.getElementById(id);if(!el||!el.classList.contains('sys-card'))return;setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'center'})},80)}
  addEventListener('hashchange',go);go();
})();

}catch(e){setTimeout(function(){throw e})}
;
};
M["home"]=function(){
try{
(function(){var d=document,once={};
function ev(n,x){if(once[n])return;once[n]=1;try{window.RKV_sendEvent&&window.RKV_sendEvent({event:n,once:location.pathname,page:location.href.split('#')[0]})}catch(e){}try{(window.dataLayer=window.dataLayer||[]).push({event:n,problem:x||''})}catch(e){}}
[].forEach.call(d.querySelectorAll('details.pcard'),function(c){c.addEventListener('toggle',function(){if(c.open)ev('assessment_start')})});
/* homepage questions: open the analysis in a dialog so the tiles stay compact */
(function(){var cards=d.querySelectorAll('#problems details.pcard');var dlg=d.createElement('dialog');
if(!cards.length||typeof dlg.showModal!=='function')return;
dlg.className='pDlg';dlg.setAttribute('aria-label','Business question analysis');
dlg.innerHTML='<div class="ph"><span class="fn"></span><div><h3></h3><em></em></div></div><button type="button" class="pX" aria-label="Close">\u2715</button><div class="pb pc"></div>';
d.body.appendChild(dlg);
function show(c){var cs=getComputedStyle(c);['--c1','--c2'].forEach(function(k){dlg.style.setProperty(k,cs.getPropertyValue(k))});
dlg.querySelector('.fn').textContent=c.querySelector('.fn').textContent;dlg.querySelector('h3').textContent=c.querySelector('h3').textContent;
dlg.querySelector('em').textContent=c.querySelector('em').textContent;dlg.querySelector('.pb').innerHTML=c.querySelector('.pc').innerHTML;
dlg.showModal();dlg.scrollTop=0;ev('assessment_start')}
[].forEach.call(cards,function(c){c.querySelector('summary').addEventListener('click',function(e){e.preventDefault();show(c)})});
dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.classList.contains('pX'))dlg.close()});
})();
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.mine');if(a)ev('assessment_complete',a.dataset.p)},true);
[].forEach.call(d.querySelectorAll('details.fq'),function(c){c.addEventListener('toggle',function(){if(c.open)try{(window.dataLayer=window.dataLayer||[]).push({event:'faq_expand',question:c.textContent.slice(0,80)})}catch(e){}})});
[].forEach.call(d.querySelectorAll('.cs a.bcard'),function(a){a.addEventListener('click',function(){try{(window.dataLayer=window.dataLayer||[]).push({event:'case_study_click',url:a.getAttribute('href')})}catch(e){}})});
var m=d.getElementById('message'),q=new URLSearchParams(location.search).get('problem');
if(m&&q&&!m.value){var t=q.replace(/-/g,' ');m.value='My problem: '+t+'. '}
})();

}catch(e){setTimeout(function(){throw e})}
;
};
M["audit-offer"]=function(){
try{
(function(){
var old=document.querySelector('#main .aud');if(!old)return;
function ul(a){return '<ul>'+a.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>'}
var parts=[['Digital Presence','#ff4d8d','Your business profile, positioning and digital presence.'],['Online Visibility','#f59e0b','How easily customers can discover you online.'],['Customer Trust','#22c55e','Whether people find reasons to believe and choose you.'],['Customer Acquisition','#06b6d4','How ready you are to bring in new customers.'],['Conversion Readiness','#7c4dff','How enquiries are handled and turned into customers.'],['Growth Readiness','#60a5fa','Whether your business is set up to grow further.']];
var tabs=[
['Health score','<div class="ao-two"><div class="ao-ring"><svg viewBox="0 0 200 200" aria-hidden="true">'+parts.map(function(p,i){return '<circle cx="100" cy="100" r="80" fill="none" stroke="'+p[1]+'" stroke-width="24" stroke-dasharray="79 423.7" stroke-dashoffset="'+(-83.78*i)+'" transform="rotate(-90 100 100)"/>'}).join('')+'</svg><div><b>/60</b><span>Overall score</span></div></div><div><div class="ao-chips">'+parts.map(function(p,i){return '<button type="button" style="border-left-color:'+p[1]+'">'+p[0]+' /10</button>'}).join('')+'</div><p class="ao-note" aria-live="polite"></p></div></div>'],
['What you get','<div class="ao-grid"><div><h3>Health overview</h3>'+ul(['Current positioning','Digital presence and visibility','Trust, enquiry and conversion readiness'])+'</div><div><h3>3 to 5 key gaps</h3>'+ul(["What's missing",'Why it affects growth','What to improve'])+'</div><div><h3>Growth strategy</h3>'+ul(['Digital marketing priorities','SEO, local visibility and social media','Leads, conversion and automation, if relevant'])+'</div><div><h3>Final recommendation</h3>'+ul(['Your top 3 priorities','Services, tools and implementation support','Effort, investment direction and next step'])+'</div></div>'],
['30-day roadmap','<ol class="ao-road">'+[['Days 1–7','Foundation and corrections','Fix critical visibility, positioning and trust gaps.'],['Days 8–15','Visibility and reach','Improve online presence and customer discovery.'],['Days 16–23','Enquiries and engagement','Improve engagement, enquiry generation and follow-up.'],['Days 24–30','Conversion and optimisation','Review progress, find bottlenecks and refine the strategy.']].map(function(r){return '<li><small>'+r[0]+'</small><b>'+r[1]+'</b><span>'+r[2]+'</span></li>'}).join('')+'</ol><p>Activities depend on your audit findings.</p>'],
['Good to know','<div class="ao-grid"><div><h3>Areas to improve</h3>'+ul(['Digital visibility and credibility','Structured customer acquisition','Enquiry handling and conversion'])+'</div><div><h3>Not included</h3>'+ul(['Implementation or campaign management','Full technical SEO audit','Competitor intelligence report','Weekly progress reports','Guaranteed leads, sales, revenue or results'])+'</div></div>']];
var s=document.createElement('style');
s.textContent='.ao-strip{display:flex;width:100%;margin:28px 0;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 16px;padding:15px 18px;border-radius:16px;border:1px solid #e0a83b;background:linear-gradient(90deg,#0b1b4d,#1b3fb5,#0b1b4d);color:#fff;font:700 1.02rem/1.4 Figtree,system-ui,sans-serif;text-align:center;cursor:pointer;transition:filter .3s}.ao-strip:hover{filter:brightness(1.15)}.ao-strip u{padding:5px 14px;border-radius:99px;background:#fde68a;color:#111827;text-decoration:none;font-size:.85rem}'
+'#ao-dlg{width:min(820px,94vw);max-height:90vh;padding:0;border:1px solid #ffffff2b;border-radius:22px;background:#0a1030;color:#e8ecff;font:400 .95rem/1.55 Figtree,system-ui,sans-serif;text-align:left;transform:translateY(24px) scale(.98)}#ao-dlg::backdrop{background:#030716cc}'
+'#ao-dlg,#ao-dlg::backdrop{opacity:0;transition:opacity .4s ease,transform .4s cubic-bezier(.22,1,.36,1),overlay .4s allow-discrete,display .4s allow-discrete}#ao-dlg[open],#ao-dlg[open]::backdrop{opacity:1}#ao-dlg[open]{transform:none}@starting-style{#ao-dlg[open],#ao-dlg[open]::backdrop{opacity:0}#ao-dlg[open]{transform:translateY(24px) scale(.98)}}'
+'#ao-dlg :is(h2,h3,p,li,b,span,small){color:#e8ecff!important;-webkit-text-fill-color:currentColor;text-align:left}#ao-dlg h2,#ao-dlg h3{margin:0;font-family:"Bricolage Grotesque",system-ui,sans-serif}#ao-dlg h2{font-size:clamp(1.3rem,4vw,2rem);line-height:1.2}#ao-dlg h3{font-size:1.02rem}'
+'.ao-head{position:relative;padding:24px 64px 18px 24px;background:linear-gradient(135deg,#1e1252,#2b1475 55%,#123a8c)}.ao-head p{margin:8px 0 0}#ao-x{position:absolute;top:16px;right:16px;width:36px;height:36px;border-radius:50%;border:1px solid #ffffff66;background:none;color:#fff;cursor:pointer}'
+'.ao-tabs{display:flex;flex-wrap:wrap;gap:8px;padding:16px 24px 0}.ao-tabs button,.ao-chips button{border:0;border-radius:99px;padding:8px 14px;background:#ffffff14;color:#fff;font:inherit;cursor:pointer;transition:background .3s}.ao-tabs button[aria-pressed=true]{background:#fde68a;color:#111827}'
+'.ao-pane{padding:20px 24px;min-height:300px;animation:ao-in .45s ease}.ao-pane[hidden]{display:none}@keyframes ao-in{from{opacity:0;transform:translateY(10px)}}'
+'.ao-two{display:grid;grid-template-columns:220px 1fr;gap:28px;align-items:center}.ao-ring{position:relative}.ao-ring svg{display:block;width:100%}.ao-ring circle{transition:opacity .4s,stroke-width .4s}.ao-ring div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}.ao-ring b{font-size:2rem;line-height:1.1}'
+'.ao-chips{display:flex;flex-wrap:wrap;gap:8px}.ao-chips button{border-left:4px solid}.ao-chips button[aria-pressed=true]{background:#ffffff4d}'
+'.ao-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.ao-grid>div,.ao-road li{padding:14px 16px;border-radius:14px;background:#ffffff0f;border:1px solid #ffffff1f}.ao-grid ul{margin:8px 0 0;padding-left:18px}'
+'.ao-road{list-style:none;margin:0;padding:0;display:grid;gap:10px}.ao-road li{display:grid;grid-template-columns:100px 1fr;gap:2px 14px;border-left:4px solid #7c4dff}.ao-road small{grid-row:span 2;font-weight:700}'
+'.ao-foot{position:sticky;bottom:0;padding:14px 24px;background:#0a1030;border-top:1px solid #ffffff1f}.ao-foot a{display:block;padding:13px;border-radius:99px;background:#ffe066;color:#111827;font-weight:700;text-align:center;text-decoration:none}'
+'@media(max-width:600px){.ao-two{grid-template-columns:1fr}.ao-ring{width:200px;margin:auto}.ao-road li{grid-template-columns:1fr}.ao-pane,.ao-tabs{padding-left:16px;padding-right:16px}}@media(prefers-reduced-motion:reduce){#ao-dlg,.ao-pane{transition:none;animation:none}}';
s.textContent+='#ao-dlg h2::before,#ao-dlg h2::after{display:none!important}#ao-dlg h2{padding:0!important;margin:0!important}#ao-x{padding:0;line-height:1;display:grid;place-items:center}';
document.head.appendChild(s);
var b=document.createElement('button');b.type='button';b.className='ao-strip';b.setAttribute('aria-haspopup','dialog');
b.innerHTML='Why is your business facing challenges? Audit your business and know why <u>View audit</u>';
var d=document.createElement('dialog');d.id='ao-dlg';d.setAttribute('aria-labelledby','ao-t');
d.innerHTML='<div class="ao-head"><h2 id="ao-t">Business Growth Audit &amp; 30-Day Action Roadmap</h2><p>A single-page report: where you stand, what is holding you back and what to do next.</p><button type="button" id="ao-x" aria-label="Close">✕</button></div>'
+'<div class="ao-tabs">'+tabs.map(function(t){return '<button type="button">'+t[0]+'</button>'}).join('')+'</div>'
+tabs.map(function(t){return '<div class="ao-pane">'+t[1]+'</div>'}).join('')
+'<div class="ao-foot"><a href="https://wa.me/917837897701?text='+encodeURIComponent('Hi Rakesh, I want the ₹999 Business Audit.')+'">Get my audit for ₹999 on WhatsApp</a></div>';
old.replaceWith(b);document.body.appendChild(d);
function all(q){return d.querySelectorAll(q)}
var tb=all('.ao-tabs button'),pn=all('.ao-pane'),ch=all('.ao-chips button'),arc=all('circle');
function tab(i){pn.forEach(function(p,j){p.hidden=j!==i;tb[j].setAttribute('aria-pressed',j===i)})}
function pick(i){ch.forEach(function(c,j){c.setAttribute('aria-pressed',j===i);arc[j].style.opacity=j===i?1:.45;arc[j].style.strokeWidth=j===i?30:24});d.querySelector('.ao-note').textContent=parts[i][2]}
tb.forEach(function(x,i){x.onclick=function(){tab(i)}});ch.forEach(function(x,i){x.onclick=function(){pick(i)}});
b.onclick=function(){tab(0);pick(0);d.showModal();d.scrollTop=0;document.documentElement.style.overflow='hidden'};
d.addEventListener('close',function(){document.documentElement.style.overflow=''});
d.querySelector('#ao-x').onclick=function(){d.close()};
d.onclick=function(e){if(e.target===d)d.close()};
})();

}catch(e){setTimeout(function(){throw e})}
;
};
var t=document.currentScript,l=(t&&t.getAttribute("data-m")||"tracking").split(",");l.forEach(function(k){try{if(M[k])M[k]()}catch(e){console.error(k,e)}});})();

/* email buttons: show a "Mail to" box, because many computers have no mail app set up */
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href^="mailto:"]');
  if(!a)return;
  e.preventDefault();
  var m=a.getAttribute('href').slice(7).split('?')[0],su='Business enquiry',q=encodeURIComponent(su);
  var old=document.getElementById('rkvMail');if(old)old.remove();
  var box=document.createElement('div');box.id='rkvMail';
  box.style.cssText='position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.8)!important;display:flex;align-items:center;justify-content:center;padding:20px';
  var card=document.createElement('div');card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label','Mail to '+m);
  card.style.cssText='background:#fff!important;border:0!important;opacity:1!important;transform:none!important;border-radius:20px;padding:24px;max-width:380px;width:100%;text-align:center;font-family:sans-serif';
  box.appendChild(card);
  function add(tag,text,css){var x=document.createElement(tag);x.textContent=text;x.style.cssText=css;card.appendChild(x);return x}
  var ink='color:#111827!important;-webkit-text-fill-color:#111827!important;background:none!important;';
  add('b','Mail to',ink+'display:block;font-size:1.3rem;margin-bottom:6px');
  add('span',m,ink+'display:block;font-size:1rem;margin-bottom:16px;overflow-wrap:anywhere;user-select:all');
  function btn(text,bg,fn){var b=add('button',text,'display:block;width:100%;margin:8px 0;padding:13px;border:0;border-radius:99px;cursor:pointer;font:700 1rem sans-serif;background:'+bg+'!important;color:#111827!important;-webkit-text-fill-color:#111827!important');b.type='button';b.onclick=function(){fn(b)};return b}
  var first=btn('Open in Gmail','#ffe066',function(){window.open('https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(m)+'&su='+q,'_blank','noopener')});
  btn('Open in Outlook','#bfdbfe',function(){window.open('https://outlook.live.com/mail/0/deeplink/compose?to='+encodeURIComponent(m)+'&subject='+q,'_blank','noopener')});
  btn('Open mail app','#e5e7eb',function(){location.href='mailto:'+m+'?subject='+q});
  btn('Copy email address','#e5e7eb',function(b){var no=function(){b.textContent='Select the address above to copy'};
    if(navigator.clipboard)navigator.clipboard.writeText(m).then(function(){b.textContent='Copied'},no);else no()});
  function close(){box.remove();document.removeEventListener('keydown',esc);a.focus()}
  function esc(ev){if(ev.key==='Escape')close()}
  btn('Close','#fff',close);
  box.addEventListener('click',function(ev){if(ev.target===box)close()});
  document.addEventListener('keydown',esc);
  document.body.appendChild(box);first.focus();
});

/* menu opens when the mouse is over it; click, touch and keyboard keep working */
(function(){
  var t=document.querySelector('.top'),p=t&&t.querySelector('.pill'),b=document.getElementById('mb'),timer;
  if(!p||!b||!window.matchMedia('(hover: hover) and (pointer: fine)').matches)return;
  function set(o){t.classList.toggle('open',o);b.setAttribute('aria-expanded',o)}
  p.addEventListener('pointerenter',function(){clearTimeout(timer);timer=setTimeout(function(){set(true)},80)});
  p.addEventListener('pointerleave',function(){clearTimeout(timer);timer=setTimeout(function(){set(false)},300)});
  /* a mouse click on the button must not close the menu that hover just opened */
  document.addEventListener('click',function(e){if(e.detail&&b.contains(e.target)){e.stopPropagation();clearTimeout(timer);set(true)}},true);
})();

/* loading bar while the next page opens */
(function(){
  function off(){var x=document.getElementById('rkvBar');if(x)x.remove()}
  window.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
    if(a.origin!==location.origin||(a.pathname===location.pathname&&a.search===location.search)||/\.(pdf|zip|png|jpe?g|webp)$/i.test(a.pathname))return;
    off();var x=document.createElement('div');x.id='rkvBar';x.setAttribute('aria-hidden','true');document.body.appendChild(x);
  });
  window.addEventListener('pageshow',off);
})();

/* site-wide trust block: who you work with, why trust, what happens next. Edit here to change every page. */
(function(){
  /* photo path follows site.js, so it loads on the live site, in subfolders and from a local folder */
  var me=document.currentScript,pic='/img/hero-founder-card.webp';
  if(me&&me.src)pic=new URL('../img/hero-founder-card.webp',me.src).href;
  function add(){
    var f=document.querySelector('footer.foot');
    if(!f||document.getElementById('rkvTrust')||/\/(privacy|terms|404|my-analysis|services|about-me)/.test(location.pathname))return;
    var s=document.createElement('section');s.id='rkvTrust';s.setAttribute('aria-label','Why work with Rakesh Kumar');
    s.innerHTML='<style>#rkvTrust{max-width:1000px;margin:32px auto;padding:0 16px;display:grid;gap:12px;grid-template-columns:repeat(3,minmax(0,1fr));color:#fff;position:relative;z-index:1}#rkvTrust div{background:linear-gradient(135deg,#1b1650,#2b1270 55%,#10306e);border:1px solid #ffffff22;border-radius:18px;padding:20px}#rkvTrust h2{font-size:1.1rem;margin:0 0 10px;color:#fff}#rkvTrust p,#rkvTrust li{margin:0 0 6px;font-size:.95rem;line-height:1.5;color:#e5e7ff}#rkvTrust ol{margin:0;padding-left:18px}#rkvTrust img{width:72px;height:72px;border-radius:50%;object-fit:cover;object-position:top;margin-bottom:10px}#rkvTrust .wide{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:20px}#rkvTrust .wide p{margin:0}@media(max-width:760px){#rkvTrust,#rkvTrust .wide{grid-template-columns:1fr}#rkvTrust .wide{gap:10px}}#rkvTrust a{color:#ffe066;font-weight:700}#rkvTrust>div{position:relative;overflow:hidden;border:0!important;box-shadow:0 12px 30px -12px var(--g);background:linear-gradient(135deg,var(--c1),var(--c2),var(--c1))!important;background-size:220% 220%!important;animation:rkvFlow 9s ease-in-out infinite;transition:opacity .6s,transform .6s,box-shadow .3s}#rkvTrust>div:nth-of-type(1){--c1:#be185d;--c2:#7c3aed;--g:#be185d}#rkvTrust>div:nth-of-type(2){--c1:#1d4ed8;--c2:#0e7490;--g:#1d4ed8}#rkvTrust>div:nth-of-type(3){--c1:#047857;--c2:#3f6212;--g:#047857}#rkvTrust>div:nth-of-type(4){--c1:#b45309;--c2:#be123c;--g:#b45309}#rkvTrust>div::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(100deg,transparent,#ffffff30,transparent);transform:skewX(-18deg);animation:rkvShine 6s ease-in-out infinite;pointer-events:none}#rkvTrust>div p,#rkvTrust>div li,#rkvTrust>div strong{color:#fff!important}#rkvTrust img{border:3px solid #ffe066}#rkvTrust.anim>div{opacity:0;transform:translateY(28px)}#rkvTrust.anim.on>div{opacity:1;transform:none}#rkvTrust.on>div:nth-of-type(2){transition-delay:.12s}#rkvTrust.on>div:nth-of-type(3){transition-delay:.24s}#rkvTrust.on>div:nth-of-type(4){transition-delay:.36s}#rkvTrust.on>div:hover{transform:translateY(-6px);box-shadow:0 22px 40px -12px var(--g);transition-delay:0s}@keyframes rkvFlow{50%{background-position:100% 100%}}@keyframes rkvShine{0%,55%{left:-60%}85%,100%{left:130%}}@media(prefers-reduced-motion:reduce){#rkvTrust>div,#rkvTrust>div::after{animation:none;transition:none}#rkvTrust>div::after{display:none}}</style>'
      +'<div><img src="'+pic+'" alt="Rakesh Kumar" width="72" height="72" loading="lazy"><h2>Who you work with</h2><p>I am Rakesh Kumar, founder of RK Vridhi Digital. You work directly with me.</p><p><strong>In person:</strong> Chandigarh, Mohali, Panchkula, Zirakpur.</p><p><strong>Remote:</strong> India and globally.</p></div>'
      +'<div><h2>Why trust me</h2><p>Real client results, with client estimates clearly marked. Results are not a guarantee.</p><p>Udyam registered micro enterprise.</p><p><strong>Your accounts:</strong> manager access only, no passwords needed.</p><p><strong>Ad budget:</strong> you pay the platform directly.</p><p><a href="/results">See client results</a></p></div>'
      +'<div><h2>What happens after you contact me</h2><ol><li>You tell me your business, problem and budget.</li><li>I send the package, scope, fee and timeline.</li><li>You approve, we confirm terms and first payment.</li><li>You share your details or account access, and work starts.</li></ol><p><a href="https://wa.me/917837897701?text=Hi%20Rakesh%2C%20I%20want%20to%20talk%20about%20my%20business.">Talk to me on WhatsApp</a></p></div><div class="wide"><p class="t"><strong>Work starts:</strong> most marketing packages that list a start time begin within 24 hours to 5 days of receiving your details or access. For other work, the start date is confirmed in your proposal.</p><p class="t"><strong>Keep ready:</strong> business details, logo and photos, products and offers, and account access.</p></div>';
    var rf=document.querySelector('main section.faq,main section#faq')||document.getElementById('readers-digest');rf?rf.parentNode.insertBefore(s,rf):f.parentNode.insertBefore(s,f);
    if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){s.classList.add('anim');var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){s.classList.add('on');o.disconnect()}},{threshold:.08});o.observe(s)}else s.classList.add('on');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();

/* Homepage jaisa bada divider, har page ke sections ke beech */
;addEventListener('load',function(){setTimeout(function(){
var H='<i></i><b></b><i></i>';
function vis(e){return e&&!/^(SCRIPT|STYLE|TEMPLATE|LINK|NAV)$/.test(e.tagName)&&e.offsetHeight>0}
function big(e){return vis(e)&&!e.classList.contains('sdiv')&&e.offsetHeight>150}
var ft=document.querySelector('footer'),bf=ft&&ft.previousElementSibling;
if(ft&&!(bf&&bf.classList.contains('sdiv'))){var x=document.createElement('div');x.className='sdiv';x.setAttribute('aria-hidden','true');x.innerHTML=H;ft.parentNode.insertBefore(x,ft)}
document.querySelectorAll('main,main>.xs,.mlcore,#local,#tf').forEach(function(box){
 var prev=null;
 [].slice.call(box.children).forEach(function(e){
  if(!vis(e))return;
  if(e.classList.contains('sdiv')){e.classList.remove('sm');prev=e;return}
  if(big(e)&&prev&&!prev.classList.contains('sdiv')){
   var d=document.createElement('div');d.className='sdiv';d.setAttribute('aria-hidden','true');d.innerHTML=H;box.insertBefore(d,e)}
  if(big(e))prev=e;
 });
});
},900)});

/* Double divider hatao, aur scroll halka rakho */
;(function(){
var st=document.createElement('style');
st.textContent='.sdiv,.sdiv *{animation:none!important}.sdiv b{box-shadow:0 0 12px rgba(124,77,255,.7)}.rkv-off,.rkv-off *,.rkv-off *::before,.rkv-off *::after{animation-play-state:paused!important}';
document.head.appendChild(st);
function dedupe(){var last=-1e9;
 [].slice.call(document.querySelectorAll('.sdiv')).filter(function(e){e.style.removeProperty('display');return e.getClientRects().length})
 .map(function(e){var r=e.getBoundingClientRect();return [r.top,r.bottom,e]}).sort(function(a,b){return a[0]-b[0]})
 .forEach(function(x){if(x[0]-last<170)x[2].style.setProperty('display','none','important');else last=x[1]})}
addEventListener('load',function(){
 [1100,2500].forEach(function(t){setTimeout(dedupe,t)});
 document.addEventListener('toggle',function(){setTimeout(dedupe,50)},true);
 if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('rkv-off',!e.isIntersecting)})},{rootMargin:'200px'});
  setTimeout(function(){document.querySelectorAll('main>section,main>div,main>.xs>*,.foot').forEach(function(e){o.observe(e)})},1200)}
});
})();

/* 4 Way Solution ke packages: FAQ ke upar */
;(function(){
var W=[['Start Smart','#0f766e',[['Fresh Start','/fresh-start'],['Trust Foundation','/trust-foundation'],['Smart Business Starter','/4-way-solution']]],
['Get Local Customers','#b45309',[['Local Reach','/market-leadership#local'],['Dikhega Tabhi Bikega','/dikhega-tabhi-bikega'],['Smart Business Management with Ads','/4-way-solution']]],
['Complete Business Growth','#1d4ed8',[['Complete Digital Marketing','/service-complete-digital-marketing'],['Complete Growth System','/service-complete-digital-marketing#p-complete-growth-system'],['Smart Business Solution','/4-way-solution']]],
['Market Leadership','#6d28d9',[['Market Dominance','/market-leadership#packages'],['Personal Branding','/market-leadership#packages'],['Brand Management & ORM','/market-leadership#packages']]]];
function cols(){return W.map(function(w){return '<div class="w4c" style="--c:'+w[1]+'"><strong>'+w[0]+'</strong>'+w[2].map(function(p){return '<a href="'+p[1]+'">'+p[0]+'</a>'}).join('')+'</div>'}).join('')}
function add(){
 var st=document.createElement('style');
 st.textContent='.w4{max-width:1100px;margin:24px auto;padding:0 16px;box-sizing:border-box}.w4 h3{color:#fff;text-align:center}.w4g{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.w4c{display:flex;flex-direction:column;gap:8px;padding:16px;border-radius:14px;background:linear-gradient(160deg,var(--c),#0b1736)!important;border:1px solid rgba(255,255,255,.2)}.w4c strong{color:#ffe08a}.w4 .w4c a{color:#fff!important;-webkit-text-fill-color:#fff;text-decoration:none;font-size:.95rem}.w4 .w4c a:hover{text-decoration:underline}@media(max-width:900px){.w4g{grid-template-columns:repeat(2,1fr)}}@media(max-width:520px){.w4g{grid-template-columns:1fr}}';
 document.head.appendChild(st);
 function box(id){var d=document.createElement('div');d.className='w4';if(id)d.id=id;d.innerHTML='<h3>4 Way Solution packages</h3><div class="w4g">'+cols()+'</div>';return d}
 if(document.getElementById('w4s')||/4-way-solution/.test(location.pathname))return;
 /* 4 Way pehle se page par hai to naya mat jodo; bas use FAQ ke upar rakho */
 var ways=document.querySelector('main #ways');
 if(ways){
  var q=document.querySelector('main section.faq,main section#faq,main #faq');
  if(!q){var hh=[].filter.call(document.querySelectorAll('main h2'),function(e){return /faq|frequently asked|common questions/i.test(e.textContent)&&!ways.contains(e)})[0];q=hh&&(hh.closest('section')||hh)}
  if(q&&!ways.contains(q)&&!q.contains(ways)&&(ways.compareDocumentPosition(q)&2))q.parentNode.insertBefore(ways,q);
  return;
 }
 /* jis page ke apne packages hain, wahan nahi */
 if(document.querySelector('main [id^="p-"],main #packages,main .pkg,main [class*="pkg-"],main [class*="price"]:not(.of-price)'))return;
 if([].some.call(document.querySelectorAll('main h2'),function(e){return /packages?|plans?\b|pricing/i.test(e.textContent)&&!/4 way/i.test(e.textContent)}))return;
 var t=document.querySelector('main section.faq,main section#faq,main #faq,main [id$="faq"],main [class*="faq"]');
 if(!t){var h=[].filter.call(document.querySelectorAll('main h2'),function(e){return /faq|questions/i.test(e.textContent)})[0];t=h&&(h.closest('section')||h)}
 if(!t)return;
 var d=document.createElement('div');d.className='w4';d.id='w4s';d.innerHTML='<h3>4 Way Solution packages</h3><div class="w4g">'+cols()+'</div>';
 t.parentNode.insertBefore(d,t);
}
addEventListener('load',function(){setTimeout(add,600)});
})();
