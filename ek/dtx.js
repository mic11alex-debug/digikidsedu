/* DigiKidsEdu – Διαθεματικά: επιπλέον διαδραστικές δραστηριότητες (μνήμη, κυνήγι, blitz, αίνιγμα, μάχη με τέρας) */
(function(){
if(typeof T==='undefined'||typeof el==='undefined')return;
const PG=(location.pathname.split('/').pop()||'').replace('.html','');
const D=(window.DTD||{})[PG];if(!D)return;
const st=document.createElement('style');st.textContent=`
.dtx-intro{text-align:center;padding:10px}.dtx-intro .big{font-size:84px}
.dtx-hud{display:flex;justify-content:space-between;align-items:center;gap:8px;font:700 20px Fredoka;margin:0 0 10px;flex-wrap:wrap}
.dtx-hud span{background:var(--soft);border-radius:99px;padding:4px 14px}
.dtx-bar{height:12px;border-radius:99px;background:var(--soft);overflow:hidden;margin:0 0 12px}.dtx-bar i{display:block;height:100%;background:linear-gradient(90deg,#f59e0b,#ef4444);width:100%}
.dtx-st{font:600 clamp(21px,4.4vw,28px) Fredoka;text-align:center;background:var(--hl);border-radius:20px;padding:22px 14px;margin:0 0 14px;min-height:96px;display:grid;place-items:center}
.dtx-tf{display:grid;grid-template-columns:1fr 1fr;gap:12px}.dtx-tf button{font:700 26px Fredoka;border:0;border-radius:20px;padding:20px 8px;color:#fff;cursor:pointer;box-shadow:0 6px 0 rgba(0,0,0,.2)}
.dtx-tf .y{background:#10b981}.dtx-tf .n{background:#ef4444}.dtx-tf button:active{transform:translateY(4px);box-shadow:0 2px 0 rgba(0,0,0,.2)}
.dtx-mem{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.dtx-c{aspect-ratio:1;perspective:600px;border:0;background:none;padding:0;cursor:pointer}
.dtx-c div{position:relative;width:100%;height:100%;transition:transform .45s;transform-style:preserve-3d}
.dtx-c.f div,.dtx-c.m div{transform:rotateY(180deg)}
.dtx-c b,.dtx-c u{position:absolute;inset:0;display:grid;place-items:center;border-radius:16px;backface-visibility:hidden;text-decoration:none;border:3px solid var(--bd);text-align:center;padding:4px;line-height:1.1}
.dtx-c b{background:linear-gradient(135deg,#8b5cf6,#3b82f6);color:#fff;font-size:34px}
.dtx-c u{background:var(--card);color:var(--tx);transform:rotateY(180deg);font:700 clamp(13px,3.2vw,19px) Fredoka}
.dtx-c u.e{font-size:clamp(34px,9vw,52px)}.dtx-c.m u{background:#d1fae5;border-color:#10b981}
.dtx-hunt{position:relative;height:min(62vh,420px);background:linear-gradient(180deg,#bae6fd,#bbf7d0);border-radius:20px;overflow:hidden;border:3px solid var(--bd);touch-action:manipulation}
.dtx-hunt button{position:absolute;border:0;background:none;font-size:clamp(34px,8vw,52px);cursor:pointer;padding:0;line-height:1;transition:transform .3s;animation:dtxf 3s ease-in-out infinite}
.dtx-hunt button.ok{transform:scale(1.6);opacity:0;pointer-events:none}.dtx-hunt button.no{animation:dtxs .4s}
@keyframes dtxf{50%{margin-top:-8px}}@keyframes dtxs{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
.dtx-hint{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0}
.dtx-clue{background:var(--hl);border-radius:16px;padding:10px 16px;margin:6px 0;font:600 20px Fredoka}
.dtx-boss{text-align:center}.dtx-boss .bs{font-size:clamp(80px,22vw,130px);line-height:1;transition:transform .2s;display:inline-block}
.dtx-boss .bs.hit{animation:dtxs .4s;filter:hue-rotate(300deg)}.dtx-boss .bs.dead{transform:rotate(180deg) scale(.3);opacity:0;transition:all .9s}
.dtx-hp{height:20px;border-radius:99px;background:#e2e8f0;overflow:hidden;border:3px solid #1e293b;max-width:360px;margin:6px auto}.dtx-hp i{display:block;height:100%;background:linear-gradient(90deg,#ef4444,#f97316);transition:width .5s}
.dtx-conf{position:fixed;top:-40px;font-size:30px;pointer-events:none;z-index:99;animation:dtxc 2.4s linear forwards}
@keyframes dtxc{to{transform:translateY(110vh) rotate(540deg)}}
`;document.head.appendChild(st);
const S=window.sh||(a=>[...a].sort(()=>Math.random()-.5));
const conf=()=>{const e=['⭐','🎉','✨','🎈','🌟'];for(let i=0;i<28;i++){const s=document.createElement('span');s.className='dtx-conf';s.textContent=e[i%e.length];s.style.left=Math.random()*100+'vw';s.style.animationDelay=Math.random()*.8+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),3500)}};
const snd=(f,d)=>{try{const A=window.__ac||(window.__ac=new(window.AudioContext||window.webkitAudioContext)());const o=A.createOscillator(),g=A.createGain();o.frequency.value=f;o.type='triangle';g.gain.value=.08;o.connect(g);g.connect(A.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,A.currentTime+d);o.stop(A.currentTime+d)}catch(e){}};
const ok=()=>{snd(660,.15);setTimeout(()=>snd(880,.18),90)},bad=()=>snd(180,.25);
const end=(v,ix,sc,mx,msg)=>{fin(v,ix,sc,mx,msg);if(sc/mx>=.5)conf()};
const intro=(v,ic,title,txt,go)=>{v.innerHTML='';const d=el('div','dtx-intro','<div class="big">'+ic+'</div><h3>'+title+'</h3><p class="lead">'+txt+'</p>');const b=el('button','btn','▶ Ξεκινάμε!');b.onclick=go;d.appendChild(b);v.appendChild(d)};
const retry=(v,ix,msg)=>{v.innerHTML='';const d=el('div','dtx-intro','<div class="big">😅</div><h3>'+msg+'</h3>');const b=el('button','btn','🔄 Ξαναδοκιμάζω');b.onclick=()=>go(ix);d.appendChild(b);v.appendChild(d)};

/* Σωστό ή Λάθος blitz */
function rush(v,ix,L){const items=S(L.map(s=>s.split('|'))).slice(0,10);
 intro(v,'⚡','Σωστό ή Λάθος – Blitz!','Διάβασε την πρόταση και πάτα γρήγορα ✅ ή ❌. Έχεις 3 ❤️ και λίγα δευτερόλεπτα για κάθε πρόταση. Οι σερί σωστές δίνουν πόντους!',()=>{
 let i=0,lives=3,pts=0,streak=0,good=0,tm=null;
 const show=()=>{clearInterval(tm);if(i>=items.length||lives<=0)return finish();v.innerHTML='';
  const h=el('div','dtx-hud','<span>'+(i+1)+' / '+items.length+'</span><span>'+'❤️'.repeat(lives)+'</span><span>🔥 '+streak+'</span><span>⭐ '+pts+'</span>');const bar=el('div','dtx-bar','<i></i>');
  const q=el('div','dtx-st',items[i][0]);const g=el('div','dtx-tf');const y=el('button','y','✅ Σωστό'),n=el('button','n','❌ Λάθος');g.append(y,n);v.append(h,bar,q,g);
  let t=0,lock=false;const ans=(a)=>{if(lock)return;lock=true;clearInterval(tm);const right=(items[i][1]==='1')===a;
   if(right){good++;streak++;pts+=10+Math.min(streak,5)*2;ok();q.style.background='#d1fae5';q.innerHTML='✅ Μπράβο! '+(streak>=3?'🔥':'')}else{lives--;streak=0;bad();q.style.background='#fee2e2';q.innerHTML='❌ Η σωστή απάντηση: <b>'+(items[i][1]==='1'?'Σωστό':'Λάθος')+'</b><br><small>'+items[i][0]+'</small>'}
   setTimeout(()=>{i++;show()},right?700:1800)};
  y.onclick=()=>ans(true);n.onclick=()=>ans(false);
  tm=setInterval(()=>{t+=.1;bar.firstChild.style.width=(100-t/9*100)+'%';if(t>=9&&!lock){lock=true;clearInterval(tm);lives--;streak=0;bad();q.style.background='#fee2e2';q.innerHTML='⏰ Ο χρόνος τελείωσε! Σωστή απάντηση: <b>'+(items[i][1]==='1'?'Σωστό':'Λάθος')+'</b>';setTimeout(()=>{i++;show()},1700)}},100)};
 const finish=()=>{v.innerHTML='';if(good>=Math.ceil(items.length*.5))end(v,ix,good,items.length,'Έγινες αστραπή! Πόντοι: '+pts);else retry(v,ix,'Σχεδόν! Δοκίμασε ξανά για να νικήσεις το blitz.')};
 show()})}
/* Παιχνίδι μνήμης */
function memo(v,ix,L){const P=L.split(';').map(s=>s.split('='));
 intro(v,'🧠','Παιχνίδι μνήμης','Βρες τα ζευγάρια: κάθε εικόνα ταιριάζει με το όνομά της. Γύρισε δύο κάρτες κάθε φορά!',()=>{v.innerHTML='';
 const cards=S(P.flatMap((p,k)=>[{k,t:p[0],e:1},{k,t:p[1],e:0}]));let a=null,lock=false,moves=0,found=0;
 const h=el('div','dtx-hud','<span>🔁 Κινήσεις: <b id="mv">0</b></span><span>✅ <b id="fd">0</b> / '+P.length+'</span>');const g=el('div','dtx-mem');
 cards.forEach(c=>{const b=el('button','dtx-c','<div><b>?</b><u class="'+(c.e?'e':'')+'">'+c.t+'</u></div>');b.onclick=()=>{if(lock||b.classList.contains('f')||b.classList.contains('m'))return;b.classList.add('f');snd(500,.08);
  if(!a){a=[b,c];return}moves++;v.querySelector('#mv').textContent=moves;
  if(a[1].k===c.k){const x=a[0];[x,b].forEach(z=>{z.classList.remove('f');z.classList.add('m')});a=null;found++;ok();v.querySelector('#fd').textContent=found;
   if(found===P.length)setTimeout(()=>{const n=P.length;end(v,ix,moves<=n*1.7?n:moves<=n*2.6?Math.ceil(n*.7):Math.ceil(n*.45),n,'Τέλειο! Κινήσεις: '+moves)},700)}
  else{lock=true;const x=a[0];a=null;bad();setTimeout(()=>{x.classList.remove('f');b.classList.remove('f');lock=false},900)}};g.appendChild(b)});
 v.append(h,g)})}
/* Κυνήγι */
function hunt(v,ix,o){const it=o.i.split(' ').map(s=>[s.slice(0,-1),s.slice(-1)==='1']);const tot=it.filter(x=>x[1]).length;
 intro(v,'🔎','Κυνήγι!',o.q+' Πάτα μόνο ό,τι ταιριάζει – έχεις 3 ❤️ και 40 δευτερόλεπτα!',()=>{v.innerHTML='';let found=0,lives=3,t=40,over=false;
 const h=el('div','dtx-hud','<span id="hl">❤️❤️❤️</span><span>🎯 <b id="hf">0</b> / '+tot+'</span><span>⏱️ <b id="ht">40</b></span>');v.appendChild(h);v.appendChild(el('p','dtx-clue',o.q));
 const f=el('div','dtx-hunt');v.appendChild(f);const cols=5,rows=Math.ceil(it.length/cols);
 S(it).forEach((x,k)=>{const b=el('button','',x[0]);const c=k%cols,r=Math.floor(k/cols);b.style.left=(c*(80/cols)+Math.random()*(30/cols)+1)+'%';b.style.top=(r*(88/rows)+Math.random()*(40/rows)+2)+'%';b.style.animationDelay=Math.random()*2+'s';
  b.onclick=()=>{if(over||b.classList.contains('ok'))return;if(x[1]){b.classList.add('ok');found++;ok();v.querySelector('#hf').textContent=found;if(found===tot)fin_(true)}else{b.classList.add('no');setTimeout(()=>b.classList.remove('no'),400);lives--;bad();v.querySelector('#hl').textContent='❤️'.repeat(lives)||'💔';if(lives<=0)fin_(false)}};f.appendChild(b)});
 const tm=setInterval(()=>{if(over)return clearInterval(tm);t--;v.querySelector('#ht')&&(v.querySelector('#ht').textContent=t);if(t<=0)fin_(false)},1000);
 const fin_=w=>{if(over)return;over=true;clearInterval(tm);setTimeout(()=>{v.innerHTML='';if(w)end(v,ix,Math.max(1,tot-(3-lives)),tot,'Τα βρήκες όλα!');else if(found>=Math.ceil(tot*.7))end(v,ix,found,tot,'Βρήκες '+found+' από '+tot+'!');else retry(v,ix,'Βρήκες '+found+' από '+tot+'. Ξαναπροσπάθησε!')},500)}})}
/* Ποιος είμαι; */
function riddle(v,ix,L){const R=L.map(s=>s.split('|'));let i=0,pts=0;
 const show=()=>{v.innerHTML='';if(i>=R.length)return end(v,ix,pts,R.length*3,'Ο ντετέκτιβ της τάξης!');const r=R[i];let n=1,lock=false;
  v.appendChild(el('div','dtx-hud','<span>🕵️ Αίνιγμα '+(i+1)+' / '+R.length+'</span><span>⭐ '+pts+'</span>'));
  v.appendChild(el('h3','','Ποιος (ή τι) είμαι;'));const cl=el('div');v.appendChild(cl);const draw=()=>{cl.innerHTML='';for(let k=1;k<=n;k++)cl.appendChild(el('div','dtx-clue','💡 '+r[k]))};draw();
  const more=el('button','btn b','💡 Άλλη υπόδειξη');more.style.background='#8b5cf6';more.onclick=()=>{if(n<3){n++;draw();if(n==3)more.style.display='none'}};v.appendChild(el('div','dtx-hint')).appendChild(more);
  const g=el('div','ans');v.appendChild(g);S([r[0],r[4],r[5],r[6]]).forEach(t=>{const b=el('button','opt',t);b.onclick=()=>{if(lock)return;lock=true;if(t===r[0]){b.classList.add('right');pts+=4-n;ok();v.appendChild(el('p','ok-t','✅ Μπράβο! Πήρες '+(4-n)+' ⭐'))}else{b.classList.add('wrong');bad();[...g.children].forEach(x=>{if(x.textContent===r[0])x.classList.add('right')});v.appendChild(el('p','bad-t','❌ Ήταν: '+r[0]))}
   const nx=el('button','btn',i<R.length-1?'Επόμενο ▶':'Τέλος');nx.onclick=()=>{i++;show()};v.appendChild(nx)};g.appendChild(b)})};
 intro(v,'🕵️','Ποιος είμαι;','Θα σου δώσω υποδείξεις. Όσο λιγότερες χρειαστείς, τόσα περισσότερα ⭐ κερδίζεις!',show)}
/* Μάχη με το τέρας */
function boss(v,ix,o){const Q=S(o.i.map(s=>s.split('|'))).slice(0,6);
 intro(v,o.e,'Μάχη με: '+o.n,'Απάντησε σωστά για να χτυπήσεις το τέρας! Κάθε λάθος σου κοστίζει μία ❤️. Έχεις 3 ❤️.',()=>{let i=0,hp=Q.length,hearts=3;
 const show=()=>{v.innerHTML='';const q=Q[i];const b=el('div','dtx-boss','<div class="bs" id="bs">'+o.e+'</div><div class="dtx-hp"><i style="width:'+(hp/Q.length*100)+'%"></i></div><div class="dtx-hud" style="justify-content:center"><span>'+'❤️'.repeat(hearts)+'</span></div>');v.appendChild(b);
  v.appendChild(el('div','qe',q[0]));const g=el('div','ans');v.appendChild(g);let lock=false;
  S(q.slice(1)).forEach(t=>{const bt=el('button','opt',t);bt.onclick=()=>{if(lock)return;lock=true;const bs=v.querySelector('#bs');
   if(t===q[1]){bt.classList.add('right');hp--;ok();bs.classList.add('hit');b.querySelector('.dtx-hp i').style.width=(hp/Q.length*100)+'%'}else{bt.classList.add('wrong');hearts--;bad();[...g.children].forEach(x=>{if(x.textContent===q[1])x.classList.add('right')})}
   setTimeout(()=>{i++;if(hp<=0){bs.classList.remove('hit');bs.classList.add('dead');setTimeout(()=>{v.innerHTML='';end(v,ix,Math.max(1,hearts+Q.length-3),Q.length,'Νίκησες τον '+o.n+'!')},900)}else if(hearts<=0||i>=Q.length){retry(v,ix,'Ο '+o.n+' κέρδισε αυτή τη φορά!')}else show()},1100)};g.appendChild(bt)})};show()})}
const add=(l,t,f)=>T.push([l,t,f]);
if(D.memo)add('🧠 Μνήμη','Παιχνίδι μνήμης',(v,ix)=>memo(v,ix,D.memo));
if(D.hunt)add('🔎 Κυνήγι','Κυνήγι!',(v,ix)=>hunt(v,ix,D.hunt));
if(D.rush)add('⚡ Blitz','Σωστό ή Λάθος – Blitz!',(v,ix)=>rush(v,ix,D.rush));
if(D.riddle)add('🕵️ Αίνιγμα','Ποιος είμαι;',(v,ix)=>riddle(v,ix,D.riddle));
if(D.boss)add('🐲 Τέρας','Μάχη με το τέρας',(v,ix)=>boss(v,ix,D.boss));
})();
