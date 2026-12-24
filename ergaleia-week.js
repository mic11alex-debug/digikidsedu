/* Εβδομαδιαίο ωρολόγιο πρόγραμμα: για Δημοτικό, Νηπιαγωγείο, ΕΟΣ και ΠΟΣ. Εκτύπωση και κατέβασμα σε Word (.docx). */
(function(){
const st=document.createElement('style');st.textContent=`
.wk-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.wk-tabs button,.wk-bar button{font:800 14px "Anek Greek",system-ui;background:var(--card);color:var(--tx);border:3px solid var(--line);border-radius:12px;padding:4px 12px;cursor:pointer;min-height:38px}
.wk-tabs button.on,.wk-bar button.on{background:var(--sun);color:#1a1446;box-shadow:0 3px 0 var(--line)}
.wk-head{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}
.wk-head label{font:700 13px "Anek Greek",system-ui;color:var(--tx);display:flex;flex-direction:column;gap:2px;flex:1;min-width:140px}
.wk-head input,.wk-edt{font:700 14px "Anek Greek",system-ui;border:3px solid var(--line);border-radius:10px;padding:4px 8px;background:var(--card);color:var(--tx);min-width:0}
.wk-bar{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.wk-wrap{overflow:auto;border:4px solid var(--line);border-radius:14px;background:#fff}
table.wk{border-collapse:collapse;width:100%;min-width:640px;color:#1a1446;font:700 14px "Anek Greek",system-ui}
table.wk th,table.wk td{border:2px solid #cbd5e1;padding:0;text-align:center;height:46px}
table.wk th{background:#1a1446;color:#fff;height:40px;font-size:15px}
table.wk th.today{background:#7b4dff;box-shadow:inset 0 -4px 0 #ffd23f}
table.wk td.tm{background:#f1f5f9;font-size:12.5px;width:118px;padding:2px 4px;line-height:1.25}
table.wk td.tm b{display:block;font-size:13px}
table.wk tr.brk td{background:#e5e7eb;height:28px;font-size:12.5px;color:#475569}
table.wk tr.now td.tm{background:#ffd23f}
table.wk td.wed{background:#f3f4f6;color:#94a3b8;font-size:11.5px}
table.wk td input{width:100%;height:100%;min-height:44px;border:0;background:transparent;text-align:center;font:700 14px "Anek Greek",system-ui;color:#1a1446;padding:2px 4px;outline:none}
table.wk td input:focus{box-shadow:inset 0 0 0 3px #7b4dff}
table.wk td.ed input{font-size:12.5px}
@media(max-width:620px){table.wk td.tm{width:70px;font-size:11px}}
`;document.head.appendChild(st);

const DAYS=['Δευτέρα','Τρίτη','Τετάρτη','Πέμπτη','Παρασκευή'];
const SUBJ_MAIN=['Ελληνικά','Μαθηματικά','Ιστορία','Θρησκευτικά','Γεωγραφία/Σχολικός Κήπος','Φυσικές Επιστήμες και Τεχνολογία','Φυσικές Επιστήμες','Τέχνη','Μουσική','Φυσική Αγωγή','Αγγλικά','Σχεδιασμός και Τεχνολογία-Ψηφιακές Τεχνολογίες / Αγωγή Υγείας-Οικιακή Οικονομία','Αγωγή Ζωής (Αγωγή Υγείας / Εκπαίδευση για την Αειφόρο Ανάπτυξη)','Εκπαίδευση για την Αειφόρο Ανάπτυξη','Ενισχυτική διδασκαλία'];
const SUBJ_INT=['Εικαστική Αγωγή','Θεατρική Αγωγή','Εκμάθηση Μουσικού Οργάνου','Διεύθυνση Χορωδίας','Ρομποτική','Γενικές Αθλοπαιδιές','Αντισφαίριση','Σκάκι','Ρυθμική Γυμναστική','Καράτε','Τάε Κβο Ντο','Μπαλέτο','Παραδοσιακός Χορός'];
const SUBJ_REG=SUBJ_MAIN.filter(x=>x!=='Ενισχυτική διδασκαλία');
const suggest=k=>k==='dim'||k==='nip'?SUBJ_REG:k==='free'?SUBJ:[...SUBJ_MAIN,...SUBJ_INT,'Ελεύθερη μελέτη','Δραστηριότητες'];
const SUBJ=[...SUBJ_MAIN,...SUBJ_INT,'Πληροφορική','Ελεύθερη μελέτη','Δραστηριότητες','Γαλλικά','Τεχνολογία','Κοινωνική Αγωγή','Αυτόνομη μάθηση'];
const mm=x=>{const[a,c]=String(x).split(':').map(Number);return(a||0)*60+(c||0)};
const R=(a,z,t,brk)=>({a,z,t:t||'',brk:!!brk});
const P=(a,z,n)=>R(a,z,n+'η περίοδος');const B=(a,z,t)=>R(a,z,t||'Διάλειμμα',1);
const DIM=()=>[P('07:45','08:25',1),P('08:25','09:05',2),B('09:05','09:25'),P('09:25','10:05',3),P('10:05','10:45',4),B('10:45','10:55'),P('10:55','11:35',5),P('11:35','12:15',6),B('12:15','12:25'),P('12:25','13:05',7)];
const EOS=()=>DIM().concat([B('13:05','13:45','Σίτιση'),P('13:45','14:25',8),P('14:25','15:05',9),B('15:05','15:20'),P('15:20','16:00',10)]);
const TYPES={dim:{n:'Δημοτικό (έως 13:05)',rows:DIM},nip:{n:'Νηπιαγωγείο (έως 13:05)',rows:DIM,nip:1},eos:{n:'ΕΟΣ (έως 16:00)',rows:EOS,wed:1},eos15:{n:'ΕΟΣ (έως 15:05)',rows:()=>EOS().slice(0,13),wed:1},pos:{n:'ΠΟΣ (13:05–16:00)',rows:()=>EOS().slice(10)},free:{n:'Δικό μου (κενό)',rows:DIM}};
let uid=1;
const withId=rs=>rs.map(r=>Object.assign({id:'r'+(uid++)+Math.random().toString(36).slice(2,5)},r));
const hue=t=>{let x=0;for(const ch of t)x=(x*31+ch.charCodeAt(0))>>>0;return x%360};
const norm=t=>t.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const bg=t=>t&&t.trim()?'hsl('+hue(norm(t))+',80%,86%)':'';
const bgHex=t=>{if(!t||!t.trim())return '';const h=hue(norm(t)),s=.8,l=.86,a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12,c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return Math.round(255*c).toString(16).padStart(2,'0')};return(f(0)+f(8)+f(4)).toUpperCase()};
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

tool({id:'evdomada',g:0,icon:'📅',bg:'#fbcfe8',img:"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#fce7f3'/><rect x='6' y='9' width='52' height='46' rx='6' fill='#fff' stroke='#1a1446' stroke-width='3'/><rect x='6' y='9' width='52' height='10' rx='5' fill='#1a1446'/><g stroke='#1a1446' stroke-width='1.6'><path d='M6 31h52M6 43h52M19 19v36M32 19v36M45 19v36' fill='none'/></g><g stroke='#1a1446' stroke-width='1.4'><rect x='20' y='20' width='11' height='10' fill='#fde68a'/><rect x='33' y='20' width='11' height='10' fill='#a7f3d0'/><rect x='46' y='20' width='11' height='10' fill='#bfdbfe'/><rect x='7' y='32' width='11' height='10' fill='#fbcfe8'/><rect x='33' y='32' width='11' height='10' fill='#fde68a'/><rect x='20' y='44' width='11' height='10' fill='#bfdbfe'/><rect x='46' y='44' width='11' height='10' fill='#a7f3d0'/></g></svg>"),title:'Πρόγραμμα εβδομάδας',desc:'Ωρολόγιο πρόγραμμα εβδομάδας για Δημοτικό, Νηπιαγωγείο, ΕΟΣ και ΠΟΣ. Εκτύπωση και κατέβασμα σε Word.',run(b){
 let S=store.get('week2',null);
 if(!S)S={type:'dim',rows:{},cells:{},head:{school:'',cls:'',teacher:'',year:''},wed:true};
 const rowsOf=k=>{if(k==='free'&&S.rows[k]&&S.rows[k].length===5&&S.rows[k][0].a==='08:00'&&S.rows[k][4].z==='11:00'&&S.rows[k][2].brk)delete S.rows[k];if(!S.rows[k])S.rows[k]=withId(TYPES[k].rows());return S.rows[k]};
 const cellsOf=k=>S.cells[k]||(S.cells[k]={});
 const save=()=>store.set('week2',S);
 let edit=false;
 const box=h('div'),tabs=h('div',{class:'wk-tabs'}),wrap=h('div',{class:'wk-wrap'}),dl=h('datalist',{id:'wkSubj'});
 const hin=(k,l,ph)=>h('label',{},l,h('input',{type:'text',value:S.head[k]||'',placeholder:ph,oninput:e=>{S.head[k]=e.target.value;save()}}));
 const head=h('div',{class:'wk-head'},hin('school','Σχολείο','π.χ. Δημοτικό Σχολείο …'),hin('cls','Τάξη','π.χ. Δ΄ 1'),hin('teacher','Εκπαιδευτικός','Όνομα'),hin('year','Σχολική χρονιά','2026-2027'));
 const isWed=(r,k)=>TYPES[k].wed&&S.wed&&mm(r.a)>=13*60+5;
 const wedLab=(r,k)=>{const f=rowsOf(k).find(x=>!x.brk&&mm(x.a)>=13*60+5);return f&&f.id===r.id?'Συνεδρία προσωπικού':''};
 const todayIdx=()=>{const d=new Date().getDay();return d>=1&&d<=5?d-1:-1};
 function paint(){tabs.textContent='';dl.textContent='';suggest(S.type).forEach(x=>dl.append(h('option',{value:x})));Object.keys(TYPES).forEach(k=>tabs.append(h('button',{type:'button',class:S.type===k?'on':'',onclick:()=>{S.type=k;save();paint()}},TYPES[k].n)));
  const k=S.type,rows=rowsOf(k),cells=cellsOf(k),now=new Date(),nm=now.getHours()*60+now.getMinutes(),ti=todayIdx();
  const t=h('table',{class:'wk'});
  t.append(h('tr',{},h('th',{style:'width:118px'},edit?'Ώρες':'Ώρα'),...DAYS.map((d,i)=>h('th',{class:i===ti?'today':''},d))));
  rows.forEach((r,ri)=>{
   const cur=ti>=0&&nm>=mm(r.a)&&nm<mm(r.z);
   const tmCell=edit?h('td',{class:'tm'},h('input',{class:'wk-edt',style:'width:70px;display:block;margin:1px auto',value:r.a,oninput:e=>{r.a=e.target.value;save()}}),h('input',{class:'wk-edt',style:'width:70px;display:block;margin:1px auto',value:r.z,oninput:e=>{r.z=e.target.value;save()}})):h('td',{class:'tm'},h('b',{},r.a+' – '+r.z));
   if(r.brk){const lab=edit?h('input',{class:'wk-edt',style:'width:160px',value:r.t,oninput:e=>{r.t=e.target.value;save()}}):r.t;
    const tr=h('tr',{class:'brk'+(cur?' now':'')},tmCell,h('td',{colspan:5},lab,edit?rowBtns(rows,ri):''));t.append(tr);return}
   const tr=h('tr',{class:cur?'now':''},tmCell);
   DAYS.forEach((d,di)=>{const key=r.id+'_'+di;
    if(di===2&&isWed(r,k)){tr.append(h('td',{class:'wed'},wedLab(r,k)));return}
    const inp=h('input',{type:'text',value:cells[key]||'',list:'wkSubj','aria-label':d+' '+r.a,oninput:e=>{cells[key]=e.target.value;td.style.background=bg(e.target.value);save()}});
    const td=h('td',{style:'background:'+bg(cells[key]||'')},inp);tr.append(td)});
   if(edit)tr.lastChild.append(rowBtns(rows,ri));
   t.append(tr)});
  wrap.textContent='';wrap.append(t);
  const wedBox=TYPES[k].wed?h('label',{style:'font:700 14px "Anek Greek",system-ui;color:var(--tx);display:flex;gap:6px;align-items:center'},h('input',{type:'checkbox',checked:S.wed?'':null,onchange:e=>{S.wed=e.target.checked;save();paint()}}),'Την Τετάρτη οι μαθητές φεύγουν στις 13:05'):'';
  bar.textContent='';bar.append(h('button',{type:'button',class:edit?'on':'',onclick:()=>{edit=!edit;paint()}},edit?'✔ Τέλος επεξεργασίας ωρών':'✏️ Αλλαγή ωρών'),
   edit?h('button',{type:'button',onclick:()=>{const l=rows[rows.length-1];rows.push(Object.assign({id:'r'+(uid++)+Math.random().toString(36).slice(2,5)},R(l?l.z:'08:00',l?l.z:'08:40','Νέα περίοδος')));save();paint()}},'➕ Νέα περίοδος'):'',
   edit?h('button',{type:'button',onclick:()=>{const l=rows[rows.length-1];rows.push(Object.assign({id:'r'+(uid++)+Math.random().toString(36).slice(2,5)},B(l?l.z:'09:00',l?l.z:'09:15','Διάλειμμα')));save();paint()}},'➕ Νέο διάλειμμα'):'',
   edit?h('button',{type:'button',onclick:()=>{if(confirm('Επαναφορά των ωρών του «'+TYPES[k].n+'» στις αρχικές;')){S.rows[k]=withId(TYPES[k].rows());save();paint()}}},'↺ Αρχικές ώρες'):'',
   h('button',{type:'button',onclick:()=>{if(confirm('Να σβηστούν όλα τα μαθήματα από τον πίνακα;')){S.cells[k]={};save();paint()}}},'🧹 Καθαρισμός μαθημάτων'),
   h('button',{type:'button',onclick:()=>printHTML(printable(),true)},'🖨️ Εκτύπωση'),
   h('button',{type:'button',class:'on',onclick:toWord,title:'Κατεβάζει το πρόγραμμα ως αρχείο Word (.docx)'},'📄 Κατέβασμα σε Word'),wedBox)}
 const rowBtns=(rows,i)=>h('span',{style:'display:inline-flex;gap:2px;margin-left:4px'},h('button',{type:'button',title:'Πάνω',style:'border:2px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer',onclick:()=>{if(i>0){[rows[i-1],rows[i]]=[rows[i],rows[i-1]];save();paint()}}},'↑'),h('button',{type:'button',title:'Σβήσιμο γραμμής',style:'border:2px solid #cbd5e1;border-radius:6px;background:#fff;cursor:pointer',onclick:()=>{rows.splice(i,1);save();paint()}},'✕'));
 const bar=h('div',{class:'wk-bar'});
 /* ---- εκτύπωση ---- */
 const titleLine=()=>{const k=S.type,x=[S.head.school,S.head.cls&&('Τάξη '+S.head.cls),S.head.teacher&&('Εκπαιδευτικός: '+S.head.teacher),S.head.year&&('Σχολική χρονιά '+S.head.year)].filter(Boolean).join(' · ');return x};
 const data=()=>{const k=S.type,rows=rowsOf(k),cells=cellsOf(k);return rows.map(r=>({r,brk:r.brk,cols:DAYS.map((d,di)=>r.brk?null:isWed(r,k)&&di===2?{wed:1,lab:wedLab(r,k)}:{t:cells[r.id+'_'+di]||''})}))};
 const printable=()=>{let t='<style>.pr{font-family:Arial,sans-serif;color:#000}.pr h1{font-size:22px;margin:0 0 4px}.pr p{margin:0 0 10px;font-size:13px}.pr table{border-collapse:collapse;width:100%}.pr th,.pr td{border:1.5px solid #555;padding:6px 4px;text-align:center;font-size:13px}.pr th{background:#1a1446;color:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.pr td{-webkit-print-color-adjust:exact;print-color-adjust:exact}.pr .b td{background:#e5e7eb;font-size:11px}.pr .tm{background:#f1f5f9;font-size:11.5px;white-space:nowrap}</style><div class="pr"><h1>Εβδομαδιαίο ωρολόγιο πρόγραμμα · '+esc(TYPES[S.type].n)+'</h1><p>'+esc(titleLine())+'</p><table><tr><th>Ώρα</th>'+DAYS.map(d=>'<th>'+d+'</th>').join('')+'</tr>';
  data().forEach(({r,brk,cols})=>{if(brk)t+='<tr class="b"><td class="tm">'+r.a+'–'+r.z+'</td><td colspan="5">'+esc(r.t)+'</td></tr>';else t+='<tr><td class="tm">'+r.a+'–'+r.z+'</td>'+cols.map(c=>c.wed?'<td style="background:#f3f4f6;color:#555;font-size:11px">'+esc(c.lab)+'</td>':'<td'+(c.t.trim()?' style="background:hsl('+hue(norm(c.t))+',80%,86%)"':'')+'>'+esc(c.t)+'</td>').join('')+'</tr>'});
  return t+'</table></div>'};
 /* ---- Word (.docx) ---- */
 const loadZip=()=>window.JSZip?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='/ek/vendor/pk/jszip.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
 const run=(t,o={})=>'<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>'+(o.b?'<w:b/>':'')+(o.c?'<w:color w:val="'+o.c+'"/>':'')+'<w:sz w:val="'+(o.sz||22)+'"/></w:rPr><w:t xml:space="preserve">'+esc(t)+'</w:t></w:r>';
 const para=(t,o={})=>'<w:p><w:pPr><w:spacing w:before="'+(o.sb||0)+'" w:after="'+(o.sa||0)+'"/><w:jc w:val="'+(o.al||'left')+'"/></w:pPr>'+(t===''?'':run(t,o))+'</w:p>';
 const tc=(w,t,o={})=>'<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/>'+(o.span?'<w:gridSpan w:val="'+o.span+'"/>':'')+(o.fill?'<w:shd w:val="clear" w:color="auto" w:fill="'+o.fill+'"/>':'')+'<w:vAlign w:val="center"/></w:tcPr>'+para(t,Object.assign({al:'center',sz:o.sz||22},o))+'</w:tc>';
 const buildDoc=()=>{const TW=16838-1440,C0=1700,CD=Math.floor((TW-C0)/5),rows=data();
  let x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>';
  x+=para('Εβδομαδιαίο ωρολόγιο πρόγραμμα',{b:1,sz:34,sa:40})+para(TYPES[S.type].n+(titleLine()?' · '+titleLine():''),{sz:22,c:'475569',sa:140});
  x+='<w:tbl><w:tblPr><w:tblW w:w="'+(C0+CD*5)+'" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(s=>'<w:'+s+' w:val="single" w:sz="6" w:space="0" w:color="64748B"/>').join('')+'</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="'+C0+'"/>'+DAYS.map(()=>'<w:gridCol w:w="'+CD+'"/>').join('')+'</w:tblGrid>';
  x+='<w:tr><w:trPr><w:trHeight w:val="480"/><w:tblHeader/></w:trPr>'+tc(C0,'Ώρα',{b:1,c:'FFFFFF',fill:'1A1446'})+DAYS.map(d=>tc(CD,d,{b:1,c:'FFFFFF',fill:'1A1446',sz:24})).join('')+'</w:tr>';
  rows.forEach(({r,brk,cols})=>{
   if(brk)x+='<w:tr><w:trPr><w:trHeight w:val="300"/></w:trPr>'+tc(C0,r.a+' – '+r.z,{fill:'F1F5F9',sz:19})+tc(CD*5,r.t,{span:5,fill:'E5E7EB',sz:19,c:'475569'})+'</w:tr>';
   else x+='<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="560" w:hRule="atLeast"/></w:trPr>'+tc(C0,r.a+' – '+r.z,{fill:'F1F5F9',sz:19,b:1})+cols.map(c=>c.wed?tc(CD,c.lab,{fill:'F3F4F6',sz:17,c:'475569'}):tc(CD,c.t,{fill:bgHex(c.t),b:1})).join('')+'</w:tr>'});
  x+='</w:tbl>'+para('',{sb:120})+'<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="560" w:right="720" w:bottom="560" w:left="720" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>';return x};
 const toWord=async()=>{try{await loadZip();const z=new JSZip();
   z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
   z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
   z.file('word/document.xml',buildDoc());
   const blob=await z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Ωρολόγιο πρόγραμμα εβδομάδας.docx';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
  catch(e){alert('Δεν μπόρεσε να δημιουργηθεί το αρχείο Word. Δοκίμασε «Εκτύπωση» και αποθήκευση ως PDF.')}};
 window.__wkDoc=()=>buildDoc();
 box.append(dl,tabs,head,bar,wrap,h('p',{class:'mu'},'Γράψε το μάθημα σε κάθε κελί (προτείνονται μαθήματα· ίδιο μάθημα = ίδιο χρώμα). Η σημερινή μέρα και η τρέχουσα περίοδος επισημαίνονται.'));
 b.append(box);paint();
 const iv=setInterval(()=>{if(!box.isConnected){clearInterval(iv);return}if(!edit&&!box.contains(document.activeElement))paint()},60000);
 return()=>clearInterval(iv)}});
window.DKE={esc,hue,norm,bgHex,TYPES,DAYS,SUBJ,SUBJ_MAIN,SUBJ_REG,SUBJ_INT,mm,bg};
})();
