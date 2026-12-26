(function(){
var SKIP='#aq,#ba2,.xf,#packages,#compare,.ig-grid,[class*=price],[class*=pricing],[class*=pack],table,nav,header,footer,form,.vz3,.vz-box,.dv,.faq,.ob-sec,#different,.sx,[class*=cookie],[class*=consent],[role=dialog],.px-toc';
function dark(s){var src=s.backgroundImage.indexOf('gradient')>-1?s.backgroundImage:s.backgroundColor,m=src.match(/rgba?\([^)]+\)/g);if(!m)return false;
var n=0,sum=0,al=0;m.forEach(function(c){var v=c.match(/[\d.]+/g).map(Number),a=v.length>3?v[3]:1;if(!a)return;n++;al=Math.max(al,a);sum+=a<.25?0:.2126*v[0]+.7152*v[1]+.0722*v[2]});
return n>0&&al>0&&sum/n<75}
function card(e){if(e.closest(SKIP)||e.matches('input,select,textarea,section,main,body'))return false;var w=e.offsetWidth,h=e.offsetHeight,q=e.tagName==='DETAILS'&&!e.open&&e.querySelector('summary'),t=(q||e).textContent.trim();
if(w<140||h<44||h>900||w>innerWidth*.96&&h>300||t.length<8||t.length>900||/(₹|Rs\.? ?)[\d,]+.{0,14}(month|one.time|hour)|starting (at|from) (₹|Rs)/i.test(t))return false;
var s=getComputedStyle(e),top=parseFloat(s.borderTopWidth),boxed=top>0&&(parseFloat(s.borderLeftWidth)>0||top>=2)&&s.borderTopColor!=='rgba(0, 0, 0, 0)',clear=s.backgroundColor==='rgba(0, 0, 0, 0)'&&s.backgroundImage==='none';
if(clear)return boxed;return (boxed||parseFloat(s.borderTopLeftRadius)>=8)&&dark(s)}
var busy=0;function run(){if(busy)return;busy=1;var all=[].slice.call(document.querySelectorAll('main div,main li,main a,main article,main details,main button,main blockquote,main p'));
var c=[],pos=0;function scan(){var t=performance.now();while(pos<all.length&&performance.now()-t<8){var e=all[pos++];if(!e.closest('.k16')&&card(e))c.push(e)}if(pos<all.length)setTimeout(scan,16);else{busy=0;fin()}}
function fin(){
c.filter(function(e){return !c.some(function(o){return o!==e&&e.contains(o)})}).forEach(function(e){
var i=[].indexOf.call(e.parentNode.children,e),sec=e.closest('section'),off=sec?[].indexOf.call(document.querySelectorAll('section'),sec)*3:0;
e.classList.add('k16','k'+(i+off)%16);
(function paint(n){[].forEach.call(n.children,function(x){var s=getComputedStyle(x);if(x.tagName!=='svg'&&s.backgroundColor==='rgba(0, 0, 0, 0)'&&s.backgroundImage==='none'){x.classList.add('kt');paint(x)}})})(e)})}
scan()}
var idle=window.requestIdleCallback?function(f){requestIdleCallback(f,{timeout:1500})}:function(f){setTimeout(f,200)};
addEventListener('load',function(){idle(run)});document.addEventListener('click',function(){setTimeout(run,100)});
})();
