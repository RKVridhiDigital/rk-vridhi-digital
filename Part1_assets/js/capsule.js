(function(){function paint(e){var g='linear-gradient(90deg,#6d28d9,#be185d,#c2410c,#0f766e,#1d4ed8,#6d28d9)';function set(x,k,v){x.style.setProperty(k,v,'important')}set(e,'background-image',g);set(e,'background-color','#6d28d9');set(e,'background-size','300% 100%');set(e,'border','2px solid #fde047');[e].concat([].slice.call(e.querySelectorAll('*'))).forEach(function(x){set(x,'color','#fff');set(x,'-webkit-text-fill-color','#fff');set(x,'text-shadow','0 1px 3px rgba(0,0,0,.6)');if(x!==e){set(x,'background','transparent')}})}
function run(){document.querySelectorAll('button.px-open').forEach(function(e){e.classList.add('capc');paint(e)});var l=document.body.querySelectorAll('*');for(var i=0;i<l.length;i++){var e=l[i];if(e.classList.contains('capc')||/^(INPUT|SELECT|TEXTAREA|IMG|svg)$/i.test(e.tagName))continue;var s=getComputedStyle(e),m=s.backgroundColor.match(/[\d.]+/g);if(!m||m[0]<235||m[1]<235||m[2]<235||(m[3]!==undefined&&m[3]<.8))continue;var t=e.textContent.trim();if(!t||t.length>70||e.offsetHeight>110||parseFloat(s.borderTopLeftRadius)<8)continue;e.classList.add('capc');paint(e)}}
if(document.readyState==='complete')run();else addEventListener('load',run);setTimeout(run,1200);document.addEventListener('click',function(){setTimeout(run,150)});var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(run,200)}).observe(document.documentElement,{childList:true,subtree:true});[2500,4000].forEach(function(n){setTimeout(run,n)})})();

/* mark the page the visitor is on in the navigation menu */
(function(){
var m=document.getElementById('menu');if(!m)return;
function norm(p){return p.toLowerCase().replace(/\.html$/,'').replace(/\/index$/,'/').replace(/(.)\/+$/,'$1')}
var path=location.pathname;
/* file opened by double click: the path holds the whole folder, keep only the site part */
if(location.protocol==='file:')path=(path.match(/(\/(blogs|seo|local-seo|problems))?\/[^\/]*$/)||[path])[0];
var here=norm(path);
if(/^\/blogs\/|\/blog-/.test(here))here='/blog';
if(/^\/result-/.test(here))here='/results';
var cur=[].filter.call(m.querySelectorAll('a[href]'),function(a){return !a.hash&&norm(a.pathname)===here})[0];
/* on the offer page itself, its menu item points to the offer block on 4 Way Solution */
if(!cur&&here==='/dikhega-tabhi-bikega')cur=m.querySelector('a[href$="#offer-450"]');
/* page name capsule under the header, visible while the menu is closed */
var t=cur&&(cur.querySelector('span:not(.ni)')||cur).cloneNode(true);
if(t){[].forEach.call(t.querySelectorAll('small'),function(x){x.remove()})}
var name=here==='/'?'Home':t?t.textContent.trim():document.title.split(/[|:\u2013\u2014]/)[0].trim();
if(name){var c=document.createElement('div');c.className='herepg';c.textContent='\ud83d\udccd '+name;m.parentNode.insertBefore(c,m)}
if(!cur)return;
cur.setAttribute('aria-current','page');
/* when the menu opens, bring the capsule into view (long list on phones) */
var b=document.getElementById('mb');
function show(){if(!m.offsetHeight)return;var r=cur.getBoundingClientRect(),q=m.getBoundingClientRect();if(r.top<q.top||r.bottom>q.bottom)m.scrollTop+=r.top-q.top-(q.height-r.height)/2}
if(b)new MutationObserver(function(){if(b.getAttribute('aria-expanded')==='true')setTimeout(show,50)}).observe(b,{attributes:true,attributeFilter:['aria-expanded']});
})();

/* section divider just above Reader's Digest */
(function(){
function put(){var r=document.getElementById('readers-digest');if(!r)return;var p=r.previousElementSibling;
if(p&&p.classList.contains('sdiv')&&!p.classList.contains('sm'))return;
var d=(p&&p.classList.contains('sdiv'))?p:document.createElement('div');d.className='sdiv';d.setAttribute('aria-hidden','true');d.innerHTML='<i></i><b></b><i></i>';r.parentNode.insertBefore(d,r)}
if(document.readyState==='complete')put();else addEventListener('load',put);setTimeout(put,1500);
})();
