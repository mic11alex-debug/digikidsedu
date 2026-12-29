/* Νέα εργαλεία τάξης και σχολείου (2). Λειτουργούν χωρίς internet, αποθηκεύουν στη συσκευή. Φορτώνεται από ergaleia.html */
(function(){
const st=document.createElement('style');st.textContent=`
.n2-tabs{margin:0 0 12px}
.n2-mem{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px;margin:10px 0}
.n2-c{position:relative;aspect-ratio:4/3;border:4px solid var(--line);border-radius:16px;cursor:pointer;font:800 clamp(15px,2.4vw,22px)/1.1 "Anek Greek",system-ui;display:grid;place-items:center;text-align:center;padding:6px;color:#1a1446;background:#7b4dff;box-shadow:0 5px 0 var(--line);overflow-wrap:anywhere;user-select:none}
.n2-c.back{color:#fff;font-size:34px}
.n2-c.up{background:#fff}.n2-c.ok{background:#bbf7d0;cursor:default}
.n2-mt{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin:10px 0}
.n2-mt button{display:block;width:100%;margin:0 0 8px;font:800 clamp(15px,2.2vw,20px) "Anek Greek",system-ui;color:#1a1446;background:#fff;border:3px solid var(--line);border-radius:14px;padding:10px;cursor:pointer;box-shadow:0 4px 0 var(--line)}
.n2-mt button.sel{background:#fde68a;outline:4px solid var(--grape)}.n2-mt button.ok{background:#bbf7d0;cursor:default}.n2-mt button.no{background:#fecaca}
.n2-big{font:800 clamp(24px,5vw,40px) "Anek Greek",system-ui;text-align:center;margin:8px 0}
.n2-wheel{display:flex;flex-wrap:wrap;gap:18px;align-items:flex-start;justify-content:center}
.n2-wheel canvas{max-width:100%;height:auto}
.n2-grp{border:4px solid var(--line);border-radius:18px;padding:10px 14px;background:var(--card);margin:10px 0}
.n2-grp h4{margin:0 0 6px;font-size:19px}
.n2-rl{display:inline-flex;align-items:center;gap:6px;border:3px solid var(--line);border-radius:999px;padding:4px 12px;margin:3px 6px 3px 0;font-weight:700;background:#fff;color:#1a1446}
.n2-rl i{font-style:normal;font-weight:800;background:#ffd23f;border-radius:999px;padding:0 8px;border:2px solid var(--line)}
.n2-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:12px 0}
.n2-opt{border:4px solid var(--line);border-radius:20px;padding:12px;text-align:center;color:#1a1446;box-shadow:0 5px 0 var(--line)}
.n2-opt button.v{display:block;width:100%;font:800 clamp(18px,3vw,26px) "Anek Greek",system-ui;background:#fff;color:#1a1446;border:3px solid var(--line);border-radius:14px;padding:12px 6px;cursor:pointer;box-shadow:0 4px 0 var(--line)}
.n2-opt .n{font:800 46px/1.1 "Anek Greek",system-ui}
.n2-bars .br{display:grid;grid-template-columns:minmax(80px,200px) 1fr 54px;align-items:center;gap:10px;margin:6px 0;font-weight:700}
.n2-bars .tr{height:30px;background:var(--dot);border:3px solid var(--line);border-radius:10px;overflow:hidden}
.n2-bars .fl{height:100%;transition:width .3s}
.n2-ob{border:3px solid var(--line);border-left-width:12px;border-radius:12px;padding:8px 12px;margin:8px 0;background:var(--card)}
.n2-ob small{color:var(--mu);font-weight:700}
.n2-bk{width:100%;border-collapse:separate;border-spacing:4px;min-width:640px}
.n2-bk th{background:var(--grape);color:#fff;border:3px solid var(--line);border-radius:10px;padding:6px}
.n2-bk td.p{background:var(--sun);color:#1a1446;font-weight:800;border:3px solid var(--line);border-radius:10px;padding:6px;text-align:center;white-space:nowrap}
.n2-bk td.s{height:48px;border:3px dashed var(--dot);border-radius:10px;text-align:center;cursor:pointer;font-weight:700;color:#1a1446;padding:2px 4px;overflow-wrap:anywhere;font-size:15px}
.n2-bk td.s:hover{border-color:var(--grape)}.n2-bk td.s.on{border:3px solid var(--line)}
.n2-sc{overflow-x:auto}
.n2-tb{width:100%;border-collapse:collapse}.n2-tb th,.n2-tb td{border:2px solid var(--line);padding:5px 8px;text-align:left}.n2-tb th{background:var(--code)}
.n2-let{width:100%;min-height:340px;font:16px/1.5 "Anek Greek",system-ui;white-space:pre-wrap}
@media(max-width:560px){.n2-mt{gap:8px}.n2-bars .br{grid-template-columns:80px 1fr 40px}}
`;document.head.appendChild(st);
const E=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const uid=()=>Math.random().toString(36).slice(2,9);
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const lines=t=>String(t||'').split('\n').map(s=>s.trim()).filter(Boolean);
const lg=(bg,inner)=>'data:image/svg+xml,'+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='"+bg+"'/>"+inner+"</svg>");
const K="stroke='#1a1446' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round'";
const CSS_PR='<style>.pr{font-family:Arial,sans-serif;color:#000}.pr h1{font-size:22px;margin:0 0 8px}.pr table{border-collapse:collapse;width:100%}.pr th,.pr td{border:1px solid #000;padding:5px 8px;text-align:left;font-size:13px}.pr th{background:#eee}.pr .pb{page-break-after:always}.pr pre{font:14px/1.5 Arial,sans-serif;white-space:pre-wrap;margin:0}</style>';
const today=()=>{const d=new Date();return String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear()};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const mon=d=>{const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
const PAL=['#fde68a','#fbcfe8','#bfdbfe','#bbf7d0','#fed7aa','#ddd6fe','#fecaca','#a7f3d0'];
const hue=s=>{let n=0;for(const c of String(s))n=(n*31+c.charCodeAt(0))>>>0;return PAL[n%PAL.length]};
const toast=m=>{const d=h('div',{style:'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1a1446;color:#fff;padding:10px 18px;border-radius:12px;font-weight:800;z-index:99999'},m);document.body.append(d);setTimeout(()=>d.remove(),1600)};
const note=t=>h('div',{class:'note'},t);
const tabsBar=(items,cur,on)=>{const w=h('div',{class:'tabs n2-tabs'});items.forEach(([k,l])=>w.append(h('button',{type:'button',class:k===cur?'on':'',onclick:()=>on(k)},l)));return w};

/* ───────── Κάρτες λέξεων ───────── */
tool({id:'lexeis',g:0,icon:'🃏',bg:'#fbcfe8',img:lg('#fce7f3',"<g "+K+"><rect x='5' y='14' width='24' height='32' rx='4' fill='#fff' transform='rotate(-8 17 30)'/><rect x='33' y='14' width='24' height='32' rx='4' fill='#fff' transform='rotate(6 45 30)'/><rect x='19' y='26' width='24' height='32' rx='4' fill='#7b4dff'/></g><path d='M16 22l2 4 4 .6-3 3 .8 4-3.8-2-3.8 2 .8-4-3-3 4-.6z' fill='#fde047' stroke='#1a1446' stroke-width='1.8' stroke-linejoin='round' transform='rotate(-8 17 30) translate(-2 -2)'/><path d='M44 22l2 4 4 .6-3 3 .8 4-3.8-2-3.8 2 .8-4-3-3 4-.6z' fill='#fde047' stroke='#1a1446' stroke-width='1.8' stroke-linejoin='round' transform='rotate(6 45 30) translate(2 -2)'/><text x='31' y='48' font-size='22' font-weight='800' text-anchor='middle' fill='#fff' font-family='Arial'>?</text>"),title:'Κάρτες λέξεων',desc:'Μνήμη, αντιστοίχιση και φυλλάδιο.',run(b){
 let D=store.get('lexkartes',null);if(!D||!D.sets||!D.sets.length)D={cur:0,sets:[{n:'Παράδειγμα: ζώα',t:'γάτα = cat\nσκύλος = dog\nπουλί = bird\nψάρι = fish\nάλογο = horse\nαγελάδα = cow'}]};
 const save=()=>store.set('lexkartes',D);let mode='set';
 const S=()=>D.sets[Math.min(D.cur,D.sets.length-1)];
 const pairs=()=>S().t.split('\n').map(l=>l.split(/\s*(?:=|\t)\s*/)).filter(a=>a.length>=2&&a[0].trim()&&a.slice(1).join('=').trim()).map(a=>({a:a[0].trim(),b:a.slice(1).join('=').trim()}));
 const root=h('div');b.append(root);let timer=0;
 function paint(){clearTimeout(timer);root.innerHTML='';
  root.append(tabsBar([['set','✏️ Το σετ μου'],['mem','🧠 Μνήμη'],['match','🔗 Αντιστοίχιση'],['sheet','🖨️ Φυλλάδιο']],mode,k=>{mode=k;paint()}));
  const P=pairs();
  if(mode==='set'){
   const sel=h('select',{onchange:()=>{D.cur=+sel.value;save();paint()}});D.sets.forEach((s,i)=>sel.append(h('option',{value:i,selected:i===D.cur?true:null},s.n)));
   const nm=h('input',{type:'text',value:S().n,style:'font-weight:800;width:min(360px,100%)',oninput:()=>{S().n=nm.value;save()}});
   const ta=h('textarea',{rows:12,style:'width:100%',oninput:()=>{S().t=ta.value;save();cnt.textContent=pairs().length+' ζευγάρια'}});ta.value=S().t;
   const cnt=h('b',null,P.length+' ζευγάρια');
   root.append(h('div',{class:'card'},h('div',{class:'row'},sel,nm,h('button',{class:'btn g',type:'button',onclick:()=>{D.sets.push({n:'Νέο σετ',t:''});D.cur=D.sets.length-1;save();paint()}},'➕ Νέο σετ'),h('button',{class:'btn r',type:'button',onclick:()=>{if(D.sets.length<2){alert('Χρειάζεται τουλάχιστον ένα σετ.');return}if(!confirm('Να διαγραφεί το σετ «'+S().n+'»;'))return;D.sets.splice(D.cur,1);D.cur=0;save();paint()}},'🗑️ Διαγραφή σετ')),
    h('p',{class:'mu'},'Ένα ζευγάρι σε κάθε γραμμή: λέξη = αντιστοιχία. Δουλεύει και με εικονίδια, π.χ. «🐱 = γάτα», και με πράξεις, π.χ. «6×7 = 42».'),ta,h('p',null,cnt)))}
  else if(P.length<2){root.append(note('Γράψε τουλάχιστον 2 ζευγάρια στο «Το σετ μου».'))}
  else if(mode==='mem'){
   const use=shuf(P).slice(0,10);const cards=shuf(use.flatMap((p,i)=>[{i,t:p.a},{i,t:p.b}]));let open=[],moves=0,done=0,lock=false;
   const info=h('p',{class:'n2-big'},'Κινήσεις: 0');const grid=h('div',{class:'n2-mem'});
   cards.forEach(c=>{const el=h('div',{class:'n2-c back'},'?');c.el=el;el.onclick=()=>{if(lock||c.ok||open.includes(c))return;c.el.className='n2-c up';c.el.textContent=c.t;open.push(c);if(open.length===2){moves++;info.textContent='Κινήσεις: '+moves;const[x,y]=open;if(x.i===y.i){x.ok=y.ok=true;x.el.className=y.el.className='n2-c ok';open=[];if(++done===use.length)info.textContent='🎉 Τα βρήκες όλα σε '+moves+' κινήσεις!'}else{lock=true;timer=setTimeout(()=>{open.forEach(z=>{z.el.className='n2-c back';z.el.textContent='?'});open=[];lock=false},1000)}}};grid.append(el)});
   root.append(info,grid,h('button',{class:'btn y',type:'button',onclick:paint},'🔄 Νέο παιχνίδι'))}
  else if(mode==='match'){
   const use=shuf(P).slice(0,8);const L=use.map((p,i)=>({i,t:p.a})),R=shuf(use.map((p,i)=>({i,t:p.b})));let selL=null,done=0,err=0;
   const info=h('p',{class:'n2-big'},'Λάθη: 0');const cl=h('div'),cr=h('div');
   const mk=(o,side)=>{const bt=h('button',{type:'button'},o.t);o.el=bt;bt.onclick=()=>{if(o.ok)return;if(side==='L'){if(selL)selL.el.classList.remove('sel');selL=o;bt.classList.add('sel')}else if(selL){if(selL.i===o.i){selL.ok=o.ok=true;selL.el.className=bt.className='ok';selL=null;if(++done===use.length)info.textContent='🎉 Σωστά όλα, με '+err+' λάθη!'}else{err++;info.textContent='Λάθη: '+err;bt.classList.add('no');setTimeout(()=>bt.classList.remove('no'),500)}}};return bt};
   L.forEach(o=>cl.append(mk(o,'L')));R.forEach(o=>cr.append(mk(o,'R')));
   root.append(info,h('p',{class:'mu',style:'text-align:center'},'Πάτα μια κάρτα αριστερά και μετά την αντιστοιχία της δεξιά.'),h('div',{class:'n2-mt'},cl,cr),h('button',{class:'btn y',type:'button',onclick:paint},'🔄 Νέο παιχνίδι'))}
  else{
   root.append(h('div',{class:'card'},h('p',null,'Φυλλάδιο με '+P.length+' ζευγάρια: ο μαθητής γράφει δίπλα σε κάθε αριθμό το γράμμα της σωστής αντιστοιχίας. Η δεύτερη σελίδα έχει τις απαντήσεις.'),h('button',{class:'btn g',type:'button',onclick:()=>{
    const sh=shuf(P.map((p,i)=>({i,t:p.b})));const let_=i=>String.fromCharCode(945+i);
    const pos={};sh.forEach((o,k)=>pos[o.i]=k);
    const rows=P.map((p,i)=>'<tr><td style="width:36px">'+(i+1)+'.</td><td>'+E(p.a)+'</td><td style="width:80px"></td><td style="width:36px">'+let_(i)+'.</td><td>'+E(sh[i].t)+'</td></tr>').join('');
    const ans=P.map((p,i)=>(i+1)+' → '+let_(pos[i])).join('&nbsp;&nbsp; ');
    printHTML(CSS_PR+'<div class="pr"><div class="pb"><h1>'+E(S().n)+'</h1><p>Όνομα: ______________________ &nbsp; Ημερομηνία: __________</p><table><tr><th></th><th>Λέξη</th><th>Γράμμα</th><th></th><th>Αντιστοιχία</th></tr>'+rows+'</table></div><h1>Απαντήσεις</h1><p style="font-size:16px;line-height:1.8">'+ans+'</p></div>')}},'🖨️ Εκτύπωση φυλλαδίου')))}
 }
 paint();return()=>clearTimeout(timer)}});

/* ───────── Τροχός τύχης ───────── */
tool({id:'troxos',g:0,icon:'🎡',bg:'#fde68a',img:lg('#fef9c3',"<g "+K+"><circle cx='32' cy='36' r='24' fill='#fff'/><path d='M32 36L32 12A24 24 0 0 1 52.8 24z' fill='#f87171'/><path d='M32 36L52.8 24A24 24 0 0 1 52.8 48z' fill='#fde047'/><path d='M32 36L52.8 48A24 24 0 0 1 32 60z' fill='#4ade80'/><path d='M32 36L32 60A24 24 0 0 1 11.2 48z' fill='#38bdf8'/><path d='M32 36L11.2 48A24 24 0 0 1 11.2 24z' fill='#c084fc'/><path d='M32 36L11.2 24A24 24 0 0 1 32 12z' fill='#fb923c'/><circle cx='32' cy='36' r='5' fill='#fff'/><path d='M26 4h12l-6 12z' fill='#1a1446'/></g>"),title:'Τροχός τύχης',desc:'Γυρνάς τον τροχό και βγαίνει όνομα.',run(b){
 const D=store.get('troxos',null)||{t:'Άννα\nΜάριος\nΕλένη\nΓιώργος\nΜαρία\nΝίκος',rm:true};
 const save=()=>store.set('troxos',D);
 const COL=['#f87171','#fde047','#4ade80','#38bdf8','#c084fc','#fb923c','#f472b6','#2dd4bf'];
 const cv=h('canvas',{width:440,height:440});const g=cv.getContext('2d');let rot=0,spinning=false,raf=0;
 const res=h('div',{class:'n2-big',style:'min-height:56px'},'');
 const ta=h('textarea',{rows:12,style:'width:min(260px,100%)',oninput:()=>{D.t=ta.value;save();draw()}});ta.value=D.t;
 const rm=h('input',{type:'checkbox',onchange:()=>{D.rm=rm.checked;save()}});rm.checked=D.rm;
 const names=()=>lines(D.t);
 function draw(){const N=names(),W=440,c=W/2,r=c-14;g.clearRect(0,0,W,W);
  if(!N.length){g.fillStyle='#888';g.font='800 22px sans-serif';g.textAlign='center';g.fillText('Γράψε ονόματα δεξιά',c,c);return}
  const sg=Math.PI*2/N.length;
  N.forEach((n,i)=>{const a=rot+i*sg;g.beginPath();g.moveTo(c,c);g.arc(c,c,r,a,a+sg);g.closePath();g.fillStyle=COL[i%COL.length];g.fill();g.lineWidth=3;g.strokeStyle='#1a1446';g.stroke();
   g.save();g.translate(c,c);g.rotate(a+sg/2);g.fillStyle='#1a1446';g.textAlign='right';g.textBaseline='middle';const fs=Math.max(11,Math.min(24,Math.floor(sg*r*0.5)));g.font='800 '+fs+'px "Anek Greek",sans-serif';let t=n;while(t.length>2&&g.measureText(t).width>r-52)t=t.slice(0,-1);if(t!==n)t+='…';g.fillText(t,r-14,0);g.restore()});
  g.beginPath();g.arc(c,c,26,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=4;g.strokeStyle='#1a1446';g.stroke();
  g.beginPath();g.moveTo(c-16,2);g.lineTo(c+16,2);g.lineTo(c,40);g.closePath();g.fillStyle='#1a1446';g.fill()}
 function spin(){const N=names();if(spinning||N.length<1)return;if(N.length===1){res.textContent='🎉 '+N[0];return}
  spinning=true;res.textContent='…';const start=rot,total=Math.PI*2*(5+Math.random()*3)+Math.random()*Math.PI*2,T=4200,t0=performance.now();
  const step=t=>{const k=Math.min(1,(t-t0)/T),e=1-Math.pow(1-k,3);rot=start+total*e;draw();if(k<1)raf=requestAnimationFrame(step);else{spinning=false;const sg=Math.PI*2/N.length,ang=((-Math.PI/2-rot)%(Math.PI*2)+Math.PI*2)%(Math.PI*2),i=Math.floor(ang/sg)%N.length;res.textContent='🎉 '+N[i];if(D.rm){const L=lines(D.t);L.splice(i,1);D.t=L.join('\n');ta.value=D.t;save();setTimeout(draw,1200)}}};
  raf=requestAnimationFrame(step)}
 b.append(h('div',{class:'n2-wheel'},h('div',null,cv,res,h('div',{style:'text-align:center'},h('button',{class:'btn y',type:'button',style:'font-size:24px',onclick:spin},'🎡 Γύρνα!'))),
  h('div',{class:'card',style:'margin:0'},h('b',null,'Ονόματα ή θέματα (ένα σε κάθε γραμμή)'),h('br'),ta,h('label',{style:'display:block;margin:8px 0'},rm,' Αφαίρεση του νικητή από τον τροχό'),h('div',{class:'row'},h('button',{class:'btn s',type:'button',onclick:()=>{D.t=shuf(lines(D.t)).join('\n');ta.value=D.t;save();draw()}},'🔀 Ανάμειξη'),h('button',{class:'btn s',type:'button',onclick:()=>{if(confirm('Να σβηστεί η λίστα;')){D.t='';ta.value='';save();res.textContent='';draw()}}},'🗑️ Καθαρισμός')))));
 draw();return()=>cancelAnimationFrame(raf)}});

/* ───────── Ρόλοι ομάδας ───────── */
tool({id:'roloi',g:0,icon:'🎭',bg:'#ddd6fe',img:lg('#ede9fe',"<g "+K+"><circle cx='14' cy='24' r='7' fill='#fca5a5'/><path d='M4 46q0-14 10-14t10 14z' fill='#f87171'/><circle cx='32' cy='20' r='7' fill='#fde047'/><path d='M22 42q0-14 10-14t10 14z' fill='#facc15'/><circle cx='50' cy='24' r='7' fill='#86efac'/><path d='M40 46q0-14 10-14t10 14z' fill='#4ade80'/></g><path d='M12 54Q32 62 52 54' fill='none' stroke='#7b4dff' stroke-width='3.5' stroke-linecap='round'/><path d='M46 49l7 4-8 3z' fill='#7b4dff' stroke='#7b4dff' stroke-width='2' stroke-linejoin='round'/>"),title:'Ρόλοι ομάδας',desc:'Μοιράζει και αλλάζει ρόλους στις ομάδες.',run(b){
 const D=store.get('roloi',null)||{roles:'Γραμματέας\nΕκφωνητής\nΧρονομέτρης\nΥπεύθυνος υλικών',groups:'Ομάδα 1: Άννα, Μάριος, Ελένη, Γιώργος\nΟμάδα 2: Μαρία, Νίκος, Σοφία, Δημήτρης',round:0};
 const save=()=>store.set('roloi',D);
 const rt=h('textarea',{rows:6,style:'width:100%',oninput:()=>{D.roles=rt.value;save();draw()}});rt.value=D.roles;
 const gt=h('textarea',{rows:6,style:'width:100%',oninput:()=>{D.groups=gt.value;save();draw()}});gt.value=D.groups;
 const out=h('div');const rl=h('b',null,'');
 const grp=()=>lines(D.groups).map((l,i)=>{const m=l.match(/^([^:]{1,40}):(.*)$/);return m?{n:m[1].trim(),m:m[2].split(/[,;]/).map(s=>s.trim()).filter(Boolean)}:{n:'Ομάδα '+(i+1),m:l.split(/[,;]/).map(s=>s.trim()).filter(Boolean)}});
 function plan(){return grp().map(g=>{const R=lines(D.roles);while(R.length<g.m.length)R.push('Βοηθός');const n=R.length;return {n:g.n,a:g.m.map((x,i)=>({x,r:R[(i+D.round)%n]}))}})}
 function draw(){rl.textContent='Γύρος '+(D.round+1);out.innerHTML='';plan().forEach(g=>{const c=h('div',{class:'n2-grp'},h('h4',null,g.n));g.a.forEach(a=>c.append(h('span',{class:'n2-rl'},h('i',null,a.r),a.x)));out.append(c)})}
 b.append(h('div',{class:'card'},h('div',{class:'row',style:'align-items:flex-start'},h('div',{style:'flex:1;min-width:220px'},h('b',null,'Ρόλοι (ένας σε κάθε γραμμή)'),rt),h('div',{style:'flex:2;min-width:260px'},h('b',null,'Ομάδες: «Όνομα ομάδας: μέλη χωρισμένα με κόμμα»'),gt))),
  h('div',{class:'row nv-noprint'},rl,h('button',{class:'btn g',type:'button',onclick:()=>{D.round++;save();draw()}},'➡️ Επόμενος γύρος (αλλαγή ρόλων)'),h('button',{class:'btn s',type:'button',onclick:()=>{D.round=0;save();draw()}},'↩️ Από την αρχή'),h('button',{class:'btn s',type:'button',onclick:()=>printHTML(CSS_PR+'<div class="pr"><h1>Ρόλοι ομάδων – γύρος '+(D.round+1)+'</h1><table><tr><th>Ομάδα</th><th>Ρόλοι</th></tr>'+plan().map(g=>'<tr><td>'+E(g.n)+'</td><td>'+g.a.map(a=>E(a.x)+': <b>'+E(a.r)+'</b>').join('<br>')+'</td></tr>').join('')+'</table></div>')},'🖨️ Εκτύπωση')),out);
 draw()}});

function classVote(b){
 const api=(op,o)=>fetch('/api/room/'+op,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o||{})}).then(async r=>{let j={};try{j=await r.json()}catch(e){}if(!r.ok&&!j.error)j.error='Κάτι πήγε στραβά.';return j}).catch(()=>({error:'Δεν υπάρχει σύνδεση στο διαδίκτυο.'}));
 let R=store.get('psi_cls',null);if(R&&Date.now()-R.ts>6*3600e3){R=null;store.set('psi_cls',null)}
 const BC=['#f87171','#facc15','#4ade80','#38bdf8','#a78bfa','#fb923c'];
 let st=null,timer=0,C=store.get('psi_cfg',null)||{q:'Τι θα κάνουμε σήμερα;',o:['Παιχνίδι','Ανάγνωση','Ζωγραφική']},tm=0;
 const root=h('div');b.append(root);
 const A=(op,o)=>api(op,{code:R.code,key:R.key,...o});
 const push=()=>{store.set('psi_cfg',C);clearTimeout(tm);tm=setTimeout(async()=>{const r=await A('vset',{vq:C.q,vo:C.o.map(x=>x.trim()||'—')});if(!r.error){st=r;res()}},400)};
 async function poll(){if(!R)return;const r=await A('vstate');if(r.error){if(/Δεν βρέθηκε/.test(r.error)){store.set('psi_cls',null);R=null;clearInterval(timer);paint()}return}st=r;res()}
 const out=h('div'),btnO=h('button',{class:'btn s',type:'button',onclick:async()=>{const r=await A('vset',{vopen:!(st&&st.open)});if(!r.error){st=r;res()}}},'⏸ Κλείσιμο ψηφοφορίας');
 function res(){if(!st)return;btnO.textContent=st.open?'⏸ Κλείσιμο ψηφοφορίας':'▶ Άνοιγμα ψηφοφορίας';out.textContent='';const mx=Math.max(1,...st.counts);
  st.o.forEach((t,i)=>out.append(h('div',{class:'br',style:'display:flex;align-items:center;gap:8px;margin:8px 0;font-weight:800;font-size:20px'},h('span',{style:'width:30%;min-width:90px'},t),h('div',{style:'flex:1;height:30px;border:3px solid #1a1446;border-radius:10px;overflow:hidden;background:#fff'},h('div',{style:'height:100%;width:'+(st.counts[i]/mx*100)+'%;background:'+BC[i%6]})),h('b',{style:'width:110px;text-align:right;white-space:nowrap;font-size:17px'},st.counts[i]+(st.total?' ('+Math.round(st.counts[i]/st.total*100)+'%)':'')))));
  out.append(h('p',{class:'mu'},'Ψήφισαν '+st.total+' από '+st.np+' μαθητές'+(st.open?'':' · 🔒 κλειστή')))}
 const ed=h('div');
 function drawEd(){ed.textContent='';C.o.forEach((o,i)=>{const inp=h('input',{type:'text',value:o,maxlength:40,placeholder:'Επιλογή '+(i+1),style:'flex:1;min-width:0;font-weight:700',oninput:()=>{C.o[i]=inp.value;push()}});
   ed.append(h('div',{class:'row',style:'margin:4px 0;flex-wrap:nowrap'},h('span',{style:'font-weight:800;width:22px'},i+1+'.'),inp,h('button',{class:'btn s',type:'button',style:'padding:2px 10px',title:'Αφαίρεση',onclick:()=>{if(C.o.length<=2)return;C.o.splice(i,1);drawEd();push()}},'✕')))});
  if(C.o.length<6)ed.append(h('button',{class:'btn g',type:'button',onclick:()=>{C.o.push('');drawEd();push()}},'➕ Δική μου επιλογή'))}
 function paint(){root.textContent='';clearInterval(timer);
  if(!R){root.append(h('div',{class:'card'},h('h3',{style:'margin-top:0'},'Ψηφοφορία τάξης'),h('p',{class:'mu'},'Οι μαθητές μπαίνουν με κωδικό από τη δική τους συσκευή και ψηφίζουν. Τα αποτελέσματα εμφανίζονται εδώ.'),h('button',{class:'btn g',type:'button',onclick:async()=>{const r=await api('create',{});if(r.error){toast(r.error);return}R={code:r.code,key:r.key,ts:Date.now()};store.set('psi_cls',R);const s=await A('vset',{vq:C.q,vo:C.o.map(x=>x.trim()||'—')});paint()}},'Άνοιγμα τάξης')));return}
  const q=h('input',{type:'text',value:C.q,maxlength:140,style:'width:100%;font-size:22px;font-weight:800',oninput:()=>{C.q=q.value;push()}});
  drawEd();
  root.append(h('div',{class:'card',style:'margin:0 0 10px'},h('div',{class:'row',style:'align-items:center'},h('div',null,h('div',{class:'mu',style:'font-size:13px'},'Κωδικός τάξης'),h('div',{style:'font:800 38px/1 "Anek Greek",system-ui;letter-spacing:6px'},R.code)),h('div',{style:'flex:1;min-width:220px'},h('div',{class:'mu',style:'font-size:13px'},'Οι μαθητές ανοίγουν αυτή τη σελίδα και γράφουν τον κωδικό:'),h('div',{style:'font-weight:800;word-break:break-all'},location.host+'/psifise.html?c='+R.code)),h('button',{class:'btn s',type:'button',onclick:()=>{const u=location.origin+'/psifise.html?c='+R.code;try{navigator.clipboard.writeText(u);toast('Αντιγράφηκε')}catch(e){}}},'📋 Αντιγραφή συνδέσμου'))),
   h('div',{class:'card'},q,h('div',{style:'margin-top:10px'},ed)),h('div',{class:'card'},out),
   h('div',{class:'row nv-noprint'},btnO,h('button',{class:'btn s',type:'button',onclick:async()=>{if(!confirm('Μηδενισμός όλων των ψήφων;'))return;const r=await A('vreset');if(!r.error){st=r;res()}}},'🔄 Μηδενισμός ψήφων'),h('button',{class:'btn s',type:'button',onclick:()=>{if(confirm('Κλείσιμο τάξης;')){store.set('psi_cls',null);R=null;paint()}}},'Κλείσιμο τάξης')));
  poll();timer=setInterval(()=>{if(!document.hidden)poll()},2500)}
 paint();return()=>{clearInterval(timer);clearTimeout(tm)}}

/* ───────── Ψηφοφορία τάξης ───────── */
tool({id:'psifoforia',g:0,icon:'🗳️',bg:'#bae6fd',img:lg('#e0f2fe',"<g "+K+"><rect x='7' y='36' width='12' height='20' fill='#f87171'/><rect x='24' y='22' width='12' height='34' fill='#fde047'/><rect x='41' y='30' width='12' height='26' fill='#4ade80'/></g><path d='M4 57h56' stroke='#1a1446' stroke-width='3' stroke-linecap='round'/><circle cx='47' cy='14' r='10' fill='#fff' stroke='#1a1446' stroke-width='2.5'/><path d='M42 14l4 4 7-8' fill='none' stroke='#16a34a' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'/>"),title:'Ψηφοφορία τάξης',desc:'Γρήγορη ψηφοφορία με γράφημα.',run(b0){let stopC=null;const b=h('div'),bc=h('div',{style:'display:none'});const m0=h('button',{class:'btn s on',type:'button',onclick:()=>mode(0)},'🗳️ Δική μου'),m1=h('button',{class:'btn s',type:'button',onclick:()=>mode(1)},'👥 Τάξη (με κωδικό)');const mode=k=>{m0.classList.toggle('on',!k);m1.classList.toggle('on',!!k);b.style.display=k?'none':'';bc.style.display=k?'':'none';if(stopC){stopC();stopC=null}if(k){bc.textContent='';stopC=classVote(bc)}};b0.append(h('div',{class:'nv-bar nv-noprint'},m0,m1),b,bc);
 const OC=['#fecaca','#fde68a','#bbf7d0','#bfdbfe','#ddd6fe','#fed7aa'],BC=['#f87171','#facc15','#4ade80','#38bdf8','#a78bfa','#fb923c'];
 const TPL={'Ναι / Όχι':['Ναι','Όχι'],'👍 / 👎':['👍','👎'],'Α / Β / Γ':['Α','Β','Γ'],'Ναι / Όχι / Δεν ξέρω':['Ναι','Όχι','Δεν ξέρω']};
 const D=store.get('psifos',null)||{q:'Τι θα κάνουμε σήμερα;',o:[{t:'Παιχνίδι',n:0},{t:'Ανάγνωση',n:0},{t:'Ζωγραφική',n:0}],h:[]};
 const save=()=>store.set('psifos',D);const out=h('div');
 const total=()=>D.o.reduce((a,x)=>a+x.n,0);
 function draw(){out.innerHTML='';const tot=total(),mx=Math.max(1,...D.o.map(x=>x.n));
  const grid=h('div',{class:'n2-opts'});D.o.forEach((o,i)=>{grid.append(h('div',{class:'n2-opt',style:'background:'+OC[i%6]},h('button',{class:'v',type:'button',onclick:()=>{o.n++;save();draw()}},o.t),h('div',{class:'n',style:'margin-top:6px'},o.n),h('button',{class:'btn s',type:'button',style:'padding:2px 12px;font-size:15px',onclick:()=>{if(o.n>0)o.n--;save();draw()}},'−1')))});
  const bars=h('div',{class:'n2-bars card'});D.o.forEach((o,i)=>bars.append(h('div',{class:'br'},h('span',null,o.t),h('div',{class:'tr'},h('div',{class:'fl',style:'width:'+(o.n/mx*100)+'%;background:'+BC[i%6]})),h('b',null,o.n+(tot?' ('+Math.round(o.n/tot*100)+'%)':'')))));
  bars.append(h('p',{class:'mu',style:'margin:6px 0 0'},'Σύνολο ψήφων: '+tot));
  out.append(grid,bars)}
 const q=h('input',{type:'text',value:D.q,style:'width:100%;font-size:22px;font-weight:800',oninput:()=>{D.q=q.value;save()}});
 const ed=h('div');
 function drawEd(foc){ed.textContent='';D.o.forEach((o,i)=>{const inp=h('input',{type:'text',value:o.t,placeholder:'Επιλογή '+(i+1),style:'flex:1;min-width:0;font-weight:700',oninput:()=>{o.t=inp.value;save();draw()}});
   ed.append(h('div',{class:'row',style:'margin:4px 0;flex-wrap:nowrap'},h('span',{style:'font-weight:800;width:22px'},i+1+'.'),inp,h('button',{class:'btn s',type:'button',style:'padding:2px 10px',title:'Αφαίρεση',onclick:()=>{if(D.o.length<=2){alert('Χρειάζονται τουλάχιστον 2 επιλογές.');return}D.o.splice(i,1);save();drawEd();draw()}},'✕')));if(foc===i)setTimeout(()=>{inp.focus();inp.select()},30)});
  if(D.o.length<6)ed.append(h('button',{class:'btn g',type:'button',onclick:()=>{D.o.push({t:'',n:0});save();drawEd(D.o.length-1);draw()}},'➕ Δική μου επιλογή'))}
 const tp=h('select',{onchange:()=>{if(!tp.value)return;D.o=TPL[tp.value].map(t=>({t,n:0}));tp.value='';save();drawEd();draw()}},h('option',{value:''},'Έτοιμες επιλογές…'),Object.keys(TPL).map(k=>h('option',{value:k},k)));
 const hist=h('div');
 function drawH(){hist.innerHTML='';if(!D.h.length)return;hist.append(h('h3',null,'Αποθηκευμένα αποτελέσματα'));D.h.slice().reverse().forEach((r,ri)=>{const i=D.h.length-1-ri;hist.append(h('div',{class:'n2-ob',style:'border-left-color:#7b4dff'},h('b',null,r.q),h('br'),h('small',null,r.d+' · '+r.o.map(x=>x.t+': '+x.n).join(' · ')),' ',h('button',{class:'btn s',type:'button',style:'padding:0 10px;font-size:14px',onclick:()=>{D.h.splice(i,1);save();drawH()}},'✕')))})}
 b.append(h('div',{class:'card'},q,h('div',{style:'margin-top:10px'},h('b',null,'Οι επιλογές της ψηφοφορίας (έως 6)'),ed,h('div',{style:'margin-top:6px'},tp))),out,
  h('div',{class:'row nv-noprint'},h('button',{class:'btn g',type:'button',onclick:()=>{D.h.push({q:D.q,d:today(),o:D.o.map(x=>({t:x.t,n:x.n}))});D.h=D.h.slice(-20);save();drawH()}},'💾 Αποθήκευση αποτελέσματος'),h('button',{class:'btn r',type:'button',onclick:()=>{D.o.forEach(x=>x.n=0);save();draw()}},'🔄 Μηδενισμός ψήφων'),h('button',{class:'btn s',type:'button',onclick:()=>printHTML(CSS_PR+'<div class="pr"><h1>'+E(D.q)+'</h1><table><tr><th>Επιλογή</th><th>Ψήφοι</th></tr>'+D.o.map(x=>'<tr><td>'+E(x.t)+'</td><td>'+x.n+'</td></tr>').join('')+'</table><p>Σύνολο: '+total()+' · '+today()+'</p></div>')},'🖨️ Εκτύπωση')),hist);
 drawEd();draw();drawH();if(store.get('psi_cls',null))mode(1);return()=>{if(stopC)stopC()}}});

/* ───────── Ημερολόγιο παρατηρήσεων ───────── */
tool({id:'paratiriseis',g:1,icon:'📝',bg:'#bbf7d0',img:lg('#dcfce7',"<g "+K+"><rect x='9' y='7' width='38' height='50' rx='5' fill='#fff'/><path d='M9 15h38' /></g><g stroke='#1a1446' stroke-width='2.2' stroke-linecap='round'><path d='M16 24h24M16 31h24M16 38h16'/></g><g fill='#7b4dff' stroke='#1a1446' stroke-width='2'><circle cx='14' cy='11' r='1.6'/><circle cx='22' cy='11' r='1.6'/><circle cx='30' cy='11' r='1.6'/><circle cx='38' cy='11' r='1.6'/></g><g "+K+"><path d='M40 50l14-26 6 3-14 26-8 3z' fill='#fde047'/><path d='M52 28l5 3' /></g><circle cx='20' cy='49' r='6' fill='#86efac' stroke='#1a1446' stroke-width='2'/><path d='M17.5 49.5q2.5 3 5 0' fill='none' stroke='#1a1446' stroke-width='1.8' stroke-linecap='round'/>"),title:'Ημερολόγιο παρατηρήσεων',desc:'Σημειώσεις ανά μαθητή.',run(b){
 const CAT=[['Πρόοδος','#86efac'],['Συμπεριφορά','#fde047'],['Επικοινωνία με γονείς','#93c5fd'],['Σημαντικό','#fca5a5'],['Άλλο','#d8b4fe']];
 const D=store.get('parat',null)||{st:[],e:[]};const save=()=>store.set('parat',D);let fs='',q='';
 const list=h('div');
 const sel=h('select'),fsel=h('select',{onchange:()=>{fs=fsel.value;draw()}}),cat=h('select');CAT.forEach(([n])=>cat.append(h('option',null,n)));
 const dt=h('input',{type:'date',value:iso(new Date())}),tx=h('textarea',{rows:3,style:'width:100%',placeholder:'Η παρατήρηση…'});
 const names=h('textarea',{rows:6,style:'width:min(300px,100%)',oninput:()=>{D.st=lines(names.value);save();fill()}});names.value=D.st.join('\n');
 function fill(){[sel,fsel].forEach(s=>{const cur=s.value;s.innerHTML='';if(s===fsel)s.append(h('option',{value:''},'Όλοι οι μαθητές'));D.st.forEach(n=>s.append(h('option',{value:n},n)));if(cur&&D.st.includes(cur))s.value=cur});fsel.value=D.st.includes(fs)?fs:'';draw()}
 const sub=()=>D.e.filter(e=>(!fs||e.s===fs)&&(!q||(e.t+' '+e.s).toLowerCase().includes(q))).sort((a,c)=>c.d.localeCompare(a.d));
 function draw(){list.innerHTML='';const L=sub();if(!L.length)list.append(h('p',{class:'mu'},'Δεν υπάρχουν παρατηρήσεις.'));
  L.forEach(e=>{const c=(CAT.find(x=>x[0]===e.c)||CAT[4])[1];list.append(h('div',{class:'n2-ob',style:'border-left-color:'+c},h('small',null,e.d.split('-').reverse().join('/')+' · '+e.s+' · '+e.c),h('div',{style:'white-space:pre-wrap'},e.t),h('button',{class:'btn s nv-noprint',type:'button',style:'padding:0 10px;font-size:14px',onclick:()=>{if(confirm('Να διαγραφεί η παρατήρηση;')){D.e=D.e.filter(x=>x!==e);save();draw()}}},'🗑️')))})}
 const search=h('input',{type:'text',placeholder:'🔍 Αναζήτηση…',oninput:()=>{q=search.value.toLowerCase();draw()}});
 b.append(note('🔒 Οι σημειώσεις αποθηκεύονται μόνο σε αυτή τη συσκευή.'),
  h('details',null,h('summary',null,'👧 Μαθητές της τάξης (ένα όνομα σε κάθε γραμμή)'),names),
  h('div',{class:'card'},h('div',{class:'row'},sel,dt,cat),h('div',{style:'margin:8px 0'},tx),h('button',{class:'btn g',type:'button',onclick:()=>{if(!sel.value){alert('Πρόσθεσε πρώτα μαθητές.');return}if(!tx.value.trim())return;D.e.push({id:uid(),s:sel.value,d:dt.value||iso(new Date()),c:cat.value,t:tx.value.trim()});tx.value='';save();draw()}},'➕ Αποθήκευση παρατήρησης')),
  h('div',{class:'row nv-noprint'},fsel,search,h('button',{class:'btn s',type:'button',onclick:async()=>{const L=sub().slice().reverse();if(!L.length){alert('Δεν υπάρχουν παρατηρήσεις.');return}try{await new Promise((ok,no)=>{if(window.XLSX)return ok();const sc=document.createElement('script');sc.src='/ek/vendor/pk/xlsx.full.min.js';sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});const ws=XLSX.utils.aoa_to_sheet([['Ημερομηνία','Μαθητής','Κατηγορία','Παρατήρηση']].concat(L.map(e=>[e.d.split('-').reverse().join('/'),e.s,e.c,e.t])));ws['!cols']=[{wch:12},{wch:22},{wch:22},{wch:80}];const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Παρατηρήσεις');const bl=new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})]),u=URL.createObjectURL(bl),a=h('a',{href:u,download:'Παρατηρήσεις'+(fs?' - '+fs:'')+'.xlsx'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}catch(x){alert('Δεν δημιουργήθηκε το Excel.')}}},'📊 Εξαγωγή σε Excel'),h('button',{class:'btn s',type:'button',onclick:()=>{const L=sub().slice().reverse();if(!L.length){alert('Δεν υπάρχουν παρατηρήσεις.');return}const html='<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Παρατηρήσεις</title></head><body style="font-family:Arial"><h2>Παρατηρήσεις'+(fs?': '+E(fs):'')+'</h2><table border="1" cellpadding="5" style="border-collapse:collapse;width:100%"><tr><th>Ημ/νία</th>'+(fs?'':'<th>Μαθητής</th>')+'<th>Κατηγορία</th><th>Παρατήρηση</th></tr>'+L.map(e=>'<tr><td>'+e.d.split('-').reverse().join('/')+'</td>'+(fs?'':'<td>'+E(e.s)+'</td>')+'<td>'+E(e.c)+'</td><td>'+E(e.t).replace(/\n/g,'<br>')+'</td></tr>').join('')+'</table></body></html>';const u=URL.createObjectURL(new Blob(['\ufeff'+html],{type:'application/msword'})),a=h('a',{href:u,download:'Παρατηρήσεις'+(fs?' - '+fs:'')+'.doc'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}},'📄 Εξαγωγή σε Word'),h('button',{class:'btn s',type:'button',onclick:()=>{const L=sub().slice().reverse();if(!L.length)return;printHTML(CSS_PR+'<div class="pr"><h1>Παρατηρήσεις'+(fs?': '+E(fs):'')+'</h1><table><tr><th>Ημ/νία</th>'+(fs?'':'<th>Μαθητής</th>')+'<th>Κατηγορία</th><th>Παρατήρηση</th></tr>'+L.map(e=>'<tr><td>'+e.d.split('-').reverse().join('/')+'</td>'+(fs?'':'<td>'+E(e.s)+'</td>')+'<td>'+E(e.c)+'</td><td style="white-space:pre-wrap">'+E(e.t)+'</td></tr>').join('')+'</table></div>')}},'🖨️ Εκτύπωση')),list);
 fill()}});

/* ───────── Κράτηση αιθουσών και εξοπλισμού ───────── */
tool({id:'kratisi',g:1,icon:'🔑',bg:'#fed7aa',img:lg('#ffedd5',"<g "+K+"><rect x='6' y='10' width='52' height='46' rx='6' fill='#fff'/><path d='M6 22h52' /></g><rect x='6' y='10' width='52' height='12' rx='6' fill='#7b4dff' stroke='#1a1446' stroke-width='2.5'/><g stroke='#1a1446' stroke-width='2'><rect x='11' y='27' width='10' height='9' fill='#fde047'/><rect x='27' y='27' width='10' height='9' fill='#fff'/><rect x='43' y='27' width='10' height='9' fill='#f9a8d4'/><rect x='11' y='41' width='10' height='9' fill='#fff'/><rect x='27' y='41' width='10' height='9' fill='#86efac'/><rect x='43' y='41' width='10' height='9' fill='#fff'/></g><g "+K+"><circle cx='50' cy='50' r='7' fill='#facc15'/><path d='M44 54L34 62M38 58l3 3' fill='none'/></g>"),title:'Κράτηση αιθουσών',desc:'Εβδομαδιαίος πίνακας για αίθουσες και εξοπλισμό.',run(b){
 const PER=['1η','2η','3η','4η','5η','6η','7η','8η'],DAYS=['Δευτέρα','Τρίτη','Τετάρτη','Πέμπτη','Παρασκευή'];
 const ORD=['Εργαστήριο πληροφορικής','Αίθουσα πολλαπλών χρήσεων','Εργαστήριο σχεδιασμού και τεχνολογίας','Προτζέκτορας','Φορητοί υπολογιστές','Tablet','Ρομπότ εδάφους'];
 const D=store.get('kratisi',null)||{res:ORD.slice(),cur:0,bk:{},v:3};const save=()=>store.set('kratisi',D);
 if(D.v!==3){const cn=D.res[D.cur];ORD.forEach(n=>{if(!D.res.includes(n))D.res.push(n)});const k=n=>{const x=ORD.indexOf(n);return x<0?99:x};D.res=D.res.map((n,i)=>[n,i]).sort((a,b)=>k(a[0])-k(b[0])||a[1]-b[1]).map(x=>x[0]);D.cur=Math.max(0,D.res.indexOf(cn));D.v=3;save()}
 let wk=mon(new Date());const box=h('div');
 const key=(d,p)=>D.res[D.cur]+'|'+iso(wk)+'|'+d+'|'+p;
 function draw(){box.innerHTML='';if(D.cur>=D.res.length)D.cur=0;
  const tabs=h('div',{class:'tabs'});D.res.forEach((r,i)=>tabs.append(h('button',{type:'button',class:i===D.cur?'on':'',onclick:()=>{D.cur=i;save();draw()}},r)));
  tabs.append(h('button',{type:'button',onclick:()=>{const n=prompt('Όνομα αίθουσας ή εξοπλισμού:');if(n&&n.trim()){D.res.push(n.trim());D.cur=D.res.length-1;save();draw()}}},'➕'));
  const end=new Date(wk);end.setDate(end.getDate()+4);const f=d=>d.getDate()+'/'+(d.getMonth()+1);
  const nav=h('div',{class:'row nv-noprint',style:'margin-bottom:8px'},h('button',{class:'btn s',type:'button',onclick:()=>{wk.setDate(wk.getDate()-7);draw()}},'◀'),h('b',null,f(wk)+' – '+f(end)+'/'+end.getFullYear()),h('button',{class:'btn s',type:'button',onclick:()=>{wk.setDate(wk.getDate()+7);draw()}},'▶'),h('button',{class:'btn y',type:'button',onclick:()=>{wk=mon(new Date());draw()}},'Σήμερα'));
  const tb=h('table',{class:'n2-bk'});tb.append(h('tr',null,h('th'),DAYS.map((d,i)=>{const x=new Date(wk);x.setDate(x.getDate()+i);return h('th',null,d+' '+f(x))})));
  PER.forEach((p,pi)=>{const tr=h('tr',null,h('td',{class:'p'},p));DAYS.forEach((_,di)=>{const k=key(di,pi),v=D.bk[k];const td=h('td',{class:'s'+(v?' on':''),style:v?'background:'+hue(v):'',title:'Πάτα για κράτηση ή ακύρωση',onclick:()=>{const a=prompt('Ποιος/ποια κάνει τη κράτηση (π.χ. Γ΄2 – κ. Άννα); Κενό = ακύρωση.',v||'');if(a==null)return;if(a.trim())D.bk[k]=a.trim();else delete D.bk[k];save();draw()}},v||'');tr.append(td)});tb.append(tr)});
  box.append(tabs,nav,h('div',{class:'n2-sc'},tb),h('div',{class:'row nv-noprint',style:'margin-top:10px'},h('button',{class:'btn s',type:'button',onclick:()=>{const r=D.res[D.cur];const rows=PER.map((p,pi)=>'<tr><td><b>'+p+'</b></td>'+DAYS.map((_,di)=>'<td>'+E(D.bk[key(di,pi)]||'')+'</td>').join('')+'</tr>').join('');printHTML(CSS_PR+'<div class="pr"><h1>'+E(r)+' – εβδομάδα '+f(wk)+' – '+f(end)+'</h1><table><tr><th></th>'+DAYS.map(d=>'<th>'+d+'</th>').join('')+'</tr>'+rows+'</table></div>',true)}},'🖨️ Εκτύπωση εβδομάδας'),h('button',{class:'btn r',type:'button',onclick:()=>{if(D.res.length<2){alert('Χρειάζεται τουλάχιστον ένας πόρος.');return}if(confirm('Να διαγραφεί ο πόρος «'+D.res[D.cur]+'» και οι κρατήσεις του;')){const r=D.res[D.cur];Object.keys(D.bk).forEach(k=>{if(k.startsWith(r+'|'))delete D.bk[k]});D.res.splice(D.cur,1);D.cur=0;save();draw()}}},'🗑️ Διαγραφή πόρου')))}
 b.append(note('🔒 Οι κρατήσεις αποθηκεύονται μόνο σε αυτή τη συσκευή.'),box);draw()}});

/* ───────── Εφημερίες διαλειμμάτων ───────── */
tool({id:'efimeries',g:1,icon:'📣',bg:'#fef08a',img:lg('#fef9c3',"<g "+K+"><circle cx='24' cy='38' r='15' fill='#fde047'/><path d='M33 29l22-9v13l-17 9z' fill='#facc15'/><circle cx='24' cy='38' r='6' fill='#fff'/></g><g stroke='#1a1446' stroke-width='2.5' stroke-linecap='round' fill='none'><path d='M44 10l-3 5M52 12l-5 5M57 20l-6 3'/><path d='M24 23C24 14 18 9 10 9'/></g>"),title:'Εφημερίες διαλειμμάτων',desc:'Δίκαιο πρόγραμμα εφημεριών.',run(b){
 const DN=['Δευ','Τρι','Τετ','Πεμ','Παρ'];
 const D=store.get('efim',null)||{t:'Άννα\nΜαρία\nΓιώργος\nΝίκος\nΕλένη\nΔημήτρης',pl:'Αυλή Α, Αυλή Β, Είσοδος',br:'Διάλειμμα 1, Διάλειμμα 2',w:4,out:null};
 const save=()=>store.set('efim',D);const res=h('div');
 const tt=h('textarea',{rows:8,style:'width:100%',oninput:()=>{D.t=tt.value;save()}});tt.value=D.t;
 const pl=h('input',{type:'text',value:D.pl,style:'width:100%',oninput:()=>{D.pl=pl.value;save()}}),br=h('input',{type:'text',value:D.br,style:'width:100%',oninput:()=>{D.br=br.value;save()}});
 const wk=h('input',{type:'number',min:1,max:12,value:D.w,style:'width:80px',oninput:()=>{D.w=Math.max(1,Math.min(12,+wk.value||1));save()}});
 const sp=s=>String(s).split(',').map(x=>x.trim()).filter(Boolean);
 const parse=()=>lines(D.t).map(l=>{const [n,u]=l.split('|');return {n:n.trim(),no:(u||'').split(/[,\s]+/).map(x=>DN.indexOf(x.trim().slice(0,3))).filter(i=>i>=0),c:0,last:-1,pc:{}}});
 function gen(){const T=parse(),P=sp(D.pl),B=sp(D.br);if(!T.length||!P.length||!B.length){alert('Γράψε εκπαιδευτικούς, χώρους και διαλείμματα.');return}
  const W=[];let idx=0,miss=0;
  for(let w=0;w<D.w;w++){const days=[];for(let d=0;d<5;d++){const cells=B.map(()=>P.map(()=>null));const usedDay=new Set();
    B.forEach((_,bi)=>P.forEach((_,pi)=>{const ok=T.filter(t=>!t.no.includes(d));let c=ok.filter(t=>!usedDay.has(t.n));if(!c.length)c=ok.filter(t=>!cells[bi].includes(t.n));if(!c.length){cells[bi][pi]='—';miss++;return}
     const pk=bi+'|'+pi;c.sort((a,z)=>a.c-z.c||(a.pc[pk]||0)-(z.pc[pk]||0)||a.last-z.last);const t=c[0];t.c++;t.pc[pk]=(t.pc[pk]||0)+1;t.last=idx++;usedDay.add(t.n);cells[bi][pi]=t.n}));days.push(cells)}W.push(days)}
  D.out={W,P,B,T:T.map(t=>({n:t.n,c:t.c})),miss};save();show()}
 function show(){res.innerHTML='';const o=D.out;if(!o)return;
  o.W.forEach((days,w)=>{const tb=h('table',{class:'n2-tb'});tb.append(h('tr',null,h('th',null,'Εβδ. '+(w+1)),DN.map(d=>h('th',null,d))));o.B.forEach((bn,bi)=>o.P.forEach((pn,pi)=>tb.append(h('tr',null,h('td',null,bn+' · '+pn),days.map(d=>h('td',null,d[bi][pi]))))));res.append(h('div',{class:'n2-sc'},tb),h('br'))});
  res.append(h('div',{class:'card'},h('b',null,'Πόσες εφημερίες έχει ο καθένας: '),o.T.map(t=>t.n+' ('+t.c+')').join(' · '),o.miss?h('p',{style:'color:var(--bad);font-weight:700'},'⚠️ '+o.miss+' θέσεις έμειναν κενές (λίγοι διαθέσιμοι εκπαιδευτικοί).'):null),
   h('button',{class:'btn s nv-noprint',type:'button',onclick:()=>printHTML(CSS_PR+'<div class="pr">'+o.W.map((days,w)=>'<div class="'+(w<o.W.length-1?'pb':'')+'"><h1>Εφημερίες διαλειμμάτων – εβδομάδα '+(w+1)+'</h1><table><tr><th></th>'+DN.map(d=>'<th>'+d+'</th>').join('')+'</tr>'+o.B.map((bn,bi)=>o.P.map((pn,pi)=>'<tr><td>'+E(bn)+' · '+E(pn)+'</td>'+days.map(d=>'<td>'+E(d[bi][pi])+'</td>').join('')+'</tr>').join('')).join('')+'</table></div>').join('')+'</div>',true)},'🖨️ Εκτύπωση'))}
 const imp=h('button',{class:'btn s',type:'button',onclick:()=>{const O=store.get('orol1',null);if(!O||!O.teachers||!O.teachers.length){alert('Δεν βρέθηκαν εκπαιδευτικοί στο «Ωρολόγιο σχολείου» αυτής της συσκευής.');return}D.t=O.teachers.map(t=>t.n).join('\n');tt.value=D.t;save()}},'📥 Φέρε τους εκπαιδευτικούς από το Ωρολόγιο σχολείου');
 b.append(h('div',{class:'card'},h('b',null,'Εκπαιδευτικοί (ένας σε κάθε γραμμή)'),h('p',{class:'mu',style:'margin:4px 0'},'Αν κάποιος δεν μπορεί ορισμένες μέρες, γράψε π.χ. «Μαρία | Τετ, Παρ».'),tt,imp,
   h('div',{class:'row',style:'margin-top:10px'},h('label',null,'Χώροι: ',pl),h('label',null,'Διαλείμματα: ',br),h('label',null,'Εβδομάδες: ',wk)),h('button',{class:'btn g',type:'button',onclick:gen},'⚙️ Δημιουργία προγράμματος')),res);show()}});

/* ───────── Επιστολές προς γονείς ───────── */
tool({id:'epistoles',g:1,icon:'✉️',bg:'#c7d2fe',img:lg('#e0e7ff',"<g "+K+"><rect x='14' y='6' width='36' height='34' rx='3' fill='#fff'/></g><g stroke='#1a1446' stroke-width='2.2' stroke-linecap='round'><path d='M20 15h24M20 21h24M20 27h14'/></g><g "+K+"><rect x='5' y='28' width='54' height='30' rx='5' fill='#a5b4fc'/><path d='M5 32l27 18 27-18' fill='none'/></g><path d='M32 56c-5-4-8-6-8-9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 3-3 5-8 9z' fill='#f87171' stroke='#1a1446' stroke-width='2' stroke-linejoin='round' transform='translate(0 -2) scale(1) '/>"),title:'Επιστολές προς γονείς',desc:'Έτοιμα πρότυπα για εκτύπωση.',run(b){
 const TP=[
 ['Εκδρομή (με απόκομμα)','Αγαπητοί γονείς και κηδεμόνες,\n\nΣας ενημερώνουμε ότι στις {ημερομηνία εκδρομής} η {τάξη} θα πραγματοποιήσει εκπαιδευτική εκδρομή στον/στην {προορισμός}. Η αναχώρηση θα γίνει στις {ώρα αναχώρησης} από το σχολείο και η επιστροφή προβλέπεται στις {ώρα επιστροφής}.\n\nΤο κόστος συμμετοχής είναι {κόστος} ανά μαθητή και παρακαλούμε να καταβληθεί μέχρι τις {προθεσμία}. Οι μαθητές να έχουν μαζί τους: {τι να φέρουν}.\n\nΠαρακαλούμε να επιστρέψετε το απόκομμα συμμετοχής μέχρι τις {προθεσμία}.\n\nΜε εκτίμηση,\n{εκπαιδευτικός}\n{σχολείο}\n\n- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -\nΣυγκατάθεση συμμετοχής\nΔίνω τη συγκατάθεσή μου για τη συμμετοχή του/της μαθητή/τριας ______________________________ ({τάξη}) στην εκδρομή στον/στην {προορισμός} στις {ημερομηνία εκδρομής}.\n\nΟνοματεπώνυμο γονέα/κηδεμόνα: ______________________________\nΤηλέφωνο επικοινωνίας: ____________________   Υπογραφή: ____________________'],
 ['Συνάντηση γονέων','Αγαπητοί γονείς και κηδεμόνες,\n\nΣας προσκαλούμε σε συνάντηση της {τάξη} στις {ημερομηνία} και ώρα {ώρα}, στον χώρο: {χώρος}.\n\nΘέμα της συνάντησης: {θέμα}.\n\nΗ παρουσία σας είναι σημαντική. Παρακαλούμε να επιβεβαιώσετε τη συμμετοχή σας μέχρι τις {προθεσμία}.\n\nΜε εκτίμηση,\n{εκπαιδευτικός}\n{σχολείο}'],
 ['Συγκατάθεση φωτογράφισης','Αγαπητοί γονείς και κηδεμόνες,\n\nΣτο πλαίσιο {δραστηριότητα} ενδέχεται να τραβηχτούν φωτογραφίες ή βίντεο των μαθητών της {τάξη}. Το υλικό θα χρησιμοποιηθεί μόνο για {σκοπός}.\n\nΠαρακαλούμε να συμπληρώσετε και να επιστρέψετε το απόκομμα μέχρι τις {προθεσμία}.\n\nΜε εκτίμηση,\n{εκπαιδευτικός}\n{σχολείο}\n\n- - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -\nΟ/Η γονέας/κηδεμόνας του/της μαθητή/τριας ______________________________\n☐ Συμφωνώ   ☐ Δεν συμφωνώ\nνα χρησιμοποιηθούν φωτογραφίες/βίντεο του παιδιού μου για {σκοπός}.\n\nΥπογραφή: ____________________   Ημερομηνία: ______________'],
 ['Ενημέρωση για απουσίες','Αγαπητοί γονείς και κηδεμόνες,\n\nΣας ενημερώνουμε ότι ο/η μαθητής/τρια {όνομα μαθητή} της {τάξη} απουσίασε {αριθμός ημερών} ημέρες ({ημερομηνίες απουσιών}).\n\nΠαρακαλούμε να μας ενημερώσετε για τον λόγο της απουσίας και να επικοινωνήσετε μαζί μας για οποιαδήποτε βοήθεια χρειάζεται το παιδί.\n\nΜε εκτίμηση,\n{εκπαιδευτικός}\n{σχολείο}'],
 ['Υλικά για δραστηριότητα','Αγαπητοί γονείς και κηδεμόνες,\n\nΓια τη δραστηριότητα «{δραστηριότητα}» της {τάξη}, παρακαλούμε τα παιδιά να έχουν μαζί τους μέχρι τις {ημερομηνία} τα εξής: {υλικά}.\n\nΣας ευχαριστούμε για τη συνεργασία.\n\n{εκπαιδευτικός}\n{σχολείο}'],
 ['Γενική ανακοίνωση','Αγαπητοί γονείς και κηδεμόνες,\n\nΘέμα: {θέμα}\n\n{κείμενο}\n\nΜε εκτίμηση,\n{εκπαιδευτικός}\n{σχολείο}']];
 const D=store.get('epist',null)||{f:{},k:0};const save=()=>store.set('epist',D);
 const fw=h('div',{class:'row'}),pv=h('textarea',{class:'n2-let'});
 const sel=h('select',{onchange:()=>{D.k=+sel.value;save();build()}});TP.forEach((t,i)=>sel.append(h('option',{value:i,selected:i===D.k?true:null},t[0])));
 const fl=()=>[...new Set([...TP[D.k][1].matchAll(/\{([^}]+)\}/g)].map(m=>m[1]))];
 const fill=()=>TP[D.k][1].replace(/\{([^}]+)\}/g,(m,k)=>(D.f[k]&&D.f[k].trim())?D.f[k].trim():'…………');
 function build(){fw.innerHTML='';fl().forEach(k=>{const long=k==='κείμενο';const i=h(long?'textarea':'input',{type:'text',placeholder:k,title:k,style:'width:'+(long?'100%':'min(230px,100%)'),oninput:()=>{D.f[k]=i.value;save();pv.value=fill()}});if(long)i.setAttribute('rows',4);i.value=D.f[k]||'';fw.append(h('label',{style:long?'width:100%':''},h('small',{class:'mu'},k),h('br'),i))});pv.value=fill()}

 /* εικόνα, Word, PDF */
 const IM=()=>D.img||null,POS=[['l','Πάνω αριστερά'],['c','Πάνω στη μέση'],['r','Πάνω δεξιά'],['b','Κάτω από το κείμενο']];
 const ipos=h('select',{onchange:()=>{D.ip=ipos.value;save();upd()}}),iw=h('input',{type:'range',min:15,max:150,step:5,oninput:()=>{D.iw=+iw.value;save();upd()}}),ipre=h('img',{style:'max-height:80px;max-width:160px;border:2px solid var(--line);border-radius:8px;background:#fff;display:none'}),inf=h('input',{type:'file',accept:'image/*',style:'display:none'});
 POS.forEach(([v,t])=>ipos.append(h('option',{value:v},t)));
 const iwl=h('span',{class:'mu'}),irow=h('div',{class:'row',style:'margin-top:8px'},h('label',null,h('small',{class:'mu'},'Θέση'),h('br'),ipos),h('label',null,h('small',{class:'mu'},'Πλάτος εικόνας'),h('br'),iw,' ',iwl),h('button',{class:'btn s',type:'button',onclick:()=>{delete D.img;save();upd()}},'✕ Αφαίρεση εικόνας'));
 function upd(){ipos.value=D.ip||'l';iw.value=D.iw||40;iwl.textContent=(D.iw||40)+' mm';ipre.style.display=IM()?'':'none';if(IM())ipre.src=D.img.u;irow.style.display=IM()?'':'none';pvimg()}
 function load(f){if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,700/im.width),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);D.img={u:c.toDataURL('image/png'),w:c.width,h:c.height};if(!D.iw)D.iw=40;try{save()}catch(e){toast('Η εικόνα είναι πολύ μεγάλη')}upd()};im.onerror=()=>toast('Δεν διαβάστηκε η εικόνα');im.src=r.result};r.readAsDataURL(f)}
 inf.onchange=()=>{load(inf.files[0]);inf.value=''};
 const imgCard=h('div',{class:'card'},h('div',{class:'row'},h('b',null,'🖼️ Εικόνα (π.χ. λογότυπο σχολείου): '),h('button',{class:'btn g',type:'button',onclick:()=>inf.click()},'➕ Επιλογή εικόνας'),ipre,inf),h('p',{class:'mu',style:'margin:4px 0'},'Προαιρετικό. Μπαίνει στην εκτύπωση, στο Word και στο PDF.'),irow);
 const pvimg=()=>{};
 const imgHTML=()=>{if(!IM())return '';const al={l:'left',c:'center',r:'right',b:'left'}[D.ip||'l'];return '<p style="text-align:'+al+';margin:0 0 12px"><img src="'+D.img.u+'" style="width:'+(D.iw||40)+'mm;height:auto"></p>'};
 const pageHTML=()=>'<div class="pr">'+((D.ip||'l')==='b'?'':imgHTML())+'<p style="text-align:right">'+today()+'</p><pre>'+E(pv.value)+'</pre>'+((D.ip||'l')==='b'?imgHTML():'')+'</div>';
 const lib=(u,g)=>window[g]?Promise.resolve():new Promise((ok,no)=>{const x=document.createElement('script');x.src=u;x.onload=ok;x.onerror=()=>no(new Error('lib'));document.head.appendChild(x)});
 const dlb=(bl,n)=>{const u=URL.createObjectURL(bl),a=h('a',{href:u,download:n});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),3000)};
 const fname=()=>(TP[D.k][0].replace(/\s*\(.*\)/,'').trim()||'Επιστολή');
 async function wordOut(){try{await lib('/ek/vendor/pk/jszip.min.js','JSZip');const Z=new JSZip(),NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
  const rp='<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="24"/></w:rPr>',par=(t,jc)=>'<w:p><w:pPr><w:spacing w:after="0" w:line="300" w:lineRule="auto"/>'+(jc?'<w:jc w:val="'+jc+'"/>':'')+'</w:pPr>'+(t?'<w:r>'+rp+'<w:t xml:space="preserve">'+E(t)+'</w:t></w:r>':'')+'</w:p>';
  const pic=()=>{const cx=Math.round((D.iw||40)*36000),cy=Math.round(cx*D.img.h/D.img.w),jc={l:'left',c:'center',r:'right',b:'left'}[D.ip||'l'];return '<w:p><w:pPr><w:spacing w:after="200"/><w:jc w:val="'+jc+'"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:docPr id="1" name="Εικόνα"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="logo.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId9"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>'};
  let body='';const bot=(D.ip||'l')==='b';if(IM()&&!bot)body+=pic();body+=par(today(),'right');pv.value.split('\n').forEach(l=>body+=par(l));if(IM()&&bot)body+=pic();
  Z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  Z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  Z.file('word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+(IM()?'<Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/logo.png"/>':'')+'</Relationships>');
  if(IM())Z.file('word/media/logo.png',D.img.u.split(',')[1],{base64:true});
  Z.file('word/document.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document '+NS+'><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>');
  dlb(await Z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),fname()+'.docx')}catch(e){toast('Δεν δημιουργήθηκε το Word')}}
 async function pdfOut(){let w;try{await Promise.all([lib('/ek/vendor/pk/html2canvas.min.js','html2canvas'),lib('/ek/vendor/pk/pdf-lib.min.js','PDFLib')]);
  w=h('div',{style:'position:fixed;left:-9999px;top:0;width:794px;background:#fff;color:#000;padding:60px 64px;box-sizing:border-box;font:16px/1.5 Arial,sans-serif'});w.innerHTML=CSS_PR.replace(/\.pr /g,'.pdfw ').replace('</style>','.pdfw pre{font-size:17px!important}</style>')+'<div class="pdfw" style="font-size:16px">'+pageHTML().replace(/<div class="pr">/,'').replace(/<\/div>$/,'').replace(/mm;/g,'mm;')+'</div>';
  w.querySelectorAll('img').forEach(i=>{const mm=parseFloat(i.style.width)||40;i.style.width=Math.round(mm*3.7795)+'px'});
  document.body.append(w);await Promise.all([...w.querySelectorAll('img')].map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})));
  const c=await html2canvas(w,{scale:2,backgroundColor:'#fff'});w.remove();w=null;
  const PH=Math.round(c.width*1123/794),doc=await PDFLib.PDFDocument.create(),n=Math.max(1,Math.ceil(c.height/PH));
  for(let i=0;i<n;i++){const s=document.createElement('canvas');s.width=c.width;s.height=PH;const q=s.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,s.width,s.height);q.drawImage(c,0,i*PH,c.width,Math.min(PH,c.height-i*PH),0,0,c.width,Math.min(PH,c.height-i*PH));
   const jp=await doc.embedJpg(s.toDataURL('image/jpeg',.92)),pg=doc.addPage([595.28,841.89]);pg.drawImage(jp,{x:0,y:0,width:595.28,height:841.89})}
  dlb(new Blob([await doc.save()],{type:'application/pdf'}),fname()+'.pdf')}catch(e){if(w)w.remove();toast('Δεν δημιουργήθηκε το PDF')}}
 upd();
 b.append(h('div',{class:'card'},h('div',{class:'row'},h('b',null,'Πρότυπο: '),sel),h('p',{class:'mu',style:'margin:6px 0'},'Συμπλήρωσε τα πεδία και το κείμενο γράφεται μόνο του. Μπορείς και να το διορθώσεις με το χέρι πριν την εκτύπωση.'),fw),
  imgCard,
  h('div',{class:'card'},pv,h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn g',type:'button',onclick:()=>printHTML(CSS_PR+pageHTML())},'🖨️ Εκτύπωση'),h('button',{class:'btn s',type:'button',onclick:wordOut},'📄 Λήψη Word'),h('button',{class:'btn s',type:'button',onclick:pdfOut},'📕 Λήψη PDF'),h('button',{class:'btn s',type:'button',onclick:()=>{pv.select();try{document.execCommand('copy');toast('Αντιγράφηκε')}catch(e){}}},'📋 Αντιγραφή'))));
 build()}});

/* ───────── Εκδρομές και εκδηλώσεις ───────── */
tool({id:'ekdromes',g:1,icon:'🚌',bg:'#fde68a',img:lg('#fef9c3',"<g "+K+"><rect x='4' y='14' width='56' height='36' rx='8' fill='#facc15'/><rect x='9' y='19' width='11' height='12' rx='2' fill='#bae6fd'/><rect x='24' y='19' width='11' height='12' rx='2' fill='#bae6fd'/><rect x='39' y='19' width='11' height='12' rx='2' fill='#bae6fd'/><path d='M4 38h56' /></g><g "+K+"><circle cx='18' cy='51' r='6' fill='#374151'/><circle cx='46' cy='51' r='6' fill='#374151'/></g><circle cx='18' cy='51' r='2' fill='#e5e7eb'/><circle cx='46' cy='51' r='2' fill='#e5e7eb'/><rect x='52' y='33' width='5' height='4' rx='1' fill='#fff' stroke='#1a1446' stroke-width='1.5'/><path d='M47 10q4-6 10 0' fill='none' stroke='#1a1446' stroke-width='2.5' stroke-linecap='round'/>"),title:'Εκδρομές και εκδηλώσεις',desc:'Συμμετοχές, συγκαταθέσεις και πληρωμές.',run(b){
 const D=store.get('ekdr',null)||{trips:[],cur:''};const save=()=>store.set('ekdr',D);const box=h('div');
 const T=()=>D.trips.find(t=>t.id===D.cur)||null;
 function draw(){box.innerHTML='';
  const sel=h('select',{onchange:()=>{D.cur=sel.value;save();draw()}});if(!D.trips.length)sel.append(h('option',{value:''},'— καμία εκδρομή —'));D.trips.forEach(t=>sel.append(h('option',{value:t.id,selected:t.id===D.cur?true:null},t.n)));
  box.append(h('div',{class:'row'},sel,h('button',{class:'btn g',type:'button',onclick:()=>{const n=prompt('Όνομα εκδρομής ή εκδήλωσης:');if(n&&n.trim()){const t={id:uid(),n:n.trim(),d:'',p:'',c:'',s:[]};D.trips.push(t);D.cur=t.id;save();draw()}}},'➕ Νέα εκδρομή')));
  const t=T();if(!t){box.append(h('p',{class:'mu'},'Φτιάξε μια εκδρομή για να ξεκινήσεις.'));return}
  const f=(k,l,w,ty)=>{const i=h('input',{type:ty||'text',value:t[k],placeholder:l,style:'width:'+w,oninput:()=>{t[k]=i.value;save();sum()}});return h('label',null,h('small',{class:'mu'},l),h('br'),i)};
  const su=h('p',{style:'font-weight:800;font-size:18px'});
  const tb=h('table',{class:'n2-tb'});
  function sum(){const n=t.s.length,c=t.s.filter(x=>x.c).length,p=t.s.filter(x=>x.p).length,cost=parseFloat(String(t.c).replace(',','.'))||0;su.textContent='Μαθητές: '+n+' · Συγκαταθέσεις: '+c+'/'+n+' · Πληρωμές: '+p+'/'+n+(cost?' · Εισπράχθηκαν: '+(p*cost).toFixed(2).replace(/\.00$/,'')+' € από '+(n*cost).toFixed(2).replace(/\.00$/,'')+' €':'')}
  function rows(){tb.innerHTML='';tb.append(h('tr',null,h('th',null,'Μαθητής'),h('th',null,'Συγκατάθεση'),h('th',null,'Πληρωμή'),h('th')));
   t.s.forEach(x=>{const c=h('input',{type:'checkbox',onchange:()=>{x.c=c.checked;save();sum()}}),p=h('input',{type:'checkbox',onchange:()=>{x.p=p.checked;save();sum()}});c.checked=!!x.c;p.checked=!!x.p;tb.append(h('tr',null,h('td',null,x.n),h('td',{style:'text-align:center'},c),h('td',{style:'text-align:center'},p),h('td',null,h('button',{class:'btn s',type:'button',style:'padding:0 10px;font-size:14px',onclick:()=>{t.s=t.s.filter(z=>z!==x);save();rows();sum()}},'✕'))))})}
  const add=h('textarea',{rows:4,style:'width:min(300px,100%)',placeholder:'Ονόματα μαθητών, ένα σε κάθε γραμμή'});
  box.append(h('div',{class:'card'},h('div',{class:'row'},f('d','Ημερομηνία','150px'),f('p','Προορισμός','220px'),f('c','Κόστος ανά μαθητή (€)','150px')),
   h('div',{class:'row',style:'margin-top:10px;align-items:flex-start'},add,h('button',{class:'btn g',type:'button',onclick:()=>{lines(add.value).forEach(n=>{if(!t.s.some(x=>x.n===n))t.s.push({n,c:false,p:false})});add.value='';save();rows();sum()}},'➕ Προσθήκη μαθητών'),h('button',{class:'btn y',type:'button',onclick:()=>{t.s.sort((a,z)=>a.n.localeCompare(z.n,'el'));save();rows()}},'🔤 Αλφαβητική σειρά'))),
   su,h('div',{class:'n2-sc'},tb),
   h('div',{class:'row nv-noprint',style:'margin-top:10px'},h('button',{class:'btn s',type:'button',onclick:()=>printHTML(CSS_PR+'<div class="pr"><h1>'+E(t.n)+'</h1><p>'+E(t.d)+(t.p?' · '+E(t.p):'')+'</p><table><tr><th>#</th><th>Μαθητής</th><th>Συγκατάθεση</th><th>Πληρωμή</th></tr>'+t.s.map((x,i)=>'<tr><td>'+(i+1)+'</td><td>'+E(x.n)+'</td><td>'+(x.c?'✔':'')+'</td><td>'+(x.p?'✔':'')+'</td></tr>').join('')+'</table><p>'+E(su.textContent)+'</p></div>')},'🖨️ Εκτύπωση λίστας'),h('button',{class:'btn r',type:'button',onclick:()=>{if(confirm('Να διαγραφεί η εκδρομή «'+t.n+'»;')){D.trips=D.trips.filter(z=>z!==t);D.cur=D.trips[0]?D.trips[0].id:'';save();draw()}}},'🗑️ Διαγραφή εκδρομής')));
  rows();sum()}
 b.append(note('🔒 Τα ονόματα αποθηκεύονται μόνο σε αυτή τη συσκευή.'),box);draw()}});
})();
