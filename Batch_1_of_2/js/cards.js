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
