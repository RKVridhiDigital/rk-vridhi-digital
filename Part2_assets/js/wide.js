(function(){
var I='important',W='min(1180px,90vw)';
function set(e,p,v){e.style.setProperty(p,v,I)}
function smp(){var a=document.querySelector('a[href*="sparsh_ivf"]');if(!a||document.getElementById('smp'))return;
 var c=a.closest('article'),g=c.parentNode,d=document.createElement('div');d.id='smp';d.innerHTML='<h2>Social Media Page Handling</h2>';d.appendChild(c);g.after(d)}
function width(){
 if(innerWidth<900)return;
 document.querySelectorAll('main section,body>section').forEach(function(s){
  if(s.closest('#offer-450'))return;
  [s].concat([].slice.call(s.children)).forEach(function(e){var c=getComputedStyle(e),v=parseFloat(c.maxWidth);
   if(/px$/.test(c.maxWidth)&&v>=760&&v<=1300){set(e,'max-width',W);set(e,'margin-left','auto');set(e,'margin-right','auto')}});
  if(parseFloat(getComputedStyle(s).paddingLeft)>60){set(s,'padding-left','12px');set(s,'padding-right','12px')}
  var r=s.getBoundingClientRect();
  if(r.width>innerWidth*.94&&!s.querySelector('h1'))[].forEach.call(s.children,function(e){if(e.offsetWidth>innerWidth*.92&&!/absolute|fixed/.test(getComputedStyle(e).position)){set(e,'max-width',W);set(e,'margin-left','auto');set(e,'margin-right','auto')}});
 });
}
var PREF={3:3,4:2,5:3,6:3,7:4,8:4,9:3,10:4};
function grids(){
 if(innerWidth<700)return;
 document.querySelectorAll('main *, body>section *').forEach(function(g){
  if(g.dataset.cols||g.closest('#offer-450,#ways,#yt-start,#yt-manage,.pm,nav,header,footer,table,.flow,.glance'))return;
  var d=getComputedStyle(g).display;if(d!=='grid'&&d!=='flex')return;
  var k=[].filter.call(g.children,function(x){return x.offsetParent&&!/absolute|fixed/.test(getComputedStyle(x).position)});
  if(k.length<3||g.querySelector('h1')||!k.every(function(x){return x.offsetWidth>=160&&x.offsetHeight>=110}))return;
  g.dataset.cols=1;
  set(g,'display','flex');set(g,'flex-direction','row');set(g,'flex-wrap','wrap');set(g,'justify-content','center');set(g,'align-items','stretch');set(g,'gap','20px');set(g,'overflow','visible');
  var n=k.length,c=Math.min(PREF[n]||4,innerWidth<900?2:4);
  function lay(){var b='calc((100% - '+(c-1)*20+'px)/'+c+' - 1px)';k.forEach(function(x){set(x,'flex','0 0 '+b);set(x,'width',b);set(x,'max-width',b);set(x,'min-width','0');set(x,'margin','0');set(x,'box-sizing','border-box');set(x,'min-height','0');set(x,'height','auto')})}
  lay();
  var lim=n===3?1.7:1.35;
  while(c>2&&k.some(function(x){return x.offsetHeight/x.offsetWidth>lim})){c--;lay()}
  if(n%2===0&&n%c!==0){c=2;lay()}
  g.dataset.cols=c;
  k.forEach(function(x){[x].concat([].slice.call(x.querySelectorAll('p,li,small,span,a'))).forEach(function(t){if(parseFloat(getComputedStyle(t).fontSize)<14)set(t,'font-size','14px')});
   if(x.offsetWidth>420)x.querySelectorAll('p,li').forEach(function(t){if(parseFloat(getComputedStyle(t).fontSize)<16)set(t,'font-size','16px')})});
 });
}
function run(){smp();width();grids()}
addEventListener('load',function(){run();setTimeout(run,900);setTimeout(run,2100)});
})();
