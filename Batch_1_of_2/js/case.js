(function(){
var o=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;o.unobserve(e.target);e.target.classList.add('go');
var s=e.target.querySelector('[data-n]');if(!s||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var n=+s.dataset.n,t0=performance.now();(function step(t){var k=Math.min(1,(t-t0)/1400);s.textContent=s.dataset.p+Math.round(n*k).toLocaleString('en-IN')+s.dataset.s;if(k<1)requestAnimationFrame(step)})(t0)})},{threshold:.2});
document.querySelectorAll('.an').forEach(function(el){o.observe(el)})})();
