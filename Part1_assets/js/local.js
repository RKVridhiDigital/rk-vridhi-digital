/* Desktop preview only: makes server-style links work when a page is opened from a folder. Does nothing on the live website. */
(function(){
if(location.protocol!=='file:')return;
var root=new URL('..',document.currentScript.src).href;
function local(h){
  if(!h||h.charAt(0)==='#'||/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(h))return null;
  var u=new URL(h.charAt(0)==='/'?h.slice(1):h,h.charAt(0)==='/'?root:location.href);
  if(u.pathname.slice(-1)==='/')u.pathname+='index.html';
  else if(!/\.[a-z0-9]+$/i.test(u.pathname))u.pathname+='.html';
  return u.href;
}
function fix(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
  var h=a.getAttribute('href'),n=local(h);if(n)a.setAttribute('href',n);}
['click','auxclick','contextmenu'].forEach(function(t){window.addEventListener(t,fix,true)});
document.addEventListener('DOMContentLoaded',function(){
  [].forEach.call(document.querySelectorAll('img[src^="/"],source[src^="/"]'),function(i){i.src=root+i.getAttribute('src').slice(1)});
});
})();
