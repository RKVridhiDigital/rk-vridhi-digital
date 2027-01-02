(function(){if(!window.IntersectionObserver||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
var o=new IntersectionObserver(function(a){a.forEach(function(e){if(e.isIntersecting){e.target.classList.remove("wait");o.unobserve(e.target)}})},{threshold:.35});
document.querySelectorAll(".sg4 .rg").forEach(function(x){x.classList.add("wait");o.observe(x)})})();
