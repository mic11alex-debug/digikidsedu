/* Καταγραφή συμπεριφορών: οι εκπαιδευτικοί καταγράφουν περιστατικά, ο διαχειριστής βλέπει όλο το σχολείο, με στατιστικά και εξαγωγή.
   Τα δεδομένα αποθηκεύονται σε κοινή βάση (Cloudflare D1) μέσω του /api/beh/*, μόνο με κωδικό. Δικός μας κώδικας. */
(function(){
const st=document.createElement('style');st.textContent=`
.sy{color:var(--tx);font:700 15px "Anek Greek",system-ui}
.sy button.b{font:800 14px "Anek Greek",system-ui;background:var(--card);color:var(--tx);border:3px solid var(--line);border-radius:12px;padding:4px 12px;cursor:pointer;min-height:38px}
.sy button.b.on{background:var(--sun);color:#1a1446;box-shadow:0 3px 0 var(--line)}
.sy button.b.red{background:#fecaca;color:#7f1d1d}
.sy button.b.go{background:var(--ok);color:#fff;font-size:17px;padding:8px 20px}
.sy input[type=text],.sy input[type=date],.sy textarea,.sy select{font:700 15px "Anek Greek",system-ui;border:3px solid var(--line);border-radius:10px;padding:6px 10px;background:var(--card);color:var(--tx);min-width:0;max-width:100%}
.sy-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0}
.sy-card{border:3px solid var(--line);border-radius:14px;background:var(--card);padding:12px 14px;margin:10px 0}
.sy-card h3{margin:0 0 6px}
.sy-note{font-size:13px;color:var(--mu);font-weight:600}
.sy-role{display:inline-block;background:var(--sun);color:#1a1446;border:2px solid #1a1446;border-radius:10px;padding:0 8px;font-weight:800;font-size:13px}
.sy-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.sy-f{display:block;margin:12px 0 4px;font-weight:800}.sy-f i{color:#b91c1c;font-style:normal}
.sy-opts{display:flex;flex-wrap:wrap;gap:6px}
.sy-o{display:inline-flex;align-items:center;gap:6px;border:3px solid var(--line);border-radius:12px;padding:5px 10px;background:var(--card);cursor:pointer;font-weight:700;min-height:38px}
.sy-o.on{background:#c7d2fe;color:#1a1446}
.sy-o input{width:18px;height:18px;margin:0}
.sy-stu{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:6px;margin:6px 0}
table.sy-t{border-collapse:collapse;width:100%;font:700 13.5px "Anek Greek",system-ui;color:var(--tx)}
table.sy-t th{background:#1a1446;color:#fff;padding:6px 8px;text-align:left;white-space:nowrap}
table.sy-t td{border-top:2px solid var(--line);padding:6px 8px;vertical-align:top}
.sy-sc{overflow-x:auto}
.sy-lv{display:inline-block;border:2px solid #1a1446;border-radius:8px;padding:0 7px;font-size:12.5px;font-weight:800;background:#fef08a;color:#1a1446}
.sy-lv.hi{background:#fca5a5}
.sy-kpi{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0}.sy-kpi div{border:3px solid var(--line);border-radius:12px;padding:8px 14px;background:var(--card)}
.sy-big{font:800 28px "Anek Greek",system-ui;color:var(--grape)}
.sy-br{display:grid;grid-template-columns:minmax(110px,260px) 1fr 70px;gap:8px;align-items:center;margin:4px 0;font-size:14px}
.sy-br .tr{height:20px;background:var(--dot);border:2px solid var(--line);border-radius:7px;overflow:hidden}.sy-br .fl{height:100%;background:#7b4dff}
.sy-key{font:800 17px ui-monospace,monospace;background:#fef9c3;color:#1a1446;border:3px dashed #a16207;border-radius:10px;padding:6px 10px;display:inline-block;user-select:all;word-break:break-all}
.sy-gd h4{margin:12px 0 2px}.sy-gd p{margin:2px 0}
@media(max-width:560px){.sy-br{grid-template-columns:90px 1fr 54px}}
`;document.head.appendChild(st);
const E=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const fmt=s=>s?s.split('-').reverse().join('/'):'';
const loadLib=(src,flag)=>window[flag]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)};
const toast=m=>{const d=h('div',{style:'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1a1446;color:#fff;padding:10px 18px;border-radius:12px;font-weight:800;z-index:99999'},m);document.body.append(d);setTimeout(()=>d.remove(),1800)};
const ROLE={admin:'Διαχειριστής',teacher:'Εκπαιδευτικός'};
const PRC='<style>.pr{font-family:Arial,sans-serif;color:#000}.pr h1{font-size:20px;margin:0 0 4px}.pr h2{font-size:15px;margin:14px 0 4px}.pr p{margin:3px 0;font-size:12.5px}.pr table{border-collapse:collapse;width:100%}.pr th,.pr td{border:1.5px solid #555;padding:4px 6px;font-size:11.5px;text-align:left;vertical-align:top}.pr th{background:#ddd}</style>';
const GUIDE=[
 ['Τι είναι','Μια κοινή καταγραφή περιστατικών συμπεριφοράς για όλο το σχολείο. Οι εκπαιδευτικοί γράφουν τα περιστατικά και ο διαχειριστής (διεύθυνση) βλέπει όλα, με στατιστικά και εξαγωγή. Λειτουργεί μόνο με κωδικό.'],
 ['1. Δημιουργία σχολείου (μία φορά)','Στην αρχική οθόνη γράψε το όνομα του σχολείου, τσέκαρε την επιβεβαίωση και πάτα «Δημιουργία». Σημείωσε αμέσως τον κωδικό σχολείου και τον κωδικό διαχειριστή. Δεν εμφανίζονται ξανά.'],
 ['2. Ρυθμίσεις (διαχειριστής)','Στις «Ρυθμίσεις» βάλε τις ομάδες τάξεων και τους μαθητές τους (ένα όνομα σε κάθε γραμμή). Εκεί αλλάζουν και οι λίστες: περίοδοι, χώροι, είδη συμπεριφοράς, σοβαρότητα, διαχείριση. Το «Άλλο» υπάρχει πάντα.'],
 ['3. Εκπαιδευτικοί και κωδικοί','Στην καρτέλα «Εκπαιδευτικοί» πρόσθεσε κάθε εκπαιδευτικό. Παίρνει δικό του κωδικό. Δώσ’ τον ιδιωτικά. Αν χαθεί, φτιάχνεις νέο και ο παλιός σταματά να δουλεύει.'],
 ['4. Καταγραφή (εκπαιδευτικός)','Γράψε τον κωδικό στην αρχική οθόνη. Στη «Νέα καταγραφή» συμπλήρωσε τα πεδία με * και πάτα «Αποθήκευση». Βλέπεις μόνο τις δικές σου καταγραφές. Μπορείς να τις διορθώσεις ή να τις σβήσεις μέσα σε 7 ημέρες.'],
 ['Το ερωτηματολόγιο (πεδία με *)','Ημερομηνία*. Χρονικό πλαίσιο* (περίοδος ή διάλειμμα). Τάξη*. Μαθητές που εμπλάκηκαν* (από τη λίστα της τάξης ή με προσθήκη). Χώρος* (αίθουσα, αυλή, εστιατόριο, τουαλέτες ή Άλλο). Σύντομη καταγραφή περιστατικού*. Είδος συμπεριφοράς* (μία ή περισσότερες επιλογές, π.χ. λεκτική ή σωματική βία, εκφοβισμός). Βαθμός σοβαρότητας* (ήπια ή σοβαρή). Διαχείριση* (μία ή περισσότερες ενέργειες, π.χ. παρατήρηση, ενημέρωση γονέων, αναφορά στη διεύθυνση). Στο «Άλλο» γράφεις τι ακριβώς.'],
 ['5. Στατιστικά και εξαγωγή','Ο διαχειριστής βλέπει στα «Στατιστικά» σύνολα ανά είδος, χώρο, τάξη, περίοδο, μήνα και μαθητή. Οι «Καταγραφές» εκτυπώνονται ή βγαίνουν σε Excel.'],
 ['6. Προσωπικά δεδομένα','Αποθηκεύονται ονοματεπώνυμο μαθητή και περιγραφή περιστατικού, στη βάση του portal (Cloudflare). Οι κωδικοί αποθηκεύονται μόνο κατακερματισμένοι. Οι καταγραφές σβήνονται αυτόματα μετά από περίπου ένα έτος. Ο διαχειριστής μπορεί να σβήσει όλα τα δεδομένα ενός μαθητή ή ολόκληρου του σχολείου.'],
 ['Πριν τη χρήση','Ενημέρωσε τη διεύθυνση και έλεγξε ότι η χρήση επιτρέπεται από τους κανονισμούς του σχολείου και της Υπηρεσίας. Γράφε μόνο τα απαραίτητα και απόφυγε ευαίσθητες λεπτομέρειες. Μην αφήνεις τη σύνδεση ανοιχτή σε κοινόχρηστο υπολογιστή.']];
const guideHTML=()=>PRC+'<div class="pr"><h1>Καταγραφή συμπεριφορών – οδηγός χρήσης</h1>'+GUIDE.map(g=>'<h2>'+E(g[0])+'</h2><p>'+E(g[1])+'</p>').join('')+'</div>';
const logo="data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#ffe4e6'/><g stroke='#1a1446' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round'><rect x='10' y='9' width='38' height='49' rx='5' fill='#fff'/><rect x='21' y='4' width='16' height='9' rx='3' fill='#facc15'/><path d='M17 24h24M17 31h24M17 38h14' fill='none'/><path d='M44 34l16 28H28z' fill='#fde047' transform='translate(0 -4)'/><path d='M44 42v8' fill='none' stroke-width='3'/></g><circle cx='44' cy='55.5' r='1.8' fill='#1a1446'/></svg>");

tool({id:'symperifores',g:1,icon:'📒',bg:'#fecdd3',img:logo,title:'Καταγραφή συμπεριφορών',desc:'Καταγραφή περιστατικών με κωδικό και στατιστικά.',run(b){
 const SK='beh_conn';const rd=()=>{try{return store.get(SK,null)||JSON.parse(sessionStorage.getItem(SK)||'null')}catch(e){return null}};
 let conn=rd(),data=null,tab='new',err='',busy=false,newKeys=null,showGuide=false;
 let recs=null,range={from:null,to:null},filt={cls:'',level:'',q:''},editId=null,draft=null;
 const root=h('div',{class:'sy'}),body=h('div');root.append(body);b.append(root);
 const api=async(op,o)=>{const r=await fetch('/api/beh/'+op,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)});let j={};try{j=await r.json()}catch(e){}if(!r.ok||j.error)throw new Error(j.error||'Δεν υπάρχει σύνδεση. Δοκίμασε ξανά.');return j};
 const auth=()=>({code:conn.code,key:conn.key});
 const saveConn=rem=>{try{store.set(SK,null);sessionStorage.removeItem(SK)}catch(e){}if(!conn)return;if(rem)store.set(SK,conn);else try{sessionStorage.setItem(SK,JSON.stringify(conn))}catch(e){}};
 const parseCode=s=>{const m=String(s).toUpperCase().replace(/[^A-Z0-9-\s]/g,'').trim().split(/[-\s]+/);return m.length>=2?{code:m[0],key:m.slice(1).join('')}:null};
 const today=()=>ymd(new Date());
 const schoolStart=()=>{const d=new Date(),y=d.getMonth()>=8?d.getFullYear():d.getFullYear()-1;return y+'-09-01'};
 const blank=()=>({day:today(),period:'',cls:'',students:[],place:'',placeOther:'',text:'',kinds:[],kindOther:'',level:'',actions:[],actionOther:'',tn:''});
 draft=blank();
 async function load(){busy=true;err='';paint();try{data=await api('get',auth());conn.role=data.role;saveConn(!!store.get(SK,null))}catch(e){err=e.message;if(/δεν είναι σωστός/.test(err))data=null}busy=false;paint()}
 async function loadRecs(){if(!range.from){range.from=schoolStart();range.to=today()}try{recs=(await api('rec/list',{...auth(),from:range.from,to:range.to})).recs;err=''}catch(e){err=e.message}paint()}
 const logout=()=>{if(confirm('Να γίνει αποσύνδεση από αυτή τη συσκευή;')){conn=null;data=null;recs=null;saveConn();paint()}};
 /* ---------- σύνδεση ---------- */
 function viewLogin(){body.textContent='';
  const code=h('input',{type:'text',placeholder:'π.χ. ABCD-K7M2PQ',style:'width:min(340px,100%)',autocapitalize:'characters'}),rem=h('input',{type:'checkbox'});
  const go=async()=>{const p=parseCode(code.value);if(!p){err='Γράψε τον κωδικό, π.χ. ABCD-K7M2PQ';paint();return}conn={code:p.code,key:p.key};saveConn(rem.checked);tab='new';await load()};
  code.onkeydown=e=>{if(e.key==='Enter')go()};
  const nm=h('input',{type:'text',placeholder:'Όνομα σχολείου',style:'width:min(340px,100%)'}),cons=h('input',{type:'checkbox'});
  body.append(h('div',{class:'sy-card'},h('h3',{},'Σύνδεση με κωδικό'),h('div',{class:'sy-bar'},code,h('button',{type:'button',class:'b on',onclick:go},'Σύνδεση')),h('label',{style:'display:flex;gap:8px;align-items:center;font-size:13.5px'},rem,'Να με θυμάται σε αυτή τη συσκευή (όχι σε κοινόχρηστο υπολογιστή)')),
   h('details',{class:'sy-card'},h('summary',{},'Νέο σχολείο (διαχειριστής)'),h('div',{class:'sy-bar'},nm),h('label',{style:'display:flex;gap:8px;align-items:flex-start;font-size:13.5px'},cons,'Το σχολείο έχει την ευθύνη των στοιχείων που θα καταχωρηθούν.'),h('div',{class:'sy-bar'},h('button',{type:'button',class:'b on',onclick:async()=>{try{const r=await api('school/create',{name:nm.value,consent:cons.checked});conn={code:r.code,key:r.akey,role:'admin'};saveConn(true);newKeys={school:r.code,key:r.akey,title:'Το σχολείο δημιουργήθηκε',what:'Κωδικός διαχειριστή'};tab='settings';await load()}catch(e){err=e.message;paint()}}},'Δημιουργία σχολείου'))),
   h('div',{class:'sy-bar'},h('button',{type:'button',class:'b',onclick:()=>{showGuide=!showGuide;paint()}},'📖 Οδηγός χρήσης')));
  if(showGuide)body.append(viewGuide());
  if(err)body.prepend(h('div',{class:'sy-card',style:'border-color:#b91c1c'},err))}
 function viewGuide(){const c=h('div',{class:'sy-card sy-gd'},h('h3',{},'Οδηγός χρήσης'));GUIDE.forEach(g=>c.append(h('h4',{},g[0]),h('p',{},g[1])));c.append(h('div',{class:'sy-bar'},h('button',{type:'button',class:'b',onclick:()=>printHTML(guideHTML(),false)},'🖨️ Εκτύπωση οδηγού')));return c}
 const head=()=>h('div',{class:'sy-bar'},h('b',{style:'font-size:17px'},data.school),h('span',{class:'sy-role'},ROLE[data.role]+(data.me?': '+data.me.name:'')),h('span',{style:'flex:1'}),h('button',{type:'button',class:'b',onclick:logout},'Αποσύνδεση'));
 /* ---------- στοιχεία φόρμας ---------- */
 const field=(label,req,...k)=>h('div',{},h('label',{class:'sy-f'},label,req?h('i',{},' *'):''),...k);
 const opt=(type,name,label,on,change)=>{const i=h('input',{type,name});i.checked=on;const l=h('label',{class:'sy-o'+(on?' on':'')},i,label);i.onchange=()=>{change(i.checked);if(type==='radio')l.parentNode.querySelectorAll('.sy-o').forEach(x=>x.classList.toggle('on',x.firstChild.checked));else l.classList.toggle('on',i.checked)};return l};
 const group=(name,items,sel,multi,other,onSel,onOther,otherVal)=>{const w=h('div',{class:'sy-opts'}),all=other?items.concat(['Άλλο']):items.slice();
  const oi=h('input',{type:'text',placeholder:'Προσδιόρισε το «Άλλο»',value:otherVal||'',style:'width:min(320px,100%);margin-top:6px',oninput:()=>onOther(oi.value)});
  const showO=()=>{oi.style.display=(multi?sel.includes('Άλλο'):sel==='Άλλο')?'':'none'};
  all.forEach(it=>w.append(opt(multi?'checkbox':'radio',name,it,multi?sel.includes(it):sel===it,c=>{if(multi){const a=sel;if(c&&!a.includes(it))a.push(it);if(!c){const k=a.indexOf(it);if(k>=0)a.splice(k,1)}}else sel=it;onSel(sel);showO()})));
  showO();return h('div',{},w,oi)};
 /* ---------- νέα καταγραφή ---------- */
 function viewForm(){const cfg=data.cfg,d=draft;
  const cur=h('div'),stu=h('div');
  const classes=cfg.groups.flatMap(g=>g.classes);
  const sel=(items,val,on,ph)=>{const s=h('select',{onchange:()=>on(s.value)},h('option',{value:''},ph),items.map(x=>h('option',{value:x,selected:x===val?true:null},x)));return s};
  const roster=()=>{const g=cfg.groups.find(x=>x.classes.includes(d.cls));return g?g.students:[]};
  function drawStu(){stu.textContent='';if(!d.cls){stu.append(h('p',{class:'sy-note'},'Διάλεξε πρώτα την τάξη.'));return}
   const R=roster();const w=h('div',{class:'sy-stu'});
   const q=h('input',{type:'text',placeholder:'🔍 Αναζήτηση μαθητή…',oninput:()=>{const v=q.value.toLowerCase();w.querySelectorAll('label').forEach(l=>{l.style.display=l.textContent.toLowerCase().includes(v)?'':'none'})}});
   R.concat(d.students.filter(s=>!R.includes(s))).forEach(s=>w.append(opt('checkbox','stu',s,d.students.includes(s),c=>{if(c&&!d.students.includes(s))d.students.push(s);if(!c)d.students=d.students.filter(x=>x!==s);cnt.textContent=d.students.length+' επιλεγμένοι'})));
   const cnt=h('span',{class:'sy-note'},d.students.length+' επιλεγμένοι');const ex=h('input',{type:'text',placeholder:'Άλλος μαθητής (ονοματεπώνυμο)',style:'width:min(280px,100%)'});
   stu.append(R.length?q:h('p',{class:'sy-note'},'Δεν υπάρχει λίστα μαθητών για αυτή την τάξη. Ο διαχειριστής τη γράφει στις «Ρυθμίσεις».'),w,h('div',{class:'sy-bar'},ex,h('button',{type:'button',class:'b',onclick:()=>{const v=ex.value.trim();if(v&&!d.students.includes(v)){d.students.push(v);drawStu()}}},'➕ Προσθήκη'),cnt))}
  const ta=h('textarea',{rows:4,style:'width:100%',oninput:()=>{d.text=ta.value}});ta.value=d.text;
  const tsel=data.role==='admin'?field('Εκπαιδευτικός που κατέγραψε',false,h('select',{onchange:e=>{d.tn=e.target.value}},h('option',{value:''},'Διεύθυνση'),data.teachers.map(t=>h('option',{value:t.name,selected:t.name===d.tn?true:null},t.name)))):'';
  const msg=h('div',{style:'color:#b91c1c;font-weight:800;margin:8px 0'});
  const f=h('div',{class:'sy-card'},h('h3',{},editId?'Διόρθωση καταγραφής':'Νέα καταγραφή'),tsel,
   field('Ημερομηνία',true,h('input',{type:'date',value:d.day,onchange:e=>{d.day=e.target.value}})),
   field('Χρονικό πλαίσιο',true,sel(cfg.periods,d.period,v=>{d.period=v},'Διάλεξε…')),
   field('Τάξη',true,sel(classes,d.cls,v=>{d.cls=v;d.students=[];drawStu()},'Διάλεξε…')),
   field('Μαθητές που εμπλάκηκαν',true,stu),
   field('Χώρος',true,group('place',cfg.places,d.place,false,true,v=>{d.place=v},v=>{d.placeOther=v},d.placeOther)),
   field('Σύντομη καταγραφή περιστατικού',true,ta),
   field('Είδος συμπεριφοράς',true,group('kind',cfg.kinds,d.kinds,true,true,()=>{},v=>{d.kindOther=v},d.kindOther)),
   field('Βαθμός σοβαρότητας',true,group('level',cfg.levels,d.level,false,false,v=>{d.level=v},()=>{},'')),
   field('Διαχείριση',true,group('act',cfg.actions,d.actions,true,true,()=>{},v=>{d.actionOther=v},d.actionOther)),msg,
   h('div',{class:'sy-bar'},h('button',{type:'button',class:'b go',onclick:async()=>{msg.textContent='';
     const need=[];if(!d.period)need.push('Χρονικό πλαίσιο');if(!d.cls)need.push('Τάξη');if(!d.students.length)need.push('Μαθητές');if(!d.place)need.push('Χώρος');if(!d.text.trim())need.push('Σύντομη καταγραφή');if(!d.kinds.length)need.push('Είδος συμπεριφοράς');if(!d.level)need.push('Βαθμός σοβαρότητας');if(!d.actions.length)need.push('Διαχείριση');
     if(d.place==='Άλλο'&&!d.placeOther.trim())need.push('Χώρος (Άλλο)');if(need.length){msg.textContent='Λείπουν: '+need.join(', ');return}
     try{const {tn,...rec}=d;await api('rec/save',{...auth(),id:editId||undefined,tn:d.tn,rec});toast('Αποθηκεύτηκε ✔');const keep={day:d.day,period:d.period,cls:d.cls,tn:d.tn};draft=Object.assign(blank(),keep);if(editId){editId=null;recs=null;tab='list';draft=blank()}else recs=null;paint()}catch(e){msg.textContent=e.message}}},editId?'Αποθήκευση αλλαγών':'Αποθήκευση'),editId?h('button',{type:'button',class:'b',onclick:()=>{editId=null;draft=blank();tab='list';paint()}},'Ακύρωση'):''));
  body.append(f);drawStu()}
 /* ---------- λίστα καταγραφών ---------- */
 const periodShort=p=>String(p||'').replace(/\s*Περίοδος Διδασκαλίας/i,'').replace(/\s*περίοδος/i,'');
 const kindsOf=r=>r.kinds.map(k=>k==='Άλλο'?'Άλλο: '+(r.kindOther||''):k);
 const actsOf=r=>r.actions.map(k=>k==='Άλλο'?'Άλλο: '+(r.actionOther||''):k);
 const placeOf=r=>r.place==='Άλλο'?'Άλλο: '+(r.placeOther||''):r.place;
 const serious=r=>r.level===(data.cfg.levels[data.cfg.levels.length-1]);
 function filtered(){const q=filt.q.toLowerCase();return(recs||[]).filter(r=>(!filt.cls||r.cls===filt.cls)&&(!filt.level||r.level===filt.level)&&(!q||(r.students.join(' ')+' '+r.text+' '+r.tn).toLowerCase().includes(q)))}
 function rangeBar(after){const fr=h('input',{type:'date',value:range.from||'',onchange:e=>{range.from=e.target.value}}),to=h('input',{type:'date',value:range.to||'',onchange:e=>{range.to=e.target.value}});
  const pre=(l,fn)=>h('button',{type:'button',class:'b',onclick:()=>{const r=fn();range.from=r[0];range.to=r[1];recs=null;paint()}},l);const dd=new Date(),td=today();
  return h('div',{class:'sy-bar'},'Από',fr,'έως',to,h('button',{type:'button',class:'b on',onclick:()=>{recs=null;paint()}},'Εμφάνιση'),pre('Αυτός ο μήνας',()=>[ymd(new Date(dd.getFullYear(),dd.getMonth(),1)),td]),pre('Φέτος (από Σεπτέμβριο)',()=>[schoolStart(),td]))}
 const canEdit=r=>data.role==='admin'||(r.tid===data.me.tid&&Date.now()/1000-r.ts<7*86400);
 function viewList(){body.append(rangeBar());if(!recs){loadRecs();body.append(h('p',{class:'sy-note'},'Φόρτωση…'));return}
  const L=filtered(),cl=data.cfg.groups.flatMap(g=>g.classes);
  const cs=h('select',{onchange:e=>{filt.cls=e.target.value;paint()}},h('option',{value:''},'Όλες οι τάξεις'),cl.map(x=>h('option',{value:x,selected:x===filt.cls?true:null},x))),
   ls=h('select',{onchange:e=>{filt.level=e.target.value;paint()}},h('option',{value:''},'Κάθε σοβαρότητα'),data.cfg.levels.map(x=>h('option',{value:x,selected:x===filt.level?true:null},x))),
   q=h('input',{type:'text',placeholder:'🔍 Μαθητής ή κείμενο…',value:filt.q,onchange:e=>{filt.q=e.target.value;paint()}});
  body.append(h('div',{class:'sy-bar'},cs,ls,q,h('b',{},L.length+' καταγραφές'),h('span',{style:'flex:1'}),h('button',{type:'button',class:'b',onclick:()=>printList(L)},'🖨️ Εκτύπωση'),h('button',{type:'button',class:'b',onclick:()=>excelList(L)},'📊 Excel')));
  if(!L.length){body.append(h('p',{},'Δεν υπάρχουν καταγραφές.'));return}
  const tb=h('table',{class:'sy-t'},h('tr',{},['Ημ/νία','Περίοδος','Τάξη','Μαθητές','Χώρος','Περιστατικό','Είδος','Σοβαρότητα','Διαχείριση','Εκπαιδευτικός',''].map(x=>h('th',{},x))));
  L.forEach(r=>tb.append(h('tr',{},h('td',{},fmt(r.day)),h('td',{},periodShort(r.period)),h('td',{},r.cls),h('td',{},r.students.join(', ')),h('td',{},placeOf(r)),h('td',{style:'min-width:200px;white-space:pre-wrap'},r.text),h('td',{},kindsOf(r).join(', ')),h('td',{},h('span',{class:'sy-lv'+(serious(r)?' hi':'')},r.level)),h('td',{},actsOf(r).join(', ')),h('td',{},r.tn),
   h('td',{style:'white-space:nowrap'},canEdit(r)?[h('button',{type:'button',class:'b',title:'Διόρθωση',onclick:()=>{editId=r.id;const {id,tid,tn,ts,...rest}=r;draft=Object.assign(blank(),JSON.parse(JSON.stringify(rest)),{tn:r.tn});tab='new';paint()}},'✏️'),' ',h('button',{type:'button',class:'b red',title:'Διαγραφή',onclick:async()=>{if(!confirm('Να διαγραφεί η καταγραφή;'))return;try{await api('rec/delete',{...auth(),id:r.id});recs=recs.filter(x=>x.id!==r.id);paint()}catch(e){alert(e.message)}}},'🗑️')]:''))));
  body.append(h('div',{class:'sy-sc'},tb))}
 const rowsOf=L=>L.map(r=>[fmt(r.day),r.period,r.cls,r.students.join(', '),placeOf(r),r.text,kindsOf(r).join(', '),r.level,actsOf(r).join(', '),r.tn]);
 const HD=['Ημερομηνία','Χρονικό πλαίσιο','Τάξη','Μαθητές','Χώρος','Περιστατικό','Είδος','Σοβαρότητα','Διαχείριση','Εκπαιδευτικός'];
 function printList(L){printHTML(PRC+'<div class="pr"><h1>Καταγραφή συμπεριφορών · '+E(data.school)+'</h1><p>'+fmt(range.from)+' – '+fmt(range.to)+' · '+L.length+' καταγραφές · Εμπιστευτικό</p><table><tr>'+HD.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rowsOf(L).map(r=>'<tr>'+r.map(c=>'<td>'+E(c)+'</td>').join('')+'</tr>').join('')+'</table></div>',true)}
 async function excelList(L,extra){try{await loadLib('/ek/vendor/pk/xlsx.full.min.js','XLSX');const ws=XLSX.utils.aoa_to_sheet([HD].concat(rowsOf(L)));ws['!cols']=[{wch:12},{wch:28},{wch:8},{wch:30},{wch:18},{wch:60},{wch:30},{wch:12},{wch:40},{wch:22}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Καταγραφές');if(extra)extra(wb);dl(new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})]),'Καταγραφή συμπεριφορών.xlsx')}catch(e){alert('Δεν δημιουργήθηκε το Excel.')}}
 /* ---------- στατιστικά ---------- */
 function tally(L,fn){const m={};L.forEach(r=>{[].concat(fn(r)).forEach(k=>{if(k!=null&&k!=='')m[k]=(m[k]||0)+1})});return Object.entries(m).sort((a,c)=>c[1]-a[1])}
 function bars(title,arr,total){const w=h('div',{class:'sy-card'},h('h3',{},title));if(!arr.length)w.append(h('p',{class:'sy-note'},'—'));const mx=Math.max(1,...arr.map(x=>x[1]));arr.slice(0,12).forEach(([k,n])=>w.append(h('div',{class:'sy-br'},h('span',{},k),h('div',{class:'tr'},h('div',{class:'fl',style:'width:'+(n/mx*100)+'%'})),h('b',{},n+(total?' ('+Math.round(n/total*100)+'%)':'')))));return w}
 function viewStats(){body.append(rangeBar());if(!recs){loadRecs();body.append(h('p',{class:'sy-note'},'Φόρτωση…'));return}
  const L=recs,n=L.length;if(!n){body.append(h('p',{},'Δεν υπάρχουν καταγραφές στο διάστημα.'));return}
  const stu=tally(L,r=>r.students),sr=L.filter(serious).length,MO=['Ιαν','Φεβ','Μαρ','Απρ','Μάι','Ιούν','Ιούλ','Αύγ','Σεπ','Οκτ','Νοέ','Δεκ'];
  const mon=tally(L,r=>r.day.slice(0,7)).sort((a,c)=>a[0].localeCompare(c[0])).map(([k,v])=>[MO[+k.slice(5)-1]+' '+k.slice(2,4),v]);
  const S={kind:tally(L,kindsOf),place:tally(L,placeOf),level:tally(L,r=>r.level),act:tally(L,actsOf),cls:tally(L,r=>r.cls),per:tally(L,r=>periodShort(r.period)),tch:tally(L,r=>r.tn)};
  body.append(h('div',{class:'sy-kpi'},h('div',{},'Καταγραφές: ',h('span',{class:'sy-big'},String(n))),h('div',{},data.cfg.levels[data.cfg.levels.length-1]+': ',h('span',{class:'sy-big'},String(sr))),h('div',{},'Μαθητές που εμπλάκηκαν: ',h('span',{class:'sy-big'},String(stu.length)))),
   bars('Είδος συμπεριφοράς',S.kind,n),bars('Χώρος',S.place,n),bars('Βαθμός σοβαρότητας',S.level,n),bars('Διαχείριση',S.act,n),bars('Τάξη',S.cls,n),bars('Χρονικό πλαίσιο',S.per,n),bars('Ανά μήνα',mon,0),bars('Ανά εκπαιδευτικό',S.tch,n));
  const top=h('div',{class:'sy-card'},h('h3',{},'Μαθητές με τα περισσότερα περιστατικά'),h('p',{class:'sy-note'},'Πάτα το όνομα για να δεις τις καταγραφές του.'));
  stu.slice(0,15).forEach(([k,v])=>top.append(h('div',{class:'sy-bar',style:'margin:2px 0'},h('button',{type:'button',class:'b',onclick:()=>{filt={cls:'',level:'',q:k};tab='list';paint()}},k),h('b',{},String(v)))));body.append(top);
  const sum=()=>{const a=[['Σύνοψη · '+data.school],[fmt(range.from)+' – '+fmt(range.to)],[],['Καταγραφές',n],[]];[['Είδος',S.kind],['Χώρος',S.place],['Σοβαρότητα',S.level],['Διαχείριση',S.act],['Τάξη',S.cls],['Περίοδος',S.per],['Εκπαιδευτικός',S.tch],['Μαθητής',stu]].forEach(([t,x])=>{a.push([t,'Πλήθος']);x.forEach(e=>a.push(e));a.push([])});return a};
  body.append(h('div',{class:'sy-bar'},h('button',{type:'button',class:'b',onclick:()=>excelList(L,wb=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(sum()),'Σύνοψη'))},'📊 Excel (καταγραφές και σύνοψη)'),h('button',{type:'button',class:'b',onclick:()=>printHTML(PRC+'<div class="pr"><h1>Στατιστικά συμπεριφοράς · '+E(data.school)+'</h1><p>'+fmt(range.from)+' – '+fmt(range.to)+' · Εμπιστευτικό</p>'+[['Είδος συμπεριφοράς',S.kind],['Χώρος',S.place],['Σοβαρότητα',S.level],['Διαχείριση',S.act],['Τάξη',S.cls],['Χρονικό πλαίσιο',S.per],['Εκπαιδευτικός',S.tch]].map(([t,x])=>'<h2>'+t+'</h2><table>'+x.map(e=>'<tr><td>'+E(e[0])+'</td><td style="width:60px">'+e[1]+'</td></tr>').join('')+'</table>').join('')+'</div>',false)},'🖨️ Εκτύπωση')))}
 /* ---------- ρυθμίσεις ---------- */
 let cfgDraft=null;
 function viewSettings(){const c=cfgDraft||(cfgDraft=JSON.parse(JSON.stringify(data.cfg)));
  if(newKeys)body.append(keyBox());
  const L=(label,k)=>{const t=h('textarea',{rows:Math.min(12,c[k].length+1),style:'width:100%',oninput:()=>{c[k]=t.value.split('\n').map(x=>x.trim()).filter(Boolean)}});t.value=c[k].join('\n');return h('div',{},h('label',{class:'sy-f'},label),t)};
  const gw=h('div');
  const drawG=()=>{gw.textContent='';c.groups.forEach((g,i)=>{const nm=h('input',{type:'text',value:g.n,style:'width:140px',oninput:()=>{g.n=nm.value}}),cl=h('input',{type:'text',value:g.classes.join(', '),style:'width:min(300px,100%)',oninput:()=>{g.classes=cl.value.split(',').map(x=>x.trim()).filter(Boolean)}}),st=h('textarea',{rows:8,style:'width:100%',placeholder:'Ένα ονοματεπώνυμο σε κάθε γραμμή',oninput:()=>{g.students=st.value.split('\n').map(x=>x.trim()).filter(Boolean)}});st.value=g.students.join('\n');
    gw.append(h('div',{class:'sy-card'},h('div',{class:'sy-bar'},h('b',{},'Ομάδα:'),nm,h('b',{},'Τάξεις:'),cl,h('span',{style:'flex:1'}),h('button',{type:'button',class:'b red',onclick:()=>{if(c.groups.length<2){alert('Χρειάζεται τουλάχιστον μία ομάδα.');return}if(confirm('Να αφαιρεθεί η ομάδα «'+g.n+'»;')){c.groups.splice(i,1);drawG()}}},'🗑️')),h('b',{},'Μαθητές της ομάδας ('+g.students.length+')'),st))});
   gw.append(h('button',{type:'button',class:'b',onclick:()=>{c.groups.push({n:'Νέα ομάδα',classes:[],students:[]});drawG()}},'➕ Νέα ομάδα τάξεων'))};drawG();
  body.append(h('p',{class:'sy-note'},'Κάθε ομάδα έχει τις τάξεις της (χωρισμένες με κόμμα) και τη λίστα μαθητών της. Όταν ο εκπαιδευτικός διαλέξει τάξη, βλέπει τους μαθητές της ομάδας της.'),gw,
   h('div',{class:'sy-card'},h('h3',{},'Λίστες επιλογών'),h('p',{class:'sy-note'},'Μία επιλογή σε κάθε γραμμή. Το «Άλλο» προστίθεται πάντα μόνο του.'),L('Χρονικά πλαίσια','periods'),L('Χώροι','places'),L('Είδη συμπεριφοράς','kinds'),L('Βαθμός σοβαρότητας (η τελευταία θεωρείται η σοβαρή)','levels'),L('Διαχείριση','actions')),
   h('div',{class:'sy-bar'},h('button',{type:'button',class:'b go',onclick:async()=>{try{const r=await api('cfg/save',{...auth(),cfg:c});data.cfg=r.cfg;cfgDraft=null;toast('Οι ρυθμίσεις αποθηκεύτηκαν ✔');paint()}catch(e){alert(e.message)}}},'Αποθήκευση ρυθμίσεων')))}
 /* ---------- εκπαιδευτικοί και κωδικοί ---------- */
 const keyBox=()=>{const n=newKeys;return h('div',{class:'sy-card',style:'border-color:#a16207;background:#fffbeb;color:#1a1446'},h('h3',{},n.title),h('p',{},n.what+(n.name?' για «'+n.name+'»':'')+': '),h('div',{style:'margin:6px 0'},h('span',{class:'sy-key'},n.school+'-'+n.key)),h('p',{class:'sy-note',style:'color:#475569'},'Σημείωσέ τον τώρα. Δεν εμφανίζεται ξανά.'),h('div',{class:'sy-bar'},h('button',{type:'button',class:'b on',onclick:()=>{newKeys=null;paint()}},'✔ Τον σημείωσα')))};
 function viewTeachers(){if(newKeys)body.append(keyBox());
  const nm=h('input',{type:'text',placeholder:'Ονοματεπώνυμο εκπαιδευτικού',style:'width:min(300px,100%)'});
  body.append(h('div',{class:'sy-card'},h('h3',{},'➕ Νέος εκπαιδευτικός'),h('div',{class:'sy-bar'},nm,h('button',{type:'button',class:'b on',onclick:async()=>{try{const r=await api('teacher/save',{...auth(),name:nm.value});newKeys={school:conn.code,key:r.tkey,title:'Νέος εκπαιδευτικός',what:'Κωδικός',name:nm.value.trim()};await load()}catch(e){alert(e.message)}}},'Δημιουργία κωδικού')),h('p',{class:'sy-note'},'Κάθε εκπαιδευτικός βλέπει και γράφει μόνο τις δικές του καταγραφές.')));
  data.teachers.forEach(t=>body.append(h('div',{class:'sy-card'},h('div',{class:'sy-bar'},h('b',{style:'font-size:16px'},t.name),h('span',{style:'flex:1'}),
   h('button',{type:'button',class:'b',onclick:async()=>{const n=prompt('Νέο όνομα:',t.name);if(!n||!n.trim())return;try{await api('teacher/save',{...auth(),tid:t.tid,name:n});await load()}catch(e){alert(e.message)}}},'✏️ Όνομα'),
   h('button',{type:'button',class:'b',onclick:async()=>{if(!confirm('Νέος κωδικός για «'+t.name+'»; Ο παλιός θα πάψει να δουλεύει.'))return;try{const r=await api('teacher/rekey',{...auth(),tid:t.tid});newKeys={school:conn.code,key:r.tkey,title:'Νέος κωδικός',what:'Κωδικός',name:t.name};paint()}catch(e){alert(e.message)}}},'🔑 Νέος κωδικός'),
   h('button',{type:'button',class:'b red',onclick:async()=>{if(!confirm('Να διαγραφεί ο εκπαιδευτικός «'+t.name+'»; Οι καταγραφές του μένουν.'))return;try{await api('teacher/delete',{...auth(),tid:t.tid});await load()}catch(e){alert(e.message)}}},'🗑️')))));
  const stn=h('input',{type:'text',placeholder:'Ονοματεπώνυμο μαθητή',style:'width:min(280px,100%)'});
  body.append(h('div',{class:'sy-card'},h('h3',{},'Ασφάλεια και δεδομένα'),h('p',{class:'sy-note'},'Κωδικός σχολείου: ',h('b',{},conn.code)),
   h('div',{class:'sy-bar'},stn,h('button',{type:'button',class:'b red',onclick:async()=>{const s=stn.value.trim();if(!s)return;if(!confirm('Θα σβηστούν ΟΛΕΣ οι καταγραφές όπου υπάρχει ο/η «'+s+'». Δεν αναιρείται.'))return;try{const r=await api('rec/erase',{...auth(),student:s});recs=null;toast('Διαγράφηκαν '+r.deleted+' καταγραφές');stn.value=''}catch(e){alert(e.message)}}},'🗑️ Διαγραφή δεδομένων μαθητή')),
   h('div',{class:'sy-bar'},h('button',{type:'button',class:'b',onclick:async()=>{if(!confirm('Νέος κωδικός διαχειριστή; Ο παλιός θα πάψει να δουλεύει.'))return;try{const r=await api('school/rekey',{...auth()});conn.key=r.key;saveConn(!!store.get(SK,null));newKeys={school:conn.code,key:r.key,title:'Νέος κωδικός διαχειριστή',what:'Κωδικός διαχειριστή'};paint()}catch(e){alert(e.message)}}},'🔑 Νέος κωδικός διαχειριστή'),
   h('button',{type:'button',class:'b red',onclick:async()=>{const t=prompt('Θα διαγραφούν το σχολείο, οι εκπαιδευτικοί και ΟΛΕΣ οι καταγραφές. Δεν αναιρείται.\nΓια επιβεβαίωση γράψε: ΔΙΑΓΡΑΦΗ');if(t!=='ΔΙΑΓΡΑΦΗ')return;try{await api('school/delete',{...auth(),confirm:t});conn=null;data=null;saveConn();paint()}catch(e){alert(e.message)}}},'🗑️ Διαγραφή σχολείου'))))}
 /* ---------- κύρια οθόνη ---------- */
 function paint(){body.textContent='';
  if(!conn||!data){viewLogin();return}
  body.append(head());
  const T=[['new','➕ Νέα καταγραφή'],['list','📋 Καταγραφές']];if(data.role==='admin')T.push(['stats','📈 Στατιστικά'],['settings','⚙️ Ρυθμίσεις'],['teachers','👩‍🏫 Εκπαιδευτικοί']);T.push(['guide','📖 Οδηγός']);
  body.append(h('div',{class:'sy-tabs'},...T.map(([k,l])=>h('button',{type:'button',class:'b'+(tab===k?' on':''),onclick:()=>{if(tab==='new'&&k!=='new'&&editId){editId=null;draft=blank()}tab=k;paint()}},l))));
  if(err)body.append(h('div',{class:'sy-card',style:'border-color:#b91c1c'},err));
  if(newKeys&&tab!=='settings'&&tab!=='teachers'){newKeys=null}
  if(tab==='new')viewForm();else if(tab==='list')viewList();else if(tab==='stats'&&data.role==='admin')viewStats();else if(tab==='settings'&&data.role==='admin')viewSettings();else if(tab==='teachers'&&data.role==='admin')viewTeachers();else if(tab==='guide')body.append(viewGuide());
  if(busy)body.append(h('p',{class:'sy-note'},'Φόρτωση…'))}
 if(conn)load();else paint()}});
{const o=TOOLS.pop(),i=TOOLS.findIndex(x=>x.id==='apousiologio');TOOLS.splice(i<0?TOOLS.length:i+1,0,o)}
})();
