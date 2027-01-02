/* Journey cards: remember choice, highlight card, scroll to the EXISTING #consultForm. No new form, no new submit logic. */
(function(){
 var cards=[].slice.call(document.querySelectorAll('.jcard'));if(!cards.length)return;
 var form=document.getElementById('consultForm'),msg=document.getElementById('message');
 var PRE='Selected journey: ',auto=null;
 function note(j){
  if(!form)return;var n=document.getElementById('jchosen');
  if(!n){n=document.createElement('p');n.id='jchosen';n.className='jchosen';n.setAttribute('role','status');form.insertBefore(n,form.firstChild)}
  n.textContent='Selected journey: '+j;n.className='jchosen on';
 }
 function choose(card){
  var j=card.getAttribute('data-journey');
  cards.forEach(function(c){var on=c===card;c.classList.toggle('sel',on);c.setAttribute('aria-current',on?'true':'false')});
  window.RKV_journey=j;
  try{sessionStorage.setItem('rkv_journey',j)}catch(e){}
  if(msg&&(!msg.value.trim()||msg.value===auto)){auto=PRE+j+'\n';msg.value=auto}
  else if(msg&&auto&&msg.value.indexOf(auto)===0){var rest=msg.value.slice(auto.length);auto=PRE+j+'\n';msg.value=auto+rest}
  note(j);
  if(window.dataLayer)window.dataLayer.push({event:'journey_selected',journey:j});
  var t=document.getElementById('consultation')||form;
  if(t){var r=matchMedia('(prefers-reduced-motion:reduce)').matches;t.scrollIntoView({behavior:r?'auto':'smooth',block:'start'});
   setTimeout(function(){var f=document.getElementById('fullName');if(f)f.focus({preventScroll:true})},700)}
 }
 cards.forEach(function(c){c.addEventListener('click',function(){choose(c)})});
})();
