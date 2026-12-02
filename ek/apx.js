/* DigiKidsEdu – Εργαλεία πληροφορικής (Word / PowerPoint / Excel): πλούσιο εκπαιδευτικό υλικό, εξομοιωτές και ασκήσεις στο πραγματικό λογισμικό */
(function(){
const TS=typeof TITLES!=='undefined'&&typeof S!=='undefined'&&Array.isArray(TITLES);
if(typeof el==='undefined'||typeof mark==='undefined'||(!TS&&typeof T==='undefined'))return;
const PG=(location.pathname.split('/').pop()||'').replace('.html','');
const A=(window.APXD||{})[PG];if(!A)return;
const SH=a=>[...a].sort(()=>Math.random()-.5);
const ST=(n,m)=>'⭐'.repeat(n)+'☆'.repeat(m-n);
const W=(v,ix,h)=>{mark(ix);v.appendChild(el('div','win',h))};
const PB=(title,html)=>typeof prnOut==='function'?prBtn(()=>prnOut(title,html),'🖨️ Φύλλο εργασίας'):document.createComment('');
const fin=(v,ix,sc,mx,msg)=>W(v,ix,'<div class="big">'+(sc/mx>=.7?'🏆':'👏')+'</div><b>'+msg+'</b><div class="stars">'+ST(Math.max(1,Math.round(sc/mx*3)),3)+'</div>');
window.APX={fin};
function QZ(v,Q,ix,after){const qs=SH(Q);let i=0,ok=0;const a=el('div');v.appendChild(a);
 const nx=()=>{a.innerHTML='';if(i>=qs.length){const pass=ok>=Math.ceil(qs.length*.6);if(pass){W(a,ix,'<div class="big">🎉</div><h3>Σωστά!</h3>');after&&after()}else{a.innerHTML='<div class="win"><div class="big">💪</div><h3>Δοκίμασε ξανά</h3></div>';const b=el('button','btn','🔄 Ξαναπροσπάθησε');b.onclick=()=>{i=0;ok=0;nx()};a.appendChild(b)}return}
  const q=qs[i];a.innerHTML='<div class="qe">'+q[0]+'</div>';const g=el('div','ans');let d=0;
  SH(q[1].map((o,k)=>[o,k])).forEach(([o,k])=>{const b=el('button','opt',o);b.dataset.ok=k==q[2]?1:0;b.onclick=()=>{if(d)return;d=1;const r=k==q[2];if(r)ok++;b.classList.add(r?'right':'wrong');if(!r)[...g.children].find(x=>x.dataset.ok==1).classList.add('right');if(q[3])a.appendChild(el('p','',q[3]));setTimeout(()=>{i++;nx()},q[3]?1800:1000)};g.appendChild(b)});a.appendChild(g)};nx()}
const S_=SH;
const st=document.createElement('style');st.textContent=`
.ax-acc{display:grid;gap:10px}.ax-acc details{background:var(--soft);border-radius:16px;padding:4px 14px;border:2px solid var(--bd)}
.ax-acc summary{font:700 21px Fredoka;cursor:pointer;padding:10px 0;list-style:none}.ax-acc summary::-webkit-details-marker{display:none}
.ax-acc details[open]{background:var(--card);border-color:var(--blue)}.ax-acc .bd{font-size:19px;line-height:1.5;padding:0 0 12px}.ax-acc .bd li{margin:5px 0}
.ax-try{background:var(--hl);border-radius:12px;padding:8px 12px;margin-top:8px;font-weight:600}
.ax-rib{border:3px solid var(--bd);border-radius:14px;overflow:hidden;background:var(--card)}
.ax-rt{display:flex;flex-wrap:wrap;gap:4px;background:var(--rc,#2b579a);padding:6px 8px 0}.ax-rt button{border:0;background:transparent;color:#fff;font:600 17px Fredoka;padding:6px 12px;border-radius:8px 8px 0 0;cursor:pointer}
.ax-rt button.on{background:#f3f4f6;color:#111}
.ax-rb{background:#f3f4f6;padding:10px;display:flex;flex-wrap:wrap;gap:8px;min-height:92px;color:#111}
.ax-rb button{display:grid;place-items:center;gap:2px;min-width:78px;border:2px solid #d1d5db;background:#fff;border-radius:10px;padding:6px 8px;font:600 14px Fredoka;cursor:pointer;color:#111}.ax-rb button span{font-size:26px}
.ax-rb button.bad{background:#fecaca;border-color:var(--red);animation:axs .35s}.ax-rb button.good{background:#bbf7d0;border-color:var(--green)}
@keyframes axs{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.ax-q{font:700 clamp(19px,4vw,24px) Fredoka;background:var(--hl);border-radius:16px;padding:14px;margin:0 0 12px;text-align:center}
.ax-kb{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px 0}.ax-kb kbd{background:#fff;color:#111;border:2px solid #94a3b8;border-bottom-width:5px;border-radius:10px;padding:8px 16px;font:700 22px Fredoka;min-width:52px;text-align:center}
.ax-kb.big kbd{font-size:28px;padding:12px 22px}.ax-kb.pr kbd{background:#e0e7ff;border-color:#6366f1}
.ax-lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
.ax-lc{border:3px solid var(--bd);background:var(--card);color:var(--tx);border-radius:20px;padding:14px;text-align:left;cursor:pointer;font:600 17px Fredoka;position:relative}
.ax-lc b{display:block;font-size:20px}.ax-lc .e{font-size:40px}.ax-lc.dn{border-color:var(--green);background:#ecfdf5}.ax-lc.dn::after{content:'✅';position:absolute;right:12px;top:10px;font-size:26px}
.ax-st{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:14px;margin:6px 0;background:var(--soft);cursor:pointer;font-size:19px;line-height:1.4}
.ax-st input{width:26px;height:26px;margin-top:2px;flex:none}.ax-st.ck{background:#d1fae5;text-decoration:line-through;color:var(--mu)}
.ax-ex{background:#fff;color:#111;border:3px dashed #94a3b8;border-radius:16px;padding:14px;margin:10px 0}
.ax-tip{background:#e0f2fe;border-radius:14px;padding:10px 14px;margin:10px 0;font-size:18px}
.ax-sh{border-collapse:collapse;margin:8px auto;font:600 18px Fredoka;color:#111;background:#fff}.ax-sh td,.ax-sh th{border:1px solid #9ca3af;padding:6px 14px;min-width:58px;text-align:center}.ax-sh th{background:#e5e7eb}
.ax-in{width:100%;font:600 24px 'Courier New',monospace;padding:12px;border:3px solid var(--blue);border-radius:14px;margin:8px 0;box-sizing:border-box;background:var(--card);color:var(--tx)}
.ax-tk{display:inline-block;margin:4px;padding:8px 14px;border:3px solid var(--bd);border-radius:14px;background:var(--card);color:var(--tx);font:600 21px Fredoka;cursor:pointer}.ax-tk.f{background:#bbf7d0;border-color:var(--green)}.ax-tk.w{background:#fecaca;border-color:var(--red)}.ax-tk.s{border-color:var(--amber);background:var(--hl)}
.ax-sl{border:3px solid #94a3b8;border-radius:10px;aspect-ratio:16/9;overflow:hidden;position:relative;font-family:Fredoka,Arial,sans-serif;text-align:left}
.ax-cmp{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:560px){.ax-cmp{grid-template-columns:1fr}}.ax-cmp button{border:4px solid var(--bd);background:var(--card);border-radius:16px;padding:6px;cursor:pointer}.ax-cmp button.right{border-color:var(--green);background:#bbf7d0}.ax-cmp button.wrong{border-color:var(--red);background:#fecaca}

.ax-acc2{}.qe{font:600 24px Fredoka;margin:10px 0}.ans{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.prog{height:12px;background:var(--soft);border-radius:99px;overflow:hidden;margin:0 0 12px}.prog i{display:block;height:100%;background:var(--teal)}.stars{font-size:34px;letter-spacing:4px}
`;document.head.appendChild(st);
const KEYN=PG+'_labs';let LD={};try{LD=JSON.parse(localStorage.getItem(KEYN)||'{}')}catch(e){}
const add=(l,t,f)=>{if(TS){const ix=TITLES.length;TITLES.push(t);S.push(v=>f(v,ix));if(typeof dots==='function')dots()}else{const ix=T.length;T.push([l,t,(v)=>f(v,ix)]);if(typeof tabs==='function'&&window.__apxBoot)tabs()}};
window.APX.add=add;
const kbd=(c,cl)=>'<div class="ax-kb '+(cl||'')+'">'+c.split('+').map(k=>'<kbd>'+({ctrl:'Ctrl',shift:'Shift',alt:'Alt',enter:'Enter',home:'Home',end:'End',delete:'Delete',backspace:'Backspace',arrowleft:'←',arrowright:'→',arrowup:'↑',arrowdown:'↓'}[k]||k.toUpperCase())+'</kbd>').join('<b style="align-self:center">+</b>')+'</div>';

/* 1. Μαθαίνω περισσότερα */
function lessons(v,ix,L){v.appendChild(el('p','lead','Πάτησε κάθε θέμα για να διαβάσεις. Αν έχεις το πρόγραμμα ανοιχτό στον υπολογιστή, δοκίμασε όσα γράφει στα 👉 κίτρινα πλαίσια!'));
 const w=el('div','ax-acc');const seen=new Set();const m=el('p','lead','');
 L.forEach((x,i)=>{const d=el('details','','<summary>'+x.e+' '+x.t+'</summary><div class="bd">'+x.b+(x.try?'<div class="ax-try">👉 Δοκίμασέ το: '+x.try+'</div>':'')+'</div>');d.ontoggle=()=>{if(d.open){seen.add(i);m.textContent='📖 Διάβασες '+seen.size+' από '+L.length;if(seen.size===L.length)W(v,ix,'<div class="big">🎓</div><b>Διάβασες όλα τα θέματα!</b><div class="stars">'+ST(3,3)+'</div>')}};w.appendChild(d)});v.append(w,m)}

/* 2. Πού είναι το κουμπί; */
function find(v,ix,F){v.appendChild(el('p','lead',F.intro||'Διάβασε τι θέλει να κάνει ο χρήστης και βρες το σωστό κουμπί στην κορδέλα. Πρώτα διάλεξε την καρτέλα και μετά το κουμπί!'));
 const tasks=SH(F.tasks).slice(0,10);let i=0,err=0,cur=0,lock=false;const q=el('div','ax-q','');const rib=el('div','ax-rib');rib.style.setProperty('--rc',F.color||'#2b579a');const rt=el('div','ax-rt');const rb=el('div','ax-rb');rib.append(rt,rb);const msg=el('p','','');v.append(el('div','prog','<i style="width:0"></i>'),q,rib,msg);
 const prog=v.querySelector('.prog i');
 const drawB=()=>{rb.innerHTML='';[...rt.children].forEach((b,k)=>b.classList.toggle('on',k===cur));F.tabs[cur][1].forEach(b=>{const x=el('button','','<span>'+b[0]+'</span>'+b[1]);x.onclick=()=>{if(lock)return;const t=tasks[i];if(F.tabs[cur][0]===t[1]&&b[1]===t[2]){lock=true;x.classList.add('good');msg.innerHTML='<span class="ok-t">✅ Μπράβο! '+(t[3]||'')+'</span>';setTimeout(()=>{i++;nxt()},t[3]?2300:900)}else{err++;x.classList.add('bad');setTimeout(()=>x.classList.remove('bad'),400);msg.innerHTML='<span class="bad-t">❌ Όχι αυτό… '+(F.tabs[cur][0]!==t[1]?'Ίσως είναι σε άλλη καρτέλα;':'Ψάξε ξανά!')+'</span>'}};rb.appendChild(x)})};
 F.tabs.forEach((t,k)=>{const b=el('button','',t[0]);b.onclick=()=>{cur=k;drawB()};rt.appendChild(b)});
 const nxt=()=>{msg.innerHTML='';lock=false;prog.style.width=i/tasks.length*100+'%';if(i>=tasks.length){[q,rib,msg].forEach(e=>e.remove());const sc=Math.max(1,tasks.length-Math.floor(err/2));return fin(v,ix,sc,tasks.length,'Ξέρεις πού βρίσκονται τα κουμπιά! Λάθη: '+err)}q.innerHTML='🎯 '+(i+1)+'. '+tasks[i][0];drawB()};nxt()}

/* 3. Συντομεύσεις με το πραγματικό πληκτρολόγιο */
function keys(v,ix,K){v.appendChild(el('p','lead','Πάτα τα σωστά πλήκτρα στο ΠΡΑΓΜΑΤΙΚΟ πληκτρολόγιό σου! Αν δεν έχεις πληκτρολόγιο, διάλεξε την απάντηση με το ποντίκι ή το δάχτυλο.'));
 const R=SH(K).slice(0,8);let i=0,ok=0,miss=0,lock=false;const box=el('div','');v.appendChild(box);
 const norm=e=>{const k=e.key.toLowerCase();if(['control','shift','alt','meta'].includes(k))return null;const m=[];if(e.ctrlKey||e.metaKey)m.push('ctrl');if(e.shiftKey)m.push('shift');if(e.altKey)m.push('alt');const ky=({' ':'space'})[k]||k;const lat={'ψ':'c','ω':'v','χ':'x','ζ':'z','υ':'y','β':'b','ι':'i','θ':'u','α':'a','σ':'s','π':'p','φ':'f','ε':'e'};const kk=e.code&&/^Key[A-Z]$/.test(e.code)?e.code.slice(3).toLowerCase():(lat[ky]||ky);m.push(kk);return m.join('+')};
 let h=null;const off=()=>{if(h)document.removeEventListener('keydown',h,true);h=null};
 const next=()=>{off();box.innerHTML='';lock=false;if(i>=R.length){return fin(box,ix,Math.max(1,ok-Math.floor(miss/3)),R.length,'Σωστά πλήκτρα: '+ok+' από '+R.length)}
  const r=R[i];box.innerHTML='<div class="prog"><i style="width:'+i/R.length*100+'%"></i></div><div class="ax-q">⌨️ '+r[0]+'</div><div class="ax-kb big pr" id="axk"><kbd>?</kbd></div><p class="lead" style="text-align:center" id="axm">Πάτα τον συνδυασμό στο πληκτρολόγιο…</p>';
  const g=el('div','ans');const opts=SH([r[1],...SH(K.filter(x=>x[1]!==r[1])).slice(0,3).map(x=>x[1])]);opts.forEach(o=>{const b=el('button','opt',o.split('+').map(k=>({ctrl:'Ctrl',shift:'Shift',alt:'Alt',enter:'Enter'}[k]||k.toUpperCase())).join(' + '));b.onclick=()=>res(o,b);g.appendChild(b)});box.appendChild(g);
  const res=(c,b)=>{if(lock)return;const m=box.querySelector('#axm');box.querySelector('#axk').outerHTML=kbd(c,'big pr').replace('class="ax-kb big pr"','class="ax-kb big pr" id="axk"');if(c===r[1]){lock=true;ok++;if(b)b.classList.add('right');m.innerHTML='<span class="ok-t">✅ Σωστά! '+(r[2]||'')+'</span>';off();setTimeout(()=>{i++;next()},r[2]?1900:900)}else{miss++;if(b)b.classList.add('wrong');m.innerHTML='<span class="bad-t">❌ Αυτό ήταν '+c.toUpperCase()+'. Δοκίμασε ξανά!</span>';if(miss%3===0){m.innerHTML+=' <b>Βοήθεια: '+r[1].toUpperCase()+'</b>'}}};
  if(r[3]==='x'){box.querySelector('#axm').innerHTML='🖱️ Αυτός ο συνδυασμός δεν δοκιμάζεται στο πληκτρολόγιο εδώ (ο περιηγητής τον δεσμεύει). Διάλεξε με το ποντίκι!';return}h=e=>{const c=norm(e);if(!c)return;e.preventDefault();e.stopPropagation();res(c)};document.addEventListener('keydown',h,true)};
 next()}

/* 4. Ασκήσεις στο πραγματικό λογισμικό */
function lab(v,ix,L){const draw=()=>{v.innerHTML='';v.appendChild(el('h2','','Εξάσκηση στο πραγματικό πρόγραμμα'));
 const nd=L.filter(x=>LD[x.id]).length;v.appendChild(el('p','lead','🖥️ Εδώ δουλεύεις στο ΠΡΑΓΜΑΤΙΚΟ πρόγραμμα του υπολογιστή σου. Διάβασε τις οδηγίες, κάνε τα βήματα και τσέκαρε κάθε ένα. Ολοκληρωμένες: <b>'+nd+' / '+L.length+'</b>'));
 const g=el('div','ax-lg');L.forEach(x=>{const b=el('button','ax-lc'+(LD[x.id]?' dn':''),'<div class="e">'+x.e+'</div><b>'+x.t+'</b>'+x.lvl+'<br><span style="font-weight:400">'+x.goal+'</span>');b.onclick=()=>open(x);g.appendChild(b)});v.appendChild(g);if(nd>=3)mark(ix)};
 const open=x=>{v.innerHTML='';const back=el('button','btn g','◀ Όλες οι ασκήσεις');back.onclick=draw;v.append(back,el('h2','',x.e+' '+x.t),el('p','lead','Επίπεδο: '+x.lvl+' · Στόχος: '+x.goal));
  v.appendChild(el('div','ax-tip','🚀 <b>Ετοιμάσου:</b> '+L.open));
  const stp=el('div','');v.appendChild(el('h3','','📝 Οδηγίες'));v.appendChild(stp);const pr=el('p','lead','');let n=0;
  x.steps.forEach((s,k)=>{const r=el('label','ax-st','<input type="checkbox"><span>'+(k+1)+'. '+s+'</span>');const c=r.querySelector('input');c.onchange=()=>{r.classList.toggle('ck',c.checked);n+=c.checked?1:-1;pr.textContent='✔️ '+n+' / '+x.steps.length+' βήματα';chk()};stp.appendChild(r)});
  v.appendChild(pr);if(x.ex){v.appendChild(el('h3','','👀 Έτσι πρέπει να μοιάζει'));v.appendChild(el('div','ax-ex',x.ex))}
  if(x.tip)v.appendChild(el('div','ax-tip','💡 <b>Συμβουλή:</b> '+x.tip));
  const fz=el('div','');v.appendChild(fz);
  const chk=()=>{if(n<x.steps.length||fz.firstChild)return;fz.appendChild(el('h3','','🔎 Έλεγξε τι έμαθες'));QZ(fz,[x.ask],ix,()=>{LD[x.id]=1;try{localStorage.setItem(KEYN,JSON.stringify(LD))}catch(e){};const f=el('div','win','<div class="big">🎉</div><b>Ολοκλήρωσες την άσκηση «'+x.t+'»!</b><br>Δείξε το αρχείο σου στον/στη δάσκαλο/α.');f.appendChild(PB('Φύλλο εργασίας: '+x.t,'<p><b>Στόχος:</b> '+x.goal+'</p><ol>'+x.steps.map(s=>'<li style="margin:6px 0">☐ '+s+'</li>').join('')+'</ol>'+(x.ex?'<div class="ax-ex">'+x.ex+'</div>':'')+'<p>Όνομα αρχείου: ____________________ Υπογραφή δασκάλου: ____________</p>'));fz.appendChild(f);mark(ix)})};
  v.appendChild(PB('Φύλλο εργασίας: '+x.t,'<p><b>Στόχος:</b> '+x.goal+'</p><ol>'+x.steps.map(s=>'<li style="margin:6px 0">☐ '+s+'</li>').join('')+'</ol>'+(x.ex?'<div class="ax-ex">'+x.ex+'</div>':'')+'<p>Όνομα αρχείου: ____________________ Υπογραφή δασκάλου: ____________</p>'))};
 draw()}

/* 5. Βρες τα λάθη */
function errs(v,ix,E){v.appendChild(el('p','lead',E.intro));const R=E.rounds;let r=0,tot=0,hit=0;const box=el('div');v.appendChild(box);
 const show=()=>{box.innerHTML='';if(r>=R.length)return fin(box,ix,Math.max(1,hit-Math.floor(tot/3)),hit||1,'Βρήκες '+hit+' λάθη!');const x=R[r];const wr=x.t.filter(t=>t[1]).length;let f=0;box.appendChild(el('h3','',x.title+' ('+(r+1)+'/'+R.length+')'));
  const z=el('div','');x.t.forEach(t=>{const b=el('button','ax-tk',t[0]);b.onclick=()=>{if(b.classList.contains('f')||b.classList.contains('w'))return;if(t[1]){b.classList.add('f');f++;hit++;m.innerHTML='<span class="ok-t">✅ '+t[2]+'</span>';if(f===wr)setTimeout(()=>{r++;show()},1700)}else{b.classList.add('w');tot++;m.innerHTML='<span class="bad-t">❌ Αυτό είναι σωστό!</span>'}};z.appendChild(b)});
  const m=el('p','','');box.append(z,el('p','lead','🔎 Βρες '+wr+' λάθη και πάτα πάνω τους.'),m)};show()}

/* 6. Εργαστήριο τύπων (Excel) */
function fx(v,ix,X){v.appendChild(el('p','lead','Γράψε τον τύπο που ζητά η αποστολή, ακριβώς όπως στο Excel (ξεκίνα με =). Πάτα Enter για να δεις το αποτέλεσμα!'));
 let i=0,ok=0;const box=el('div');v.appendChild(box);
 const col=n=>n.charCodeAt(0)-65;
 const evalF=(f,D)=>{if(f[0]!=='=')return{e:'Ο τύπος πρέπει να ξεκινά με = '};let s=f.slice(1).toUpperCase().replace(/\s+/g,' ');if(!/^[A-Z0-9:+\-*/().,<>=" ;\u0370-\u03ff\u1f00-\u1fff&]*$/.test(s))return{e:'Άκυρος χαρακτήρας'};
  const rng=(a,b)=>{const A=a.match(/([A-Z])(\d+)/),B=b.match(/([A-Z])(\d+)/);const o=[];for(let r=+A[2];r<=+B[2];r++)for(let c=col(A[1]);c<=col(B[1]);c++){const v=D[r-1]&&D[r-1][c];if(typeof v==='number')o.push(v)}return o};
  try{s=s.replace(/([A-Z]\d+):([A-Z]\d+)/g,(m,a,b)=>'['+rng(a,b).join(',')+']');s=s.replace(/\b([A-Z])(\d+)\b/g,(m,c,r)=>{const v=D[+r-1]&&D[+r-1][col(c)];return typeof v==='string'?JSON.stringify(v):(v==null?0:v)});
   s=s.replace(/\bSUM\(/g,'SUM(').replace(/<>/g,'!=').replace(/([^<>!=])=([^=])/g,'$1==$2').replace(/;/g,',').replace(/&/g,'+');
   if(!/^[\[\]A-Z0-9+\-*/().,<>=!" \u0370-\u03ff\u1f00-\u1fff]*$/.test(s))return{e:'Δεν καταλαβαίνω τον τύπο'};
   const F={SUM:(...a)=>a.flat().reduce((x,y)=>x+y,0),AVERAGE:(...a)=>{a=a.flat();return a.reduce((x,y)=>x+y,0)/a.length},MAX:(...a)=>Math.max(...a.flat()),MIN:(...a)=>Math.min(...a.flat()),COUNT:(...a)=>a.flat().length,IF:(c,a,b)=>c?a:b,ROUND:(a,b)=>Math.round(a*10**b)/10**b};
   const r=Function('SUM','AVERAGE','MAX','MIN','COUNT','IF','ROUND','"use strict";return ('+s+')')(F.SUM,F.AVERAGE,F.MAX,F.MIN,F.COUNT,F.IF,F.ROUND);if(r==null||(typeof r==='number'&&!isFinite(r)))return{e:'#ΤΙΜΗ!'};return{v:r}}catch(e){return{e:'Κάτι δεν πάει καλά με τον τύπο. Έλεγξε τις παρενθέσεις και τα κελιά.'}}};
 const show=()=>{box.innerHTML='';if(i>=X.tasks.length)return fin(box,ix,ok,X.tasks.length,'Έγινες μάγος των τύπων!');
  const t=X.tasks[i],D=X.data[t.d||0];let tries=0;
  box.innerHTML='<div class="prog"><i style="width:'+i/X.tasks.length*100+'%"></i></div>';
  const tb='<table class="ax-sh"><tr><th></th>'+D[0].map((_,c)=>'<th>'+String.fromCharCode(65+c)+'</th>').join('')+'</tr>'+D.map((r,k)=>'<tr><th>'+(k+1)+'</th>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>';
  box.insertAdjacentHTML('beforeend',tb+'<div class="ax-q">🎯 '+(i+1)+'. '+t.q+'</div><p class="lead" style="text-align:center">Γράψε τον τύπο:</p>');
  const inp=el('input','ax-in');inp.placeholder='=…';inp.autocomplete='off';inp.spellcheck=false;const m=el('p','','');const b=el('button','btn','↵ Enter');const hb=el('button','btn g','💡 Βοήθεια');box.append(inp,b,hb,m);
  const go2=()=>{const r=evalF(inp.value.trim(),D);if(r.e){m.innerHTML='<span class="bad-t">⚠️ '+r.e+'</span>';tries++;return}
   const good=typeof t.a==='number'?Math.abs(r.v-t.a)<.001:String(r.v).toUpperCase()===String(t.a).toUpperCase();
   if(good){ok+=tries<2?1:.6;m.innerHTML='<span class="ok-t">✅ Σωστά! Αποτέλεσμα: <b>'+r.v+'</b>. '+(t.w||'')+'</span>';inp.disabled=true;b.disabled=true;setTimeout(()=>{i++;show()},t.w?2600:1200)}else{tries++;m.innerHTML='<span class="bad-t">❌ Το αποτέλεσμα είναι <b>'+r.v+'</b>, αλλά ζητάμε <b>'+t.a+'</b>. Δοκίμασε ξανά!</span>'+(tries>=3?' <b>Λύση: '+t.s+'</b>':'')}};
  b.onclick=go2;inp.onkeydown=e=>{if(e.key==='Enter')go2()};hb.onclick=()=>{m.innerHTML='<span class="ax-tip" style="display:block">💡 '+t.h+'</span>'};inp.focus()};show()}

/* 7. Ποια διαφάνεια είναι καλύτερη; (PowerPoint) */
function cmp(v,ix,C){v.appendChild(el('p','lead','Δες δύο διαφάνειες και διάλεξε ποια είναι ΠΙΟ ΚΑΛΗ. Θα μάθεις κανόνες για όμορφες παρουσιάσεις!'));let i=0,ok=0;const box=el('div');v.appendChild(box);const R=SH(C);
 const show=()=>{box.innerHTML='';if(i>=R.length)return fin(box,ix,ok,R.length,'Σχεδιάζεις σαν επαγγελματίας!');const c=R[i];const sw=Math.random()<.5;const P=sw?[c.b,c.a]:[c.a,c.b];
  box.innerHTML='<div class="prog"><i style="width:'+i/R.length*100+'%"></i></div><div class="ax-q">🎨 '+c.q+'</div>';const g=el('div','ax-cmp');let d=0;
  P.forEach((h,k)=>{const b=el('button','','<div class="ax-sl" style="'+h[0]+'">'+h[1]+'</div>');b.onclick=()=>{if(d)return;d=1;const good=(k===0)===(!sw);if(good){ok++;b.classList.add('right')}else{b.classList.add('wrong');g.children[1-k].classList.add('right')}box.appendChild(el('p','lead','<b>'+(good?'✅ Μπράβο! ':'❌ Σχεδόν! ')+'</b>'+c.w));setTimeout(()=>{i++;show()},3000)};g.appendChild(b)});box.appendChild(g)};show()}

if(A.lessons)add('📚 Μαθαίνω περισσότερα','Μαθαίνω περισσότερα',(v,ix)=>lessons(v,ix,A.lessons));
if(A.find)add('🔎 Πού είναι το κουμπί;','Πού είναι το κουμπί;',(v,ix)=>find(v,ix,A.find));
if(A.keys)add('⌨️ Συντομεύσεις','Συντομεύσεις με το πληκτρολόγιο',(v,ix)=>keys(v,ix,A.keys));
if(A.fx)add('🧮 Εργαστήριο τύπων','Εργαστήριο τύπων',(v,ix)=>fx(v,ix,A.fx));
if(A.cmp)add('🎨 Ποια είναι καλύτερη;','Ποια διαφάνεια είναι καλύτερη;',(v,ix)=>cmp(v,ix,A.cmp));
if(A.errs)add('🕵️ Βρες τα λάθη','Βρες τα λάθη',(v,ix)=>errs(v,ix,A.errs));
if(A.lab)add('🖥️ Στον υπολογιστή μου','Στον υπολογιστή μου – εξάσκηση',(v,ix)=>lab(v,ix,A.lab));
})();
