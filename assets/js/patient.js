(() => {
 const {getAppointments,setAppointments,normalizePhone,makeId,escapeHTML,toArabicDate,statusText,slotsFor}=window.MediBook;
 const form=document.getElementById('booking-form'),dateInput=form.elements.date,slotSelect=document.getElementById('slot-select'),message=document.getElementById('booking-message');
 const screen=document.getElementById('countdown-screen');let countdownTimer=null;
 const today=new Date(),localToday=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);dateInput.min=localToday;
 function refreshSlots(){
  const date=dateInput.value;slotSelect.innerHTML='<option value="">Select a time</option>';
  if(!date)return;
  const booked=getAppointments().filter(a=>a.date===date&&a.status!=='cancelled').map(a=>a.slot);
  slotsFor(date).forEach(s=>{if(!booked.includes(s.value)){const o=document.createElement('option');o.value=s.value;o.textContent=s.label;slotSelect.appendChild(o)}});
  if(slotSelect.options.length===1){const o=document.createElement('option');o.disabled=true;o.textContent='No available slots';slotSelect.appendChild(o)}
 }
 dateInput.addEventListener('change',refreshSlots);
 form.addEventListener('submit',e=>{
  e.preventDefault();const fd=new FormData(form),name=String(fd.get('name')).trim(),phone=normalizePhone(fd.get('phone')),date=fd.get('date'),slot=fd.get('slot');
  if(phone.length<8||phone.length>15){show('Please enter a valid phone number.',true);return}
  if(date<localToday){show('Please choose a future date.',true);return}
  const items=getAppointments();if(items.some(a=>a.date===date&&a.slot===slot&&a.status!=='cancelled')){refreshSlots();show('This slot has already been booked. Please choose another.',true);return}
  const item={id:makeId(),name,phone,date,slot,reason:String(fd.get('reason')||'').trim(),status:'waiting',createdAt:new Date().toISOString()};
  items.push(item);setAppointments(items);form.reset();dateInput.min=localToday;refreshSlots();show(`Booking confirmed. Reference: ${item.id}`,false);openCountdown(item);
 });
 function show(text,error){message.textContent=text;message.classList.remove('hidden','error');if(error)message.classList.add('error')}
 function openCountdown(a){
  document.getElementById('countdown-name').textContent=a.name;
  document.getElementById('countdown-date').textContent=`${toArabicDate(a.date)} · ${a.slot} · Booking ID: ${a.id}`;
  screen.classList.remove('hidden');runCountdown(a);
 }
 function runCountdown(a){
  if(countdownTimer)clearInterval(countdownTimer);
  const target=new Date(`${a.date}T${a.slot}:00`).getTime();
  const update=()=>{
   let diff=Math.max(0,target-Date.now()),days=Math.floor(diff/86400000);diff%=86400000;
   const hours=Math.floor(diff/3600000);diff%=3600000;const minutes=Math.floor(diff/60000);const seconds=Math.floor((diff%60000)/1000);
   document.getElementById('cd-days').textContent=String(days).padStart(2,'0');
   document.getElementById('cd-hours').textContent=String(hours).padStart(2,'0');
   document.getElementById('cd-minutes').textContent=String(minutes).padStart(2,'0');
   document.getElementById('cd-seconds').textContent=String(seconds).padStart(2,'0');
   const ended=target<=Date.now();document.getElementById('countdown-units').classList.toggle('hidden',ended);document.getElementById('countdown-finished').classList.toggle('hidden',!ended);
   if(ended&&countdownTimer){clearInterval(countdownTimer);countdownTimer=null}
  };
  update();countdownTimer=setInterval(update,1000);
 }
 document.getElementById('countdown-close').addEventListener('click',()=>{screen.classList.add('hidden');if(countdownTimer)clearInterval(countdownTimer);countdownTimer=null});
 const lookup=document.getElementById('lookup-form'),results=document.getElementById('patient-results');
 lookup.addEventListener('submit',e=>{e.preventDefault();const phone=normalizePhone(new FormData(lookup).get('phone'));const found=getAppointments().filter(a=>a.phone===phone).sort((a,b)=>(b.date+b.slot).localeCompare(a.date+a.slot));render(found)});
 function render(items){
  if(!items.length){results.className='results empty-state';results.textContent='No appointments found for this number.';return}
  results.className='results';results.innerHTML=items.map(a=>`<article class="appointment-card"><strong>${escapeHTML(a.name)}</strong><div class="appointment-meta">${toArabicDate(a.date)} · ${escapeHTML(a.slot)} · ID: ${escapeHTML(a.id)}</div><span class="state ${a.status}">${statusText[a.status]||a.status}</span> <button class="view-countdown" data-id="${escapeHTML(a.id)}">Countdown</button>${a.status==='waiting'?` <button class="cancel-booking" data-id="${escapeHTML(a.id)}">Cancel</button>`:''}</article>`).join('');
  results.querySelectorAll('.view-countdown').forEach(b=>b.addEventListener('click',()=>{const a=getAppointments().find(x=>x.id===b.dataset.id);if(a)openCountdown(a)}));
  results.querySelectorAll('.cancel-booking').forEach(b=>b.addEventListener('click',()=>{if(!confirm('Cancel this appointment?'))return;const all=getAppointments();const item=all.find(x=>x.id===b.dataset.id);if(item&&item.status==='waiting')item.status='cancelled';setAppointments(all);render(all.filter(a=>a.phone===normalizePhone(new FormData(lookup).get('phone'))))}));
 }
})();
