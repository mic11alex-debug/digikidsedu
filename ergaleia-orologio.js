/* Ωρολόγιο σχολείου: δημιουργία ωρολογίου προγράμματος για ολόκληρο το σχολείο (μαθήματα, εκπαιδευτικοί, τμήματα, αίθουσες,
   κάρτες, περιορισμοί, αυτόματη δημιουργία, έλεγχοι, εκτύπωση, Word και Excel). Δικός μας κώδικας. */
(function(){
const st=document.createElement('style');st.textContent=`
.or-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.or-tabs button,.or-bar button,.or-box button.b{font:800 14px "Anek Greek",system-ui;background:var(--card);color:var(--tx);border:3px solid var(--line);border-radius:12px;padding:4px 12px;cursor:pointer;min-height:38px}
.or-tabs button.on,.or-bar button.on{background:var(--sun);color:#1a1446;box-shadow:0 3px 0 var(--line)}
.or-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}
.or-bar select,.or-box input,.or-box select,.or-box textarea{font:700 14px "Anek Greek",system-ui;border:3px solid var(--line);border-radius:10px;padding:3px 8px;background:var(--card);color:var(--tx);min-width:0}
.or-box h3{margin:14px 0 6px}
.or-box table.lst{border-collapse:collapse;width:100%;font:700 14px "Anek Greek",system-ui;color:var(--tx)}
.or-box table.lst th{text-align:left;font-size:12.5px;color:var(--mu);padding:2px 6px}
.or-box table.lst td{padding:3px 4px;border-top:2px solid var(--line);vertical-align:middle}
.or-box table.lst input[type=text],.or-box table.lst input[type=number]{width:100%}
.or-box table.lst input[type=number]{width:70px}
.or-box table.lst input[type=color]{width:42px;height:34px;padding:0;border-radius:8px}
.or-chip{display:inline-flex;align-items:center;gap:3px;background:var(--sun);color:#1a1446;border-radius:10px;padding:0 4px 0 8px;font:800 12.5px "Anek Greek",system-ui;margin:1px 2px;border:2px solid #1a1446}
.or-chip button{border:0;background:transparent;cursor:pointer;font-size:12px;padding:0 3px}
.or-hero{display:flex;align-items:center;gap:18px;flex-wrap:wrap;background:linear-gradient(135deg,#1a1446,#4c1d95);border:4px solid #1a1446;border-radius:20px;padding:16px 22px;margin:4px 0 12px;overflow:hidden}
.or-hero-t{flex:1;min-width:220px}.or-hero-h{font:800 clamp(24px,4vw,36px) "Anek Greek",system-ui;color:#fff;line-height:1.1}.or-hero-s{margin-top:8px;font:600 15px "Anek Greek",system-ui;color:#e0e7ff;line-height:1.45}
.or-hero-i{width:min(330px,100%);flex:0 0 auto}
.or-banners{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin:6px 0}
.or-banner{display:flex;align-items:center;gap:14px;flex-wrap:wrap;border:4px solid var(--line);border-radius:18px;padding:18px;background:var(--card);box-shadow:0 5px 0 var(--line)}
.or-banner.b1{background:linear-gradient(135deg,#fde68a,#fbcfe8);color:#1a1446}.or-banner.b2{background:linear-gradient(135deg,#bfdbfe,#c7d2fe);color:#1a1446}.or-banner.b3{background:linear-gradient(135deg,#bbf7d0,#a7f3d0);color:#1a1446}
.or-banner .mu{color:#312e81!important}.or-banner button{font:800 15px "Anek Greek",system-ui;background:#fff;color:#1a1446;border:3px solid #1a1446;border-radius:12px;padding:6px 16px;cursor:pointer;box-shadow:0 3px 0 #1a1446}
.or-banner .bic{font-size:40px}
.or-gd{border:3px solid var(--line);border-radius:12px;background:var(--card);margin:5px 0;padding:2px 10px}.or-gd summary{cursor:pointer;font-weight:800;padding:6px 0}.or-gd p{margin:0 0 8px;color:var(--tx);font-weight:600;line-height:1.5}
.or-grid{overflow:auto;border:4px solid var(--line);border-radius:14px;background:#fff}
table.og{border-collapse:collapse;width:100%;min-width:620px;color:#1a1446;font:700 13px "Anek Greek",system-ui}
table.og th,table.og td{border:2px solid #cbd5e1;padding:2px;text-align:center;vertical-align:top}
table.og th{background:#1a1446;color:#fff;height:34px;font-size:14px}
table.og td.tm{background:#f1f5f9;width:96px;font-size:12px;vertical-align:middle;line-height:1.2}
table.og td.cell{height:64px;min-width:100px;position:relative}
table.og td.cell.ok{background:#dcfce7!important;cursor:pointer}
table.og td.cell.bad{background:#fee2e2!important}
table.og td.cell.blk{background:repeating-linear-gradient(45deg,#e5e7eb,#e5e7eb 6px,#f3f4f6 6px,#f3f4f6 12px)}
table.og td.cell.na{background:repeating-linear-gradient(45deg,#fecaca55,#fecaca55 6px,#fff 6px,#fff 12px)}
table.og tr.brk td{background:#e5e7eb;height:24px;font-size:12px;color:#475569}
.oc{border:2px solid #1a1446;border-radius:8px;padding:2px 4px;margin:1px;font-size:12px;line-height:1.2;cursor:grab;user-select:none}
.oc small{display:block;font-weight:600;font-size:11px;opacity:.85}
.oc.sel{outline:4px solid #7b4dff;outline-offset:1px}
.oc.lk::after{content:' 🔒'}
.oc.conf{background:#fecaca!important;border-color:#dc2626}
.oc.cont{opacity:.55}
.or-tray{display:flex;flex-wrap:wrap;gap:4px;padding:6px;border:3px dashed var(--line);border-radius:12px;min-height:44px;margin-top:8px}
.or-msg{font:700 13.5px "Anek Greek",system-ui;color:var(--tx);margin:6px 0;min-height:20px}
.or-prob{display:flex;gap:8px;align-items:flex-start;font:700 13.5px "Anek Greek",system-ui;color:var(--tx);border-top:2px solid var(--line);padding:4px 0}
.or-prob i{font-style:normal}
.or-av{border-collapse:collapse}.or-av td,.or-av th{border:2px solid var(--line);padding:2px 6px;text-align:center;font:700 12.5px "Anek Greek",system-ui;color:var(--tx)}
.or-av td.f{background:#fecaca;cursor:pointer}.or-av td.o{background:#dcfce7;cursor:pointer}
`;document.head.appendChild(st);

const D=window.DKE,esc=D.esc,DAYS=D.DAYS,mm=D.mm;
const uid=()=>Math.random().toString(36).slice(2,9);
const PAL=['#fca5a5','#fdba74','#fde68a','#bef264','#86efac','#5eead4','#7dd3fc','#a5b4fc','#d8b4fe','#f9a8d4','#cbd5e1','#fcd34d'];
const ab=n=>n.replace(/\(.*?\)/g,'').split(/[\s\/-]+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const PRESET_SUBJ=D.SUBJ_MAIN.map(n=>[n,ab(n)]),PRESET_REG=D.SUBJ_REG.map(n=>[n,ab(n)]),PRESET_INT=D.SUBJ_INT.map(n=>[n,ab(n)]);
const emptyS=()=>({v:1,type:'dim',rows:null,blocked:{},subjects:[],teachers:[],classes:[],rooms:[],lessons:[],cards:[],name:'',year:''});
const rowsFor=t=>D.TYPES[t].rows().map(r=>Object.assign({},r));
const blockedFor=(t,rows)=>{const b={};if(D.TYPES[t].wed){const sl=slotsOf(rows);sl.forEach((s,p)=>{if(mm(s.a)>=13*60+5)b['2_'+p]=1})}return b};
const slotsOf=rows=>{const out=[];let blk=0;rows.forEach(r=>{if(r.brk){blk++;return}out.push({a:r.a,z:r.z,t:r.t,blk})});return out};

tool({id:'orologio',g:0,icon:'🗂️',bg:'#c7d2fe',img:"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#e0e7ff'/><rect x='5' y='8' width='54' height='48' rx='6' fill='#fff' stroke='#1a1446' stroke-width='3'/><rect x='5' y='8' width='54' height='9' rx='4' fill='#1a1446'/><g stroke='#1a1446' stroke-width='1.4'><rect x='9' y='20' width='14' height='10' fill='#fca5a5'/><rect x='25' y='20' width='14' height='10' fill='#fde68a'/><rect x='41' y='20' width='14' height='10' fill='#86efac'/><rect x='9' y='32' width='14' height='10' fill='#7dd3fc'/><rect x='25' y='32' width='14' height='10' fill='#d8b4fe'/><rect x='41' y='32' width='14' height='10' fill='#fca5a5'/><rect x='9' y='44' width='14' height='8' fill='#86efac'/><rect x='25' y='44' width='14' height='8' fill='#fde68a'/></g><g transform='translate(43 40) rotate(-20)'><path d='M0 0l5-3 12 12-5 3z' fill='#facc15' stroke='#1a1446' stroke-width='1.6'/></g></svg>"),title:'Ωρολόγιο σχολείου (δημιουργός)',desc:'Ωρολόγιο όλου του σχολείου: αυτόματη δημιουργία, προγράμματα εκπαιδευτικών, συγκεντρωτικό, κενά και αναπληρώσεις. Εκτύπωση, Word και Excel.',run(b){
 let S=store.get('orol1',null)||emptyS();
 if(!S.rows){S.rows=rowsFor(S.type);S.blocked=blockedFor(S.type,S.rows)}
 const save=()=>store.set('orol1',S);
 let tab='data',view={k:'c',id:null},selCard=null,force=false,msg='',gen=null;
 const root=h('div',{class:'or-box'}),tabsEl=h('div',{class:'or-tabs'}),body=h('div');
 const by=(arr,id)=>arr.find(x=>x.id===id);
 const slots=()=>slotsOf(S.rows);
 const nameOf=(arr,ids)=>ids.map(i=>{const o=by(arr,i);return o?(o.s||o.n):'?'}).join(', ');
 const less=id=>by(S.lessons,id);
 const cres=c=>{const l=less(c.les);if(!l)return[];return l.cls.map(i=>'c:'+i).concat(l.tch.map(i=>'t:'+i),l.room?['r:'+l.room]:[])};
 const clen=c=>{const l=less(c.les);return l?l.len||1:1};
 /* ---- κάρτες από μαθήματα ---- */
 const syncCards=()=>{S.cards=S.cards.filter(c=>less(c.les));S.lessons.forEach(l=>{const L=l.len||1,n=Math.max(0,Math.floor((l.h||0)/L)),mine=S.cards.filter(c=>c.les===l.id);
   if(mine.length>n)mine.slice(n).forEach(c=>S.cards.splice(S.cards.indexOf(c),1));
   for(let i=mine.length;i<n;i++)S.cards.push({id:uid(),les:l.id,d:null,p:null,lk:0})})};
 /* ---- πληρότητα και έλεγχοι ---- */
 const buildOcc=(skip)=>{const occ=new Map();S.cards.forEach(c=>{if(c===skip||c.d==null)return;const L=clen(c);cres(c).forEach(r=>{for(let k=0;k<L;k++){const key=r+'|'+c.d+'|'+(c.p+k);if(!occ.has(key))occ.set(key,[]);occ.get(key).push(c)}})});return occ};
 const avOf=r=>{const[t,id]=[r[0],r.slice(2)];const arr=t==='c'?S.classes:t==='t'?S.teachers:t==='r'?S.rooms:S.subjects;const o=by(arr,id);return o?o.av||{}:{}};
 /* γιατί δεν μπαίνει η κάρτα c στη θέση (d,p); επιστρέφει κείμενο ή '' */
 const why=(c,d,p,occ,pl)=>{const sl=slots(),L=clen(c),l=less(c.les);if(!l)return 'Άγνωστο μάθημα.';
  if(p+L>sl.length)return 'Δεν χωράει εκεί η διάρκεια της κάρτας.';
  for(let k=0;k<L;k++){if(sl[p+k].blk!==sl[p].blk)return 'Η διπλή κάρτα δεν μπορεί να περάσει από διάλειμμα.';
   if(S.blocked[d+'_'+(p+k)])return 'Το σχολείο δεν λειτουργεί αυτή την ώρα.';
   for(const r of cres(c)){if(avOf(r)[d+'_'+(p+k)]){const t=r[0],o=by(t==='c'?S.classes:t==='t'?S.teachers:S.rooms,r.slice(2));return (o?o.n:'?')+' δεν είναι διαθέσιμος/η εκείνη την ώρα.'}
    const here=(occ.get(r+'|'+d+'|'+(p+k))||[]).filter(x=>x!==c);if(here.length){const t=r[0],o=by(t==='c'?S.classes:t==='t'?S.teachers:S.rooms,r.slice(2));return 'Σύγκρουση: '+(o?o.n:'?')+' έχει ήδη κάρτα εκείνη την ώρα.'}}
   const sub=by(S.subjects,l.sub);if(sub&&sub.av&&sub.av[d+'_'+(p+k)])return 'Το μάθημα «'+sub.n+'» δεν επιτρέπεται εκείνη την ώρα.'}
  /* όριο ανά ημέρα */
  const mine=S.cards.filter(x=>x!==c&&x.les===c.les&&x.d===d).length,cap=l.maxDay||Math.max(1,Math.ceil(S.cards.filter(x=>x.les===c.les).length/DAYS.length));
  if(mine>=cap)return 'Το μάθημα έχει ήδη '+mine+' κάρτα/ες εκείνη τη μέρα (όριο '+cap+').';
  const sub=by(S.subjects,l.sub);if(sub&&sub.maxDay){for(const ci of l.cls){const n=S.cards.filter(x=>x!==c&&x.d===d&&less(x.les)&&less(x.les).sub===l.sub&&less(x.les).cls.includes(ci)).reduce((a,x)=>a+clen(x),0);if(n+L>sub.maxDay)return 'Πάνω από '+sub.maxDay+' ώρες «'+sub.n+'» τη μέρα στο τμήμα.'}}
  for(const ti of l.tch){const t=by(S.teachers,ti);if(t&&t.maxDay){const n=S.cards.filter(x=>x!==c&&x.d===d&&less(x.les)&&less(x.les).tch.includes(ti)).reduce((a,x)=>a+clen(x),0);if(n+L>t.maxDay)return t.n+': πάνω από '+t.maxDay+' ώρες τη μέρα.'}}
  return ''};
 /* ---- παραγωγή ωρολογίου ---- */
 function generate(keep,ms){const sl=slots(),nd=DAYS.length,np=sl.length;if(!np)return{placed:0,left:S.cards.length};
  const t0=performance.now(),base=S.cards.map(c=>({c,d:c.d,p:c.p}));
  let best=null;
  const attempt=()=>{ /* καθαρισμός */
   S.cards.forEach(c=>{if(!(c.lk||keep&&c.d!=null)){c.d=null;c.p=null}});
   let occ=buildOcc(),pending=S.cards.filter(c=>c.d==null);
   const nres=c=>{const l=less(c.les);return l.tch.length*3+l.cls.length+(l.room?2:0)+clen(c)*2+(l.maxDay?1:0)};
   pending.sort((a,b)=>nres(b)-nres(a)+(Math.random()-.5)*3);
   const tabu=new Map();let guard=0;
   const cost=(c,d,p)=>{const l=less(c.les);let x=Math.random()*2.5;
    l.cls.forEach(ci=>{const dayP=S.cards.filter(y=>y!==c&&y.d===d&&less(y.les)&&less(y.les).cls.includes(ci));const cnt=dayP.reduce((a,y)=>a+clen(y),0);x+=Math.abs(p-cnt)*3+cnt*1.2;
     /* μην κολλάει το ίδιο μάθημα στην ίδια ώρα */
    });
    l.tch.forEach(ti=>{const mine=S.cards.filter(y=>y!==c&&y.d===d&&less(y.les)&&less(y.les).tch.includes(ti));if(mine.length){let md=99;mine.forEach(y=>{md=Math.min(md,Math.abs(y.p-p),Math.abs(y.p+clen(y)-1-p))});x+=Math.max(0,md-1)*2}});
    return x};
   while(pending.length&&guard++<6000&&performance.now()-t0<ms){
    const c=pending.shift();let cand=[];
    for(let d=0;d<nd;d++)for(let p=0;p<np;p++)if(!why(c,d,p,occ))cand.push([cost(c,d,p),d,p]);
    if(cand.length){cand.sort((a,b)=>a[0]-b[0]);const[,d,p]=cand[0];c.d=d;c.p=p;occ=buildOcc();continue}
    /* αδιέξοδο: διώξε μια κάρτα που εμποδίζει */
    let opts=[];
    for(let d=0;d<nd;d++)for(let p=0;p<np;p++){const L=clen(c);if(p+L>np)continue;let bad=false,bl=new Set();
     for(let k=0;k<L&&!bad;k++){if(sl[p+k].blk!==sl[p].blk||S.blocked[d+'_'+(p+k)]){bad=true;break}
      for(const r of cres(c)){if(avOf(r)[d+'_'+(p+k)]){bad=true;break}(occ.get(r+'|'+d+'|'+(p+k))||[]).forEach(x=>{if(x!==c)bl.add(x)})}
      const sub=by(S.subjects,less(c.les).sub);if(sub&&sub.av&&sub.av[d+'_'+(p+k)])bad=true}
     if(bad)continue;if([...bl].some(x=>x.lk||(keep&&base.find(z=>z.c===x&&z.d!=null))))continue;
     if(bl.size&&bl.size<=2)opts.push([bl.size+Math.random(),d,p,[...bl]])}
    if(!opts.length){continue}
    opts.sort((a,b)=>a[0]-b[0]);const[,d,p,bl]=opts[0];
    const tb=(tabu.get(c.id)||0);if(tb>6)continue;tabu.set(c.id,tb+1);
    bl.forEach(x=>{x.d=null;x.p=null;pending.push(x)});
    /* προσωρινά: το βάζουμε αν τώρα χωράει */
    occ=buildOcc();if(!why(c,d,p,occ)){c.d=d;c.p=p;occ=buildOcc()}else pending.push(c)}
   const left=S.cards.filter(c=>c.d==null).length;
   return left};
  let bestLeft=1e9,bestState=null;
  while(performance.now()-t0<ms){const left=attempt();if(left<bestLeft){bestLeft=left;bestState=S.cards.map(c=>[c.d,c.p])}if(left===0)break}
  if(bestState)S.cards.forEach((c,i)=>{c.d=bestState[i][0];c.p=bestState[i][1]});
  return{left:bestLeft,total:S.cards.length}}
 /* ---- έλεγχος ---- */
 const problems=()=>{const out=[],occ=buildOcc(),sl=slots(),nd=DAYS.length;
  S.lessons.forEach(l=>{if(!l.cls.length)out.push(['⚠️','Μάθημα χωρίς τμήμα: '+((by(S.subjects,l.sub)||{}).n||'?'),null]);if(!l.tch.length)out.push(['⚠️','Μάθημα χωρίς εκπαιδευτικό: '+nameOf(S.classes,l.cls)+' · '+((by(S.subjects,l.sub)||{}).n||'?'),null]);if(!l.sub)out.push(['⚠️','Μάθημα χωρίς όνομα μαθήματος.',null])});
  const un=S.cards.filter(c=>c.d==null);if(un.length)out.push(['🟧',un.length+' κάρτες δεν έχουν τοποθετηθεί ακόμη.',null]);
  const seen=new Set();occ.forEach((arr,key)=>{if(arr.length>1){const[r,d,p]=key.split('|');const t=r[0],o=by(t==='c'?S.classes:t==='t'?S.teachers:S.rooms,r.slice(2));const k2=r+d;out.push(['🟥','Σύγκρουση: '+(o?o.n:'?')+' · '+DAYS[+d]+' · '+(+p+1)+'η ώρα ('+arr.length+' κάρτες)',{k:t,id:r.slice(2)}])}});
  S.cards.forEach(c=>{if(c.d==null)return;const m=why(c,c.d,c.p,occ);if(m&&!/Σύγκρουση/.test(m)){const l=less(c.les);out.push(['🟥',DAYS[c.d]+' '+(c.p+1)+'η ώρα: '+m+' ('+nameOf(S.classes,l.cls)+', '+((by(S.subjects,l.sub)||{}).n||'?')+')',{k:'c',id:l.cls[0]}])}});
  /* ώρες ανά τμήμα και κενά */
  const open=d=>sl.filter((s,p)=>!S.blocked[d+'_'+p]).length;
  S.classes.forEach(cl=>{const cards=S.cards.filter(c=>less(c.les).cls.includes(cl.id));const hrs=cards.reduce((a,c)=>a+clen(c),0);let cap=0;for(let d=0;d<nd;d++)cap+=open(d);
   if(hrs>cap)out.push(['🟥','Τμήμα '+cl.n+': '+hrs+' ώρες μαθημάτων αλλά μόνο '+cap+' διαθέσιμες ώρες την εβδομάδα.',{k:'c',id:cl.id}]);
   for(let d=0;d<nd;d++){const used=[];cards.filter(c=>c.d===d).forEach(c=>{for(let k=0;k<clen(c);k++)used.push(c.p+k)});if(used.length){used.sort((a,b)=>a-b);let gaps=0;for(let i=used[0];i<=used[used.length-1];i++)if(!used.includes(i)&&sl[i]&&!S.blocked[d+'_'+i])gaps++;if(gaps)out.push(['🟨','Τμήμα '+cl.n+' · '+DAYS[d]+': '+gaps+' κενή/ές ώρα/ες ανάμεσα στα μαθήματα.',{k:'c',id:cl.id}])}}});
  S.teachers.forEach(t=>{const cards=S.cards.filter(c=>less(c.les).tch.includes(t.id));let tot=0;for(let d=0;d<nd;d++){const used=[];cards.filter(c=>c.d===d).forEach(c=>{for(let k=0;k<clen(c);k++)used.push(c.p+k)});tot+=used.length;if(used.length>1){used.sort((a,b)=>a-b);let g=0;for(let i=used[0];i<=used[used.length-1];i++)if(!used.includes(i))g++;if(g)out.push(['🟨',t.n+' · '+DAYS[d]+': '+g+' κενή/ές ώρα/ες.',{k:'t',id:t.id}])}}});
  return out};
 /* ---- εργαλεία UI ---- */
 const chipSel=(arr,ids,onchg,ph)=>{const w=h('span',{});const paint=()=>{w.textContent='';ids.forEach(i=>{const o=by(arr,i);w.append(h('span',{class:'or-chip'},o?(o.s||o.n):'?',h('button',{type:'button',onclick:()=>{ids.splice(ids.indexOf(i),1);onchg();paint()}},'✕')))});
   const s=h('select',{onchange:()=>{if(s.value){ids.push(s.value);onchg();paint()}}},h('option',{value:''},ph||'+ προσθήκη'),...arr.filter(o=>!ids.includes(o.id)).map(o=>h('option',{value:o.id},o.n)));w.append(s)};paint();return w};
 const ainp=(o,k,ph,w)=>h('input',{type:'text',value:o[k]||'',placeholder:ph||'',style:w?'width:'+w:'',oninput:e=>{o[k]=e.target.value;save()}});
 const delB=(arr,o,after)=>h('button',{type:'button',class:'b',title:'Σβήσιμο',style:'padding:0 8px;min-height:30px',onclick:()=>{if(!confirm('Να σβηστεί; Θα σβηστούν και τα μαθήματα και οι κάρτες που το χρησιμοποιούν.'))return;arr.splice(arr.indexOf(o),1);
  S.lessons.forEach(l=>{l.cls=l.cls.filter(i=>by(S.classes,i));l.tch=l.tch.filter(i=>by(S.teachers,i));if(l.room&&!by(S.rooms,l.room))l.room='';if(!by(S.subjects,l.sub))l.sub=''});syncCards();save();paint()}},'✕');
 const nextCol=()=>PAL[S.subjects.length%PAL.length];
 /* πλέγμα διαθεσιμότητας */
 const avGrid=(o,key)=>{const sl=slots(),t=h('table',{class:'or-av'});o[key]=o[key]||{};t.append(h('tr',{},h('th',{}),...DAYS.map(d=>h('th',{},d.slice(0,3)))));
  sl.forEach((s,p)=>{const tr=h('tr',{},h('th',{},(p+1)+'η'));DAYS.forEach((d,di)=>{const k=di+'_'+p,td=h('td',{class:o[key][k]?'f':'o',title:s.a+'–'+s.z,onclick:()=>{if(o[key][k])delete o[key][k];else o[key][k]=1;td.className=o[key][k]?'f':'o';td.textContent=o[key][k]?'✕':'';save()}},o[key][k]?'✕':'');tr.append(td)});t.append(tr)});return t};
 /* ================= ΚΑΡΤΕΛΕΣ ================= */
 function tabData(){body.textContent='';
  /* ρυθμίσεις σχολείου */
  const ty=h('select',{onchange:e=>{if(S.cards.some(c=>c.d!=null)&&!confirm('Αλλαγή τύπου σχολείου: θα αλλάξουν οι ώρες και θα βγουν από το πρόγραμμα οι κάρτες. Συνέχεια;')){e.target.value=S.type;return}
    S.type=e.target.value;S.rows=rowsFor(S.type);S.blocked=blockedFor(S.type,S.rows);S.cards.forEach(c=>{c.d=null;c.p=null});save();paint()}},...Object.keys(D.TYPES).filter(k=>k!=='nip'&&k!=='free').map(k=>h('option',{value:k},D.TYPES[k].n)));ty.value=S.type;
  body.append(h('div',{class:'or-bar'},h('b',{},'Τύπος σχολείου:'),ty,h('input',{type:'text',value:S.name||'',placeholder:'Όνομα σχολείου',oninput:e=>{S.name=e.target.value;save()}}),h('input',{type:'text',value:S.year||'',placeholder:'Σχολική χρονιά',style:'width:130px',oninput:e=>{S.year=e.target.value;save()}})));
  body.append(h('details',{},h('summary',{style:'font-weight:800;cursor:pointer'},'Ώρες που το σχολείο δεν λειτουργεί (π.χ. Τετάρτη απόγευμα στα ΕΟΣ)'),avGrid(S,'blocked'),h('p',{class:'mu'},'Πάτα ένα κελί για να κλείσει ή να ανοίξει. Τα κόκκινα κελιά είναι κλειστά για όλα τα τμήματα.')));
  /* μαθήματα */
  body.append(h('h3',{},'📚 Μαθήματα'));
  const tS=h('table',{class:'lst'},h('tr',{},h('th',{},'Χρώμα'),h('th',{},'Όνομα'),h('th',{},'Σύντομο'),h('th',{title:'Μέγιστες ώρες τη μέρα στο ίδιο τμήμα (0 = χωρίς όριο)'},'Μέγ./μέρα'),h('th',{},'Διαθεσιμότητα'),h('th',{})));
  S.subjects.forEach(s=>{tS.append(h('tr',{},h('td',{},h('input',{type:'color',value:s.c,oninput:e=>{s.c=e.target.value;save()}})),h('td',{},ainp(s,'n','Μάθημα')),h('td',{},ainp(s,'s','π.χ. ΜΘ','70px')),h('td',{},h('input',{type:'number',min:'0',max:'8',value:s.maxDay||0,oninput:e=>{s.maxDay=+e.target.value||0;save()}})),h('td',{},h('details',{},h('summary',{},s.av&&Object.keys(s.av).length?'περιορισμένο':'όλες οι ώρες'),avGrid(s,'av'))),h('td',{},delB(S.subjects,s))))});
  body.append(tS,h('div',{class:'or-bar'},h('button',{type:'button',class:'b',onclick:()=>{S.subjects.push({id:uid(),n:'',s:'',c:nextCol()});save();paint()}},'➕ Νέο μάθημα'),h('button',{type:'button',class:'b',onclick:()=>{(S.type==='dim'?PRESET_REG:PRESET_SUBJ).forEach(([n,s])=>{if(!S.subjects.some(x=>x.n===n))S.subjects.push({id:uid(),n,s,c:nextCol()})});save();paint()}},'➕ Μαθήματα αναλυτικού προγράμματος'),S.type==='dim'?'':h('button',{type:'button',class:'b',title:'Μαθήματα επιλογής ενδιαφέροντος των ΕΟΣ',onclick:()=>{PRESET_INT.forEach(([n,s])=>{if(!S.subjects.some(x=>x.n===n))S.subjects.push({id:uid(),n,s,c:nextCol()})});save();paint()}},'➕ Ενδιαφέροντα ΕΟΣ')));
  /* εκπαιδευτικοί */
  body.append(h('h3',{},'👩‍🏫 Εκπαιδευτικοί'));
  const tT=h('table',{class:'lst'},h('tr',{},h('th',{},'Όνομα'),h('th',{},'Σύντομο'),h('th',{},'Μέγ. ώρες/μέρα'),h('th',{},'Διαθεσιμότητα'),h('th',{},'Ώρες/εβδ.'),h('th',{})));
  S.teachers.forEach(t=>{const hrs=S.lessons.filter(l=>l.tch.includes(t.id)).reduce((a,l)=>a+(l.h||0),0);tT.append(h('tr',{},h('td',{},ainp(t,'n','Ονοματεπώνυμο')),h('td',{},ainp(t,'s','π.χ. ΑΛ','70px')),h('td',{},h('input',{type:'number',min:'0',max:'10',value:t.maxDay||0,oninput:e=>{t.maxDay=+e.target.value||0;save()}})),h('td',{},h('details',{},h('summary',{},t.av&&Object.keys(t.av).length?'με περιορισμούς':'όλες οι ώρες'),avGrid(t,'av'))),h('td',{},String(hrs)),h('td',{},delB(S.teachers,t))))});
  body.append(tT,h('div',{class:'or-bar'},h('button',{type:'button',class:'b',onclick:()=>{S.teachers.push({id:uid(),n:'',s:''});save();paint()}},'➕ Νέος/α εκπαιδευτικός'),h('button',{type:'button',class:'b',onclick:()=>{const t=prompt('Γράψε τα ονόματα, ένα σε κάθε γραμμή (χωρισμένα με κόμμα):');if(!t)return;t.split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean).forEach(n=>S.teachers.push({id:uid(),n,s:n.split(/\s+/).map(w=>w[0]).join('').toUpperCase().slice(0,3)}));save();paint()}},'📋 Επικόλληση πολλών ονομάτων')));
  /* τμήματα */
  body.append(h('h3',{},'🏫 Τμήματα'));
  const tC=h('table',{class:'lst'},h('tr',{},h('th',{},'Όνομα τμήματος'),h('th',{},'Διαθεσιμότητα'),h('th',{},'Ώρες μαθημάτων'),h('th',{})));
  S.classes.forEach(c=>{const hrs=S.lessons.filter(l=>l.cls.includes(c.id)).reduce((a,l)=>a+(l.h||0),0);tC.append(h('tr',{},h('td',{},ainp(c,'n','π.χ. Γ΄ 1')),h('td',{},h('details',{},h('summary',{},c.av&&Object.keys(c.av).length?'με περιορισμούς':'όλες οι ώρες'),avGrid(c,'av'))),h('td',{},String(hrs)),h('td',{},delB(S.classes,c))))});
  body.append(tC,h('div',{class:'or-bar'},h('button',{type:'button',class:'b',onclick:()=>{S.classes.push({id:uid(),n:''});save();paint()}},'➕ Νέο τμήμα'),h('button',{type:'button',class:'b',onclick:()=>{const g=prompt('Πόσα τμήματα ανά τάξη; (π.χ. 2)','2');if(!g)return;const n=Math.max(1,Math.min(8,+g||1));['Α΄','Β΄','Γ΄','Δ΄','Ε΄','ΣΤ΄'].forEach(x=>{for(let i=1;i<=n;i++)S.classes.push({id:uid(),n:x+' '+i})});save();paint()}},'➕ Τάξεις Α΄–ΣΤ΄ με Ν τμήματα')));
  /* αίθουσες */
  body.append(h('h3',{},'🚪 Αίθουσες (προαιρετικά)'));
  const tR=h('table',{class:'lst'},h('tr',{},h('th',{},'Όνομα αίθουσας'),h('th',{},'Διαθεσιμότητα'),h('th',{})));
  S.rooms.forEach(r=>tR.append(h('tr',{},h('td',{},ainp(r,'n','π.χ. Εργαστήριο Πληροφορικής')),h('td',{},h('details',{},h('summary',{},r.av&&Object.keys(r.av).length?'με περιορισμούς':'όλες οι ώρες'),avGrid(r,'av'))),h('td',{},delB(S.rooms,r)))));
  body.append(tR,h('div',{class:'or-bar'},h('button',{type:'button',class:'b',onclick:()=>{S.rooms.push({id:uid(),n:''});save();paint()}},'➕ Νέα αίθουσα')));
  /* μαθήματα διδασκαλίας (lessons) */
  body.append(h('h3',{},'🔗 Διδασκαλίες (ποιος διδάσκει τι σε ποιο τμήμα)'),h('p',{class:'mu'},'Κάθε γραμμή = ένα μάθημα σε ένα ή περισσότερα τμήματα (π.χ. κοινό μάθημα δύο τμημάτων), με εκπαιδευτικό, ώρες την εβδομάδα και αν είναι μονές ή διπλές ώρες. Από αυτές φτιάχνονται οι κάρτες του ωρολογίου.'));
  const tL=h('table',{class:'lst'},h('tr',{},h('th',{},'Τμήμα(τα)'),h('th',{},'Μάθημα'),h('th',{},'Εκπαιδευτικός(οί)'),h('th',{},'Αίθουσα'),h('th',{},'Ώρες/εβδ.'),h('th',{},'Κάρτα'),h('th',{title:'Μέγιστες κάρτες ανά μέρα (0 = αυτόματα)'},'Μέγ./μέρα'),h('th',{})));
  S.lessons.forEach(l=>{const subSel=h('select',{onchange:e=>{l.sub=e.target.value;save()}},h('option',{value:''},'— μάθημα —'),...S.subjects.map(s=>h('option',{value:s.id},s.n||'(χωρίς όνομα)')));subSel.value=l.sub||'';
   const rmSel=h('select',{onchange:e=>{l.room=e.target.value;save()}},h('option',{value:''},'—'),...S.rooms.map(r=>h('option',{value:r.id},r.n)));rmSel.value=l.room||'';
   const lenSel=h('select',{onchange:e=>{l.len=+e.target.value;syncCards();save();paint()}},h('option',{value:1},'μονή'),h('option',{value:2},'διπλή'));lenSel.value=String(l.len||1);
   tL.append(h('tr',{},h('td',{},chipSel(S.classes,l.cls,()=>save(),'+ τμήμα')),h('td',{},subSel),h('td',{},chipSel(S.teachers,l.tch,()=>save(),'+ εκπαιδευτικός')),h('td',{},rmSel),h('td',{},h('input',{type:'number',min:'0',max:'30',value:l.h||0,oninput:e=>{l.h=+e.target.value||0;syncCards();save()}})),h('td',{},lenSel),h('td',{},h('input',{type:'number',min:'0',max:'5',value:l.maxDay||0,oninput:e=>{l.maxDay=+e.target.value||0;save()}})),h('td',{},h('button',{type:'button',class:'b',style:'padding:0 8px;min-height:30px',onclick:()=>{S.lessons.splice(S.lessons.indexOf(l),1);syncCards();save();paint()}},'✕'))))});
  body.append(tL,h('div',{class:'or-bar'},h('button',{type:'button',class:'b',onclick:()=>{S.lessons.push({id:uid(),cls:[],sub:'',tch:[],room:'',h:2,len:1,maxDay:0});syncCards();save();paint()}},'➕ Νέα διδασκαλία'),h('button',{type:'button',class:'b',onclick:bulk},'⚡ Γρήγορη προσθήκη για ένα τμήμα')));
  body.append(h('p',{class:'mu'},'Σύνολο καρτών: '+S.cards.length+' · Τοποθετημένες: '+S.cards.filter(c=>c.d!=null).length))}
 function bulk(){if(!S.classes.length||!S.teachers.length)return alert('Πρόσθεσε πρώτα τουλάχιστον ένα τμήμα και έναν εκπαιδευτικό.');
  const cl=prompt('Για ποιο τμήμα; Γράψε ακριβώς το όνομα:\n'+S.classes.map(c=>c.n).join(', '));if(!cl)return;const c=S.classes.find(x=>x.n.trim()===cl.trim());if(!c)return alert('Δεν βρέθηκε τμήμα με αυτό το όνομα.');
  const tn=prompt('Ποιος εκπαιδευτικός διδάσκει (όνομα όπως το έγραψες);\n'+S.teachers.map(t=>t.n).join(', '));if(!tn)return;const t=S.teachers.find(x=>x.n.trim()===tn.trim());if(!t)return alert('Δεν βρέθηκε εκπαιδευτικός με αυτό το όνομα.');
  const tx=prompt('Μαθήματα και ώρες την εβδομάδα, ένα σε κάθε γραμμή ή χωρισμένα με ερωτηματικό.\nΜορφή: Μάθημα=ώρες\nΠαράδειγμα: Γλώσσα=7; Μαθηματικά=5; Ιστορία=2','Γλώσσα=6; Μαθηματικά=5; Ιστορία=2');if(!tx)return;
  tx.split(/[;\n]+/).map(x=>x.trim()).filter(Boolean).forEach(x=>{const[n,hh]=x.split('=').map(y=>y.trim());if(!n)return;let s=S.subjects.find(z=>z.n===n);if(!s){s={id:uid(),n,s:n.slice(0,2).toUpperCase(),c:nextCol()};S.subjects.push(s)}S.lessons.push({id:uid(),cls:[c.id],sub:s.id,tch:[t.id],room:'',h:+hh||1,len:1,maxDay:0})});syncCards();save();paint()}
 /* ================= ΩΡΟΛΟΓΙΟ ================= */
 const viewOpts=()=>view.k==='c'?S.classes:view.k==='t'?S.teachers:S.rooms;
 const keyOf=()=>(view.k+':'+view.id);
 function chipEl(c,mode,asCont){const l=less(c.les),sub=by(S.subjects,l.sub)||{n:'?',c:'#e5e7eb'};
  const a=mode==='c'?(nameOf(S.teachers,l.tch)):mode==='t'?nameOf(S.classes,l.cls):nameOf(S.classes,l.cls),r=l.room?by(S.rooms,l.room):null;
  const e=h('div',{class:'oc'+(selCard===c?' sel':'')+(c.lk?' lk':'')+(asCont?' cont':''),style:'background:'+sub.c,draggable:'true',title:(sub.n)+' · '+nameOf(S.classes,l.cls)+' · '+nameOf(S.teachers,l.tch)+(r?' · '+r.n:'')},sub.n,h('small',{},a+(r?' · '+r.n:'')));
  e.onclick=ev=>{if(selCard&&selCard!==c&&ev.target.closest('td.cell'))return;ev.stopPropagation();selCard=selCard===c?null:c;msg='';paint()};
  e.ondragstart=ev=>{selCard=c;ev.dataTransfer.setData('text/plain',c.id);ev.dataTransfer.effectAllowed='move'};return e}
 function place(c,d,p){const occ=buildOcc(c),m=why(c,d,p,occ);if(m&&!force){msg='⛔ '+m;paint();return}c.d=d;c.p=p;selCard=null;msg=m?'⚠️ Τοποθετήθηκε με παράβαση: '+m:'';save();paint()}
 function tabGrid(){body.textContent='';
  if(!view.id||!by(viewOpts(),view.id))view.id=(viewOpts()[0]||{}).id||null;
  const vk=h('select',{onchange:e=>{view.k=e.target.value;view.id=null;selCard=null;paint()}},h('option',{value:'c'},'Ανά τμήμα'),h('option',{value:'t'},'Ανά εκπαιδευτικό'),h('option',{value:'r'},'Ανά αίθουσα'));vk.value=view.k;
  const vi=h('select',{onchange:e=>{view.id=e.target.value;selCard=null;paint()}},...viewOpts().map(o=>h('option',{value:o.id},o.n||'(χωρίς όνομα)')));if(view.id)vi.value=view.id;
  const pv=h('button',{type:'button',class:'b',onclick:()=>{const a=viewOpts(),i=a.findIndex(x=>x.id===view.id);if(a.length){view.id=a[(i-1+a.length)%a.length].id;selCard=null;paint()}}},'◀'),nx=h('button',{type:'button',class:'b',onclick:()=>{const a=viewOpts(),i=a.findIndex(x=>x.id===view.id);if(a.length){view.id=a[(i+1)%a.length].id;selCard=null;paint()}}},'▶');
  body.append(h('div',{class:'or-bar'},vk,pv,vi,nx,h('button',{type:'button',class:force?'on':'',title:'Επιτρέπει να βάλεις κάρτα ακόμη και αν παραβιάζει κάποιον κανόνα',onclick:()=>{force=!force;paint()}},'Επιτρέπω παραβάσεις'),h('button',{type:'button',onclick:()=>{if(!S.cards.some(c=>c.d!=null)||confirm('Να σβηστεί όλο το πρόγραμμα (εκτός από τις κλειδωμένες κάρτες);')){S.cards.forEach(c=>{if(!c.lk){c.d=null;c.p=null}});save();paint()}}},'🧹 Άδειασμα ωρολογίου')));
  if(!S.cards.length){body.append(h('p',{class:'or-msg'},'Δεν υπάρχουν κάρτες ακόμη. Πήγαινε στο «Δεδομένα», πρόσθεσε μαθήματα, εκπαιδευτικούς και τμήματα και φτιάξε διδασκαλίες.'));return}
  const sl=slots(),occ=buildOcc(),key=keyOf(),mode=view.k;
  const t=h('table',{class:'og'});t.append(h('tr',{},h('th',{style:'width:96px'},'Ώρα'),...DAYS.map(d=>h('th',{},d))));
  let pi=0;
  S.rows.forEach(r=>{if(r.brk){t.append(h('tr',{class:'brk'},h('td',{class:'tm'},r.a+'–'+r.z),h('td',{colspan:5},r.t)));return}
   const p=pi++,tr=h('tr',{},h('td',{class:'tm'},h('b',{},(p+1)+'η'),h('br'),r.a+'–'+r.z));
   DAYS.forEach((d,di)=>{const td=h('td',{class:'cell'});
    const unavailable=S.blocked[di+'_'+p]?'blk':(view.id&&avOf(key)[di+'_'+p]?'na':'');
    if(unavailable)td.classList.add(unavailable);
    const here=S.cards.filter(c=>c.d===di&&cres(c).includes(key)&&p>=c.p&&p<c.p+clen(c));
    here.forEach(c=>{const e=chipEl(c,mode,p>c.p);if(here.length>1)e.classList.add('conf');td.append(e)});
    if(selCard&&view.id){const resMatch=cres(selCard).includes(key);const m=why(selCard,di,p,buildOcc(selCard));if(!here.some(c=>c===selCard)){td.classList.add(m?'bad':'ok')}}
    td.onclick=()=>{if(selCard)place(selCard,di,p)};
    td.ondragover=ev=>{ev.preventDefault()};td.ondrop=ev=>{ev.preventDefault();if(selCard)place(selCard,di,p)};
    tr.append(td)});t.append(tr)});
  body.append(h('div',{class:'or-grid'},t));
  /* πάνελ επιλεγμένης κάρτας */
  if(selCard){const l=less(selCard.les),sub=by(S.subjects,l.sub)||{n:'?'};body.append(h('div',{class:'or-bar'},h('b',{},'Επιλεγμένη: '+sub.n+' · '+nameOf(S.classes,l.cls)+' · '+nameOf(S.teachers,l.tch)),h('button',{type:'button',onclick:()=>{selCard.lk=selCard.lk?0:1;save();paint()}},selCard.lk?'🔓 Ξεκλείδωμα':'🔒 Κλείδωμα'),h('button',{type:'button',onclick:()=>{selCard.d=null;selCard.p=null;selCard=null;save();paint()}},'↩ Στις μη τοποθετημένες'),h('button',{type:'button',onclick:()=>{selCard=null;paint()}},'Ακύρωση')),h('p',{class:'mu'},'Πάτα ένα πράσινο κελί για να τη βάλεις εκεί, ή σύρε την κάρτα με το ποντίκι. Τα κόκκινα κελιά δεν επιτρέπονται.'))}
  body.append(h('div',{class:'or-msg'},msg));
  /* μη τοποθετημένες */
  const un=S.cards.filter(c=>c.d==null&&(!view.id||cres(c).includes(key)));
  body.append(h('b',{},'Μη τοποθετημένες κάρτες'+(view.id?' (αυτής της προβολής)':'')+': '+un.length),h('div',{class:'or-tray',ondragover:e=>e.preventDefault(),ondrop:e=>{e.preventDefault();if(selCard){selCard.d=null;selCard.p=null;selCard=null;save();paint()}}},...un.map(c=>chipEl(c,mode,false))))}
 /* ================= ΑΥΤΟΜΑΤΗ ΔΗΜΙΟΥΡΓΙΑ ================= */
 function tabGen(){body.textContent='';
  const keep=h('input',{type:'checkbox'}),sec=h('select',{},h('option',{value:3},'3 δευτερόλεπτα'),h('option',{value:8,selected:''},'8 δευτερόλεπτα'),h('option',{value:20},'20 δευτερόλεπτα'),h('option',{value:60},'1 λεπτό')),out=h('div',{class:'or-msg'});
  body.append(h('p',{},'Ο υπολογιστής τοποθετεί αυτόματα τις κάρτες στο ωρολόγιο, σεβόμενος: ώρες λειτουργίας, διαθεσιμότητα εκπαιδευτικών, τμημάτων, αιθουσών και μαθημάτων, συγκρούσεις, όρια ανά μέρα και κλειδωμένες κάρτες. Προσπαθεί να μην υπάρχουν κενά.'),
   h('div',{class:'or-bar'},h('label',{style:'display:flex;gap:6px;align-items:center;font-weight:700'},keep,'Να μείνουν όσες κάρτες έχω ήδη τοποθετήσει'),h('span',{},'Χρόνος αναζήτησης:'),sec),
   h('div',{class:'or-bar'},h('button',{type:'button',class:'on',onclick:()=>{if(!S.cards.length){out.textContent='Δεν υπάρχουν κάρτες. Συμπλήρωσε πρώτα τα «Δεδομένα».';return}out.textContent='⏳ Υπολογίζω…';setTimeout(()=>{const r=generate(keep.checked,(+sec.value)*1000);save();out.textContent=r.left===0?'✅ Τοποθετήθηκαν και οι '+r.total+' κάρτες. Δες το «Έλεγχος» για κενά και προειδοποιήσεις.':'⚠️ Τοποθετήθηκαν '+(r.total-r.left)+' από '+r.total+' κάρτες. Έμειναν '+r.left+' χωρίς θέση. Χαλάρωσε κάποιον περιορισμό ή δώσε περισσότερο χρόνο, και ξαναδοκίμασε.'},40)}},'🪄 Δημιουργία ωρολογίου'),h('button',{type:'button',onclick:()=>{S.cards.forEach(c=>{if(!c.lk){c.d=null;c.p=null}});save();out.textContent='Το πρόγραμμα άδειασε (εκτός από τις κλειδωμένες κάρτες).'}},'🧹 Άδειασμα')),out)}
 function tabCheck(){body.textContent='';const pr=problems();
  body.append(h('p',{},pr.length?('Βρέθηκαν '+pr.length+' σημεία προς έλεγχο:'):'✅ Δεν βρέθηκε κανένα πρόβλημα.'));
  pr.slice(0,300).forEach(([ic,tx,go])=>body.append(h('div',{class:'or-prob'},h('i',{},ic),h('span',{style:'flex:1'},tx),go?h('button',{type:'button',class:'b',style:'min-height:28px;padding:0 8px',onclick:()=>{view={k:go.k,id:go.id};tab='grid';paint()}},'Δες'):'')))}
 /* ================= ΕΞΑΓΩΓΗ ================= */
 const entityList=()=>[['Τμήματα','c',S.classes],['Εκπαιδευτικοί','t',S.teachers],['Αίθουσες','r',S.rooms]];
 const cellLines=(c,k)=>{const l=less(c.les),sub=by(S.subjects,l.sub)||{n:'?'},r=l.room?by(S.rooms,l.room):null;return k==='c'?[sub.n,nameOf(S.teachers,l.tch)+(r?' · '+r.n:'')]:k==='t'?[sub.n,nameOf(S.classes,l.cls)+(r?' · '+r.n:'')]:[sub.n,nameOf(S.classes,l.cls)+' · '+nameOf(S.teachers,l.tch)]};
 const matrix=(k,id)=>{const key=k+':'+id,rows=[];let pi=0;S.rows.forEach(r=>{if(r.brk){rows.push({brk:1,r});return}const p=pi++;rows.push({r,cols:DAYS.map((d,di)=>{const cs=S.cards.filter(c=>c.d===di&&cres(c).includes(key)&&p>=c.p&&p<c.p+clen(c));return{cards:cs,blk:!!S.blocked[di+'_'+p]}})})});return rows};
 const hdr=(k,o)=>(k==='c'?'Τμήμα ':k==='t'?'Εκπαιδευτικός: ':'Αίθουσα ')+o.n;
 const printAll=(sel)=>{let t='<style>.pr{font-family:Arial,sans-serif;color:#000;page-break-after:always}.pr:last-child{page-break-after:auto}.pr h1{font-size:20px;margin:0 0 2px}.pr p{margin:0 0 8px;font-size:12px}.pr table{border-collapse:collapse;width:100%}.pr th,.pr td{border:1.5px solid #555;padding:4px 3px;text-align:center;font-size:12px}.pr th{background:#1a1446;color:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}.pr td{-webkit-print-color-adjust:exact;print-color-adjust:exact}.pr .b td{background:#e5e7eb;font-size:10px}.pr .tm{background:#f1f5f9;font-size:11px;white-space:nowrap}.pr small{display:block;font-size:10px}</style>';
  sel.forEach(([k,o])=>{t+='<div class="pr"><h1>'+esc(hdr(k,o))+'</h1><p>'+esc([S.name,S.year&&('Σχολική χρονιά '+S.year)].filter(Boolean).join(' · '))+'</p><table><tr><th>Ώρα</th>'+DAYS.map(d=>'<th>'+d+'</th>').join('')+'</tr>';
   matrix(k,o.id).forEach(row=>{if(row.brk)t+='<tr class="b"><td class="tm">'+row.r.a+'–'+row.r.z+'</td><td colspan="5">'+esc(row.r.t)+'</td></tr>';else t+='<tr><td class="tm">'+row.r.a+'–'+row.r.z+'</td>'+row.cols.map(c=>{const sub=c.cards[0]?by(S.subjects,less(c.cards[0].les).sub):null;return '<td'+(c.blk?' style="background:#eee"':sub?' style="background:'+sub.c+'"':'')+'>'+c.cards.map(x=>{const L=cellLines(x,k);return esc(L[0])+'<small>'+esc(L[1])+'</small>'}).join('<hr>')+'</td>'}).join('')+'</tr>'});t+='</table></div>'});return t};
 const hex=c=>(c||'#ffffff').replace('#','').toUpperCase();
 const dxRun=(t,o={})=>'<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>'+(o.b?'<w:b/>':'')+(o.c?'<w:color w:val="'+o.c+'"/>':'')+'<w:sz w:val="'+(o.sz||20)+'"/></w:rPr><w:t xml:space="preserve">'+esc(t)+'</w:t></w:r>';
 const dxP=(t,o={})=>'<w:p><w:pPr><w:spacing w:before="'+(o.sb||0)+'" w:after="'+(o.sa||0)+'"/><w:jc w:val="'+(o.al||'center')+'"/></w:pPr>'+(t===''?'':dxRun(t,o))+'</w:p>';
 const dxTc=(w,lines,o={})=>'<w:tc><w:tcPr><w:tcW w:w="'+w+'" w:type="dxa"/>'+(o.span?'<w:gridSpan w:val="'+o.span+'"/>':'')+(o.fill?'<w:shd w:val="clear" w:color="auto" w:fill="'+o.fill+'"/>':'')+'<w:vAlign w:val="center"/></w:tcPr>'+(lines.length?lines:['']).map((ln,i)=>dxP(ln,{b:o.b&&i===0,sz:i?(o.sz2||16):(o.sz||20),c:o.c})).join('')+'</w:tc>';
 const loadLib=(src,flag)=>window[flag]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
 async function toWord(sel){try{await loadLib('/ek/vendor/pk/jszip.min.js','JSZip');const TW=16838-1000,C0=1500,CD=Math.floor((TW-C0)/5);let x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>';
   sel.forEach(([k,o],idx)=>{x+=dxP(hdr(k,o),{b:1,sz:30,al:'left',sa:30})+dxP([S.name,S.year&&('Σχολική χρονιά '+S.year)].filter(Boolean).join(' · '),{sz:18,c:'475569',al:'left',sa:100});
    x+='<w:tbl><w:tblPr><w:tblW w:w="'+(C0+CD*5)+'" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(s=>'<w:'+s+' w:val="single" w:sz="6" w:space="0" w:color="64748B"/>').join('')+'</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="'+C0+'"/>'+DAYS.map(()=>'<w:gridCol w:w="'+CD+'"/>').join('')+'</w:tblGrid>';
    x+='<w:tr><w:trPr><w:trHeight w:val="400"/><w:tblHeader/></w:trPr>'+dxTc(C0,['Ώρα'],{b:1,c:'FFFFFF',fill:'1A1446'})+DAYS.map(d=>dxTc(CD,[d],{b:1,c:'FFFFFF',fill:'1A1446',sz:22})).join('')+'</w:tr>';
    matrix(k,o.id).forEach(row=>{if(row.brk)x+='<w:tr><w:trPr><w:trHeight w:val="260"/></w:trPr>'+dxTc(C0,[row.r.a+' – '+row.r.z],{fill:'F1F5F9',sz:16})+dxTc(CD*5,[row.r.t],{span:5,fill:'E5E7EB',sz:16,c:'475569'})+'</w:tr>';
     else x+='<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="560" w:hRule="atLeast"/></w:trPr>'+dxTc(C0,[row.r.a+' – '+row.r.z],{fill:'F1F5F9',sz:16,b:1})+row.cols.map(c=>{const sub=c.cards[0]?by(S.subjects,less(c.cards[0].les).sub):null,ln=[];c.cards.forEach(y=>ln.push(...cellLines(y,k)));return dxTc(CD,ln,{fill:c.blk?'E5E7EB':sub?hex(sub.c):'',b:1})}).join('')+'</w:tr>'});
    x+='</w:tbl>'+(idx<sel.length-1?'<w:p><w:r><w:br w:type="page"/></w:r></w:p>':dxP(''));});
   x+='<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="560" w:right="500" w:bottom="560" w:left="500" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>';
   const z=new JSZip();z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
   z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');z.file('word/document.xml',x);
   dl(await z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),'Ωρολόγιο σχολείου.docx')}catch(e){alert('Δεν μπόρεσε να δημιουργηθεί το αρχείο Word.')}}
 const dl=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)};
 async function toExcel(sel){try{await loadLib('/ek/vendor/pk/xlsx.full.min.js','XLSX');const wb=XLSX.utils.book_new(),used=new Set();
   sel.forEach(([k,o])=>{const aoa=[[hdr(k,o)],[],['Ώρα'].concat(DAYS)];matrix(k,o.id).forEach(row=>{if(row.brk)aoa.push([row.r.a+'–'+row.r.z,row.r.t]);else aoa.push([row.r.a+'–'+row.r.z].concat(row.cols.map(c=>c.cards.map(x=>cellLines(x,k).join(' — ')).join('\n'))))});
    const ws=XLSX.utils.aoa_to_sheet(aoa);ws['!cols']=[{wch:13}].concat(DAYS.map(()=>({wch:26})));let nm=(o.n||'Φύλλο').replace(/[\\\/\?\*\[\]:]/g,'').slice(0,28)||'Φύλλο';while(used.has(nm))nm=nm.slice(0,25)+Math.floor(Math.random()*99);used.add(nm);XLSX.utils.book_append_sheet(wb,ws,nm)});
   const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});dl(new Blob([out],{type:'application/octet-stream'}),'Ωρολόγιο σχολείου.xlsx')}catch(e){alert('Δεν μπόρεσε να δημιουργηθεί το αρχείο Excel.')}}
 function tabExport(){body.textContent='';const sets=entityList(),chk={};
  body.append(h('p',{},'Διάλεξε ποια προγράμματα θα περιέχει το αρχείο (ένα ανά σελίδα ή φύλλο):'));
  sets.forEach(([title,k,arr])=>{const box=h('div',{style:'margin:6px 0'},h('b',{},title+' ('+arr.length+') '));chk[k]=[];arr.forEach(o=>{const c=h('input',{type:'checkbox',checked:''});chk[k].push([c,o]);box.append(h('label',{style:'display:inline-flex;gap:3px;align-items:center;margin:2px 8px 2px 0;font-weight:700'},c,o.n))});
   box.append(h('button',{type:'button',class:'b',style:'min-height:28px;padding:0 8px;margin-left:6px',onclick:()=>{const all=chk[k].every(([c])=>c.checked);chk[k].forEach(([c])=>c.checked=!all)}},'όλα/κανένα'));body.append(box)});
  const pick=()=>{const r=[];sets.forEach(([,k])=>chk[k].forEach(([c,o])=>{if(c.checked)r.push([k,o])}));if(!r.length)alert('Διάλεξε τουλάχιστον ένα πρόγραμμα.');return r};
  body.append(h('div',{class:'or-bar'},h('button',{type:'button',class:'on',onclick:()=>{const s=pick();if(s.length)toWord(s)}},'📄 Κατέβασμα σε Word'),h('button',{type:'button',class:'on',onclick:()=>{const s=pick();if(s.length)toExcel(s)}},'📊 Κατέβασμα σε Excel'),h('button',{type:'button',onclick:()=>{const s=pick();if(s.length)printHTML(printAll(s),true)}},'🖨️ Εκτύπωση')));
  {const mkS=h('select',{},...Object.keys(kindName).map(k=>h('option',{value:k},kindName[k])));body.append(h('h3',{},'Συγκεντρωτικό πρόγραμμα όλου του σχολείου'),h('p',{class:'mu'},'Όλα τα τμήματα, οι εκπαιδευτικοί ή οι αίθουσες σε έναν πίνακα, μία σελίδα ανά μέρα.'),h('div',{class:'or-bar'},mkS,h('button',{type:'button',class:'on',onclick:()=>masterWord(mkS.value)},'📄 Word'),h('button',{type:'button',class:'on',onclick:()=>masterExcel(mkS.value)},'📊 Excel'),h('button',{type:'button',onclick:()=>printHTML(masterHTML(mkS.value),true)},'🖨️ Εκτύπωση')))}
  body.append(h('h3',{},'Αποθήκευση και άνοιγμα έργου'),h('p',{class:'mu'},'Τα δεδομένα αποθηκεύονται αυτόματα σε αυτή τη συσκευή. Για αντίγραφο ασφαλείας ή για να συνεχίσεις αλλού, κατέβασε το αρχείο έργου.'),
   h('div',{class:'or-bar'},h('button',{type:'button',onclick:()=>dl(new Blob([JSON.stringify(S)],{type:'application/json'}),'Ωρολόγιο έργο.dke-orologio.json')},'💾 Αποθήκευση έργου (αρχείο)'),
    h('button',{type:'button',onclick:()=>{const i=h('input',{type:'file',accept:'.json,application/json',onchange:()=>{const f=i.files[0];if(!f)return;f.text().then(t=>{try{const d=JSON.parse(t);if(!d||!Array.isArray(d.cards)||!Array.isArray(d.lessons))throw 0;if(!confirm('Θα αντικατασταθούν τα τωρινά δεδομένα. Συνέχεια;'))return;S=d;save();tab='data';paint()}catch(e){alert('Το αρχείο δεν είναι έγκυρο αρχείο έργου.')}})}});i.click()}},'📂 Άνοιγμα έργου'),
    h('button',{type:'button',onclick:()=>{if(confirm('Να σβηστούν ΟΛΑ τα δεδομένα του ωρολογίου και να ξεκινήσεις από την αρχή;')){S=emptyS();S.rows=rowsFor(S.type);S.blocked=blockedFor(S.type,S.rows);save();tab='data';paint()}}},'🗑 Νέο κενό έργο')))}
 /* ================= ΣΥΓΚΕΝΤΡΩΤΙΚΟ, ΚΕΝΑ, ΑΝΑΠΛΗΡΩΣΕΙΣ ================= */
 const subS=c=>{const l=less(c.les),s=by(S.subjects,l.sub);return s?(s.s||s.n):'?'};
 const clsS=c=>nameOf(S.classes,less(c.les).cls);
 const tchS=c=>nameOf(S.teachers,less(c.les).tch);
 const entsOf=k=>k==='c'?S.classes:k==='t'?S.teachers:S.rooms;
 const kindName={c:'Τμήματα',t:'Εκπαιδευτικοί',r:'Αίθουσες'};
 const masterData=(k,d)=>{const sl=slots();return entsOf(k).map(o=>({o,cells:sl.map((s,p)=>{if(S.blocked[d+'_'+p])return{blk:1};const cs=S.cards.filter(c=>c.d===d&&cres(c).includes(k+':'+o.id)&&p>=c.p&&p<c.p+clen(c));return{cards:cs,cont:cs.length&&cs[0].p<p}})}))};
 const mLine=(c,k)=>subS(c)+' '+(k==='c'?tchS(c):k==='t'?clsS(c):clsS(c));
 let mk='c',md=0;
 function tabMaster(){body.textContent='';
  const sel=h('select',{onchange:e=>{mk=e.target.value;paint()}},...Object.keys(kindName).map(k=>h('option',{value:k},'Ανά: '+kindName[k])));sel.value=mk;
  const dsel=h('select',{onchange:e=>{md=+e.target.value;paint()}},...DAYS.map((d,i)=>h('option',{value:i},d)));dsel.value=String(md);
  body.append(h('div',{class:'or-bar'},sel,dsel,h('span',{class:'mu'},'Όλο το σχολείο σε έναν πίνακα. Για εκτύπωση, Word και Excel δες την «Εξαγωγή».')));
  if(!S.cards.length){body.append(h('p',{},'Δεν υπάρχουν κάρτες ακόμη.'));return}
  const sl=slots(),t=h('table',{class:'og'});t.append(h('tr',{},h('th',{style:'width:110px'},kindName[mk].slice(0,-1)||''),...sl.map((s,p)=>h('th',{},(p+1)+'η',h('br'),h('small',{style:'font-weight:600;font-size:10.5px'},s.a)))));
  masterData(mk,md).forEach(({o,cells})=>t.append(h('tr',{},h('td',{class:'tm'},h('b',{},o.n)),...cells.map(c=>{if(c.blk)return h('td',{class:'cell blk',style:'height:44px'});const td=h('td',{class:'cell',style:'height:44px;min-width:78px;font-size:11.5px'});(c.cards||[]).forEach(x=>{const sub=by(S.subjects,less(x.les).sub)||{c:'#e5e7eb'};td.append(h('div',{class:'oc'+(c.cont?' cont':''),style:'background:'+sub.c+';cursor:default'},c.cont?'↑':subS(x),c.cont?'':h('small',{},mk==='c'?tchS(x):clsS(x))))});return td}))));
  body.append(h('div',{class:'or-grid'},t))}
 /* ---- κενά ---- */
 const dayInfo=(t,d)=>{const sl=slots(),occ=buildOcc(),busy=sl.map((s,p)=>(occ.get('t:'+t.id+'|'+d+'|'+p)||[]).length>0);const idx=busy.map((x,i)=>x?i:-1).filter(i=>i>=0);const f=idx[0],l=idx[idx.length-1];
  return sl.map((s,p)=>{if(S.blocked[d+'_'+p])return'blk';if(busy[p])return'busy';if(avOf('t:'+t.id)[d+'_'+p])return'na';return idx.length&&p>f&&p<l?'gap':'free'})};
 let fd=0;
 function tabFree(){body.textContent='';
  const dsel=h('select',{onchange:e=>{fd=+e.target.value;paint()}},...DAYS.map((d,i)=>h('option',{value:i},d)));dsel.value=String(fd);
  body.append(h('div',{class:'or-bar'},dsel,h('span',{class:'mu'},'🟧 κενό = ελεύθερη ώρα ανάμεσα σε μαθήματα · 🟩 ελεύθερος = πριν ή μετά τα μαθήματα της μέρας')));
  if(!S.teachers.length||!S.cards.length){body.append(h('p',{},'Συμπλήρωσε πρώτα εκπαιδευτικούς και ωρολόγιο.'));return}
  const sl=slots(),occ=buildOcc(),t=h('table',{class:'og'});t.append(h('tr',{},h('th',{style:'width:120px'},'Εκπαιδευτικός'),...sl.map((s,p)=>h('th',{},(p+1)+'η',h('br'),h('small',{style:'font-weight:600;font-size:10.5px'},s.a))),h('th',{},'Ώρες'),h('th',{},'Κενά')));
  const freeBy=sl.map(()=>[]);
  S.teachers.forEach(tc=>{const inf=dayInfo(tc,fd);let hrs=0,gaps=0;
   const tr=h('tr',{},h('td',{class:'tm'},h('b',{},tc.n)));
   inf.forEach((st,p)=>{const td=h('td',{class:'cell',style:'height:40px;font-size:11.5px'});
    if(st==='busy'){hrs++;const c=(occ.get('t:'+tc.id+'|'+fd+'|'+p)||[])[0];const sub=by(S.subjects,less(c.les).sub)||{c:'#e5e7eb'};td.style.background=sub.c;td.textContent=clsS(c)+' · '+subS(c)}
    else if(st==='blk'){td.className='cell blk'}
    else if(st==='na'){td.className='cell na';td.textContent='✕'}
    else if(st==='gap'){gaps++;td.style.background='#fed7aa';td.textContent='κενό';freeBy[p].push(tc.s||tc.n)}
    else{td.style.background='#dcfce7';td.textContent='ελεύθερος';td.style.color='#166534';freeBy[p].push(tc.s||tc.n)}
    tr.append(td)});
   tr.append(h('td',{class:'tm'},String(hrs)),h('td',{class:'tm',style:gaps?'background:#fed7aa;font-weight:800':''},String(gaps)));t.append(tr)});
  t.append(h('tr',{},h('td',{class:'tm'},h('b',{},'Ελεύθεροι')),...freeBy.map(a=>h('td',{style:'font-size:11px;text-align:left;padding:3px;font-weight:600'},a.join(', '))),h('td',{}),h('td',{})));
  body.append(h('div',{class:'or-grid'},t));
  /* εβδομαδιαία κενά */
  const w=h('table',{class:'og',style:'margin-top:14px;min-width:420px'});w.append(h('tr',{},h('th',{},'Κενά ανά εβδομάδα'),...DAYS.map(d=>h('th',{},d.slice(0,3))),h('th',{},'Σύνολο')));
  S.teachers.forEach(tc=>{let tot=0;const tr=h('tr',{},h('td',{class:'tm'},h('b',{},tc.n)));DAYS.forEach((d,di)=>{const g=dayInfo(tc,di).filter(x=>x==='gap').length;tot+=g;tr.append(h('td',{style:g?'background:#fed7aa;font-weight:800':''},String(g)))});tr.append(h('td',{class:'tm'},String(tot)));w.append(tr)});
  body.append(h('div',{class:'or-grid',style:'margin-top:14px'},w))}
 /* ---- αναπληρώσεις ---- */
 const SB=()=>S.subs||(S.subs={});
 const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 let sdate=todayStr();
 const dayIdx=s=>{const g=new Date(s+'T12:00:00').getDay();return g===0?6:g-1};
 const fmtD=s=>{const d=new Date(s+'T12:00:00');return DAYS[dayIdx(s)]+' '+d.getDate()+'/'+(d.getMonth()+1)+'/'+d.getFullYear()};
 const subDay=s=>{if(!SB()[s])SB()[s]={abs:[],asg:{}};return SB()[s]};
 const cumSubs=id=>{let n=0;Object.values(SB()).forEach(x=>Object.values(x.asg||{}).forEach(v=>{if(v===id)n++}));return n};
 /* μπορεί ο εκπαιδευτικός t να αναπληρώσει την κάρτα c εκείνη τη μέρα; */
 const canSub=(t,c,date,rec)=>{const d=c.d,L=clen(c),occ=buildOcc();if(rec.abs.includes(t.id))return false;
  for(let k=0;k<L;k++){const p=c.p+k;if(S.blocked[d+'_'+p])return false;if((occ.get('t:'+t.id+'|'+d+'|'+p)||[]).length)return false;if(avOf('t:'+t.id)[d+'_'+p])return false;
   for(const [cid,v] of Object.entries(rec.asg)){if(v!==t.id||cid===c.id)continue;const o=S.cards.find(x=>x.id===cid);if(o&&o.d===d&&p>=o.p&&p<o.p+clen(o))return false}}
  return true};
 const score=(t,c,rec)=>{const inf=dayInfo(t,c.d);const gap=inf.slice(c.p,c.p+clen(c)).every(x=>x==='gap')?0:inf.some(x=>x==='busy')?1:2;const sameCls=S.cards.some(x=>less(x.les).tch.includes(t.id)&&less(x.les).cls.some(i=>less(c.les).cls.includes(i)))?-1:0;return gap*10+cumSubs(t.id)+Object.values(rec.asg).filter(v=>v===t.id).length*2+sameCls*3};
 function tabSubs(){body.textContent='';const di=dayIdx(sdate),rec=subDay(sdate);
  const dp=h('input',{type:'date',value:sdate,onchange:e=>{if(e.target.value){sdate=e.target.value;paint()}}});
  body.append(h('div',{class:'or-bar'},h('button',{type:'button',onclick:()=>{const d=new Date(sdate+'T12:00:00');d.setDate(d.getDate()-1);sdate=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');paint()}},'◀'),dp,h('button',{type:'button',onclick:()=>{const d=new Date(sdate+'T12:00:00');d.setDate(d.getDate()+1);sdate=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');paint()}},'▶'),h('button',{type:'button',onclick:()=>{sdate=todayStr();paint()}},'Σήμερα'),h('b',{},fmtD(sdate))));
  if(di>4){body.append(h('p',{},'Σαββατοκύριακο: δεν υπάρχει μάθημα.'));return}
  if(!S.cards.some(c=>c.d!=null)){body.append(h('p',{},'Φτιάξε πρώτα το ωρολόγιο.'));return}
  body.append(h('b',{},'Απόντες εκπαιδευτικοί: '),chipSel(S.teachers,rec.abs,()=>{Object.keys(rec.asg).forEach(cid=>{const c=S.cards.find(x=>x.id===cid);if(!c||!rec.abs.some(a=>less(c.les).tch.includes(a)))delete rec.asg[cid]});save();paint()},'+ απών/ούσα'));
  const cards=S.cards.filter(c=>c.d===di&&rec.abs.some(a=>less(c.les).tch.includes(a))).sort((a,b2)=>a.p-b2.p);
  if(!rec.abs.length){body.append(h('p',{class:'mu'},'Διάλεξε ποιοι εκπαιδευτικοί λείπουν και θα εμφανιστούν τα μαθήματά τους εκείνη τη μέρα.'))}
  else if(!cards.length){body.append(h('p',{},'Οι απόντες δεν έχουν μαθήματα αυτή τη μέρα.'))}
  else{
   const sl=slots(),tb=h('table',{class:'lst',style:'margin-top:10px'},h('tr',{},h('th',{},'Ώρα'),h('th',{},'Τμήμα'),h('th',{},'Μάθημα'),h('th',{},'Απών/ούσα'),h('th',{},'Αναπληρωτής')));
   cards.forEach(c=>{const l=less(c.les),sub=by(S.subjects,l.sub)||{n:'?'},cur=rec.asg[c.id]||'';
    const cand=S.teachers.filter(t=>canSub(t,c,sdate,rec)||t.id===cur).sort((a,b2)=>score(a,c,rec)-score(b2,c,rec));
    const sel=h('select',{onchange:e=>{if(e.target.value)rec.asg[c.id]=e.target.value;else delete rec.asg[c.id];save();paint()}},h('option',{value:''},'— δεν ορίστηκε —'),h('option',{value:'x'},'Δεν γίνεται το μάθημα'),...cand.map(t=>{const inf=dayInfo(t,c.d);const tag=inf.slice(c.p,c.p+clen(c)).every(x=>x==='gap')?' · κενό':' · ελεύθερος';return h('option',{value:t.id},t.n+tag+' · '+cumSubs(t.id)+' αναπλ.')}));sel.value=cur;
    tb.append(h('tr',{},h('td',{},(c.p+1)+'η'+(clen(c)>1?'–'+(c.p+clen(c))+'η':'')+' ('+sl[c.p].a+')'),h('td',{},clsS(c)),h('td',{},sub.n),h('td',{},tchS(c)),h('td',{},sel)))});
   body.append(tb,h('div',{class:'or-bar'},h('button',{type:'button',class:'on',onclick:()=>{cards.forEach(c=>{if(rec.asg[c.id])return;const cand=S.teachers.filter(t=>canSub(t,c,sdate,rec)).sort((a,b2)=>score(a,c,rec)-score(b2,c,rec));if(cand[0])rec.asg[c.id]=cand[0].id});save();paint()}},'🪄 Αυτόματη πρόταση για τα κενά'),h('button',{type:'button',onclick:()=>{cards.forEach(c=>delete rec.asg[c.id]);save();paint()}},'🧹 Καθαρισμός'),h('button',{type:'button',onclick:()=>printSubs(sdate,cards,rec)},'🖨️ Εκτύπωση ημέρας'),h('button',{type:'button',onclick:subsExcel},'📊 Excel (όλες οι αναπληρώσεις)')));
   const un=cards.filter(c=>!rec.asg[c.id]).length;if(un)body.append(h('p',{class:'or-msg'},'⚠️ '+un+' μάθημα/τα χωρίς αναπληρωτή.'))}
  /* σύνολα */
  const tot=S.teachers.map(t=>[t,cumSubs(t.id)]).filter(x=>x[1]>0).sort((a,b2)=>b2[1]-a[1]);
  if(tot.length)body.append(h('h3',{},'Σύνολο αναπληρώσεων ανά εκπαιδευτικό'),h('p',{class:'mu'},tot.map(([t,n])=>t.n+': '+n).join(' · ')))}
 const asgName=v=>v==='x'?'Δεν γίνεται':v?((by(S.teachers,v)||{}).n||'?'):'—';
 function printSubs(date,cards,rec){let t='<style>.pr{font-family:Arial,sans-serif;color:#000}.pr h1{font-size:20px;margin:0}.pr p{margin:2px 0 10px;font-size:12px}.pr table{border-collapse:collapse;width:100%}.pr th,.pr td{border:1.5px solid #555;padding:5px;font-size:13px;text-align:left}.pr th{background:#ddd}</style><div class="pr"><h1>Αναπληρώσεις · '+esc(S.name||'')+'</h1><p>'+esc(fmtD(date))+'</p><table><tr><th>Ώρα</th><th>Τμήμα</th><th>Μάθημα</th><th>Απών/ούσα</th><th>Αναπληρωτής</th></tr>';
  const sl=slots();cards.forEach(c=>{const sub=by(S.subjects,less(c.les).sub)||{n:'?'};t+='<tr><td>'+(c.p+1)+'η ('+sl[c.p].a+'–'+sl[c.p+clen(c)-1].z+')</td><td>'+esc(clsS(c))+'</td><td>'+esc(sub.n)+'</td><td>'+esc(tchS(c))+'</td><td><b>'+esc(asgName(rec.asg[c.id]))+'</b></td></tr>'});printHTML(t+'</table></div>',false)}
 async function subsExcel(){try{await loadLib('/ek/vendor/pk/xlsx.full.min.js','XLSX');const sl=slots(),a=[['Ημερομηνία','Ώρα','Τμήμα','Μάθημα','Απών/ούσα','Αναπληρωτής']];
   Object.keys(SB()).sort().forEach(date=>{const rec=SB()[date],di=dayIdx(date);S.cards.filter(c=>c.d===di&&rec.abs.some(x=>less(c.les).tch.includes(x))).sort((x,y)=>x.p-y.p).forEach(c=>a.push([fmtD(date),(c.p+1)+'η ('+sl[c.p].a+')',clsS(c),(by(S.subjects,less(c.les).sub)||{n:'?'}).n,tchS(c),asgName(rec.asg[c.id])]))});
   const b2=[['Εκπαιδευτικός','Αναπληρώσεις']];S.teachers.forEach(t=>b2.push([t.n,cumSubs(t.id)]));
   const wb=XLSX.utils.book_new(),w1=XLSX.utils.aoa_to_sheet(a);w1['!cols']=[{wch:22},{wch:14},{wch:10},{wch:22},{wch:22},{wch:24}];XLSX.utils.book_append_sheet(wb,w1,'Αναπληρώσεις');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(b2),'Σύνολα');
   dl(new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})]),'Αναπληρώσεις.xlsx')}catch(e){alert('Δεν δημιουργήθηκε το Excel.')}}
 /* ---- εξαγωγή συγκεντρωτικού ---- */
 const masterHTML=k=>{const sl=slots();let t='<style>.pr{font-family:Arial,sans-serif;color:#000;page-break-after:always}.pr:last-child{page-break-after:auto}.pr h1{font-size:18px;margin:0 0 2px}.pr p{margin:0 0 6px;font-size:11px}.pr table{border-collapse:collapse;width:100%}.pr th,.pr td{border:1.2px solid #555;padding:2px;text-align:center;font-size:9px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.pr th{background:#1a1446;color:#fff}.pr td.n{text-align:left;font-weight:700;background:#f1f5f9}.pr small{display:block;font-size:8px}</style>';
  DAYS.forEach((dn,d)=>{t+='<div class="pr"><h1>Συγκεντρωτικό πρόγραμμα · '+esc(kindName[k])+' · '+dn+'</h1><p>'+esc([S.name,S.year&&('Σχολική χρονιά '+S.year)].filter(Boolean).join(' · '))+'</p><table><tr><th>&nbsp;</th>'+sl.map((s,p)=>'<th>'+(p+1)+'η<br>'+s.a+'</th>').join('')+'</tr>';
   masterData(k,d).forEach(({o,cells})=>{t+='<tr><td class="n">'+esc(o.n)+'</td>'+cells.map(c=>{if(c.blk)return'<td style="background:#e5e7eb"></td>';const x=(c.cards||[])[0],sub=x?by(S.subjects,less(x.les).sub):null;return '<td'+(sub?' style="background:'+sub.c+'"':'')+'>'+(c.cards||[]).map(y=>c.cont?'↑':esc(subS(y))+'<small>'+esc(k==='c'?tchS(y):clsS(y))+'</small>').join('<hr>')+'</td>'}).join('')+'</tr>'});t+='</table></div>'});return t};
 async function masterExcel(k){try{await loadLib('/ek/vendor/pk/xlsx.full.min.js','XLSX');const sl=slots(),wb=XLSX.utils.book_new();
   DAYS.forEach((dn,d)=>{const a=[['Συγκεντρωτικό · '+kindName[k]+' · '+dn],[],[''].concat(sl.map((s,p)=>(p+1)+'η '+s.a))];masterData(k,d).forEach(({o,cells})=>a.push([o.n].concat(cells.map(c=>c.blk?'':(c.cards||[]).map(y=>c.cont?'↑':subS(y)+' '+(k==='c'?tchS(y):clsS(y))).join(' / ')))));const ws=XLSX.utils.aoa_to_sheet(a);ws['!cols']=[{wch:18}].concat(sl.map(()=>({wch:16})));XLSX.utils.book_append_sheet(wb,ws,dn)});
   dl(new Blob([XLSX.write(wb,{bookType:'xlsx',type:'array'})]),'Συγκεντρωτικό '+kindName[k]+'.xlsx')}catch(e){alert('Δεν δημιουργήθηκε το Excel.')}}
 async function masterWord(k){try{await loadLib('/ek/vendor/pk/jszip.min.js','JSZip');const sl=slots(),TW=16838-1000,C0=1700,CD=Math.floor((TW-C0)/Math.max(1,sl.length));let x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>';
   DAYS.forEach((dn,d)=>{x+=dxP('Συγκεντρωτικό πρόγραμμα · '+kindName[k]+' · '+dn,{b:1,sz:28,al:'left',sa:30})+dxP([S.name,S.year&&('Σχολική χρονιά '+S.year)].filter(Boolean).join(' · '),{sz:16,c:'475569',al:'left',sa:80});
    x+='<w:tbl><w:tblPr><w:tblW w:w="'+(C0+CD*sl.length)+'" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(s=>'<w:'+s+' w:val="single" w:sz="6" w:space="0" w:color="64748B"/>').join('')+'</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="'+C0+'"/>'+sl.map(()=>'<w:gridCol w:w="'+CD+'"/>').join('')+'</w:tblGrid>';
    x+='<w:tr><w:trPr><w:tblHeader/></w:trPr>'+dxTc(C0,[''],{fill:'1A1446'})+sl.map((s,p)=>dxTc(CD,[(p+1)+'η',s.a],{b:1,c:'FFFFFF',fill:'1A1446',sz:16,sz2:13})).join('')+'</w:tr>';
    masterData(k,d).forEach(({o,cells})=>{x+='<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="360" w:hRule="atLeast"/></w:trPr>'+dxTc(C0,[o.n],{b:1,fill:'F1F5F9',sz:16})+cells.map(c=>{if(c.blk)return dxTc(CD,[''],{fill:'E5E7EB'});const y=(c.cards||[])[0],sub=y?by(S.subjects,less(y.les).sub):null,ln=[];(c.cards||[]).forEach(z=>{if(c.cont)ln.push('↑');else ln.push(subS(z),k==='c'?tchS(z):clsS(z))});return dxTc(CD,ln,{fill:sub?hex(sub.c):'',b:1,sz:15,sz2:12})}).join('')+'</w:tr>'});
    x+='</w:tbl>'+(d<DAYS.length-1?'<w:p><w:r><w:br w:type="page"/></w:r></w:p>':dxP(''))});
   x+='<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="560" w:right="500" w:bottom="560" w:left="500" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>';
   const z=new JSZip();z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
   z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');z.file('word/document.xml',x);
   dl(await z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}),'Συγκεντρωτικό '+kindName[k]+'.docx')}catch(e){alert('Δεν δημιουργήθηκε το Word.')}}
 const TABS=[['data','1. Δεδομένα'],['grid','2. Ωρολόγιο'],['gen','3. Αυτόματη δημιουργία'],['check','4. Έλεγχος'],['master','5. Συγκεντρωτικό'],['free','6. Κενά'],['subs','7. Αναπληρώσεις'],['exp','8. Εξαγωγή']];
 function paint(){tabsEl.textContent='';TABS.forEach(([k,l])=>tabsEl.append(h('button',{type:'button',class:tab===k?'on':'',onclick:()=>{tab=k;selCard=null;msg='';paint()}},l)));
  const bx=document.activeElement;({data:tabData,grid:tabGrid,gen:tabGen,check:tabCheck,master:tabMaster,free:tabFree,subs:tabSubs,exp:tabExport})[tab]()}
 const emb=document.documentElement.classList.contains('emb');
 let screen=emb?'app':'home';
 const GUIDE=[
  ['1. Δεδομένα','Διάλεξε τύπο σχολείου (Δημοτικό, ΕΟΣ ή ΠΟΣ). Πρόσθεσε μαθήματα, εκπαιδευτικούς και τμήματα. Το κουμπί «Τάξεις Α΄–ΣΤ΄ με Ν τμήματα» φτιάχνει γρήγορα τα τμήματα. Στις «Διδασκαλίες» δηλώνεις ποιος διδάσκει τι σε ποιο τμήμα και πόσες ώρες την εβδομάδα. Κάθε ώρα γίνεται μια «κάρτα».'],
  ['2. Ωρολόγιο','Δες το πρόγραμμα ανά τμήμα, εκπαιδευτικό ή αίθουσα. Πάτα μια κάρτα και τα κελιά γίνονται πράσινα (επιτρέπεται) ή κόκκινα (δεν επιτρέπεται). Πάτα πράσινο κελί ή σύρε την κάρτα για να τη βάλεις. Το 🔒 την κλειδώνει.'],
  ['3. Αυτόματη δημιουργία','Πάτα «Δημιουργία ωρολογίου». Ο υπολογιστής τοποθετεί όλες τις κάρτες χωρίς συγκρούσεις και προσπαθεί να αποφύγει τα κενά. Αν κάποιες δεν χωρέσουν, το λέει.'],
  ['4. Έλεγχος','Λίστα με συγκρούσεις, μη τοποθετημένες κάρτες και κενά. Το «Δες» σε πηγαίνει στο σωστό πρόγραμμα.'],
  ['5. Συγκεντρωτικό','Όλο το σχολείο σε έναν πίνακα, ανά τμήμα, εκπαιδευτικό ή αίθουσα, για κάθε μέρα.'],
  ['6. Κενά','Ποιοι εκπαιδευτικοί έχουν ελεύθερες ώρες (🟧 κενό ανάμεσα σε μαθήματα, 🟩 ελεύθερος) και ποιοι είναι ελεύθεροι κάθε ώρα.'],
  ['7. Αναπληρώσεις','Διάλεξε ημερομηνία και ποιοι λείπουν. Για κάθε μάθημα διάλεξε αναπληρωτή από όσους είναι ελεύθεροι, ή πάτα «Αυτόματη πρόταση». Εκτύπωση και Excel.'],
  ['8. Εξαγωγή','Word, Excel και εκτύπωση για τα ατομικά προγράμματα και για το συγκεντρωτικό. Εδώ αποθηκεύεις και το έργο σε αρχείο, για αντίγραφο ασφαλείας ή για να το ανοίξεις σε άλλη συσκευή.']];
 const guideHTML=()=>'<style>.pr{font-family:Arial,sans-serif;color:#000}.pr h1{font-size:22px}.pr h2{font-size:15px;margin:12px 0 2px}.pr p{margin:0;font-size:13px;line-height:1.45}</style><div class="pr"><h1>Οδηγός χρήσης · Ωρολόγιο σχολείου</h1>'+GUIDE.map(([t,x])=>'<h2>'+esc(t)+'</h2><p>'+esc(x)+'</p>').join('')+'<h2>Αποθήκευση</h2><p>Τα δεδομένα αποθηκεύονται αυτόματα στη συσκευή σου και δεν στέλνονται πουθενά.</p></div>';
 const banner=(ic,t,d,btn,fn,cls)=>h('div',{class:'or-banner '+cls},h('div',{class:'bic'},ic),h('div',{style:'flex:1;min-width:160px'},h('b',{style:'font-size:18px;display:block'},t),h('span',{class:'mu'},d)),h('button',{type:'button',class:'on',onclick:fn},btn));
 const heroSVG=()=>{const P=['#fca5a5','#fdba74','#fde68a','#bef264','#86efac','#5eead4','#7dd3fc','#a5b4fc','#d8b4fe','#f9a8d4'];let seed=7;const rnd=()=>{seed=(seed*9301+49297)%233280;return seed/233280};
  let cells='';for(let c=0;c<5;c++)for(let r=0;r<8;r++){const x=96+c*44,y=70+r*17;cells+='<rect x="'+x+'" y="'+y+'" width="40" height="14" rx="2" fill="'+P[Math.floor(rnd()*P.length)]+'"/>'}
  let hd='';['Δ','Τ','Τ','Π','Π'].forEach((l,i)=>{hd+='<text x="'+(116+i*44)+'" y="64" font-size="9" font-weight="800" fill="#e0e7ff" text-anchor="middle" font-family="sans-serif">'+l+'</text>'});
  return '<svg viewBox="0 0 440 300" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block" role="img" aria-label="Ωρολόγιο σχολείου"><g><polygon points="40,150 110,80 180,150 110,220" fill="#fde68a" opacity=".95"/><polygon points="20,215 70,165 120,215 70,265" fill="#7b4dff"/><polygon points="330,60 390,0 450,60 390,120" fill="#7dd3fc"/><polygon points="370,170 420,120 470,170 420,220" fill="#f9a8d4"/></g>'
  +'<rect x="70" y="20" width="300" height="190" rx="14" fill="#f1f5f9" stroke="#1a1446" stroke-width="5"/><rect x="82" y="32" width="276" height="166" rx="6" fill="#1a1446"/><rect x="88" y="38" width="264" height="14" rx="3" fill="#312e81"/><circle cx="97" cy="45" r="3" fill="#f87171"/><circle cx="107" cy="45" r="3" fill="#fbbf24"/><circle cx="117" cy="45" r="3" fill="#4ade80"/>'
  +'<g transform="translate(-4 0)">'+hd+cells+'</g><rect x="88" y="206" width="0" height="0"/><path d="M190 210h60l10 40h-80z" fill="#cbd5e1" stroke="#1a1446" stroke-width="4" stroke-linejoin="round"/><rect x="150" y="248" width="140" height="14" rx="7" fill="#e2e8f0" stroke="#1a1446" stroke-width="4"/></svg>'};
 const hero=()=>h('div',{class:'or-hero'},h('div',{class:'or-hero-t'},h('div',{class:'or-hero-h'},'Ωρολόγιο σχολείου'),h('div',{class:'or-hero-s'},'Φτιάξε μόνος σου το πρόγραμμα όλου του σχολείου: αυτόματα, χωρίς συγκρούσεις και με αναπληρώσεις.')),h('div',{class:'or-hero-i',html:heroSVG()}));
 const homeView=()=>{const has=S.classes.length||S.teachers.length;
  return h('div',{},hero(),h('div',{class:'or-banners'},
   banner('🗂️','Η εφαρμογή',has?'Συνέχισε το ωρολόγιό σου εδώ, μέσα στη σελίδα.':'Φτιάξε το ωρολόγιο του σχολείου εδώ, μέσα στη σελίδα.','Άνοιγμα ▶',()=>{screen='app';paintAll()},'b1'),
   banner('📲','Εγκατάσταση','Βάλ’ την στη συσκευή σου, να δουλεύει και χωρίς ίντερνετ.','Άνοιγμα ▶',()=>{screen='install';paintAll()},'b2'),
   banner('📖','Οδηγός χρήσης','Βήμα βήμα, πώς φτιάχνεται το ωρολόγιο.','Άνοιγμα ▶',()=>{screen='guide';paintAll()},'b3')))};
 const installView=()=>h('div',{},h('div',{class:'or-bar'},h('button',{type:'button',onclick:()=>{screen='home';paintAll()}},'← Πίσω')),
  h('h3',{style:'margin:6px 0'},'📲 Εγκατάσταση'),
  h('p',{class:'mu',style:'margin:0 0 6px'},h('a',{href:'/ek/orologio.html',target:'_blank',rel:'noopener',style:'font-weight:800'},'Άνοιξε πρώτα την εφαρμογή σε νέα καρτέλα'),', και μετά:'),
  h('ul',{style:'margin:0 0 8px;padding-left:20px;line-height:1.6;color:var(--tx);font-weight:700'},h('li',{},'Υπολογιστής (Chrome ή Edge): κουμπί «📲 Εγκατάσταση εφαρμογής» κάτω δεξιά.'),h('li',{},'Android (Chrome): μενού ⋮ → «Εγκατάσταση εφαρμογής».'),h('li',{},'iPhone και iPad (Safari): Κοινοποίηση → «Προσθήκη στην Αρχική οθόνη».')),
  h('p',{class:'mu',style:'margin:0'},'Μετά την εγκατάσταση δουλεύει και χωρίς ίντερνετ. Τα δεδομένα μένουν στη συσκευή.'));
 const guideView=()=>h('div',{},h('div',{class:'or-bar'},h('button',{type:'button',onclick:()=>{screen='home';paintAll()}},'← Πίσω')),h('h3',{style:'margin:6px 0'},'📖 Οδηγός χρήσης'),...GUIDE.map(([t,x])=>h('details',{class:'or-gd'},h('summary',{},t),h('p',{},x))),h('div',{class:'or-bar'},h('button',{type:'button',onclick:()=>printHTML(guideHTML(),false)},'🖨️ Εκτύπωση οδηγού')));
 const backBar=h('div',{class:'or-bar'},h('button',{type:'button',onclick:()=>{screen='home';paintAll()}},'← Αρχή'));
 const holder=h('div');
 function paintAll(){holder.textContent='';
  if(screen==='home'){holder.append(homeView());return}
  if(screen==='install'){holder.append(installView());return}
  if(screen==='guide'){holder.append(guideView());return}
  if(!emb)holder.append(backBar);holder.append(tabsEl,body);paint()}
 root.append(holder);b.append(root);syncCards();paintAll();
 window.__orol=()=>({S:()=>S,generate:(k,ms)=>generate(k,ms),problems,place:(i,d,p)=>place(S.cards[i],d,p)});
 return()=>{}}});
{const o=TOOLS.pop(),w=TOOLS.findIndex(x=>x.id==='evdomada');let wk=w>=0?TOOLS.splice(w,1)[0]:null;const i=TOOLS.findIndex(x=>x.id==='programma'),at=i<0?TOOLS.length:i+1;TOOLS.splice(at,0,...(wk?[wk]:[]),o)}
})();
