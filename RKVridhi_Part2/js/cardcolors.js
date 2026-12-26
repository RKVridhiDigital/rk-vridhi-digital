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
  if(/^(SECTION|MAIN|NAV|HEADER|FOOTER|BUTTON|DIALOG|INPUT|SELECT|TABLE|TR|TD|TH)$/.test(e.tagName)||e.namespaceURI.indexOf('svg')>-1||e.closest('dialog,.mtabs,.px-toc,.nocc,.lv'))return;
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
