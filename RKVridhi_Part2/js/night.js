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
while((n=w.nextNode()))if(!n.parentNode.closest('a,button,h1,select,textarea,script,style,.px-card>h3,dialog>h3,.sys-card,.dlv,.mtabs'))list.push(n);
list.forEach(function(t){var p=t.nodeValue.split(re);if(p.length<2)return;var own=t.parentNode.closest('.px-card'),f=document.createDocumentFragment();
 p.forEach(function(x,i){if(i%2&&!(own&&M[x].split('#')[1]===own.id)){var a=document.createElement('a');a.className='plink';a.href='/'+M[x];a.textContent=x;f.appendChild(a)}else f.appendChild(document.createTextNode(x))});
 t.parentNode.replaceChild(f,t)});
function go(){var c=document.getElementById(location.hash.slice(1));if(!c||!c.classList.contains('px-card'))return;
 var g=c.closest('.px-group');if(g&&g.hidden){var b=document.querySelector('.px-tabs button[data-k="'+g.dataset.k+'"]');if(b)b.click()}
 [].forEach.call(document.querySelectorAll('dialog[open]'),function(d){d.close()});
 setTimeout(function(){c.classList.remove('wait');c.scrollIntoView({behavior:'smooth',block:'center'});c.classList.add('found')},150)}
addEventListener('hashchange',go);go();
})();
