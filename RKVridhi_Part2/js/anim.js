/* count-up result numbers + scroll-filled roadmap line. Page reads normally without this file. */
(function(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(list){list.forEach(function(x){
   if(!x.isIntersecting)return;io.unobserve(x.target);
   var el=x.target,full=el.textContent.trim(),m=full.match(/^(\+?)([\d,]+)([+%]?)$/),end=+m[2].replace(/,/g,''),t0;
   requestAnimationFrame(function step(t){t0=t0||t;var k=Math.min((t-t0)/1400,1);
    el.textContent=k<1?m[1]+Math.round(end*(1-Math.pow(1-k,3))).toLocaleString('en-US')+m[3]:full;
    if(k<1)requestAnimationFrame(step)});
  })},{threshold:.6});
  [].forEach.call(document.querySelectorAll('.bg-proof b,#results b,#results strong'),function(el){if(/^\+?[\d,]+[+%]?$/.test(el.textContent.trim()))io.observe(el)});
 }
 var sec=document.getElementById('growth-path'),ol=sec&&sec.querySelector('ol.gp-s');if(!ol)return;
 var bar=document.createElement('span'),fill=document.createElement('span');bar.className='rm-line';bar.setAttribute('aria-hidden','true');bar.appendChild(fill);
 sec.style.position='relative';sec.appendChild(bar);
 function draw(){
  var li=ol.children,a=li[0],z=li[li.length-1],s=sec.getBoundingClientRect(),o=ol.getBoundingClientRect(),row=Math.abs(a.offsetTop-z.offsetTop)<20;
  var p=Math.max(0,Math.min(1,(innerHeight*.85-o.top)/(o.height+innerHeight*.25)));
  bar.style.cssText=row?'left:'+(o.left-s.left)+'px;top:'+(o.top-s.top-14)+'px;width:'+o.width+'px;height:6px':'left:'+Math.max(2,o.left-s.left-12)+'px;top:'+(o.top-s.top)+'px;width:6px;height:'+o.height+'px';
  fill.style.transform=row?'scaleX('+p+')':'scaleY('+p+')';
 }
 addEventListener('scroll',draw,{passive:true});addEventListener('resize',draw);ol.addEventListener('toggle',draw,true);addEventListener('load',draw);draw();
})();
