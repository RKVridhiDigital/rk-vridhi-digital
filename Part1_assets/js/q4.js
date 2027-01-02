(function(){var s=document.querySelector('.q4');if(!s||!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
s.classList.add('wait');var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){s.classList.remove('wait');s.classList.add('go');o.disconnect()}},{threshold:.05});o.observe(s)})();
(function(){var s=document.querySelector('.q4');if(!s)return;
var links=[].slice.call(s.querySelectorAll('a.q-open')),panels=[].slice.call(s.querySelectorAll('.q-panel'));s.classList.add('js');
links.forEach(function(a){a.setAttribute('aria-expanded','false');
a.addEventListener('click',function(e){e.preventDefault();var t=s.querySelector(a.getAttribute('href')),was=t.classList.contains('on');
{panels.forEach(function(p){p.classList.toggle('on',p===t&&!was)});links.forEach(function(l){if(l.hasAttribute('aria-expanded'))l.setAttribute('aria-expanded',l===a&&!was)});if(was)return}
t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})})})})();
