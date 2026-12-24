/* Απουσιολόγιο σχολείου: κάθε εκπαιδευτικός καταγράφει τις απουσίες της τάξης του, η γραμματεία και η διεύθυνση βλέπουν όλο το σχολείο.
   Τα δεδομένα αποθηκεύονται σε κοινή βάση (Cloudflare D1) μέσω του /api/abs/*. Μόνο ονοματεπώνυμο και απουσία. Δικός μας κώδικας. */
(function(){
const st=document.createElement('style');st.textContent=`
.ab-box{color:var(--tx);font:700 14.5px "Anek Greek",system-ui}
.ab-box button.b{font:800 14px "Anek Greek",system-ui;background:var(--card);color:var(--tx);border:3px solid var(--line);border-radius:12px;padding:4px 12px;cursor:pointer;min-height:38px}
.ab-box button.b.on{background:var(--sun);color:#1a1446;box-shadow:0 3px 0 var(--line)}
.ab-box button.b.red{background:#fecaca;color:#7f1d1d}
.ab-box input[type=text],.ab-box input[type=date],.ab-box textarea{font:700 14.5px "Anek Greek",system-ui;border:3px solid var(--line);border-radius:10px;padding:5px 9px;background:var(--card);color:var(--tx);min-width:0}
.ab-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0}
.ab-card{border:3px solid var(--line);border-radius:14px;background:var(--card);padding:12px 14px;margin:10px 0}
.ab-card h3{margin:0 0 6px}
.ab-note{font-size:13px;color:var(--mu);font-weight:600}
.ab-role{display:inline-block;background:var(--sun);color:#1a1446;border:2px solid #1a1446;border-radius:10px;padding:0 8px;font-weight:800;font-size:13px}
.ab-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.ab-roster{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin:10px 0}
.ab-st{display:flex;align-items:center;gap:8px;border:3px solid var(--line);border-radius:14px;padding:12px;background:var(--card);color:var(--tx);cursor:pointer;font:800 15px "Anek Greek",system-ui;text-align:left;min-height:54px}
.ab-st.a{background:#fecaca;border-color:#b91c1c;color:#7f1d1d}
.ab-st i{font-style:normal;font-size:20px;width:26px;text-align:center}
table.ab-t{border-collapse:collapse;width:100%;font:700 14px "Anek Greek",system-ui;color:var(--tx)}
table.ab-t th{background:#1a1446;color:#fff;padding:6px 8px;text-align:left}
table.ab-t td{border-top:2px solid var(--line);padding:6px 8px;vertical-align:top}
.ab-ok{color:#15803d}.ab-wait{color:#b45309}
.ab-big{font:800 28px "Anek Greek",system-ui;color:var(--grape)}
.ab-kpi{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0}
.ab-kpi div{border:3px solid var(--line);border-radius:12px;padding:8px 14px;background:var(--card)}
.ab-key{font:800 17px ui-monospace,monospace;background:#fef9c3;color:#1a1446;border:3px dashed #a16207;border-radius:10px;padding:6px 10px;display:inline-block;user-select:all;word-break:break-all}
`;document.head.appendChild(st);
const D=window.DKE,esc=D.esc;
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addDays=(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return ymd(d)};
const GRD=['Κυριακή','Δευτέρα','Τρίτη','Τετάρτη','Πέμπτη','Παρασκευή','Σάββατο'];
const fmtDay=s=>{const d=new Date(s+'T12:00:00');return GRD[d.getDay()]+' '+d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()};
const hhmm=t=>{const d=new Date(t*1000);return pad(d.getHours())+':'+pad(d.getMinutes())};
const loadLib=(src,flag)=>window[flag]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)};
const ROLE={admin:'Γραμματεία (διαχειριστής)',view:'Διεύθυνση (προβολή)','class':'Εκπαιδευτικός τάξης'};

tool({id:'apousiologio',g:1,icon:'📋',bg:'#fecaca',img:"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#fee2e2'/><rect x='12' y='8' width='40' height='50' rx='5' fill='#fff' stroke='#1a1446' stroke-width='3'/><rect x='24' y='4' width='16' height='9' rx='3' fill='#facc15' stroke='#1a1446' stroke-width='2.5'/><g stroke='#1a1446' stroke-width='2.5' stroke-linecap='round'><path d='M19 24h10M19 34h10M19 44h10'/></g><g stroke='#dc2626' stroke-width='3.5' stroke-linecap='round'><path d='M37 21l7 7M44 21l-7 7M37 41l7 7M44 41l-7 7'/></g><path d='M37 31l3 3 5-6' fill='none' stroke='#16a34a' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'/></svg>"),title:'Απουσιολόγιο σχολείου',desc:'Κάθε εκπαιδευτικός καταγράφει τις απουσίες της τάξης και η γραμματεία βλέπει όλο το σχολείο. Online, με κωδικούς.',run(b){
 let conn=store.get('abs_conn',null),day=ymd(new Date()),data=null,tab='day',err='',busy=false,newKeys=null,range={from:null,to:null},stats=null,timer=null,editCid=null;
 const root=h('div',{class:'ab-box'}),body=h('div');root.append(body);b.append(root);
 const api=async(op,o)=>{const r=await fetch('/api/abs/'+op,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)});let j={};try{j=await r.json()}catch(e){}if(!r.ok||j.error)throw new Error(j.error||'Δεν υπάρχει σύνδεση. Δοκίμασε ξανά.');return j};
 const auth=()=>({code:conn.code,key:conn.key});
 const parseCode=s=>{const m=String(s).toUpperCase().replace(/[^A-Z0-9-\s]/g,'').trim().split(/[-\s]+/);return m.length>=2?{code:m[0],key:m.slice(1).join('')}:null};
 const label=c=>(conn.code+'-'+c);
 /* ---------- φόρτωση ---------- */
 async function load(){busy=true;err='';paint();try{data=await api('get',{...auth(),day});if(!conn.role||conn.role!==data.role){conn.role=data.role;store.set('abs_conn',conn)}}catch(e){err=e.message;if(/δεν είναι σωστός/.test(err)){data=null}}busy=false;paint()}
 const dayOf=cid=>(data&&data.days.find(x=>x.cid===cid))||{absent:[],sub:0};
 /* ---------- οθόνη σύνδεσης ---------- */
 function viewLogin(){body.textContent='';
  const code=h('input',{type:'text',placeholder:'π.χ. ABC234-XYZ789KLM345',style:'width:min(360px,100%)',autocapitalize:'characters'});
  const nm=h('input',{type:'text',placeholder:'Όνομα σχολείου',style:'width:min(360px,100%)'}),cons=h('input',{type:'checkbox'});
  body.append(h('div',{class:'ab-card'},h('h3',{},'Έχω κωδικό'),h('p',{class:'ab-note'},'Γράψε τον κωδικό που σου έδωσε η γραμματεία του σχολείου. Ο κωδικός δείχνει αυτόματα μόνο ό,τι σου αναλογεί (π.χ. μόνο την τάξη σου).'),h('div',{class:'ab-bar'},code,h('button',{type:'button',class:'b on',onclick:async()=>{const c=parseCode(code.value);if(!c){err='Γράψε τον κωδικό όπως τον πήρες (με παύλα στη μέση).';paint();return}conn={...c};store.set('abs_conn',conn);await load()}},'Σύνδεση'))),
   h('div',{class:'ab-card'},h('h3',{},'Δημιουργία νέου σχολείου (γραμματεία)'),h('p',{class:'ab-note'},'Το κάνει ένα μόνο άτομο ανά σχολείο. Θα πάρεις τους κωδικούς της γραμματείας και της διεύθυνσης. Μετά φτιάχνεις τις τάξεις και δίνεις στον κάθε εκπαιδευτικό τον κωδικό της τάξης του.'),
    h('div',{class:'ab-bar'},nm),h('label',{style:'display:flex;gap:8px;align-items:flex-start;font-weight:600;font-size:13.5px'},cons,'Το σχολείο έχει την ευθύνη των στοιχείων των μαθητών που θα καταχωρηθούν. Αποθηκεύονται μόνο ονοματεπώνυμο και απουσίες, και σβήνονται αυτόματα μετά από ένα χρόνο.'),
    h('div',{class:'ab-bar'},h('button',{type:'button',class:'b on',onclick:async()=>{try{const r=await api('school/create',{name:nm.value,consent:cons.checked});conn={code:r.code,key:r.akey,role:'admin'};store.set('abs_conn',conn);newKeys={school:r.code,akey:r.akey,vkey:r.vkey};tab='classes';await load()}catch(e){err=e.message;paint()}}},'Δημιουργία σχολείου'))));
  if(err)body.prepend(h('div',{class:'ab-card',style:'border-color:#b91c1c'},err))}
 /* ---------- τάξη: καταγραφή ---------- */
 function dayBar(){const dp=h('input',{type:'date',value:day,onchange:e=>{if(e.target.value){day=e.target.value;load()}}});
  return h('div',{class:'ab-bar'},h('button',{type:'button',class:'b',onclick:()=>{day=addDays(day,-1);load()}},'◀'),dp,h('button',{type:'button',class:'b',onclick:()=>{day=addDays(day,1);load()}},'▶'),h('button',{type:'button',class:'b',onclick:()=>{day=ymd(new Date());load()}},'Σήμερα'),h('b',{},fmtDay(day)),h('button',{type:'button',class:'b',onclick:load,title:'Ανανέωση'},'🔄'))}
 const head=()=>h('div',{class:'ab-bar'},h('b',{style:'font-size:17px'},data.school),h('span',{class:'ab-role'},ROLE[data.role]),h('span',{style:'flex:1'}),h('button',{type:'button',class:'b',onclick:()=>{if(confirm('Να γίνει αποσύνδεση από αυτή τη συσκευή;')){conn=null;data=null;store.set('abs_conn',null);paint()}}},'Αποσύνδεση'));
 let saveT=null;
 const saveAbsent=async(cid,absent,submit)=>{try{const r=await api('set',{...auth(),cid,day,absent,submit:!!submit});const d=data.days.find(x=>x.cid===cid);if(d){d.absent=absent;d.sub=r.sub}else data.days.push({cid,day,absent,sub:r.sub});err='';return r}catch(e){err=e.message;throw e}};
 function rosterView(c,editable){const d=dayOf(c.cid),set=new Set(d.absent);
  const wrap=h('div'),info=h('div',{class:'ab-kpi'});
  const draw=()=>{wrap.textContent='';const g=h('div',{class:'ab-roster'});
   c.roster.forEach(s=>{const a=set.has(s.i);g.append(h('button',{type:'button',class:'ab-st'+(a?' a':''),onclick:()=>{if(!editable)return;if(set.has(s.i))set.delete(s.i);else set.add(s.i);d.absent=[...set];clearTimeout(saveT);saveT=setTimeout(()=>saveAbsent(c.cid,[...set]).then(upd).catch(upd),400);upd();draw()}},h('i',{},a?'❌':'✅'),s.n))});wrap.append(g)};
  const upd=()=>{info.textContent='';info.append(h('div',{},'Απόντες: ',h('span',{class:'ab-big'},String(set.size))),h('div',{},'Παρόντες: ',h('span',{class:'ab-big'},String(c.roster.length-set.size))),h('div',{},d.sub?h('span',{class:'ab-ok'},'✔ Στάλθηκε στη γραμματεία στις '+hhmm(d.sub)):h('span',{class:'ab-wait'},'⏳ Δεν έχει σταλεί ακόμη')));if(err)info.append(h('div',{style:'border-color:#b91c1c;color:#b91c1c'},err))};
  upd();draw();
  const send=h('button',{type:'button',class:'b on',onclick:async()=>{clearTimeout(saveT);try{const r=await saveAbsent(c.cid,[...set],true);d.sub=r.sub;upd();toast&&toast('Στάλθηκε στη γραμματεία ✔')}catch(e){upd()}}},d.sub?'📤 Νέα αποστολή (ενημέρωση)':'📤 Αποστολή στη γραμματεία');
  return h('div',{},info,editable?h('div',{class:'ab-bar'},send,h('span',{class:'ab-note'},'Πάτα το όνομα όταν ο μαθητής λείπει. Αποθηκεύεται αυτόματα· η «Αποστολή» ενημερώνει τη γραμματεία ότι τελείωσες.')):'',wrap)}
 function viewClass(){const c=data.classes[0];body.append(head(),dayBar());if(!c){body.append(h('p',{},'Δεν βρέθηκε η τάξη. Ζήτησε νέο κωδικό από τη γραμματεία.'));return}body.append(h('h3',{},'Τάξη '+c.name),rosterView(c,true))}
 /* ---------- γραμματεία/διεύθυνση: ημέρα ---------- */
 const total=()=>{let a=0,s=0;data.classes.forEach(c=>{const d=dayOf(c.cid);a+=d.absent.length;if(d.sub)s++});return{a,s,n:data.classes.length,st:data.classes.reduce((x,c)=>x+c.roster.length,0)}};
 const nm=(c,i)=>{const s=c.roster.find(x=>x.i===i);return s?s.n:'(διαγραμμένος)'};
 function viewDay(){const t=total();
  body.append(h('div',{class:'ab-kpi'},h('div',{},'Απόντες σήμερα: ',h('span',{class:'ab-big'},String(t.a))),h('div',{},'Μαθητές σχολείου: ',h('b',{},String(t.st))),h('div',{},'Τάξεις που έστειλαν: ',h('span',{class:'ab-big'},t.s+'/'+t.n)),h('div',{},'Ποσοστό απουσιών: ',h('b',{},t.st?(Math.round(t.a/t.st*1000)/10).toString().replace('.',',')+'%':'—'))));
  const tb=h('table',{class:'ab-t'},h('tr',{},h('th',{},'Τάξη'),h('th',{},'Κατάσταση'),h('th',{},'Απόντες'),h('th',{},'Ονόματα'),data.role==='admin'?h('th',{}):''));
  data.classes.forEach(c=>{const d=dayOf(c.cid);tb.append(h('tr',{},h('td',{},h('b',{},c.name)),h('td',{},d.sub?h('span',{class:'ab-ok'},'✔ '+hhmm(d.sub)):h('span',{class:'ab-wait'},'⏳ εκκρεμεί')),h('td',{},d.absent.length+' / '+c.roster.length),h('td',{},d.absent.map(i=>nm(c,i)).join(', ')||'—'),data.role==='admin'?h('td',{},h('button',{type:'button',class:'b',onclick:()=>{editCid=c.cid;paint()}},'✏️')):''))});
  body.append(tb);
  if(editCid){const c=data.classes.find(x=>x.cid===editCid);if(c)body.append(h('div',{class:'ab-card'},h('h3',{},'Τάξη '+c.name+' (διόρθωση από τη γραμματεία)'),rosterView(c,true),h('div',{class:'ab-bar'},h('button',{type:'button',class:'b',onclick:()=>{editCid=null;paint()}},'Κλείσιμο'))))}
  body.append(h('div',{class:'ab-bar'},h('button',{type:'button',class:'b on',onclick:()=>printDay()},'🖨️ Εκτύπωση ημέρας'),h('button',{type:'button',class:'b',onclick:excelDay},'📊 Excel ημέρας')))}
 const dayRows=()=>data.classes.map(c=>{const d=dayOf(c.cid);return{c,d,names:d.absent.map(i=>nm(c,i))}});
 function printDay(){let t='<style>.pr{font-family:Arial,sans-serif;color:#000}.pr h1{font-size:20px;margin:0}.pr p{margin:2px 0 10px;font-size:12px}.pr table{border-collapse:collapse;width:100%}.pr th,.pr td{border:1.5px solid #555;padding:5px;font-size:12px;text-align:left;vertical-align:top}.pr th{background:#ddd}</style><div class="pr"><h1>Απουσίες ημέρας · '+esc(data.school)+'</h1><p>'+esc(fmtDay(day))+' · Σύνολο απόντων: '+total().a+'</p><table><tr><th>Τάξη</th><th>Στάλθηκε</th><th>Απόντες</th><th>Ονόματα</th></tr>';
  dayRows().forEach(({c,d,names})=>{t+='<tr><td>'+esc(c.name)+'</td><td>'+(d.sub?hhmm(d.sub):'—')+'</td><td>'+names.length+'/'+c.roster.length+'</td><td>'+esc(names.join(', '))+'</td></tr>'});printHTML(t+'</table></div>',false)}
 async function excelDay(){try{await loadLib('/ek/vendor/pk/xlsx.full.min.js','XLSX');const aoa=[['Απουσίες ημέρας · '+data.school],[fmtDay(day)],[],['Τάξη','Στάλθηκε','Απόντες','Μαθητές','Ονόματα']];dayRows().forEach(({c,d,names})=>aoa.push([c.name,d.sub?hhmm(d.sub):'',names.length,c.roster.length,names.join(', ')]));const ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=[{wch:12},{wch:10},{wch:9},{wch:9},{wch:70}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Ημέρα');dl(new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})]),'Απουσίες '+day+'.xlsx')}catch(e){alert('Δεν δημιουργήθηκε το Excel.')}}
 /* ---------- στατιστικά ---------- */
 async function loadStats(){if(!range.from){const d=new Date();range.to=ymd(d);range.from=ymd(new Date(d.getFullYear(),d.getMonth(),1))}try{stats=await api('stats',{...auth(),from:range.from,to:range.to});err=''}catch(e){err=e.message}paint()}
 function viewStats(){
  const fr=h('input',{type:'date',value:range.from||'',onchange:e=>{range.from=e.target.value}}),to=h('input',{type:'date',value:range.to||'',onchange:e=>{range.to=e.target.value}});
  const pre=(l,f)=>h('button',{type:'button',class:'b',onclick:()=>{const r=f();range.from=r[0];range.to=r[1];loadStats()}},l);
  const td=ymd(new Date()),dd=new Date();
  body.append(h('div',{class:'ab-bar'},'Από',fr,'έως',to,h('button',{type:'button',class:'b on',onclick:loadStats},'Εμφάνιση'),pre('Αυτός ο μήνας',()=>[ymd(new Date(dd.getFullYear(),dd.getMonth(),1)),td]),pre('Τελευταίες 7 μέρες',()=>[addDays(td,-6),td]),pre('Φέτος (από Σεπτέμβριο)',()=>[ymd(new Date(dd.getMonth()>=8?dd.getFullYear():dd.getFullYear()-1,8,1)),td])));
  if(!stats){if(!err)loadStats();return}
  const per={},stu={};stats.classes.forEach(c=>{per[c.cid]={c,days:0,abs:0};c.roster.forEach(s=>stu[c.cid+'_'+s.i]={c,s,n:0})});
  stats.days.forEach(x=>{const p=per[x.cid];if(!p)return;p.days++;p.abs+=x.absent.length;x.absent.forEach(i=>{const e=stu[x.cid+'_'+i];if(e)e.n++})});
  const tb=h('table',{class:'ab-t'},h('tr',{},h('th',{},'Τάξη'),h('th',{},'Μαθητές'),h('th',{},'Μέρες που καταγράφηκαν'),h('th',{},'Σύνολο απουσιών'),h('th',{},'Μέσος όρος ανά μέρα')));
  let ta=0;Object.values(per).forEach(p=>{ta+=p.abs;tb.append(h('tr',{},h('td',{},h('b',{},p.c.name)),h('td',{},String(p.c.roster.length)),h('td',{},String(p.days)),h('td',{},String(p.abs)),h('td',{},p.days?(Math.round(p.abs/p.days*10)/10).toString().replace('.',','):'—')))});
  tb.append(h('tr',{},h('td',{},h('b',{},'Σύνολο')),h('td',{}),h('td',{}),h('td',{},h('b',{},String(ta))),h('td',{})));
  const top=Object.values(stu).filter(x=>x.n>0).sort((a,b2)=>b2.n-a.n).slice(0,15);
  body.append(tb,h('h3',{},'Μαθητές με τις περισσότερες απουσίες'),top.length?h('table',{class:'ab-t'},h('tr',{},h('th',{},'Μαθητής'),h('th',{},'Τάξη'),h('th',{},'Απουσίες')),...top.map(x=>h('tr',{},h('td',{},x.s.n),h('td',{},x.c.name),h('td',{},String(x.n))))):h('p',{},'Καμία απουσία στο διάστημα.'),
   h('div',{class:'ab-bar'},h('button',{type:'button',class:'b',onclick:()=>excelStats(per,stu)},'📊 Excel (τάξεις και μαθητές)')));
 }
 async function excelStats(per,stu){try{await loadLib('/ek/vendor/pk/xlsx.full.min.js','XLSX');const a1=[['Στατιστικά απουσιών · '+data.school],[range.from+' έως '+range.to],[],['Τάξη','Μαθητές','Μέρες που καταγράφηκαν','Σύνολο απουσιών']];Object.values(per).forEach(p=>a1.push([p.c.name,p.c.roster.length,p.days,p.abs]));
   const a2=[['Τάξη','Μαθητής','Απουσίες']];Object.values(stu).sort((x,y)=>x.c.name.localeCompare(y.c.name,'el')||y.n-x.n).forEach(x=>a2.push([x.c.name,x.s.n,x.n]));
   const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a1),'Τάξεις');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a2),'Μαθητές');dl(new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})]),'Στατιστικά απουσιών.xlsx')}catch(e){alert('Δεν δημιουργήθηκε το Excel.')}}
 /* ---------- τάξεις και κωδικοί (γραμματεία) ---------- */
 const keyBox=(title,code,note)=>h('div',{class:'ab-card',style:'border-color:#a16207;background:#fffbeb;color:#1a1446'},h('b',{},title),h('div',{style:'margin:6px 0'},h('span',{class:'ab-key'},code)),h('div',{class:'ab-note',style:'color:#475569'},note||'Αντίγραψέ τον τώρα. Για λόγους ασφαλείας δεν εμφανίζεται ξανά (μπορείς όμως να φτιάξεις νέον).'));
 function viewClasses(){
  if(newKeys){const n=newKeys;const ok=()=>h('div',{class:'ab-bar'},h('button',{type:'button',class:'b on',onclick:()=>{newKeys=null;paint()}},'✔ Τον σημείωσα'));
   if(n.akey){body.append(h('div',{class:'ab-card',style:'border-color:#a16207;background:#fffbeb;color:#1a1446'},h('h3',{},'Το σχολείο δημιουργήθηκε'),h('p',{},'Κράτησε αυτούς τους κωδικούς σε ασφαλές μέρος. Δεν εμφανίζονται ξανά.'),h('p',{},h('b',{},'Γραμματεία (διαχειριστής): '),h('span',{class:'ab-key'},n.school+'-'+n.akey)),h('p',{},h('b',{},'Διεύθυνση (μόνο προβολή): '),h('span',{class:'ab-key'},n.school+'-'+n.vkey)),ok()))}
   else if(n.ckey){body.append(keyBox('Κωδικός τάξης «'+n.name+'»',n.school+'-'+n.ckey,'Δώσε τον στον εκπαιδευτικό της τάξης. Δεν εμφανίζεται ξανά.'),ok())}
   else if(n.key){body.append(keyBox('Νέος κωδικός ('+n.which+')',n.school+'-'+n.key),ok())}}
  body.append(h('p',{class:'ab-note'},'Κάθε τάξη έχει δικό της κωδικό. Ο εκπαιδευτικός βλέπει και γράφει μόνο στη δική του τάξη. Η λίστα μαθητών γράφεται με ένα όνομα σε κάθε γραμμή.'));
  data.classes.forEach(c=>{const open=editCid===c.cid;body.append(h('div',{class:'ab-card'},h('div',{class:'ab-bar'},h('b',{style:'font-size:16px'},c.name),h('span',{class:'ab-note'},c.roster.length+' μαθητές'),h('span',{style:'flex:1'}),h('button',{type:'button',class:'b',onclick:()=>{editCid=open?null:c.cid;paint()}},open?'Κλείσιμο':'✏️ Επεξεργασία'),h('button',{type:'button',class:'b',onclick:async()=>{if(!confirm('Θα φτιαχτεί νέος κωδικός και ο παλιός θα πάψει να δουλεύει. Συνέχεια;'))return;try{const r=await api('class/rekey',{...auth(),cid:c.cid});newKeys={school:conn.code,ckey:r.ckey,name:c.name};paint()}catch(e){alert(e.message)}}},'🔑 Νέος κωδικός'),h('button',{type:'button',class:'b red',onclick:async()=>{if(!confirm('Να διαγραφεί η τάξη «'+c.name+'» μαζί με όλες τις απουσίες της; Δεν αναιρείται.'))return;try{await api('class/delete',{...auth(),cid:c.cid});await load()}catch(e){alert(e.message)}}},'🗑')),
   open?classForm(c):''))});
  body.append(h('div',{class:'ab-card'},h('h3',{},'➕ Νέα τάξη'),classForm(null)));
  body.append(h('div',{class:'ab-card'},h('h3',{},'Κωδικοί σχολείου'),h('p',{class:'ab-note'},'Κωδικός σχολείου: ',h('b',{},conn.code),'. Ο κωδικός προβολής δίνεται στη διεύθυνση. Αν χαθεί ή διαρρεύσει κάποιος κωδικός, φτιάξε νέον.'),h('div',{class:'ab-bar'},
   h('button',{type:'button',class:'b',onclick:async()=>{if(!confirm('Νέος κωδικός διεύθυνσης; Ο παλιός θα πάψει να δουλεύει.'))return;try{const r=await api('school/rekey',{...auth(),which:'view'});newKeys={school:conn.code,key:r.key,which:'προβολής'};paint()}catch(e){alert(e.message)}}},'🔑 Νέος κωδικός προβολής'),
   h('button',{type:'button',class:'b',onclick:async()=>{if(!confirm('Νέος κωδικός γραμματείας; Θα αποσυνδεθείς και θα χρειαστεί να τον σημειώσεις αμέσως.'))return;try{const r=await api('school/rekey',{...auth(),which:'admin'});conn.key=r.key;store.set('abs_conn',conn);newKeys={school:conn.code,key:r.key,which:'γραμματείας'};paint()}catch(e){alert(e.message)}}},'🔑 Νέος κωδικός γραμματείας'),
   h('button',{type:'button',class:'b red',onclick:async()=>{const t=prompt('Θα διαγραφούν το σχολείο, οι τάξεις και ΟΛΕΣ οι απουσίες. Δεν αναιρείται.\nΓια επιβεβαίωση γράψε: ΔΙΑΓΡΑΦΗ');if(t!=='ΔΙΑΓΡΑΦΗ')return;try{await api('school/delete',{...auth(),confirm:'ΔΙΑΓΡΑΦΗ'});conn=null;data=null;store.set('abs_conn',null);paint()}catch(e){alert(e.message)}}},'Διαγραφή σχολείου και δεδομένων'))))}
 function classForm(c){const nm_=h('input',{type:'text',value:c?c.name:'',placeholder:'Όνομα τάξης, π.χ. Γ΄ 1',style:'width:min(260px,100%)'}),ta=h('textarea',{rows:'10',placeholder:'Ένα ονοματεπώνυμο σε κάθε γραμμή',style:'width:100%'});ta.value=c?c.roster.map(s=>s.n).join('\n'):'';
  return h('div',{},h('div',{class:'ab-bar'},nm_),ta,h('div',{class:'ab-bar'},h('button',{type:'button',class:'b on',onclick:async()=>{const lines=ta.value.split(/\n+/).map(x=>x.trim()).filter(Boolean);let roster=lines.map(n=>({n}));
    if(c){const old=c.roster.slice(),un=[];roster.forEach(r=>{const k=old.findIndex(o=>o.n===r.n);if(k>=0){r.i=old[k].i;old.splice(k,1)}else un.push(r)});un.forEach((r,j)=>{if(old[j])r.i=old[j].i})}
    try{const r=await api('class/save',{...auth(),cid:c?c.cid:undefined,name:nm_.value,roster});if(!c)newKeys={school:conn.code,ckey:r.ckey,name:nm_.value};editCid=null;await load()}catch(e){alert(e.message)}}},c?'Αποθήκευση':'Δημιουργία τάξης και κωδικού')),c?h('p',{class:'ab-note'},'Αν αλλάξεις ένα όνομα, οι απουσίες του μαθητή μένουν. Αν σβήσεις μια γραμμή, σβήνονται και οι απουσίες του μαθητή.'):'')}
 /* ---------- κύρια οθόνη ---------- */
 function paint(){body.textContent='';
  if(!conn||!data){viewLogin();return}
  if(data.role==='class'){viewClass();if(err)body.append(h('div',{class:'ab-card',style:'border-color:#b91c1c'},err));return}
  body.append(head());
  const T=[['day','📅 Ημέρα'],['stats','📈 Στατιστικά']];if(data.role==='admin')T.push(['classes','⚙️ Τάξεις και κωδικοί']);
  body.append(h('div',{class:'ab-tabs'},...T.map(([k,l])=>h('button',{type:'button',class:'b'+(tab===k?' on':''),onclick:()=>{tab=k;editCid=null;if(k==='day')load();else paint()}},l))));
  if(err)body.append(h('div',{class:'ab-card',style:'border-color:#b91c1c'},err));
  if(tab==='day'){body.append(dayBar());viewDay()}else if(tab==='stats')viewStats();else if(data.role==='admin')viewClasses();
  if(busy)body.append(h('p',{class:'ab-note'},'Φόρτωση…'))}
 if(conn)load();else paint();
 timer=setInterval(()=>{if(conn&&data&&data.role!=='class'&&tab==='day'&&!editCid&&!document.hidden)api('get',{...auth(),day}).then(d=>{data=d;if(!editCid&&tab==='day')paint()}).catch(()=>{})},60000);
 return()=>clearInterval(timer)}});
{const o=TOOLS.pop(),i=TOOLS.findIndex(x=>x.id==='parousiologio');TOOLS.splice(i<0?TOOLS.length:i+1,0,o)}
})();
