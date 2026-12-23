/* Νέα εργαλεία τάξης (λειτουργούν χωρίς internet, αποθηκεύουν στη συσκευή). Φορτώνεται από ergaleia.html */
(function(){
const st=document.createElement('style');st.textContent=`
.nv-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}
.nv-bar .btn{padding:6px 12px;font-size:16px}
.nv-sw{width:30px;height:30px;border-radius:50%;border:3px solid var(--line);cursor:pointer;padding:0}
.nv-sw.on{outline:3px solid var(--grape);outline-offset:2px}
.nv-board{position:relative;border:4px solid var(--line);border-radius:18px;background:var(--card);overflow:auto;touch-action:pan-x pan-y}
.nv-note{position:absolute;width:170px;min-height:120px;border:3px solid var(--line);border-radius:8px;box-shadow:3px 4px 0 var(--line);display:flex;flex-direction:column;touch-action:none}
.nv-note .nh{height:22px;cursor:grab;display:flex;justify-content:flex-end;align-items:center;background:rgba(0,0,0,.08);border-bottom:2px solid var(--line)}
.nv-note .nh button{border:0;background:none;font-weight:800;cursor:pointer;color:#1a1446;font-size:15px;padding:0 6px}
.nv-note .nt{flex:1;padding:8px;font:700 16px/1.25 "Anek Greek",system-ui;color:#1a1446;outline:none;overflow-wrap:anywhere;min-height:70px}
.nv-node{position:absolute;transform:translate(-50%,-50%);border:3px solid var(--line);border-radius:999px;padding:8px 16px;font:800 17px "Anek Greek",system-ui;color:#1a1446;background:#fff;cursor:grab;touch-action:none;user-select:none;white-space:nowrap;box-shadow:0 3px 0 var(--line);max-width:260px;overflow:hidden;text-overflow:ellipsis}
.nv-node.sel{outline:4px solid var(--grape);outline-offset:3px}
.nv-node.root{font-size:22px;padding:12px 24px}
.nv-tl{overflow-x:auto;padding:10px 4px 20px}
.nv-axis{position:relative;display:flex;align-items:center;min-height:380px;min-width:max-content;padding:0 40px}
.nv-axis::before{content:"";position:absolute;left:0;right:0;top:50%;height:8px;margin-top:-4px;background:var(--line);border-radius:4px}
.nv-ev{position:relative;width:190px;flex:0 0 190px;height:340px}
.nv-ev .dot{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;border:4px solid var(--line);z-index:2}
.nv-ev .cd{position:absolute;left:5px;right:5px;border:3px solid var(--line);border-radius:14px;padding:8px 10px;box-shadow:0 4px 0 var(--line);cursor:pointer;color:#1a1446}
.nv-ev.up .cd{bottom:calc(50% + 24px)}.nv-ev.dn .cd{top:calc(50% + 24px)}
.nv-ev .cd b{display:block;font-size:20px}.nv-ev .cd span{display:block;font-size:14px;line-height:1.25}
.nv-sch{display:grid;gap:10px}
.nv-row{display:grid;grid-template-columns:130px 56px 1fr;align-items:center;gap:12px;border:4px solid var(--line);border-radius:18px;padding:10px 14px;background:var(--card);position:relative;overflow:hidden}
.nv-row.now{background:#fff3b0;box-shadow:0 6px 0 var(--line);transform:scale(1.02)}
.nv-row.past{opacity:.5}
.nv-row .tm{font-weight:800;font-size:19px}.nv-row .em{font-size:38px;text-align:center}.nv-row .ti{font-size:26px;font-weight:800}
.nv-row .pr{position:absolute;left:0;bottom:0;height:7px;background:var(--ok)}
.nv-desk{position:absolute;width:112px;height:66px;border:3px solid var(--line);border-radius:12px;background:#fde68a;box-shadow:0 4px 0 var(--line);display:flex;align-items:center;justify-content:center;text-align:center;font:800 15px/1.15 "Anek Greek",system-ui;color:#1a1446;cursor:grab;touch-action:none;user-select:none;padding:4px}
.nv-desk.emp{background:#e5e7eb;color:#6b7280;font-weight:700}
.nv-teacher{position:absolute;left:50%;top:6px;transform:translateX(-50%);padding:4px 24px;border:3px solid var(--line);border-radius:10px;background:#c7d2fe;font-weight:800}
@media(max-width:560px){.nv-row{grid-template-columns:96px 40px 1fr;gap:8px}.nv-row .ti{font-size:19px}.nv-row .em{font-size:28px}}
@media print{.nv-noprint{display:none!important}}
`;document.head.appendChild(st);

function pr(node){const r=$('#printRoot');r.innerHTML='';const c=node.cloneNode(true);c.style.height='auto';c.style.overflow='visible';r.append(c);setTimeout(()=>{window.print();setTimeout(()=>{r.innerHTML=''},500)},50)}
const COL=['#fde68a','#fbcfe8','#bfdbfe','#bbf7d0','#fed7aa','#ddd6fe','#ffffff'];
const uid=()=>Math.random().toString(36).slice(2,9);
function swatches(cur,on){const w=h('div',{class:'row',style:'gap:6px'});COL.forEach(c=>{const b=h('button',{type:'button',class:'nv-sw'+(c===cur?' on':''),style:'background:'+c,title:'Χρώμα',onclick:()=>{w.querySelectorAll('.nv-sw').forEach(x=>x.classList.remove('on'));b.classList.add('on');on(c)}});w.append(b)});return w}
/* σύρσιμο: onMove(dx,dy,ev) από την αρχή, onEnd(moved) */
function drag(el,onStart,onMove,onEnd){let s=null;
 el.addEventListener('pointerdown',e=>{if(e.button>0)return;if(e.target.closest('[data-nodrag]'))return;el.setPointerCapture(e.pointerId);s={x:e.clientX,y:e.clientY,m:false,d:onStart(e)};e.preventDefault()});
 el.addEventListener('pointermove',e=>{if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y;if(!s.m&&Math.abs(dx)+Math.abs(dy)<4)return;s.m=true;onMove(dx,dy,s.d,e)});
 const end=()=>{if(!s)return;const m=s.m;s=null;onEnd&&onEnd(m)};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)}

/* ───────── Τοίχος ιδεών ───────── */
tool({id:'toichos',g:0,icon:'📌',bg:'#fde68a',title:'Τοίχος ιδεών',desc:'Κολλητά χαρτάκια που τα μετακινείς, για ιδεοθύελλα.',run(b){
 let notes=store.get('wall',[]),color=COL[0];const save=()=>store.set('wall',notes);
 const board=h('div',{class:'nv-board',style:'height:min(68vh,640px)'});
 const mk=n=>{const el=h('div',{class:'nv-note',style:`left:${n.x}px;top:${n.y}px;background:${n.c};z-index:${n.z||1}`});
  const t=h('div',{class:'nt',contenteditable:'true','data-nodrag':'1',spellcheck:'false'});t.textContent=n.t||'';t.oninput=()=>{n.t=t.textContent;save()};
  const hd=h('div',{class:'nh'},h('button',{type:'button','data-nodrag':'1',title:'Διαγραφή',onclick:()=>{notes=notes.filter(x=>x!==n);el.remove();save()}},'✕'));
  el.append(hd,t);let z=0;
  drag(hd,()=>{z=Math.max(1,...notes.map(x=>x.z||1))+1;n.z=z;el.style.zIndex=z;return{x:n.x,y:n.y}},(dx,dy,o)=>{n.x=Math.max(0,Math.round(o.x+dx));n.y=Math.max(0,Math.round(o.y+dy));el.style.left=n.x+'px';el.style.top=n.y+'px'},()=>save());
  return el};
 const add=()=>{const k=notes.length,n={id:uid(),x:20+(k%6)*30,y:20+(k%6)*30,c:color,t:''};notes.push(n);const el=mk(n);board.append(el);el.querySelector('.nt').focus();save()};
 const arrange=()=>{const per=Math.max(1,Math.floor((board.clientWidth-20)/186));notes.sort((a,b)=>a.c===b.c?0:COL.indexOf(a.c)-COL.indexOf(b.c));notes.forEach((n,i)=>{n.x=10+(i%per)*186;n.y=10+Math.floor(i/per)*146});save();board.innerHTML='';notes.forEach(n=>board.append(mk(n)))};
 b.append(h('div',{class:'nv-bar nv-noprint'},h('button',{class:'btn g',type:'button',onclick:add},'➕ Νέο χαρτάκι'),swatches(color,c=>color=c),h('button',{class:'btn s',type:'button',onclick:arrange,title:'Βάζει τα χαρτάκια σε σειρές, ομαδοποιημένα ανά χρώμα'},'🧲 Ομαδοποίηση ανά χρώμα'),h('button',{class:'btn r',type:'button',onclick:()=>{if(confirm('Να σβηστούν όλα τα χαρτάκια;')){notes=[];board.innerHTML='';save()}}},'🗑 Καθαρισμός')),board,h('p',{class:'mu'},'Γράψε πάνω στο χαρτάκι. Σύρε το από την επάνω λωρίδα. Τα χαρτάκια αποθηκεύονται στη συσκευή.'));
 notes.forEach(n=>board.append(mk(n)))}});

/* ───────── Νοητικός χάρτης ───────── */
tool({id:'noitikos',g:0,icon:'🕸️',bg:'#bbf7d0',title:'Νοητικός χάρτης',desc:'Κεντρική ιδέα με κλαδιά, χρώματα και εικονίδια.',run(b){
 let M=store.get('mindmap',null);if(!M||!M.nodes||!M.nodes.length)M={nodes:[{id:'r',p:null,x:450,y:260,t:'Η ιδέα μου',c:'#ffd23f'}]};
 let sel='r';const save=()=>store.set('mindmap',M);
 const SZ={w:900,h:560};const board=h('div',{class:'nv-board',style:'height:min(66vh,620px)'});
 const inner=h('div',{style:`position:relative;width:${SZ.w}px;height:${SZ.h}px`});board.append(inner);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('width',SZ.w);svg.setAttribute('height',SZ.h);svg.style.cssText='position:absolute;left:0;top:0;pointer-events:none';inner.append(svg);
 const P=['#ffd23f','#ff9ec7','#7ee8c4','#9fd3ff','#c4b5fd','#fdba74'];
 function draw(){inner.querySelectorAll('.nv-node').forEach(e=>e.remove());svg.innerHTML='';
  M.nodes.forEach(n=>{const pn=M.nodes.find(x=>x.id===n.p);if(pn){const l=document.createElementNS(svg.namespaceURI,'path');const mx=(pn.x+n.x)/2;l.setAttribute('d',`M${pn.x} ${pn.y}C${mx} ${pn.y} ${mx} ${n.y} ${n.x} ${n.y}`);l.setAttribute('fill','none');l.setAttribute('stroke','#1a1446');l.setAttribute('stroke-width','4');l.setAttribute('stroke-linecap','round');svg.append(l)}});
  M.nodes.forEach(n=>{const el=h('div',{class:'nv-node'+(n.id===sel?' sel':'')+(!n.p?' root':''),style:`left:${n.x}px;top:${n.y}px;background:${n.c}`},n.t||'…');
   drag(el,()=>{sel=n.id;inner.querySelectorAll('.nv-node.sel').forEach(x=>x.classList.remove('sel'));el.classList.add('sel');return{x:n.x,y:n.y}},(dx,dy,o)=>{n.x=Math.max(30,Math.min(SZ.w-30,Math.round(o.x+dx)));n.y=Math.max(24,Math.min(SZ.h-24,Math.round(o.y+dy)));el.style.left=n.x+'px';el.style.top=n.y+'px'},m=>{save();if(m)draw()});
   el.ondblclick=()=>edit(n);inner.append(el)})}
 function edit(n){const t=prompt('Κείμενο κόμβου:',n.t);if(t!=null){n.t=t.trim();save();draw()}}
 function kids(id){return M.nodes.filter(x=>x.p===id)}
 function addChild(){const p=M.nodes.find(x=>x.id===sel)||M.nodes[0];const k=kids(p.id).length;
  const root=M.nodes.find(x=>!x.p);let dirx=p.x>=root.x?1:-1;if(!p.p)dirx=k%2?-1:1;const ang=(k-1)*.7;
  const n={id:uid(),p:p.id,x:Math.max(40,Math.min(SZ.w-40,p.x+dirx*(p.p?170:200))),y:Math.max(30,Math.min(SZ.h-30,p.y+(p.p?(k-(kids(p.id).length-1)/2)*56:(Math.floor(k/2)-1)*90+((k%2)?20:-20)))),t:'Νέα ιδέα',c:p.p?p.c:P[(k+1)%P.length]};
  M.nodes.push(n);sel=n.id;save();draw();edit(n)}
 function del(){const n=M.nodes.find(x=>x.id===sel);if(!n||!n.p){alert('Η κεντρική ιδέα δεν διαγράφεται. Άλλαξε το κείμενό της με διπλό κλικ.');return}
  const rm=new Set([n.id]);let ch=true;while(ch){ch=false;M.nodes.forEach(x=>{if(x.p&&rm.has(x.p)&&!rm.has(x.id)){rm.add(x.id);ch=true}})}M.nodes=M.nodes.filter(x=>!rm.has(x.id));sel=n.p;save();draw()}
 function layout(){const root=M.nodes.find(x=>!x.p);root.x=SZ.w/2;root.y=SZ.h/2;const top=kids(root.id);
  top.forEach((n,i)=>{const side=i%2?-1:1,idx=Math.floor(i/2),cnt=Math.ceil((top.length-(side===1?0:1)*0)/2);const a=(idx-(Math.ceil(top.length/2)-1)/2)*105;n.x=root.x+side*230;n.y=root.y+a;
   kids(n.id).forEach((c,j,arr)=>{c.x=n.x+side*190;c.y=n.y+(j-(arr.length-1)/2)*58;kids(c.id).forEach((d,k,ar)=>{d.x=c.x+side*170;d.y=c.y+(k-(ar.length-1)/2)*50})})});
  M.nodes.forEach(n=>{n.x=Math.max(40,Math.min(SZ.w-40,n.x));n.y=Math.max(30,Math.min(SZ.h-30,n.y))});save();draw()}
 const emojis=['⭐','❤️','❓','❗','💡','✅','🔥','🌱'];
 b.append(h('div',{class:'nv-bar nv-noprint'},h('button',{class:'btn g',type:'button',onclick:addChild},'➕ Νέο κλαδί'),h('button',{class:'btn s',type:'button',onclick:()=>{const n=M.nodes.find(x=>x.id===sel);if(n)edit(n)}},'✏️ Κείμενο'),h('button',{class:'btn s',type:'button',onclick:del},'🗑 Διαγραφή κλαδιού'),h('button',{class:'btn s',type:'button',onclick:layout},'🪄 Τακτοποίηση'),h('button',{class:'btn s',type:'button',onclick:()=>pr(inner)},'🖨 Εκτύπωση')),
  h('div',{class:'nv-bar nv-noprint'},h('b',null,'Χρώμα:'),swatches('',c=>{const n=M.nodes.find(x=>x.id===sel);if(n){n.c=c;save();draw()}}),h('b',{style:'margin-left:8px'},'Εικονίδιο:'),emojis.map(e=>h('button',{type:'button',class:'btn s',style:'padding:2px 8px',onclick:()=>{const n=M.nodes.find(x=>x.id===sel);if(n){n.t=e+' '+n.t.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u,'');save();draw()}}},e))),
  board,h('p',{class:'mu'},'Πάτα έναν κόμβο για να τον επιλέξεις και «Νέο κλαδί» για να του προσθέσεις παιδί. Διπλό κλικ για να αλλάξεις το κείμενο. Σύρε τους κόμβους όπου θέλεις.'));
 draw();const root=M.nodes.find(x=>!x.p);board.scrollLeft=Math.max(0,root.x-board.clientWidth/2)}});

/* ───────── Χρονογραμμή ───────── */
tool({id:'xronogrammi',g:0,icon:'🕰️',bg:'#fed7aa',title:'Χρονογραμμή',desc:'Γεγονότα πάνω σε άξονα, για ιστορία και βιογραφίες.',run(b){
 let T=store.get('timeline',null);if(!T)T={title:'Η χρονογραμμή μου',ev:[]};let color=COL[0];const save=()=>store.set('timeline',T);
 const wrap=h('div',{class:'nv-tl card'});
 const yr=e=>parseFloat(String(e.y).replace(',','.'));
 function draw(){wrap.innerHTML='';T.ev.sort((a,c)=>(isNaN(yr(a))?1e9:yr(a))-(isNaN(yr(c))?1e9:yr(c)));
  if(!T.ev.length){wrap.append(h('p',{class:'mu',style:'text-align:center'},'Πρόσθεσε το πρώτο γεγονός από την παρακάτω φόρμα.'));return}
  const ax=h('div',{class:'nv-axis'});T.ev.forEach((e,i)=>{const c=h('div',{class:'cd',style:'background:'+e.c,title:'Πάτα για αλλαγή ή διαγραφή',onclick:()=>{const a=prompt('Αλλαγή τίτλου (άφησέ το κενό για διαγραφή του γεγονότος):',e.t);if(a==null)return;if(a.trim()==='')T.ev=T.ev.filter(x=>x!==e);else{e.t=a.trim();const d=prompt('Περιγραφή:',e.d||'');if(d!=null)e.d=d}save();draw()}},h('b',null,e.y),h('span',{style:'font-weight:800'},e.t),e.d?h('span',null,e.d):null);
   ax.append(h('div',{class:'nv-ev '+(i%2?'dn':'up')},c,h('div',{class:'dot',style:'background:'+e.c})))});wrap.append(ax)}
 const fy=h('input',{type:'text',placeholder:'Έτος / ημερομηνία',style:'width:150px'}),ft=h('input',{type:'text',placeholder:'Τίτλος γεγονότος',style:'width:220px'}),fd=h('input',{type:'text',placeholder:'Σύντομη περιγραφή (προαιρετικά)',style:'width:260px'});
 const title=h('input',{type:'text',value:T.title,style:'font-size:22px;font-weight:800;width:min(520px,100%)',oninput:()=>{T.title=title.value;save()}});
 const addEv=()=>{if(!fy.value.trim()||!ft.value.trim()){alert('Γράψε έτος και τίτλο.');return}T.ev.push({y:fy.value.trim(),t:ft.value.trim(),d:fd.value.trim(),c:color});fy.value=ft.value=fd.value='';save();draw();fy.focus()};
 [fy,ft,fd].forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')addEv()});
 b.append(h('div',{class:'nv-bar'},title),wrap,h('div',{class:'card nv-noprint'},h('div',{class:'row'},fy,ft,fd),h('div',{class:'row',style:'margin-top:10px'},swatches(color,c=>color=c),h('button',{class:'btn g',type:'button',onclick:addEv},'➕ Πρόσθεση'),h('button',{class:'btn s',type:'button',onclick:()=>pr(wrap)},'🖨 Εκτύπωση'),h('button',{class:'btn r',type:'button',onclick:()=>{if(confirm('Να σβηστούν όλα τα γεγονότα;')){T.ev=[];save();draw()}}},'🗑 Καθαρισμός'))),h('p',{class:'mu nv-noprint'},'Τα γεγονότα ταξινομούνται μόνα τους κατά έτος (δέχεται και αρνητικά έτη, π.χ. -490). Πάτα ένα γεγονός για να το αλλάξεις.'));
 draw()}});

/* ───────── Πρόγραμμα ημέρας ───────── */
tool({id:'programma',g:0,icon:'🗓️',bg:'#c7d2fe',title:'Πρόγραμμα ημέρας',desc:'Εικονογραφημένο πρόγραμμα με την ώρα που τρέχει.',run(b){
 const DEF=[{a:'08:00',z:'08:40',t:'Πρώτο μάθημα',e:'📘'},{a:'08:40',z:'09:20',t:'Δεύτερο μάθημα',e:'🔢'},{a:'09:20',z:'09:40',t:'Διάλειμμα',e:'⚽'},{a:'09:40',z:'10:20',t:'Τρίτο μάθημα',e:'📖'},{a:'10:20',z:'11:00',t:'Τέταρτο μάθημα',e:'🎨'},{a:'11:00',z:'11:20',t:'Μεσημεριανό',e:'🍎'},{a:'11:20',z:'12:00',t:'Πληροφορική',e:'💻'}];
 let R=store.get('schedule',null)||DEF.map(x=>({...x}));let edit=false;const save=()=>store.set('schedule',R);
 const box=h('div',{class:'nv-sch'});const mm=s=>{const [a,c]=String(s).split(':').map(Number);return (a||0)*60+(c||0)};
 let iv=0;
 function draw(){box.innerHTML='';const d=new Date(),now=d.getHours()*60+d.getMinutes()+d.getSeconds()/60;
  if(edit){R.forEach((r,i)=>{const a=h('input',{type:'text',value:r.a,style:'width:70px',oninput:()=>{r.a=a.value;save()}}),z=h('input',{type:'text',value:r.z,style:'width:70px',oninput:()=>{r.z=z.value;save()}}),e=h('input',{type:'text',value:r.e,style:'width:60px;font-size:24px;text-align:center',oninput:()=>{r.e=e.value;save()}}),t=h('input',{type:'text',value:r.t,style:'flex:1;min-width:140px',oninput:()=>{r.t=t.value;save()}});
    box.append(h('div',{class:'row card',style:'margin:0;padding:8px 12px'},a,'–',z,e,t,h('button',{class:'btn s',type:'button',onclick:()=>{R.splice(i,1);save();draw()}},'✕')))});
   box.append(h('div',{class:'row'},h('button',{class:'btn g',type:'button',onclick:()=>{const l=R[R.length-1];R.push({a:l?l.z:'08:00',z:l?l.z:'09:00',t:'Νέο μάθημα',e:'⭐'});save();draw()}},'➕ Νέα γραμμή'),h('button',{class:'btn s',type:'button',onclick:()=>{if(confirm('Επαναφορά στο αρχικό πρόγραμμα;')){R=DEF.map(x=>({...x}));save();draw()}}},'↺ Αρχικό πρόγραμμα')),h('p',{class:'mu'},'Ώρες με μορφή 08:00. Οι αλλαγές αποθηκεύονται αυτόματα.'));return}
  R.forEach(r=>{const a=mm(r.a),z=mm(r.z),cur=now>=a&&now<z,past=now>=z;const row=h('div',{class:'nv-row'+(cur?' now':past?' past':'')},h('div',{class:'tm'},r.a+' – '+r.z),h('div',{class:'em'},r.e),h('div',{class:'ti'},r.t));if(cur)row.append(h('div',{class:'pr',style:`width:${Math.min(100,(now-a)/(z-a)*100)}%`}));box.append(row)})}
 const bar=h('div',{class:'nv-bar nv-noprint'},h('button',{class:'btn y',type:'button',onclick:function(){edit=!edit;this.textContent=edit?'✅ Τέλος επεξεργασίας':'✏️ Επεξεργασία';draw()}},'✏️ Επεξεργασία'),h('button',{class:'btn s',type:'button',onclick:()=>{const p=$('#panel');(p.requestFullscreen||p.webkitRequestFullscreen||(()=>{})).call(p)}},'⛶ Πλήρης οθόνη'),h('button',{class:'btn s',type:'button',onclick:()=>pr(box)},'🖨 Εκτύπωση'));
 b.append(bar,box);draw();iv=setInterval(()=>{if(!edit)draw()},20000);return()=>clearInterval(iv)}});

/* ───────── Θέσεις τάξης ───────── */
tool({id:'theseis',g:0,icon:'🪑',bg:'#fbcfe8',title:'Θέσεις τάξης',desc:'Σχέδιο θρανίων με ονόματα και τυχαία τοποθέτηση.',run(b){
 let S=store.get('seats',null)||{names:'',desks:[]};const save=()=>store.set('seats',S);
 const board=h('div',{class:'nv-board',style:'height:min(64vh,560px);background-image:radial-gradient(var(--dot) 2px,transparent 2.5px);background-size:26px 26px'});
 const names=()=>S.names.split('\n').map(x=>x.trim()).filter(Boolean);
 function draw(){board.innerHTML='';board.append(h('div',{class:'nv-teacher'},'👩‍🏫 Έδρα / Πίνακας'));
  S.desks.forEach(d=>{const el=h('div',{class:'nv-desk'+(d.n?'':' emp'),style:`left:${d.x}px;top:${d.y}px`},d.n||'—');
   drag(el,()=>({x:d.x,y:d.y}),(dx,dy,o)=>{d.x=Math.max(0,Math.round(o.x+dx));d.y=Math.max(40,Math.round(o.y+dy));el.style.left=d.x+'px';el.style.top=d.y+'px'},m=>{if(m)save();else{const v=prompt('Όνομα μαθητή (κενό = άδειο θρανίο, γράψε «διαγραφή» για να σβηστεί το θρανίο):',d.n||'');if(v==null)return;if(v.trim()==='διαγραφή')S.desks=S.desks.filter(x=>x!==d);else d.n=v.trim();save();draw()}});board.append(el)})}
 function layout(kind){const n=Math.max(names().length,kind==='U'?14:12),W=Math.max(board.clientWidth,700);S.desks=[];const add=(x,y)=>S.desks.push({id:uid(),x:Math.round(x),y:Math.round(y),n:''});
  if(kind==='rows'){const per=Math.min(6,Math.ceil(Math.sqrt(n*1.4)));for(let i=0;i<n;i++)add(30+(i%per)*(W-60)/per,70+Math.floor(i/per)*90)}
  else if(kind==='groups'){const g=Math.ceil(n/4);const cols=Math.min(4,g);for(let i=0;i<g;i++){const bx=30+(i%cols)*(W-40)/cols,by=70+Math.floor(i/cols)*170;for(let j=0;j<4&&i*4+j<n;j++)add(bx+(j%2)*120,by+Math.floor(j/2)*76)}}
  else{const side=Math.ceil(n/3),mid=Math.max(1,n-2*side);for(let i=0;i<side;i++){add(40,70+i*74);add(W-170,70+i*74)}for(let i=0;i<mid;i++)add(W/2-56-((mid-1)*125)/2+i*125,70+side*74-30)}
  save();draw()}
 function shuffle(){const nm=names();if(!nm.length){alert('Γράψε πρώτα τα ονόματα των μαθητών (ένα σε κάθε γραμμή).');return}
  if(S.desks.length<nm.length){alert('Τα θρανία ('+S.desks.length+') είναι λιγότερα από τους μαθητές ('+nm.length+'). Διάλεξε διάταξη ή πρόσθεσε θρανία.');return}
  const a=nm.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  const ord=S.desks.slice().sort((p,q)=>p.y-q.y||p.x-q.x);ord.forEach((d,i)=>d.n=a[i]||'');save();draw()}
 const ta=h('textarea',{placeholder:'Ονόματα μαθητών, ένα σε κάθε γραμμή',style:'min-height:110px',oninput:()=>{S.names=ta.value;save()}});ta.value=S.names;
 b.append(h('div',{class:'card nv-noprint'},ta),h('div',{class:'nv-bar nv-noprint'},h('b',null,'Διάταξη:'),h('button',{class:'btn s',type:'button',onclick:()=>layout('rows')},'Σειρές'),h('button',{class:'btn s',type:'button',onclick:()=>layout('groups')},'Ομάδες των 4'),h('button',{class:'btn s',type:'button',onclick:()=>layout('U')},'Πεταλοειδής'),h('button',{class:'btn g',type:'button',onclick:shuffle},'🎲 Τυχαία τοποθέτηση'),h('button',{class:'btn s',type:'button',onclick:()=>{S.desks.push({id:uid(),x:40,y:120,n:''});save();draw()}},'➕ Θρανίο'),h('button',{class:'btn s',type:'button',onclick:()=>pr(board)},'🖨 Εκτύπωση')),board,h('p',{class:'mu nv-noprint'},'Σύρε τα θρανία όπου θέλεις. Πάτα ένα θρανίο για να γράψεις ή να αλλάξεις όνομα. Η τυχαία τοποθέτηση γεμίζει τα θρανία από μπροστά προς τα πίσω.'));
 if(!S.desks.length)layout('rows');else draw()}});
})();
