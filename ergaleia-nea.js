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
.nv-row{display:grid;grid-template-columns:170px 56px 1fr;align-items:center;gap:12px;border:4px solid var(--line);border-radius:18px;padding:10px 14px;background:var(--card);position:relative;overflow:hidden}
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
function localWall(b){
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
 notes.forEach(n=>board.append(mk(n)))}
function classWall(b){
 const api=(op,o)=>fetch('/api/room/'+op,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o||{})}).then(async r=>{let j={};try{j=await r.json()}catch(e){}if(!r.ok&&!j.error)j.error='Κάτι πήγε στραβά.';return j}).catch(()=>({error:'Δεν υπάρχει σύνδεση στο διαδίκτυο.'}));
 let R=store.get('wall_cls',null);if(R&&Date.now()-R.ts>6*3600e3){R=null;store.set('wall_cls',null)}
 let st=null,timer=0,dragging=false,sig='',msg='';
 const root=h('div');b.append(root);
 const link=()=>location.origin+'/stikers.html?c='+R.code;
 const A=(op,o)=>api(op,{code:R.code,key:R.key,...o});
 async function poll(){if(!R||dragging)return;const r=await A('wstate');if(r.error){if(/Δεν βρέθηκε/.test(r.error)){store.set('wall_cls',null);R=null;clearInterval(timer);paint()}return}st=r;update()}
 function paint(){root.textContent='';clearInterval(timer);
  if(!R){root.append(h('div',{class:'card'},h('h3',{style:'margin-top:0'},'Τοίχος τάξης'),h('p',{class:'mu'},'Ανοίγεις τάξη, οι μαθητές μπαίνουν με τον κωδικό από τη δική τους συσκευή και γράφουν το στικερ τους. Τα στικερ εμφανίζονται εδώ, στον τοίχο.'),h('button',{class:'btn g',type:'button',onclick:async()=>{const r=await api('create');if(r.error){alert(r.error);return}R={code:r.code,key:r.key,ts:Date.now()};store.set('wall_cls',R);paint()}},'👥 Άνοιγμα τάξης')),msg?h('p',{class:'mu'},msg):'');return}
  const q=h('input',{type:'text',placeholder:'Ερώτηση ή θέμα (π.χ. Τι μάθαμε σήμερα;)',style:'flex:1;min-width:200px',maxlength:140});
  q.onchange=async()=>{const r=await A('wset',{wq:q.value});if(!r.error)st=r};
  const mx=h('select',{onchange:async()=>{const r=await A('wset',{wmax:+mx.value});if(!r.error)st=r}},[1,2,3,4,5,6,8,10].map(n=>h('option',{value:n},n+' στικερ ανά μαθητή')));
  const lock=h('button',{class:'btn s',type:'button',onclick:async()=>{const r=await A('wset',{wlock:!(st&&st.lock)});if(!r.error){st=r;update()}}},'🔒 Κλείδωμα');
  const info=h('span',{class:'mu',id:'wcnt'});
  const board=h('div',{class:'nv-board',style:'height:min(62vh,600px)'});
  root.append(h('div',{class:'card',style:'margin:0 0 10px'},h('div',{class:'row',style:'align-items:center'},h('div',null,h('div',{class:'mu',style:'font-size:13px'},'Κωδικός τάξης'),h('div',{style:'font:800 38px/1 "Anek Greek",system-ui;letter-spacing:6px'},R.code)),h('div',{style:'flex:1;min-width:220px'},h('div',{class:'mu',style:'font-size:13px'},'Οι μαθητές ανοίγουν αυτή τη σελίδα και γράφουν τον κωδικό:'),h('b',{style:'overflow-wrap:anywhere'},link().replace(/^https?:\/\//,''))),h('button',{class:'btn s',type:'button',onclick:()=>{try{navigator.clipboard.writeText(link());toast0('Αντιγράφηκε ο σύνδεσμος')}catch(e){prompt('Αντίγραψε τον σύνδεσμο:',link())}}},'📋 Αντιγραφή συνδέσμου'))),
   h('div',{class:'nv-bar nv-noprint'},q,mx,lock,h('button',{class:'btn s',type:'button',title:'Βάζει τα στικερ σε σειρές, ομαδοποιημένα ανά χρώμα',onclick:async()=>{if(!st||!st.notes.length)return;const W=Math.max(100,board.clientWidth-176),H=Math.max(100,board.clientHeight-134),per=Math.max(1,Math.floor((board.clientWidth-20)/186)),L=st.notes.slice().sort((a,c)=>COL.indexOf(a.c)-COL.indexOf(c.c));const wl=L.map((x,i)=>[x.id,Math.min(1,(10+(i%per)*186)/W),Math.min(1,(10+Math.floor(i/per)*146)/H)]);const r=await A('wlayout',{wl});if(!r.error){st=r;sig='';update()}}},'🧲 Τακτοποίηση'),h('button',{class:'btn s',type:'button',onclick:()=>{const r=board.requestFullscreen?board.requestFullscreen():0}},'⛶ Πλήρης οθόνη'),h('button',{class:'btn r',type:'button',onclick:async()=>{if(!confirm('Να σβηστούν όλα τα στικερ του τοίχου;'))return;const r=await A('wclear');if(!r.error){st=r;sig='';update()}}},'🗑 Καθαρισμός'),h('button',{class:'btn s',type:'button',onclick:()=>{if(confirm('Να κλείσει η τάξη σε αυτή τη συσκευή; Οι μαθητές δεν θα μπορούν πια να γράφουν.')){A('wset',{wlock:true});store.set('wall_cls',null);R=null;msg='Η τάξη έκλεισε.';paint()}}},'Κλείσιμο τάξης')),info,board);
  root._q=q;root._mx=mx;root._lock=lock;root._board=board;root._info=info;
  poll().then(()=>{if(st){q.value=st.q||'';mx.value=String(st.max)}});timer=setInterval(()=>{if(!document.hidden)poll()},2500)}
 const toast0=m=>{const d=h('div',{style:'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1a1446;color:#fff;padding:10px 18px;border-radius:12px;font-weight:800;z-index:99999'},m);document.body.append(d);setTimeout(()=>d.remove(),1600)};
 function update(){const board=root._board;if(!board||!st)return;root._lock.textContent=st.lock?'🔓 Άνοιγμα συμμετοχής':'🔒 Κλείδωμα';root._info.textContent='Μαθητές στην τάξη: '+st.np+' · Στικερ: '+st.notes.length+(st.lock?' · 🔒 κλειδωμένο':'');
  const s2=JSON.stringify(st.notes.map(n=>[n.id,n.x,n.y,n.t,n.c]))+board.clientWidth+'x'+board.clientHeight;if(s2===sig)return;sig=s2;board.textContent='';
  const W=Math.max(100,board.clientWidth-176),H=Math.max(100,board.clientHeight-134);
  st.notes.forEach(n=>{const el=h('div',{class:'nv-note',style:`left:${Math.round(n.x*W)}px;top:${Math.round(n.y*H)}px;background:${n.c}`});
   const hd=h('div',{class:'nh'},h('button',{type:'button','data-nodrag':'1',title:'Διαγραφή',onclick:async()=>{const r=await A('wdel',{wid:n.id});if(!r.error){st=r;sig='';update()}}},'✕'));
   el.append(hd,h('div',{class:'nt',style:'cursor:default'},n.t),h('div',{style:'font:700 12px "Anek Greek",system-ui;padding:2px 8px 5px;color:#1a1446;opacity:.75'},n.h+' '+n.n));
   drag(hd,()=>{dragging=true;return{x:parseFloat(el.style.left),y:parseFloat(el.style.top)}},(dx,dy,o)=>{n._x=Math.max(0,Math.min(W,o.x+dx));n._y=Math.max(0,Math.min(H,o.y+dy));el.style.left=n._x+'px';el.style.top=n._y+'px'},async()=>{dragging=false;if(n._x!=null){n.x=n._x/W;n.y=n._y/H;const r=await A('wmove',{wid:n.id,wx:n.x,wy:n.y});if(!r.error)st=r;sig=''}});
   board.append(el)})}
 paint();return()=>clearInterval(timer)}
tool({id:'toichos',g:0,icon:'📌',bg:'#fde68a',img:"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23fef3c7'/%3E%3Crect x='6' y='8' width='52' height='48' rx='5' fill='%23c7d2fe' stroke='%231a1446' stroke-width='3'/%3E%3Cg stroke='%231a1446' stroke-width='2.5' stroke-linejoin='round'%3E%3Crect x='11' y='13' width='20' height='18' fill='%23fde047' transform='rotate(-4 21 22)'/%3E%3Crect x='34' y='12' width='19' height='17' fill='%23f9a8d4' transform='rotate(5 43 20)'/%3E%3Crect x='13' y='34' width='18' height='17' fill='%2386efac' transform='rotate(4 22 42)'/%3E%3Crect x='35' y='33' width='19' height='18' fill='%237dd3fc' transform='rotate(-5 44 42)'/%3E%3C/g%3E%3Cg stroke='%231a1446' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M15 20h11M15 25h8'/%3E%3Cpath d='M38 19h10M38 24h7'/%3E%3Cpath d='M17 41h10M17 46h6'/%3E%3Cpath d='M39 40h11M39 45h8'/%3E%3C/g%3E%3Cg fill='%23ef4444' stroke='%231a1446' stroke-width='2'%3E%3Ccircle cx='21' cy='14' r='2.6'/%3E%3Ccircle cx='44' cy='13' r='2.6'/%3E%3Ccircle cx='22' cy='35' r='2.6'/%3E%3Ccircle cx='45' cy='34' r='2.6'/%3E%3C/g%3E%3C/svg%3E",title:'Τοίχος ιδεών',desc:'Κολλητά χαρτάκια που τα μετακινείς, για ιδεοθύελλα.',run(b){
 let stop=null;const box=h('div'),bar0=h('div',{class:'nv-bar nv-noprint'});
 const show=m=>{if(stop){stop();stop=null}box.textContent='';b0.classList.toggle('on',m==='l');b1.classList.toggle('on',m==='c');stop=(m==='l'?localWall:classWall)(box)||null};
 const b0=h('button',{class:'btn s on',type:'button',onclick:()=>show('l')},'📌 Δικός μου τοίχος'),b1=h('button',{class:'btn s',type:'button',onclick:()=>show('c')},'👥 Τοίχος τάξης (με κωδικό)');
 bar0.append(b0,b1);b.append(bar0,box);show(store.get('wall_cls',null)?'c':'l');
 return()=>{if(stop)stop()}}});

/* ───────── Νοητικός χάρτης ───────── */
tool({id:'noitikos',g:0,icon:'🕸️',bg:'#bbf7d0',img:"data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2064%2064'%3E%3Crect%20width='64'%20height='64'%20fill='%23dcfce7'/%3E%3Cg%20fill='none'%20stroke='%231a1446'%20stroke-width='2.2'%20stroke-linecap='round'%20stroke-linejoin='round'%3E%3Cpath%20d='M25%2025Q21%2021%2019%2017.5M19%2017.5l.5%204.5M19%2017.5l4.5%20.5'/%3E%3Cpath%20d='M39%2025Q43%2021%2045%2017.5M45%2017.5l-.5%204.5M45%2017.5l-4.5%20.5'/%3E%3Cpath%20d='M25%2039Q21%2043%2019%2046.5M19%2046.5l.5-4.5M19%2046.5l4.5-.5'/%3E%3Cpath%20d='M39%2039Q43%2043%2045%2046.5M45%2046.5l-.5-4.5M45%2046.5l-4.5-.5'/%3E%3C/g%3E%3Cg%20stroke='%231a1446'%20stroke-width='2.6'%3E%3Cellipse%20cx='32'%20cy='32'%20rx='9'%20ry='7.5'%20fill='%23fb923c'/%3E%3Cellipse%20cx='12'%20cy='12'%20rx='8'%20ry='6'%20fill='%2386efac'/%3E%3Cellipse%20cx='52'%20cy='12'%20rx='8'%20ry='6'%20fill='%2367e8f9'/%3E%3Cellipse%20cx='12'%20cy='52'%20rx='8'%20ry='6'%20fill='%23e9a8e0'/%3E%3Cellipse%20cx='52'%20cy='52'%20rx='8'%20ry='6'%20fill='%23fde68a'/%3E%3C/g%3E%3C/svg%3E",title:'Νοητικός χάρτης',desc:'Κεντρική ιδέα με κλαδιά, χρώματα και εικονίδια.',run(b){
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
tool({id:'xronogrammi',g:0,icon:'🕰️',bg:'#fed7aa',img:"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23ffedd5'/%3E%3Cpath d='M5 32h50' stroke='%231a1446' stroke-width='4' stroke-linecap='round'/%3E%3Cpath d='M50 24l10 8-10 8z' fill='%231a1446' stroke='%231a1446' stroke-width='2' stroke-linejoin='round'/%3E%3Cg stroke='%231a1446' stroke-width='2.5' stroke-linejoin='round'%3E%3Crect x='6' y='9' width='17' height='13' rx='2' fill='%23fca5a5'/%3E%3Crect x='27' y='42' width='17' height='13' rx='2' fill='%2386efac'/%3E%3Crect x='38' y='9' width='17' height='13' rx='2' fill='%237dd3fc'/%3E%3C/g%3E%3Cg stroke='%231a1446' stroke-width='2.5' stroke-linecap='round'%3E%3Cpath d='M14 22v6M35 42v-6M46 22v6'/%3E%3C/g%3E%3Cg stroke='%231a1446' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M10 14h9M10 18h6M31 47h9M31 51h6M42 14h9M42 18h6'/%3E%3C/g%3E%3Cg fill='%23fde047' stroke='%231a1446' stroke-width='2.5'%3E%3Ccircle cx='14' cy='32' r='4.5'/%3E%3Ccircle cx='35' cy='32' r='4.5'/%3E%3Ccircle cx='46' cy='32' r='4.5'/%3E%3C/g%3E%3C/svg%3E",title:'Χρονογραμμή',desc:'Γεγονότα πάνω σε άξονα, για ιστορία και βιογραφίες.',run(b){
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
tool({id:'programma',g:0,icon:'🗓️',bg:'#c7d2fe',title:'Πρόγραμμα ημέρας',desc:'Ωρολόγιο Δημοτικού και ΠΟΣ/ΕΟΣ, με την ώρα που τρέχει. Επεξεργάσιμο.',run(b){
 const P=(a,z,t,e)=>({a,z,t,e});
 const DIM=()=>[P('07:45','08:25','1η περίοδος','📘'),P('08:25','09:05','2η περίοδος','🔢'),P('09:05','09:25','Διάλειμμα','⚽'),P('09:25','10:05','3η περίοδος','📖'),P('10:05','10:45','4η περίοδος','🎨'),P('10:45','10:55','Διάλειμμα','🍎'),P('10:55','11:35','5η περίοδος','🔬'),P('11:35','12:15','6η περίοδος','🎵'),P('12:15','12:25','Διάλειμμα','⚽'),P('12:25','13:05','7η περίοδος','💻')];
 const EOS=()=>[P('07:45','08:25','1η περίοδος','📘'),P('08:25','09:05','2η περίοδος','🔢'),P('09:05','09:25','Διάλειμμα','⚽'),P('09:25','10:05','3η περίοδος','📖'),P('10:05','10:45','4η περίοδος','🎨'),P('10:45','10:55','Διάλειμμα','🍎'),P('10:55','11:35','5η περίοδος','🔬'),P('11:35','12:15','6η περίοδος','🎵'),P('12:15','12:25','Διάλειμμα','⚽'),P('12:25','13:05','7η περίοδος','💻'),P('13:05','13:45','Σίτιση','🍽️'),P('13:45','14:25','8η περίοδος','📚'),P('14:25','15:05','9η περίοδος','🎲'),P('15:05','15:20','Διάλειμμα','🍉'),P('15:20','16:00','10η περίοδος','🎨')];
 const EOS15=()=>EOS().slice(0,13);const POS=()=>EOS().slice(10);const mm0=x=>{const [a,c]=String(x).split(':').map(Number);return (a||0)*60+(c||0)};
 const save0=()=>store.set('sched2',SC);
 let SC=store.get('sched2',null);if(!SC){const old=store.get('schedule',null);SC={kind:'dim',dim:old&&old.length?old:DIM(),eos:EOS(),wed:true}}
 if(SC.v!==3){SC.eos=EOS();SC.eos15=EOS15();SC.pos=POS();SC.v=3;save0()}
 if(SC.dim&&SC.dim.length&&mm0(SC.dim[SC.dim.length-1].z)>13*60+5)SC.dim=DIM();
 let edit=false;const save=()=>store.set('sched2',SC);const R=()=>SC[SC.kind];
 const box=h('div',{class:'nv-sch'});const mm=s=>{const [a,c]=String(s).split(':').map(Number);return (a||0)*60+(c||0)};
 let iv=0;
 const tabs=[['dim','Δημοτικό (έως 13:05)'],['eos','ΕΟΣ (έως 16:00)'],['eos15','ΕΟΣ (έως 15:05)'],['pos','ΠΟΣ (13:05–16:00)']].map(([k,l])=>h('button',{type:'button','data-k':k,onclick:()=>{SC.kind=k;save();paint()}},l));
 const tb=h('div',{class:'tabs nv-noprint'},tabs);
 function paint(){tabs.forEach(t=>t.classList.toggle('on',t.dataset.k===SC.kind));draw()}
 function draw(){box.innerHTML='';const d=new Date(),now=d.getHours()*60+d.getMinutes()+d.getSeconds()/60,rows=R();
  if(edit){rows.forEach((r,i)=>{const a=h('input',{type:'text',value:r.a,style:'width:70px',oninput:()=>{r.a=a.value;save()}}),z=h('input',{type:'text',value:r.z,style:'width:70px',oninput:()=>{r.z=z.value;save()}}),e=h('input',{type:'text',value:r.e,style:'width:60px;font-size:24px;text-align:center',oninput:()=>{r.e=e.value;save()}}),t=h('input',{type:'text',value:r.t,style:'flex:1;min-width:140px',oninput:()=>{r.t=t.value;save()}});
    box.append(h('div',{class:'row card',style:'margin:0;padding:8px 12px'},a,'–',z,e,t,h('button',{class:'btn s',type:'button',title:'Μετακίνηση πάνω',onclick:()=>{if(i>0){[rows[i-1],rows[i]]=[rows[i],rows[i-1]];save();draw()}}},'↑'),h('button',{class:'btn s',type:'button',onclick:()=>{rows.splice(i,1);save();draw()}},'✕')))});
   const wedCb=(SC.kind==='eos'||SC.kind==='eos15')?h('label',{class:'row',style:'font-weight:700'},h('input',{type:'checkbox',checked:SC.wed?'':null,onchange:function(){SC.wed=this.checked;save()}}),'Την Τετάρτη να σταματά στις 13:05'):null;
   box.append(h('div',{class:'row'},h('button',{class:'btn g',type:'button',onclick:()=>{const l=rows[rows.length-1];rows.push({a:l?l.z:'08:00',z:l?l.z:'09:00',t:'Νέα γραμμή',e:'⭐'});save();draw()}},'➕ Νέα γραμμή'),h('button',{class:'btn s',type:'button',onclick:()=>{if(confirm('Επαναφορά του προγράμματος «'+({dim:'Δημοτικό',eos:'ΕΟΣ 16:00',eos15:'ΕΟΣ 15:05',pos:'ΠΟΣ'}[SC.kind])+'» στο αρχικό του Υπουργείου; Οι αλλαγές σου σε αυτό θα χαθούν.')){SC[SC.kind]=SC.kind==='dim'?DIM():SC.kind==='eos15'?EOS15():SC.kind==='pos'?POS():EOS();save();draw()}}},'↺ Επαναφορά αρχικού')),wedCb,h('p',{class:'mu'},'Ώρες με μορφή 08:00. Οι αλλαγές αποθηκεύονται αυτόματα, ξεχωριστά για κάθε πρόγραμμα. Τα αρχικά προγράμματα είναι βάσει του ωρολογίου προγράμματος του Υπουργείου Παιδείας.'));return}
  const wed=(SC.kind==='eos'||SC.kind==='eos15')&&SC.wed&&d.getDay()===3,show=wed?rows.filter(r=>mm(r.a)<13*60+5).concat([{a:'13:15',z:'13:55',t:'Συνεδρία προσωπικού',e:'👥'}]):rows;
  show.forEach(r=>{const a=mm(r.a),z=mm(r.z),cur=now>=a&&now<z,past=now>=z;const row=h('div',{class:'nv-row'+(cur?' now':past?' past':'')},h('div',{class:'tm'},r.a+' – '+r.z),h('div',{class:'em'},r.e),h('div',{class:'ti'},r.t));if(cur)row.append(h('div',{class:'pr',style:`width:${Math.min(100,(now-a)/(z-a)*100)}%`}));box.append(row)});}
 const bar=h('div',{class:'nv-bar nv-noprint'},h('button',{class:'btn y',type:'button',onclick:function(){edit=!edit;this.textContent=edit?'✅ Τέλος επεξεργασίας':'✏️ Επεξεργασία';draw()}},'✏️ Επεξεργασία'),h('button',{class:'btn s',type:'button',onclick:()=>{const p=$('#panel');(p.requestFullscreen||p.webkitRequestFullscreen||(()=>{})).call(p)}},'⛶ Πλήρης οθόνη'),h('button',{class:'btn s',type:'button',onclick:()=>pr(box)},'🖨 Εκτύπωση'));
 b.append(tb,bar,box);paint();iv=setInterval(()=>{if(!edit)draw()},20000);return()=>clearInterval(iv)}});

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

/* ───────── Ημερολόγιο τάξης ───────── */
tool({id:'imerologio',g:0,icon:'📅',bg:'#bae6fd',title:'Ημερολόγιο τάξης',desc:'Ημερομηνία, εποχή, καιρός και βοηθός της ημέρας.',run(b){
 const d=new Date(),key=d.toISOString().slice(0,10);let D=store.get('cal',{});D[key]=D[key]||{w:'',h:'',n:''};const cur=D[key];const save=()=>store.set('cal',D);
 const mo=d.getMonth(),SE=mo>=11||mo<=1?['❄️','Χειμώνας']:mo<=4?['🌸','Άνοιξη']:mo<=7?['☀️','Καλοκαίρι']:['🍂','Φθινόπωρο'];
 const date=d.toLocaleDateString('el-GR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const W=['☀️','🌤️','☁️','🌧️','⛈️','❄️','💨','🌫️'],WN=['Ηλιοφάνεια','Λίγα σύννεφα','Συννεφιά','Βροχή','Καταιγίδα','Χιόνι','Αέρας','Ομίχλη'];
 const big=h('div',{class:'card',style:'text-align:center'},h('div',{style:'font-size:clamp(28px,6vw,60px);font-weight:800;text-transform:capitalize'},date),h('div',{style:'font-size:clamp(22px,4vw,40px);margin-top:6px'},SE[0]+' '+SE[1]));
 const wRow=h('div',{class:'row',style:'justify-content:center;gap:10px'});const wLbl=h('div',{style:'text-align:center;font-size:24px;font-weight:800;min-height:32px'});
 const showW=()=>{wRow.querySelectorAll('button').forEach((x,i)=>x.style.outline=cur.w===W[i]?'4px solid var(--grape)':'none');wLbl.textContent=cur.w?WN[W.indexOf(cur.w)]:''};
 W.forEach((e,i)=>wRow.append(h('button',{type:'button',class:'btn s',style:'font-size:44px;padding:4px 12px',title:WN[i],onclick:()=>{cur.w=e;save();showW()}},e)));
 const names=h('textarea',{placeholder:'Ονόματα μαθητών, ένα σε κάθε γραμμή',style:'min-height:90px'});names.value=store.get('helpersN',null)??(store.get('seats',{names:''}).names||'');
 names.oninput=()=>{store.set('helpersN',names.value);store.set('helpersPool',[])};
 const hel=h('div',{style:'font-size:clamp(26px,5vw,48px);font-weight:800;text-align:center;min-height:56px'},cur.h||'—');
 const pick=()=>{const all=names.value.split('\n').map(x=>x.trim()).filter(Boolean);if(!all.length){alert('Γράψε πρώτα τα ονόματα.');return}let pool=store.get('helpersPool',[]).filter(x=>all.includes(x));if(!pool.length)pool=all.slice();const i=Math.floor(Math.random()*pool.length);cur.h=pool[i];pool.splice(i,1);store.set('helpersPool',pool);save();hel.textContent='👑 '+cur.h;beep(660,120)};
 if(cur.h)hel.textContent='👑 '+cur.h;
 const note=h('input',{type:'text',placeholder:'π.χ. Σήμερα μαθαίνουμε για…',style:'width:100%;font-size:22px',value:cur.n||'',oninput:()=>{cur.n=note.value;save()}});
 b.append(big,h('div',{class:'card'},h('b',null,'Πώς είναι ο καιρός σήμερα;'),wRow,wLbl),h('div',{class:'card'},h('b',null,'Βοηθός της ημέρας'),hel,h('div',{class:'row',style:'justify-content:center'},h('button',{class:'btn g',type:'button',onclick:pick},'🎲 Επόμενος βοηθός')),h('details',null,h('summary',null,'Λίστα μαθητών'),names),h('p',{class:'mu'},'Κανείς δεν επαναλαμβάνεται μέχρι να περάσει όλη η τάξη.')),h('div',{class:'card'},h('b',null,'Σημείωση ημέρας'),note));showW()}});

/* ───────── Παρουσιολόγιο ───────── */
tool({id:'parousiologio',g:1,icon:'✅',bg:'#bbf7d0',title:'Παρουσιολόγιο',desc:'Παρουσίες και απουσίες με στατιστικά και εκτύπωση.',run(b){
 let A=store.get('att',{names:'',d:{}});const save=()=>store.set('att',A);const today=new Date().toISOString().slice(0,10);let date=today;
 const names=()=>A.names.split('\n').map(x=>x.trim()).filter(Boolean);
 const box=h('div',{class:'card'}),stat=h('div',{class:'card'});
 const ST={p:['✅','Παρών','#bbf7d0'],a:['❌','Απών','#fecaca'],l:['⏰','Αργοπορία','#fde68a']};
 function draw(){box.innerHTML='';const day=A.d[date]=A.d[date]||{};const nm=names();
  if(!nm.length){box.append(h('p',{class:'mu'},'Γράψε πρώτα τα ονόματα των μαθητών στην παρακάτω λίστα.'))}
  const g=h('div',{class:'row'});nm.forEach(n=>{const s=day[n]||'p';const bt=h('button',{type:'button',class:'btn s',style:`min-width:150px;background:${ST[s][2]};justify-content:space-between`,onclick:()=>{day[n]=s==='p'?'a':s==='a'?'l':'p';save();draw()}},ST[s][0]+' '+n);g.append(bt)});box.append(g);
  const c={p:0,a:0,l:0};nm.forEach(n=>c[day[n]||'p']++);box.append(h('p',{style:'font-weight:800'},`Παρόντες: ${c.p}  ·  Απόντες: ${c.a}  ·  Αργοπορίες: ${c.l}`),h('p',{class:'mu'},'Πάτα το όνομα για να αλλάξει: παρών → απών → αργοπορία.'));
  stat.innerHTML='';const days=Object.keys(A.d).sort();if(nm.length&&days.length){const rows=nm.map(n=>{let a=0,l=0;days.forEach(k=>{const v=A.d[k][n];if(v==='a')a++;if(v==='l')l++});return h('tr',null,h('td',null,n),h('td',null,String(a)),h('td',null,String(l)))});stat.append(h('b',null,`Σύνολο ημερών καταγραφής: ${days.length}`),h('table',{class:'t',style:'margin-top:8px'},h('tr',null,h('th',null,'Μαθητής'),h('th',null,'Απουσίες'),h('th',null,'Αργοπορίες')),rows))}}
 const di=h('input',{type:'date',value:date,onchange:()=>{date=di.value||today;draw()}});
 const ta=h('textarea',{placeholder:'Ονόματα μαθητών, ένα σε κάθε γραμμή',oninput:()=>{A.names=ta.value;save();draw()}});ta.value=A.names;
 if(!A.names){const sn=store.get('seats',{names:''}).names;if(sn){ta.value=A.names=sn;save()}}
 const csv=()=>{const nm=names(),days=Object.keys(A.d).sort();let s='\ufeffΜαθητής;'+days.join(';')+'\n';nm.forEach(n=>{s+=n+';'+days.map(k=>A.d[k][n]==='a'?'Α':A.d[k][n]==='l'?'Λ':'Π').join(';')+'\n'});const u=URL.createObjectURL(new Blob([s],{type:'text/csv;charset=utf-8'}));const a=h('a',{href:u,download:'parousiologio.csv'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)};
 b.append(h('div',{class:'nv-bar nv-noprint'},h('b',null,'Ημερομηνία:'),di,h('button',{class:'btn s',type:'button',onclick:()=>{di.value=date=today;draw()}},'Σήμερα'),h('button',{class:'btn s',type:'button',onclick:()=>pr(h('div',null,box.cloneNode(true),stat.cloneNode(true)))},'🖨 Εκτύπωση'),h('button',{class:'btn s',type:'button',onclick:csv},'⬇ Αρχείο CSV (Excel)')),box,stat,h('details',{class:'nv-noprint'},h('summary',null,'Λίστα μαθητών'),ta),h('p',{class:'mu nv-noprint'},'Τα στοιχεία μένουν μόνο σε αυτή τη συσκευή.'));draw()}});

/* ───────── Ανάγνωση με χρονόμετρο ───────── */
const rdNorm=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ς/g,'σ').replace(/[^\p{L}\p{N}]/gu,'');
const rdLev=(a,b)=>{const m=a.length,n=b.length,d=Array.from({length:m+1},(_,i)=>[i]);for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]};
const rdEq=(a,b)=>a===b||(Math.min(a.length,b.length)>=4&&rdLev(a,b)/Math.max(a.length,b.length)<=.25);
/* ποιες λέξεις του κειμένου ειπώθηκαν: μεγαλύτερη κοινή υποακολουθία */
function rdScore(text,said){const T=text.trim().split(/\s+/).filter(Boolean),X=rdNorm(said).length?said.trim().split(/\s+/).map(rdNorm).filter(Boolean):[],A=T.map(rdNorm),n=A.length,m=X.length,D=Array.from({length:n+1},()=>new Array(m+1).fill(0));
 for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=(A[i]&&rdEq(A[i],X[j]))?D[i+1][j+1]+1:Math.max(D[i+1][j],D[i][j+1]);
 const ok=new Array(n).fill(false);let i=0,j=0;while(i<n&&j<m){if(A[i]&&rdEq(A[i],X[j])&&D[i][j]===D[i+1][j+1]+1){ok[i]=true;i++;j++}else if(D[i+1][j]>=D[i][j+1])i++;else j++}
 const good=ok.filter(Boolean).length;return{T,ok,good,total:n,pct:n?Math.round(100*good/n):0}}
window.DKREAD={rdScore};
tool({id:'anagnosi',g:0,icon:'📖',bg:'#fde68a',title:'Ανάγνωση με χρονόμετρο',desc:'Μετράει λέξεις ανά λεπτό, ηχογραφεί και ελέγχει τι διαβάστηκε σωστά.',run(b){
 let R=store.get('reading',{text:'Ο ήλιος βγήκε πάνω από τα βουνά και το χωριό ξύπνησε σιγά σιγά. Τα παιδιά πήραν τα σακίδιά τους και περπάτησαν μαζί ως το σχολείο, γελώντας και μιλώντας για το παιχνίδι που θα έπαιζαν στο διάλειμμα.',hist:[]});const save=()=>store.set('reading',R);
 let t0=0,run=false,iv=0,el=0,mr=null,chunks=[],stream=null,rec=null,said='',audioUrl=null,stopped=false;
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 const clock=h('div',{class:'big',style:'font-size:clamp(40px,10vw,90px)'},'00:00');
 const TX=window.DKTEXTS||{};if(!R.g){R.g='m';R.mine=R.text}R.k=R.k||0;
 const ta=h('textarea',{style:'min-height:130px;overflow:hidden;resize:none',placeholder:'Γράψε ή επικόλλησε εδώ το κείμενο'});
 const gsel=h('select',null,['Α΄','Β΄','Γ΄','Δ΄','Ε΄','ΣΤ΄'].map((n,i)=>h('option',{value:String(i+1)},n+' τάξη')),h('option',{value:'m'},'✏️ Δικό μου κείμενο'));
 const ksel=h('select',{'data-noi18n':'1'});
 const fillK=()=>{ksel.innerHTML='';(TX[R.g]||[]).forEach((x,i)=>ksel.append(h('option',{value:String(i)},x.t)));ksel.value=String(R.k);ksel.style.display=R.g==='m'?'none':''};
 const fit=()=>{ta.style.height='auto';ta.style.height=(ta.scrollHeight+4)+'px'};addEventListener('resize',fit);setTimeout(fit,0);setTimeout(fit,300);
 const loadT=()=>{if(R.g==='m')ta.value=R.mine||'';else{const L=TX[R.g]||[];const x=L[R.k]||L[0];ta.value=x?x.x:''}R.text=ta.value;save();fit()};
 gsel.value=R.g;fillK();ta.value=R.g==='m'?(R.mine||''):((TX[R.g]||[])[R.k]||{x:''}).x;R.text=ta.value;
 gsel.onchange=()=>{R.g=gsel.value;R.k=0;fillK();loadT();fit();info()};ksel.onchange=()=>{R.k=+ksel.value;loadT();fit();info()};
 ta.oninput=()=>{if(R.g!=='m'){R.g='m';gsel.value='m';fillK()}R.mine=ta.value;R.text=ta.value;save();info();fit()};
 const nm=h('input',{type:'text',placeholder:'Όνομα μαθητή (προαιρετικά)',style:'width:240px'});const er=h('input',{type:'number',min:0,value:0,style:'width:80px'});
 const view=h('div',{class:'card',style:'font-size:30px;line-height:1.7;display:none'});const info=()=>{cnt.textContent=words()+' λέξεις'};
 const words=()=>R.text.trim().split(/\s+/).filter(Boolean).length;const cnt=h('span',{class:'mu'});
 const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
 const res=h('div',{class:'card',style:'display:none'}),hist=h('div',{class:'card'});
 const recC=h('input',{type:'checkbox',checked:!!R.rec});const chkC=h('input',{type:'checkbox',checked:!!R.chk&&!!SR,disabled:!SR});
 recC.onchange=()=>{R.rec=recC.checked;save()};chkC.onchange=()=>{R.chk=chkC.checked;save()};
 const opts=h('div',{class:'card'},h('label',{style:'display:block;margin:4px 0;font-weight:700'},recC,' 🎙️ Ηχογράφηση της ανάγνωσης'),h('label',{style:'display:block;margin:4px 0;font-weight:700'},chkC,' ✅ Έλεγχος τι διαβάστηκε σωστά'),
  h('div',{class:'mu'},SR?'Ο έλεγχος χρησιμοποιεί την αναγνώριση φωνής του Chrome και στέλνει τον ήχο στη Google. Άφησέ τον κλειστό αν δεν θες. Η ηχογράφηση μένει μόνο στον υπολογιστή σου.':'Ο έλεγχος δουλεύει μόνο σε Chrome ή Edge.'));
 const startB=h('button',{class:'btn g',type:'button',onclick:async()=>{if(run)return;if(!words()){alert('Γράψε ή επικόλλησε ένα κείμενο.');return}
   view.style.display='block';view.textContent=R.text;res.style.display='none';said='';chunks=[];stopped=false;
   if(recC.checked||chkC.checked){try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){alert('Δεν δόθηκε πρόσβαση στο μικρόφωνο. Η ανάγνωση θα μετρηθεί χωρίς ηχογράφηση.');stream=null}}
   if(stream&&recC.checked&&window.MediaRecorder){try{mr=new MediaRecorder(stream);mr.ondataavailable=e=>e.data.size&&chunks.push(e.data);mr.start()}catch(e){mr=null}}
   if(chkC.checked&&SR){try{rec=new SR();rec.lang='el-GR';rec.continuous=true;rec.interimResults=false;rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)said+=' '+e.results[i][0].transcript};rec.onend=()=>{if(run&&!stopped){try{rec.start()}catch(e){}}};rec.onerror=()=>{};rec.start()}catch(e){rec=null}}
   t0=performance.now();run=true;iv=setInterval(()=>{el=(performance.now()-t0)/1000;clock.textContent=fmt(el)},200)}},'▶ Έναρξη ανάγνωσης');
 const stopB=h('button',{class:'btn r',type:'button',onclick:async()=>{if(!run)return;run=false;stopped=true;clearInterval(iv);el=(performance.now()-t0)/1000;clock.textContent=fmt(el);
   let blob=null;if(mr&&mr.state!=='inactive'){await new Promise(r=>{mr.onstop=r;mr.stop()});blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'})}
   if(rec){await new Promise(r=>{const to=setTimeout(r,1500);rec.onend=()=>{clearTimeout(to);r()};try{rec.stop()}catch(e){clearTimeout(to);r()}})}
   if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
   const checked=!!rec;rec=null;mr=null;showRes(blob,checked)}},'■ Τέλος');
 function showRes(blob,checked){res.style.display='block';res.innerHTML='';let sc=null,auto=0;
  if(checked){sc=rdScore(R.text,said);auto=sc.total-sc.good;view.innerHTML='';sc.T.forEach((w,i)=>view.append(h('span',{style:'padding:0 3px;border-radius:6px;margin-right:4px;display:inline-block;background:'+(sc.ok[i]?'#bbf7d0':'#fecaca')},w)));er.value=auto}
  const calc=()=>{const e=Math.max(0,+er.value||0),w=Math.max(0,words()-e),wpm=Math.round(w/(el/60));out.textContent=`${wpm} σωστές λέξεις ανά λεπτό (${w} σωστές σε ${fmt(el)})`;return wpm};const out=h('div',{style:'font-size:28px;font-weight:800;margin:10px 0'});er.oninput=calc;calc();
  res.append(h('b',null,'Αποτέλεσμα'));
  if(sc)res.append(h('div',{style:'font-size:34px;font-weight:800;margin:8px 0'},sc.pct+'% σωστές λέξεις'),h('div',{class:'mu'},sc.good+' από '+sc.total+' λέξεις αναγνωρίστηκαν. Πράσινες: σωστές, κόκκινες: λάθος ή παραλείφθηκαν. Το πρόγραμμα μπορεί να κάνει λάθος, γι’ αυτό διόρθωσε τα «Λάθη» αν χρειάζεται.'));
  if(checked&&!sc.good&&!said.trim())res.append(h('div',{class:'note'},'Δεν ακούστηκε τίποτα. Έλεγξε το μικρόφωνο και δοκίμασε ξανά.'));
  if(blob){if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl=URL.createObjectURL(blob);const ex=/mp4|aac/.test(blob.type)?'m4a':/ogg/.test(blob.type)?'ogg':'webm';res.append(h('audio',{controls:true,src:audioUrl,style:'width:100%;margin-top:8px'}),h('a',{class:'btn s',href:audioUrl,download:'anagnosi.'+ex,style:'margin-top:6px'},'⬇ Λήψη ηχογράφησης'))}
  res.append(h('div',{class:'row',style:'margin-top:8px'},'Λάθη:',er,nm,h('button',{class:'btn',type:'button',onclick:()=>{R.hist.unshift({d:new Date().toLocaleDateString('el-GR'),n:nm.value.trim()||'—',w:calc(),s:Math.round(el),a:sc?sc.pct:null});R.hist=R.hist.slice(0,60);save();drawH();nm.value=''}},'💾 Αποθήκευση')),out)}
 function drawH(){hist.innerHTML='';hist.append(h('b',null,'Αποθηκευμένα αποτελέσματα'));if(!R.hist.length){hist.append(h('p',{class:'mu'},'Κανένα ακόμα.'));return}hist.append(h('table',{class:'t',style:'margin-top:8px'},h('tr',null,h('th',null,'Ημ/νία'),h('th',null,'Μαθητής'),h('th',null,'Λέξεις/λεπτό'),h('th',null,'Σωστές')),R.hist.map(x=>h('tr',null,h('td',null,x.d),h('td',null,x.n),h('td',null,String(x.w)),h('td',null,x.a==null?'—':x.a+'%')))),h('button',{class:'btn s',type:'button',style:'margin-top:8px',onclick:()=>{if(confirm('Να σβηστούν τα αποτελέσματα;')){R.hist=[];save();drawH()}}},'🗑 Καθαρισμός'))}
 b.append(h('div',{class:'card'},h('b',null,'Κείμενο ανάγνωσης '),cnt,h('div',{class:'row',style:'margin:8px 0'},gsel,ksel),ta),opts,h('div',{class:'card',style:'text-align:center'},clock,h('div',{class:'row',style:'justify-content:center'},startB,stopB)),view,res,hist);info();drawH();
 return()=>{clearInterval(iv);stopped=true;try{rec&&rec.abort()}catch(e){}if(stream)stream.getTracks().forEach(t=>t.stop());if(audioUrl)URL.revokeObjectURL(audioUrl)}}});

/* ───────── Ηχογράφηση φωνής ───────── */
tool({id:'ixografisi',g:0,icon:'🎙️',bg:'#fecaca',title:'Ηχογράφηση φωνής',desc:'Ηχογράφησε και άκουσε ξανά: προφορά, διάβασμα, ξένες γλώσσες.',run(b){
 let mr=null,chunks=[],stream=null,t0=0,iv=0;const list=h('div'),clock=h('div',{class:'big',style:'font-size:48px'},'00:00'),msg=h('div',{class:'note',style:'display:none'});
 const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
 const stop=()=>{if(mr&&mr.state!=='inactive')mr.stop()};
 const rec=h('button',{class:'btn r',type:'button',onclick:async()=>{if(mr&&mr.state==='recording'){stop();return}
   if(!navigator.mediaDevices||!window.MediaRecorder){msg.style.display='block';msg.textContent='Ο browser δεν υποστηρίζει ηχογράφηση.';return}
   try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){msg.style.display='block';msg.textContent='Δεν δόθηκε άδεια για το μικρόφωνο. Επέτρεψέ το από τις ρυθμίσεις του browser.';return}
   msg.style.display='none';chunks=[];mr=new MediaRecorder(stream);mr.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   mr.onstop=()=>{clearInterval(iv);stream.getTracks().forEach(t=>t.stop());rec.textContent='⏺ Νέα ηχογράφηση';const blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'}),u=URL.createObjectURL(blob),ext=/ogg/.test(blob.type)?'ogg':/mp4/.test(blob.type)?'m4a':'webm';
    const nm=h('input',{type:'text',value:'Ηχογράφηση '+(list.children.length+1),style:'width:200px'});
    list.prepend(h('div',{class:'card'},h('div',{class:'row'},nm,h('span',{class:'mu'},fmt((performance.now()-t0)/1000))),h('audio',{controls:true,src:u,style:'width:100%;margin-top:8px'}),h('div',{class:'row',style:'margin-top:8px'},h('a',{class:'btn s',href:u,download:'ichografisi.'+ext,onclick:function(){this.download=(nm.value||'ichografisi')+'.'+ext}},'⬇ Λήψη αρχείου'))))};
   mr.start();t0=performance.now();rec.textContent='■ Στοπ';iv=setInterval(()=>clock.textContent=fmt((performance.now()-t0)/1000),250)}},'⏺ Έναρξη ηχογράφησης');
 b.append(h('div',{class:'card',style:'text-align:center'},clock,h('div',{class:'row',style:'justify-content:center'},rec),msg),list,h('p',{class:'mu'},'Οι ηχογραφήσεις μένουν μόνο μέχρι να κλείσεις τη σελίδα και δεν ανεβαίνουν πουθενά. Πάτα «Λήψη αρχείου» για να τις κρατήσεις.'));
 return()=>{stop();clearInterval(iv);try{stream&&stream.getTracks().forEach(t=>t.stop())}catch(e){}}}});

/* ───────── Εργαλεία PDF και εικόνας ───────── */
tool({id:'pdfeikona',g:1,icon:'🗂️',bg:'#ede9fe',img:"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#ede9fe'/><g stroke='#1a1446' stroke-width='3' stroke-linejoin='round' stroke-linecap='round'><path d='M12 7h20l10 10v33H12z' fill='#fff'/><path d='M32 7v10h10' fill='#ddd6fe'/><path d='M18 24h18M18 31h14' fill='none' stroke-width='2.5'/><rect x='5' y='38' width='30' height='15' rx='3' fill='#ef4444'/><g transform='translate(43 23) rotate(45) scale(.72)'><rect x='-5' y='-18' width='10' height='27' fill='#fbbf24'/><path d='M-5 9h10l-5 11z' fill='#fde7b0'/><rect x='-5' y='-25' width='10' height='7' rx='2.5' fill='#f472b6'/></g></g><path d='M0 0' /><text x='20' y='50' text-anchor='middle' font-family='Arial,Helvetica,sans-serif' font-weight='900' font-size='11' fill='#fff'>PDF</text></svg>"),title:'Εργαλεία PDF και εικόνας',desc:'Word, Excel, PowerPoint και εικόνες σε PDF και ανάποδα. Ένωση και χωρισμός PDF. Όλα τοπικά.',run(b){
 const lib=()=>window.PDFLib?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='/ek/vendor/pk/pdf-lib.min.js';s.onload=ok;s.onerror=()=>no(new Error('Δεν φορτώθηκε η βιβλιοθήκη PDF (χρειάζεται internet την πρώτη φορά).'));document.head.append(s)});
 const dl=(blob,name)=>{const u=URL.createObjectURL(blob),a=h('a',{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000)};
 const buf=f=>f.arrayBuffer();const say=h('div',{class:'note',style:'display:none'});const msg=(t,ok)=>{say.style.display='block';say.textContent=t;say.style.background=ok?'#dcfce7':''};
 const fileIn=(acc,mul)=>h('input',{type:'file',accept:acc,multiple:!!mul});
 const tabs=[];const panes=h('div');
 const mkTab=(name,node)=>{const bt=h('button',{type:'button',onclick:()=>{tabs.forEach(t=>t[0].classList.remove('on'));bt.classList.add('on');panes.innerHTML='';panes.append(node,say);say.style.display='none'}},name);tabs.push([bt]);return bt};
 /* συγχώνευση */
 const mIn=fileIn('application/pdf',1),mList=h('div',{class:'ei-list'});let mFiles=[];
 const mDraw=()=>{mList.innerHTML='';const T=window.DKPDF2;mFiles.forEach((f,i)=>{const bt=(t,fn)=>h('button',{type:'button',class:'btn s',style:'padding:0 8px;margin:2px',onclick:fn},t);mList.append(h('div',{class:'ei-it'},...(T?T.thumbBox(f,h):[]),h('b',{title:f.name},(i+1)+'. '+f.name),h('div',null,bt('←',()=>{if(i>0){[mFiles[i-1],mFiles[i]]=[mFiles[i],mFiles[i-1]];mDraw()}}),bt('→',()=>{if(i<mFiles.length-1){[mFiles[i+1],mFiles[i]]=[mFiles[i],mFiles[i+1]];mDraw()}}),bt('✕',()=>{mFiles.splice(i,1);mDraw()}))))})};
 mIn.onchange=()=>{mFiles=mFiles.concat([...mIn.files]);mIn.value='';mDraw()};
 const merge=h('div',{class:'card'},h('b',null,'Διάλεξε PDF με τη σειρά που θέλεις να ενωθούν'),h('div',{style:'margin:8px 0'},mIn),mList,h('button',{class:'btn g',type:'button',onclick:async()=>{if(mFiles.length<2){msg('Διάλεξε τουλάχιστον 2 αρχεία.');return}try{await lib();const out=await PDFLib.PDFDocument.create();for(const f of mFiles){const d=await PDFLib.PDFDocument.load(await buf(f),{ignoreEncryption:true});(await out.copyPages(d,d.getPageIndices())).forEach(p=>out.addPage(p))}dl(new Blob([await out.save()],{type:'application/pdf'}),'synenomeno.pdf');msg('Έτοιμο: συγχωνεύτηκαν '+mFiles.length+' αρχεία.',1)}catch(e){msg('Σφάλμα: '+e.message)}}},'🔗 Συγχώνευση'));
 /* χωρισμός */
 const sIn=fileIn('application/pdf'),sR=h('input',{type:'text',placeholder:'π.χ. 1-3, 5, 8-10',style:'width:220px'});
 const sGrid=h('div');sIn.onchange=()=>{sGrid.innerHTML='';sR.value='';if(sIn.files[0]&&window.DKPDF2)sGrid.append(h('p',{class:'mu',style:'margin:6px 0'},'Πάτα πάνω στις σελίδες που θες.'),window.DKPDF2.pageGrid(sIn.files[0],h,sR))};
 const split=h('div',{class:'card'},h('b',null,'Εξαγωγή σελίδων από PDF'),h('div',{style:'margin:8px 0'},sIn),sGrid,h('div',{class:'row'},'Σελίδες:',sR,h('button',{class:'btn g',type:'button',onclick:async()=>{const f=sIn.files[0];if(!f){msg('Διάλεξε PDF.');return}try{await lib();const d=await PDFLib.PDFDocument.load(await buf(f),{ignoreEncryption:true}),n=d.getPageCount();const idx=[];sR.value.split(',').forEach(p=>{p=p.trim();if(!p)return;const m=p.match(/^(\d+)\s*-\s*(\d+)$/);if(m){for(let i=+m[1];i<=+m[2];i++)idx.push(i-1)}else if(/^\d+$/.test(p))idx.push(+p-1)});const ok=idx.filter(i=>i>=0&&i<n);if(!ok.length){msg('Γράψε έγκυρες σελίδες (το αρχείο έχει '+n+').');return}const out=await PDFLib.PDFDocument.create();(await out.copyPages(d,ok)).forEach(p=>out.addPage(p));dl(new Blob([await out.save()],{type:'application/pdf'}),'selides.pdf');msg('Έτοιμο: '+ok.length+' σελίδες από '+n+'.',1)}catch(e){msg('Σφάλμα: '+e.message)}}},'✂️ Εξαγωγή')));
 /* εικόνες σε PDF */
 const iIn=fileIn('image/jpeg,image/png,image/webp',1);
 const iTh=h('div',{class:'ei-list'});iIn.onchange=()=>{iTh.innerHTML='';[...iIn.files].forEach(f=>iTh.append(h('div',{class:'ei-it'},...(window.DKPDF2?window.DKPDF2.thumbBox(f,h):[]),h('b',{title:f.name},f.name))))};
 const toPdf=h('div',{class:'card'},h('b',null,'Φωτογραφίες σε PDF (μία ανά σελίδα)'),h('div',{style:'margin:8px 0'},iIn),iTh,h('button',{class:'btn g',type:'button',onclick:async()=>{if(!iIn.files.length){msg('Διάλεξε εικόνες.');return}try{await lib();const out=await PDFLib.PDFDocument.create();for(const f of iIn.files){let img;if(f.type==='image/jpeg')img=await out.embedJpg(await buf(f));else if(f.type==='image/png')img=await out.embedPng(await buf(f));else{const bm=await createImageBitmap(f),c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;c.getContext('2d').drawImage(bm,0,0);img=await out.embedJpg(await (await new Promise(r=>c.toBlob(r,'image/jpeg',.92))).arrayBuffer())}
   const A4=[595,842],land=img.width>img.height,pw=land?A4[1]:A4[0],ph=land?A4[0]:A4[1],sc=Math.min((pw-40)/img.width,(ph-40)/img.height),w=img.width*sc,hh=img.height*sc,pg=out.addPage([pw,ph]);pg.drawImage(img,{x:(pw-w)/2,y:(ph-hh)/2,width:w,height:hh})}
   dl(new Blob([await out.save()],{type:'application/pdf'}),'eikones.pdf');msg('Έτοιμο: '+iIn.files.length+' εικόνες σε PDF.',1)}catch(e){msg('Σφάλμα: '+e.message)}}},'📄 Δημιουργία PDF'));
 /* σμίκρυνση εικόνων */
 const zIn=fileIn('image/*',1),zW=h('input',{type:'number',value:1600,min:100,max:8000,style:'width:100px'}),zQ=h('input',{type:'range',min:30,max:100,value:80}),zF=h('select',null,h('option',{value:'image/jpeg'},'JPG'),h('option',{value:'image/webp'},'WebP'),h('option',{value:'image/png'},'PNG'));
 const zTh=h('div',{class:'ei-list'});zIn.onchange=()=>{zTh.innerHTML='';[...zIn.files].forEach(f=>zTh.append(h('div',{class:'ei-it'},...(window.DKPDF2?window.DKPDF2.thumbBox(f,h):[]),h('b',{title:f.name},f.name))))};
 const small=h('div',{class:'card'},h('b',null,'Σμίκρυνση και μετατροπή φωτογραφιών'),h('div',{style:'margin:8px 0'},zIn),zTh,h('div',{class:'row'},'Μέγιστο πλάτος:',zW,'px  Ποιότητα:',zQ,'Μορφή:',zF),h('button',{class:'btn g',type:'button',style:'margin-top:10px',onclick:async()=>{if(!zIn.files.length){msg('Διάλεξε εικόνες.');return}try{let n=0,before=0,after=0;for(const f of zIn.files){const bm=await createImageBitmap(f),sc=Math.min(1,(+zW.value||1600)/bm.width),c=document.createElement('canvas');c.width=Math.round(bm.width*sc);c.height=Math.round(bm.height*sc);const x=c.getContext('2d');if(zF.value==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(bm,0,0,c.width,c.height);const bl=await new Promise(r=>c.toBlob(r,zF.value,(+zQ.value)/100));before+=f.size;after+=bl.size;n++;const ex=zF.value==='image/png'?'png':zF.value==='image/webp'?'webp':'jpg';dl(bl,f.name.replace(/\.[^.]+$/,'')+'-mikro.'+ex);await new Promise(r=>setTimeout(r,250))}msg(`Έτοιμο: ${n} εικόνες, από ${(before/1048576).toFixed(1)} MB σε ${(after/1048576).toFixed(1)} MB.`,1)}catch(e){msg('Σφάλμα: '+e.message)}}},'🖼 Σμίκρυνση'));
 const X=window.DKPDF2?window.DKPDF2.tabs({h,lib,dl,msg}):[];
 const bar=h('div',{class:'tabs'},mkTab('Συγχώνευση PDF',merge),mkTab('Εξαγωγή σελίδων',split),mkTab('Εικόνες → PDF',toPdf),...X.map(x=>mkTab(x[0],x[1])),mkTab('Σμίκρυνση εικόνων',small));
 b.append(bar,panes,h('p',{class:'mu'},'Τα αρχεία δεν ανεβαίνουν πουθενά: όλα γίνονται μέσα στον browser σου. Η βιβλιοθήκη PDF φορτώνει την πρώτη φορά που θα τη χρειαστείς.'));tabs[0][0].click()}});

/* ───────── Μαθητολόγιο: εισαγωγή από Word / Excel και κοινή χρήση σε όλα τα εργαλεία ───────── */
const loadJs=(src,test)=>test()?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Δεν φορτώθηκε η βιβλιοθήκη (χρειάζεται internet την πρώτη φορά).'));document.head.append(s)});
async function readTables(file){const n=file.name.toLowerCase(),buf=await file.arrayBuffer();
 if(/\.(xlsx|xlsm|xls|ods)$/.test(n)){await loadJs('/ek/vendor/pk/xlsx.full.min.js',()=>window.XLSX);const wb=XLSX.read(buf,{type:'array'});return wb.SheetNames.map(s=>({name:s,rows:XLSX.utils.sheet_to_json(wb.Sheets[s],{header:1,blankrows:false,defval:''}).map(r=>r.map(c=>String(c).trim()))})).filter(t=>t.rows.length)}
 if(/\.docx$/.test(n)){await loadJs('/ek/vendor/pk/jszip.min.js',()=>window.JSZip);const z=await JSZip.loadAsync(buf),f=z.file('word/document.xml');if(!f)throw new Error('Μη έγκυρο αρχείο Word.');const x=new DOMParser().parseFromString(await f.async('string'),'application/xml'),W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const txt=el=>[...el.getElementsByTagNameNS(W,'t')].map(t=>t.textContent).join('').trim();const out=[];const body=x.getElementsByTagNameNS(W,'body')[0];let paras=[];
  for(const ch of body.children){if(ch.localName==='tbl'){out.push({name:'Πίνακας '+(out.length+1),rows:[...ch.getElementsByTagNameNS(W,'tr')].map(tr=>[...tr.children].filter(c=>c.localName==='tc').map(txt))})}else if(ch.localName==='p'){const t=txt(ch);if(t)paras.push([t])}}
  if(paras.length)out.push({name:'Κείμενο',rows:paras});return out.filter(t=>t.rows.length)}
 if(/\.doc$/.test(n))throw new Error('Το παλιό .doc δεν διαβάζεται. Αποθήκευσέ το από το Word ως .docx και ξαναδοκίμασε.');
 const text=new TextDecoder('utf-8').decode(buf).replace(/^\ufeff/,'');const rows=text.split(/\r?\n/).filter(l=>l.trim()).map(l=>/[;\t]/.test(l)?l.split(/[;\t]/).map(c=>c.trim()):/,/.test(l)&&n.endsWith('.csv')?l.split(',').map(c=>c.trim()):[l.trim()]);return[{name:'Αρχείο',rows}]}
const HDR=/(ονομα|όνομα|επώνυμο|επωνυμο|μαθητ|ονοματεπ|name|surname)/i,isNum=s=>/^[\d\s.,\-\/()αΑ]*$/.test(s)||/^\d+[.)]?$/.test(s);
function guessCols(rows){const ncol=Math.max(...rows.slice(0,40).map(r=>r.length),1);let hi=-1;for(let i=0;i<Math.min(6,rows.length);i++)if(rows[i].some(c=>HDR.test(c)&&c.length<40)){hi=i;break}
 if(hi>=0){const hd=rows[hi],sn=hd.findIndex(c=>/επώνυμο|επωνυμο|surname|last/i.test(c)),fn=hd.findIndex(c=>/^\s*(όνομα|ονομα|first|name)\s*$/i.test(c)),fl=hd.findIndex(c=>/ονοματεπ|μαθητ|full/i.test(c));
  if(fl>=0)return{hi,cols:[fl]};if(sn>=0&&fn>=0)return{hi,cols:[sn,fn]};if(sn>=0)return{hi,cols:[sn]};if(fn>=0)return{hi,cols:[fn]}}
 let best=0,bs=-1;for(let c=0;c<ncol;c++){const v=rows.slice(0,60).map(r=>r[c]||'').filter(Boolean);const sc=v.filter(s=>!isNum(s)&&s.length>2&&s.length<60).length;if(sc>bs){bs=sc;best=c}}return{hi,cols:[best]}}
const cleanName=s=>String(s).replace(/^\s*(\d+\s*[.)\-:]|[•·\-–*])\s*/,'').replace(/\s+/g,' ').trim();
function rosterDialog(tables){return new Promise(res=>{
 let ti=0,sel=[],hi=-1;const ov=h('div',{style:'position:fixed;inset:0;z-index:300;background:rgba(26,20,70,.6);display:grid;place-items:center;padding:12px'}),box=h('div',{class:'card',style:'max-width:760px;width:100%;max-height:92vh;overflow:auto;margin:0'});ov.append(box);document.body.append(ov);
 const close=v=>{ov.remove();res(v)};const ta=h('textarea',{style:'min-height:150px'});
 const names=rows=>rows.slice(hi+1).map(r=>cleanName(sel.map(c=>r[c]||'').filter(Boolean).join(' '))).filter(Boolean);
 function draw(){const t=tables[ti],g=guessCols(t.rows);if(draw.first!==ti){sel=g.cols.slice();hi=g.hi;draw.first=ti}
  const nc=Math.max(...t.rows.slice(0,40).map(r=>r.length),1),pv=t.rows.slice(0,6);
  const head=h('tr',null,Array.from({length:nc},(_,c)=>h('th',null,h('label',{style:'display:flex;gap:4px;align-items:center;font-weight:800'},h('input',{type:'checkbox',checked:sel.includes(c)?'':null,onchange:e=>{if(e.target.checked)sel.push(c);else sel=sel.filter(x=>x!==c);sel.sort((a,b)=>a-b);fill()}}),'Στήλη '+(c+1)))));
  const trs=pv.map((r,i)=>h('tr',{style:i<=hi?'opacity:.5;font-style:italic':''},Array.from({length:nc},(_,c)=>h('td',{style:sel.includes(c)?'background:#fef3c7':''},(r[c]||'').slice(0,28)))));
  const sh=tables.length>1?h('select',{onchange:e=>{ti=+e.target.value;draw()}},tables.map((x,i)=>h('option',{value:i,selected:i===ti?'':null},x.name+' ('+x.rows.length+' γραμμές)'))):null;
  box.innerHTML='';box.append(h('h3',{style:'margin:0 0 6px'},'📥 Μαθητολόγιο από αρχείο'),h('p',{class:'mu'},'Τσέκαρε τις στήλες με τα ονόματα (αν είναι χωριστά επώνυμο και όνομα, τσέκαρε και τις δύο). Οι γραμμές με πλάγια γράμματα (κεφαλίδα) δεν μπαίνουν.'),sh,h('div',{style:'overflow:auto;margin:8px 0'},h('table',{class:'t'},head,trs)),h('b',null,'Ονόματα που θα εισαχθούν (μπορείς να τα διορθώσεις):'),ta,h('div',{class:'row',style:'margin-top:10px'},h('button',{class:'btn g',type:'button',onclick:()=>{const l=ta.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(!l.length){alert('Η λίστα είναι κενή.');return}close(l)}},'✔ Χρήση αυτής της λίστας'),h('button',{class:'btn s',type:'button',onclick:()=>close(null)},'Άκυρο')));fill()}
 function fill(){ta.value=names(tables[ti].rows).join('\n')} draw();})}
async function importRosterFile(){return new Promise(res=>{const inp=h('input',{type:'file',accept:'.docx,.xlsx,.xls,.xlsm,.ods,.csv,.txt',style:'display:none'});document.body.append(inp);
 inp.onchange=async()=>{const f=inp.files[0];inp.remove();if(!f){res(null);return}try{const t=await readTables(f);if(!t.length)throw new Error('Δεν βρέθηκαν δεδομένα στο αρχείο.');res(await rosterDialog(t))}catch(e){alert('Σφάλμα: '+e.message);res(null)}};
 inp.addEventListener('cancel',()=>{inp.remove();res(null)});inp.click()})}
function applyRoster(nm){const txt=nm.join('\n'),uidr=()=>Math.random().toString(36).slice(2,9);
 store.set('roster',{names:nm,ts:Date.now()});store.set('names',txt);store.set('cn',txt);
 const up=(k,def,fn)=>{const o=store.get(k,null)||def;fn(o);store.set(k,o)};
 up('assess',{names:'',skills:'Χειρισμός ποντικιού\nΠληκτρολόγηση\nΔημιουργία εγγράφου\nΑσφάλεια στο διαδίκτυο',v:{}},o=>{o.names=txt});
 up('plk',{n:25,names:'',hist:[]},o=>{o.names=txt});
 up('kartes',{names:''},o=>{o.names=txt});
 up('seats',{names:'',desks:[]},o=>{o.names=txt});
 up('att',{names:'',d:{}},o=>{o.names=txt});
 store.set('helpersN',txt);store.set('helpersPool',[]);
 const D=store.get('dojo',null)||{cur:'c1',classes:[{id:'c1',name:'Η τάξη μου',students:[]}]};const c=D.classes.find(x=>x.id===D.cur)||D.classes[0];const have=new Set(c.students.map(s=>s.n));nm.forEach(n=>{if(!have.has(n))c.students.push({id:uidr(),n,seed:(Math.random()*1e6)|0,p:0})});D.ts=Date.now();store.set('dojo',D)}
const STU=['klirosi','dojo','vraveia','axiologisi','plickers','kartes','theseis','parousiologio','imerologio'];
function rosterBar(id){const R=store.get('roster',null),n=R&&R.names?R.names.length:0;
 const bt=(t,f,c)=>h('button',{class:'btn '+(c||'s'),type:'button',style:'padding:5px 12px;font-size:15px',onclick:f},t);
 const bar=h('div',{class:'nv-bar nv-noprint',style:'background:#eef2ff;border:3px solid var(--line);border-radius:14px;padding:8px 12px;margin-bottom:12px'},h('b',null,'👥 Μαθητολόγιο'),bt('📥 Εισαγωγή από Word / Excel',async()=>{const nm=await importRosterFile();if(!nm)return;if(!confirm('Θα εισαχθούν '+nm.length+' μαθητές και θα αντικαταστήσουν τις λίστες ονομάτων στα εργαλεία της τάξης (κλήρωση, θέσεις, παρουσιολόγιο, αξιολόγηση κ.λπ.). Συνέχεια;'))return;applyRoster(nm);openTool(id,false)},'g'));
 if(n)bar.append(bt('↻ Φόρτωση αποθηκευμένου ('+n+' μαθητές)',()=>{if(confirm('Να φορτωθούν οι '+n+' μαθητές στα εργαλεία;')){applyRoster(R.names);openTool(id,false)}}));return bar}
const _open=openTool;openTool=function(id,push){_open(id,push);if(STU.includes(id)){const b=$('#pBody');if(b)b.prepend(rosterBar(id))}};
tool({id:'mathitologio',g:1,icon:'👥',bg:'#c7d2fe',title:'Μαθητολόγιο (Word / Excel)',desc:'Φόρτωσε μία φορά τη λίστα της τάξης και την παίρνουν όλα τα εργαλεία.',run(b){
 const msg=h('div',{class:'note',style:'display:none'}),say=t=>{msg.style.display='block';msg.textContent=t};const R=store.get('roster',{names:[]}),ta=h('textarea',{style:'min-height:220px'});ta.value=(R.names||[]).join('\n');
 b.append(h('div',{class:'card'},h('p',null,'Φόρτωσε αρχείο Word (.docx) ή Excel (.xlsx, .xls, .csv) με τα ονόματα των μαθητών. Η λίστα θα εμφανιστεί σε όλα τα εργαλεία: κλήρωση, θέσεις τάξης, παρουσιολόγιο, βαθμολογία μαθητών, αξιολόγηση, βραβεία και κάρτες.'),h('div',{class:'row'},h('button',{class:'btn g',type:'button',onclick:async()=>{const nm=await importRosterFile();if(nm){ta.value=nm.join('\n');applyRoster(nm);say('✅ Εισήχθησαν '+nm.length+' μαθητές σε όλα τα εργαλεία.')}}},'📥 Εισαγωγή από Word / Excel')),h('p',{class:'mu'},'Το αρχείο διαβάζεται μέσα στον browser σου και δεν ανεβαίνει πουθενά.')),
  h('div',{class:'card'},h('b',null,'Τρέχουσα λίστα (μπορείς να τη διορθώσεις)'),ta,h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn',type:'button',onclick:()=>{const l=ta.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);applyRoster(l);say('✅ Αποθηκεύτηκε και εφαρμόστηκε σε όλα τα εργαλεία ('+l.length+' μαθητές).')}},'💾 Αποθήκευση και εφαρμογή σε όλα τα εργαλεία'))),msg)}});
})();
