/* short hero form: same web app (lead.js), same tracking event and WhatsApp hand-off as the consultation form */
(function(){
 var f=document.getElementById('quickForm');if(!f)return;
 var st=f.querySelector('[role=status]'),btn=f.querySelector('button'),busy=false;
 f.addEventListener('submit',function(e){
  e.preventDefault();
  var v=function(n){return f.elements[n].value.trim()};
  if(v('hp')||busy)return;
  if(!v('n')||!v('w')||!v('s')||!v('m')){st.textContent='Please fill in all four fields.';return}
  var d=v('w').replace(/\D/g,'');
  if(d.length<10||d.length>15){st.textContent='Please enter a valid WhatsApp number.';return}
  busy=true;btn.disabled=true;setTimeout(function(){busy=false;btn.disabled=false},8000);
  var p={name:v('n'),whatsapp:v('w'),email:'',service:v('s'),journey:'',date:'',time:'',message:v('m'),contact_method:'form'};
  if(window.RKV_sendLead)window.RKV_sendLead(p);
  var ev={event:'generate_lead',lead_source:'hero_form',service_name:p.service};
  if(window.rkvTrack)window.rkvTrack(ev);else(window.dataLayer=window.dataLayer||[]).push(ev);
  var u='https://wa.me/917837897701?text='+encodeURIComponent('New enquiry\nName: '+p.name+'\nWhatsApp: '+p.whatsapp+'\nService: '+p.service+'\nRequirement: '+p.message);
  st.textContent='Opening WhatsApp. Press Send there.';
  if(!window.open(u,'_blank'))location.href=u;
 });
})();
