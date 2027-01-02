(function(){
var o=document.getElementById('offer-450');if(!o)return;
var d=o.querySelector('details'),sm=d&&d.querySelector('summary');if(!sm)return;
var m=document.createElement('dialog');m.id='of-dlg';
m.innerHTML='<button type="button" class="of-x" aria-label="Close">✕</button>';
[].slice.call(d.children).forEach(function(e){if(e!==sm)m.appendChild(e)});
[].slice.call(o.children).forEach(function(e){if(e!==d&&e.tagName!=='STYLE')m.appendChild(e)});
o.appendChild(m);
sm.setAttribute('aria-haspopup','dialog');
function open(){if(!m.open){m.showModal();m.scrollTop=0}}
sm.addEventListener('click',function(e){e.preventDefault();open()});
m.addEventListener('click',function(e){if(e.target===m||e.target.closest('.of-x'))m.close()});
document.addEventListener('click',function(e){if(e.target.closest('a[href="#offer-450"]')){e.preventDefault();open()}});
if(location.hash==='#offer-450')open();
})();
