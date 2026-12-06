(() => {
 const KEY='medibook_appointments_v1', SETTINGS='medibook_settings_v1';
 const defaults={start:'17:00',end:'22:00',duration:30};
 const read=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem(key));return v??fallback}catch{return fallback}};
 const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
 const getAppointments=()=>read(KEY,[]);
 const setAppointments=(items)=>save(KEY,items);
 const getSettings=()=>({...defaults,...read(SETTINGS,{})});
 const setSettings=(value)=>save(SETTINGS,value);
 const normalizePhone=(s)=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^0-9]/g,'');
 const makeId=()=> 'MB'+Date.now().toString(36).toUpperCase()+Math.random().toString(36).slice(2,6).toUpperCase();
 const escapeHTML=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const toArabicDate=(s)=>{if(!s)return '';const [y,m,d]=s.split('-');return `${d}/${m}/${y}`};
 const statusText={waiting:'في الانتظار',progress:'قيد الكشف',done:'تم الكشف',cancelled:'ملغي'};
 function slotsFor(date){
   const cfg=getSettings(), step=Math.max(10,Math.min(120,Number(cfg.duration)||30));
   const [sh,sm]=cfg.start.split(':').map(Number),[eh,em]=cfg.end.split(':').map(Number);
   let t=sh*60+sm,end=eh*60+em,slots=[];
   while(t+step<=end){const h=String(Math.floor(t/60)).padStart(2,'0'),m=String(t%60).padStart(2,'0');const t2=t+step;slots.push({value:`${h}:${m}`,label:`${h}:${m}`});t=t2}
   return slots;
 }
 document.querySelectorAll('[data-theme-toggle]').forEach(b=>b.addEventListener('click',()=>{document.body.classList.toggle('light');localStorage.setItem('medibook_theme',document.body.classList.contains('light')?'light':'dark')}));
 if(localStorage.getItem('medibook_theme')==='light')document.body.classList.add('light');
 window.MediBook={getAppointments,setAppointments,getSettings,setSettings,normalizePhone,makeId,escapeHTML,toArabicDate,statusText,slotsFor};
})();
