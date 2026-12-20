/* System cards: open and close the full-details dialog */
(function(){
  document.addEventListener('click',function(e){
    var t=e.target;
    var open=t.closest&&t.closest('.sys-open');
    if(open){var d=open.closest('.sys-card').querySelector('dialog');if(d&&d.showModal)d.showModal();return}
    if(t.closest&&(t.closest('.sys-x')||t.closest('.sd-close'))){var c=t.closest('dialog');if(c)c.close();return}
    if(t.tagName==='DIALOG'&&t.classList.contains('sys-dlg')){
      var r=t.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)t.close();
    }
  });
  /* open the card a link like /service-automation-premium#s-4 points to */
  function go(){var id=decodeURIComponent(location.hash.slice(1));var el=id&&document.getElementById(id);if(!el||!el.classList.contains('sys-card'))return;setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'center'})},80)}
  addEventListener('hashchange',go);go();
})();
