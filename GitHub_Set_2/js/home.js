(function(){var d=document,once={};
function ev(n,x){if(once[n])return;once[n]=1;try{window.RKV_sendEvent&&window.RKV_sendEvent({event:n,once:location.pathname,page:location.href.split('#')[0]})}catch(e){}try{(window.dataLayer=window.dataLayer||[]).push({event:n,problem:x||''})}catch(e){}}
[].forEach.call(d.querySelectorAll('details.pcard'),function(c){c.addEventListener('toggle',function(){if(c.open)ev('assessment_start')})});
/* homepage questions: open the analysis in a dialog so the tiles stay compact */
(function(){var cards=d.querySelectorAll('#problems details.pcard');var dlg=d.createElement('dialog');
if(!cards.length||typeof dlg.showModal!=='function')return;
dlg.className='pDlg';dlg.setAttribute('aria-label','Business question analysis');
dlg.innerHTML='<div class="ph"><span class="fn"></span><div><h3></h3><em></em></div></div><button type="button" class="pX" aria-label="Close">\u2715</button><div class="pb pc"></div>';
d.body.appendChild(dlg);
function show(c){var cs=getComputedStyle(c);['--c1','--c2'].forEach(function(k){dlg.style.setProperty(k,cs.getPropertyValue(k))});
dlg.querySelector('.fn').textContent=c.querySelector('.fn').textContent;dlg.querySelector('h3').textContent=c.querySelector('h3').textContent;
dlg.querySelector('em').textContent=c.querySelector('em').textContent;dlg.querySelector('.pb').innerHTML=c.querySelector('.pc').innerHTML;
dlg.showModal();dlg.scrollTop=0;ev('assessment_start')}
[].forEach.call(cards,function(c){c.querySelector('summary').addEventListener('click',function(e){e.preventDefault();show(c)})});
dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.classList.contains('pX'))dlg.close()});
})();
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.mine');if(a)ev('assessment_complete',a.dataset.p)},true);
[].forEach.call(d.querySelectorAll('details.fq'),function(c){c.addEventListener('toggle',function(){if(c.open)try{(window.dataLayer=window.dataLayer||[]).push({event:'faq_expand',question:c.textContent.slice(0,80)})}catch(e){}})});
[].forEach.call(d.querySelectorAll('.cs a.bcard'),function(a){a.addEventListener('click',function(){try{(window.dataLayer=window.dataLayer||[]).push({event:'case_study_click',url:a.getAttribute('href')})}catch(e){}})});
var m=d.getElementById('message'),q=new URLSearchParams(location.search).get('problem');
if(m&&q&&!m.value){var t=q.replace(/-/g,' ');m.value='My problem: '+t+'. '}
})();
