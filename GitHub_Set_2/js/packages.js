/* Business type selector for the Social Media Presence packages */
(function(){
  var sec=document.getElementById('social');if(!sec)return;
  var chips=[].slice.call(sec.querySelectorAll('.pk-chip')),
      items=[].slice.call(sec.querySelectorAll('[data-fit]')),
      sug=document.getElementById('pk-sug'),
      btns=[].slice.call(sec.querySelectorAll('.pk-btn[data-msg]'));
  var LABEL={local:'a local shop',clinic:'a clinic',coaching:'a coaching or classes business',d2c:'a D2C or online store',b2b:'a B2B or service company'};
  function setLinks(k){
    btns.forEach(function(a){
      var m=a.getAttribute('data-msg')+(k?' My business: '+LABEL[k].replace(/^an? /,'')+'.':'');
      a.href='https://wa.me/917837897701?text='+encodeURIComponent(m);
    });
  }
  function apply(k){
    chips.forEach(function(c){c.setAttribute('aria-pressed',String(c.getAttribute('data-biz')===k))});
    sec.classList.toggle('pk-sel',!!k);
    var names=[];
    items.forEach(function(el){
      var hit=!!k&&(' '+el.getAttribute('data-fit')+' ').indexOf(' '+k+' ')>-1;
      el.classList.toggle('pk-hit',hit);
      if(hit&&el.tagName==='ARTICLE')names.push(el.getAttribute('data-name'));
    });
    sug.textContent=k?('Best fit for '+LABEL[k]+': '+names.join(', ')+'.'):'';
    setLinks(k);
    try{(window.dataLayer=window.dataLayer||[]).push({event:'package_business_select',business:k||'all'})}catch(e){}
  }
  chips.forEach(function(c){c.addEventListener('click',function(){
    var k=c.getAttribute('data-biz');
    apply(c.getAttribute('aria-pressed')==='true'?'':k);
  })});
  var reset=sec.querySelector('.pk-reset');
  if(reset)reset.addEventListener('click',function(){apply('')});
  setLinks('');
})();

/* open the package group a nav link points to */
(function(){
  function go(){
    var id=decodeURIComponent(location.hash.slice(1));if(!id)return;
    var el=document.getElementById(id);if(!el)return;
    if(el.tagName==='DETAILS')el.open=true;
    setTimeout(function(){el.scrollIntoView({behavior:'smooth',block:'start'})},60);
  }
  addEventListener('hashchange',go);go();
})();
