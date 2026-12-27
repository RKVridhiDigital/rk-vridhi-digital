/* RK Vridhi - scroll reveal for headings/text + hero parallax */
(function(){
  window.__gc=1;
  var els=[].slice.call(document.querySelectorAll('main section>h2,main section>p,main section>.chips,main .two>div'));
  els.forEach(function(e){e.classList.add('rv')});
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1,rootMargin:'0px 0px -4% 0px'});
    els.forEach(function(e){io.observe(e)});
  }else els.forEach(function(e){e.classList.add('in')});
  var h=document.querySelector('.hero');
  if(h&&matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    h.addEventListener('pointermove',function(e){var r=h.getBoundingClientRect();
      h.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*2);h.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*2)});
  }
})();

/* cursor orb: inertial glow that follows the pointer; light glow on dark surfaces, dark glow on light surfaces */
(function(){
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var list=matchMedia('(hover:hover) and (pointer:fine)').matches?[].slice.call(document.querySelectorAll('.hero,#map,main>section,.foot')):[];
  var S=[];
  list.forEach(function(el){
    var dark=el.matches('.hero,#map,.foot,.dark');
    if(getComputedStyle(el).position==='static')el.style.position='relative';
    var g=document.createElement('span');g.className='cglow';g.setAttribute('aria-hidden','true');el.insertBefore(g,el.firstChild);
    var o={el:el,g:g,dark:dark,x:0,y:0,tx:null,ty:null,hot:0,th:0,vis:false};
    el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();o.tx=e.clientX-r.left;o.ty=e.clientY-r.top;o.th=1});
    el.addEventListener('pointerleave',function(){o.tx=null;o.th=0});
    S.push(o);
  });
  if(!('IntersectionObserver' in window))S.forEach(function(o){o.vis=true});
  else{var io=new IntersectionObserver(function(es){es.forEach(function(e){S.forEach(function(o){if(o.el===e.target)o.vis=e.isIntersecting})})});S.forEach(function(o){io.observe(o.el)})}
  var t0=performance.now();
  function frame(now){
    var t=now-t0,h=(t/45)%360;
    var live=S.filter(function(o){return o.vis}),dim=live.map(function(o){return[o.el.offsetWidth,o.el.offsetHeight]});
    live.forEach(function(o,i){
      var w=dim[i][0],hh=dim[i][1],tx,ty;
      if(o.tx==null||calm){tx=w*(.5+.3*Math.cos(t/2600+w));ty=hh*(.5+.28*Math.sin(t/2000))}else{tx=o.tx;ty=o.ty}
      if(!o.x&&!o.y){o.x=tx;o.y=ty}
      o.x+=(tx-o.x)*.08;o.y+=(ty-o.y)*.08;o.hot+=(o.th-o.hot)*.08;
      var c=o.dark?'hsla('+h.toFixed(0)+',95%,72%,'+(.2+.22*o.hot).toFixed(3)+')'
                  :'hsla('+((h+180)%360).toFixed(0)+',75%,24%,'+(.1+.1*o.hot).toFixed(3)+')';
      o.g.style.setProperty('--gx',o.x.toFixed(1)+'px');o.g.style.setProperty('--gy',o.y.toFixed(1)+'px');o.g.style.setProperty('--gc',c);
    });
    if(!calm)requestAnimationFrame(frame);
  }
  if(S.length)requestAnimationFrame(frame);
})();

/* multicolor scroll spine + image reveal */
(function(){var s=document.createElement('div');s.className='spine';s.setAttribute('aria-hidden','true');s.innerHTML='<i></i><b></b>';document.body.appendChild(s);
var t=0;function u(){t=0;var d=document.documentElement,m=d.scrollHeight-innerHeight;s.style.setProperty('--p',m>0?Math.min(1,scrollY/m):0)}
addEventListener('scroll',function(){if(!t){t=1;requestAnimationFrame(u)}},{passive:true});addEventListener('resize',u);u();
var p=[].slice.call(document.querySelectorAll('.pic'));if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}})},{threshold:.2});p.forEach(function(e){o.observe(e)})}else p.forEach(function(e){e.classList.add('in')})})();
/* section dividers, profile reveal, footer particle field */
(function(){
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var ms=[].slice.call(document.querySelectorAll('main>section')),first=document.querySelector('main>section[id^="challenge"]')||ms[1];
function dv(big){var d=document.createElement('div');d.className='sdiv'+(big?'':' sm');d.setAttribute('aria-hidden','true');d.innerHTML='<i></i><b></b><i></i>';return d}
ms.slice(1).forEach(function(s){s.parentNode.insertBefore(dv(s===first||s.hasAttribute('data-big')),s)});
var fq=document.querySelector('main>section.faq');if(fq)fq.parentNode.insertBefore(dv(true),fq.nextSibling);
var rdc=document.getElementById('readers-digest');if(rdc&&rdc.parentNode)rdc.parentNode.insertBefore(dv(true),rdc.nextSibling);
var pr=document.querySelectorAll('.profile,.ig');if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');o.unobserve(e.target)}})},{threshold:.25});pr.forEach(function(p){o.observe(p)})}else pr.forEach(function(p){p.classList.add('in')});
var f=document.querySelector('.foot');if(!f)return;var c=document.createElement('canvas');c.className='foot-fx';c.setAttribute('aria-hidden','true');f.insertBefore(c,f.firstChild);
var x=c.getContext('2d'),W,H,P=[],m={x:-999,y:-999},dpr=Math.min(devicePixelRatio||1,2);
function size(){W=f.offsetWidth;H=f.offsetHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);var n=Math.min(innerWidth<700?22:90,Math.round(W*H/14000));P=[];for(var i=0;i<n;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3,ox:0,oy:0})}
f.addEventListener('pointermove',function(e){var r=f.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top});f.addEventListener('pointerleave',function(){m.x=m.y=-999});
var vis=true;if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(f);
var lt=0,sm=innerWidth<700;function step(now){if(!vis||(sm&&now-lt<66)){requestAnimationFrame(step);return}lt=now;if(vis){x.clearRect(0,0,W,H);for(var i=0;i<P.length;i++){var p=P[i];if(!calm){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1}
var dx=p.x-m.x,dy=p.y-m.y,d=Math.sqrt(dx*dx+dy*dy);if(d<120){var k=(120-d)/120*28;p.ox+=(dx/d*k-p.ox)*.15;p.oy+=(dy/d*k-p.oy)*.15}else{p.ox*=.92;p.oy*=.92}}
for(i=0;i<P.length;i++){var a=P[i],ax=a.x+a.ox,ay=a.y+a.oy;for(var j=i+1;j<P.length;j++){var b=P[j],bx=b.x+b.ox,by=b.y+b.oy,q=(ax-bx)*(ax-bx)+(ay-by)*(ay-by);if(q<16000){x.strokeStyle='rgba(120,150,255,'+(.28*(1-q/16000))+')';x.lineWidth=1;x.beginPath();x.moveTo(ax,ay);x.lineTo(bx,by);x.stroke()}}
x.fillStyle='rgba(150,180,255,.75)';x.beginPath();x.arc(ax,ay,1.8,0,6.3);x.fill()}}requestAnimationFrame(step)}
size();addEventListener('resize',size);requestAnimationFrame(step);
})();
