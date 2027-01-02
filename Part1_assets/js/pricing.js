(function(){var t=[].slice.call(document.querySelectorAll('.px-tabs button')),g=[].slice.call(document.querySelectorAll('.px-group'));
function show(k){t.forEach(function(b){b.setAttribute('aria-selected',b.dataset.k===k)});g.forEach(function(x){x.hidden=x.dataset.k!==k})}
t.forEach(function(b){b.onclick=function(){show(b.dataset.k)}});if(t[0])show(t[0].dataset.k);
if(!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
var o=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;o.unobserve(e.target);setTimeout(function(){e.target.classList.remove('wait')},[].indexOf.call(e.target.parentNode.children,e.target)*140)})});
document.querySelectorAll('.px-card').forEach(function(c){c.classList.add('wait');o.observe(c)})})();
document.addEventListener('click',function(e){var t=e.target;if(t.classList.contains('px-open'))t.nextElementSibling.showModal();else if(t.classList.contains('px-x')||t.classList.contains('px-dlg'))t.closest('dialog').close()});
