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
