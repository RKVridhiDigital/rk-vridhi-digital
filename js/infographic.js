/* RK Vridhi Digital — starts grid/infographic animations only while visible */
(function () {
  'use strict';
  var els = document.querySelectorAll('.gx-grid, .gx-viz');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) {
    for (var i = 0; i < els.length; i++) els[i].classList.add('gx-live');
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle('gx-live', e.isIntersecting); });
  }, { threshold: 0.15 });
  for (var j = 0; j < els.length; j++) io.observe(els[j]);
})();
