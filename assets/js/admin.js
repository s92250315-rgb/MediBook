(() => {
 const {getAppointments,setAppointments,getSettings,setSettings,escapeHTML,toArabicDate,statusText}=window.MediBook;
 const body=document.getElementById('appointments-body'),search=document.getElementById('admin-search'),filter=document.getElementById('status-filter');
 const start=document.getElementById('start-time'),end=document.getElementById('end-time'),duration=document.getElementById('slot-duration');
 const cfg=getSettings();start.value=cfg.start;end.value=cfg.end;duration.value=cfg.duration;
 function render(){
  const q=search.value.trim().toLowerCase(),f=filter.value;
  const all=getAppointments().sort((a,b)=>(a.date+a.slot).localeCompare(b.date+b.slot));
  document.getElementById('stat-total').textContent=all.length;
  document.getElementById('stat-waiting').textContent=all.filter(a=>a.status==='waiting').length;
  document.getElementById('stat-progress').textContent=all.filter(a=>a.status==='progress').length;
  document.getElementById('stat-done').textContent=all.filter(a=>a.status==='done').length;
  const list=all.filter(a=>(f==='all'||a.status===f)&&(!q||a.name.toLowerCase().includes(q)||a.phone.includes(q)));
  body.innerHTML=list.map(a=>`<tr><td>${escapeHTML(a.name)}</td><td>${escapeHTML(a.phone)}</td><td>${toArabicDate(a.date)}</td><td>${escapeHTML(a.slot)}</td><td><span class="state ${a.status}">${statusText[a.status]||a.status}</span></td><td><div class="row-actions"><button data-action="progress" data-id="${escapeHTML(a.id)}">بدء</button><button data-action="done" data-id="${escapeHTML(a.id)}">إنهاء</button><button data-action="cancelled" data-id="${escapeHTML(a.id)}">إلغاء</button></div></td></tr>`).join('');
  document.getElementById('admin-empty').classList.toggle('hidden',list.length!==0);
 }
 body.addEventListener('click',e=>{const b=e.target.closest('button[data-id]');if(!b)return;const all=getAppointments(),a=all.find(x=>x.id===b.dataset.id);if(!a)return;a.status=b.dataset.action;setAppointments(all);render()});
 search.addEventListener('input',render);filter.addEventListener('change',render);
 document.getElementById('save-settings').addEventListener('click',()=>{
  const s=start.value,e=end.value,d=Number(duration.value);
  if(!s||!e||e<=s||!Number.isInteger(d)||d<10||d>120){alert('راجع وقت البداية والنهاية ومدة الكشف.');return}
  setSettings({start:s,end:e,duration:d});alert('تم حفظ إعدادات العيادة.');render();
 });
 document.getElementById('export-data').addEventListener('click',()=>{
  const blob=new Blob([JSON.stringify({appointments:getAppointments(),settings:getSettings()},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='medibook-backup.json';a.click();URL.revokeObjectURL(url);
 });
 render();
})();
