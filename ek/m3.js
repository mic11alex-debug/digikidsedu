/* DigiKidsEdu — κοινή μηχανή «Ένωσε 3» (match-3) με αποστολές, εμπόδια και ειδικά κομμάτια.
   Χρησιμοποιείται από: enose3.html (διαμαντάκια) και vasiliko.html (βασιλικό ταίριασμα).
   Ειδικά κομμάτια:  4 σε γραμμή → ρουκέτα (καθαρίζει γραμμή/στήλη)
                     σχήμα L / T / + → βόμβα TNT (καθαρίζει 5×5)
                     5 σε γραμμή     → μαγική μπάλα (καθαρίζει όλο το χρώμα)
                     τετράγωνο 2×2   → έλικας (πετάει και χτυπά στόχο)
   Συνδυασμοί: ειδικό+ειδικό (π.χ. ρουκέτα+ρουκέτα = σταυρός, TNT+TNT = τεράστια έκρηξη, μπάλα+ειδικό = όλο το χρώμα γίνεται ειδικό). */
(function(){
const A=ARC,cx=A.cx;
const PAL=[['#ff4d6d','#a3002a'],['#4ade80','#127a3a'],['#4cc9f0','#0b62a8'],['#ffe14d','#b89400'],['#b37bff','#5216b8'],['#ffa62b','#b85a00']];
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
window.M3={start(cfg){
 const NX=cfg.NX||8,NY=cfg.NY||8,royal=cfg.theme==='royal';
 let T=40,OX=0,OY=0,grid=[],cp=[],spr=[],level=1,moves=0,goals=[],score=0,busy=false,state='idle',sel=null,down=null,combo=0,hintT=0,fxl=[],NC=5,maxMoves=20,mood=0,tool=null,shakeT=0,lvInfo=null;
 const key=(x,y)=>y*NX+x;
 const inb=(x,y)=>x>=0&&y>=0&&x<NX&&y<NY;
 const isC=(x,y)=>inb(x,y)&&grid[y]&&grid[y][x]&&!grid[y][x].crate&&grid[y][x].k>=0;
 const coins=()=>A.get('coins',cfg.startCoins??60);
 /* ---------- σχήματα / sprites ---------- */
 function shapeP(c,i,r){c.beginPath();
  if(i==0)c.arc(0,0,r,0,7);
  else if(i==1)A.rr(c,-r*.85,-r*.85,r*1.7,r*1.7,r*.35);
  else if(i==2){c.moveTo(0,-r*1.08);c.lineTo(r*.95,0);c.lineTo(0,r*1.08);c.lineTo(-r*.95,0);c.closePath()}
  else if(i==3){for(let k=0;k<6;k++){const a=k/6*6.283+Math.PI/6;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath()}
  else if(i==4){for(let k=0;k<10;k++){const a=k/10*6.283-Math.PI/2,rr=k%2?r*.5:r*1.08;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.closePath()}
  else{c.moveTo(0,-r*1.0);c.lineTo(r*1.0,r*.8);c.lineTo(-r*1.0,r*.8);c.closePath()}}
 function makeSpr(){spr=PAL.slice(0,6).map(([a,b],i)=>{const c=document.createElement('canvas'),s=Math.ceil(T*A.DPR);c.width=c.height=s;const x=c.getContext('2d');x.translate(s/2,s/2);x.scale(A.DPR,A.DPR);
  if(royal){const r=T*.44;
   x.save();x.translate(1,3);A.rr(x,-r,-r,r*2,r*2,r*.36);x.fillStyle='rgba(0,0,0,.3)';x.fill();x.restore();
   A.rr(x,-r,-r,r*2,r*2,r*.36);const g=x.createLinearGradient(0,-r,0,r);g.addColorStop(0,A.shade(a,18));g.addColorStop(1,b);x.fillStyle=g;x.fill();x.lineWidth=Math.max(1.5,r*.09);x.strokeStyle='rgba(20,10,50,.65)';x.stroke();
   A.rr(x,-r*.82,-r*.82,r*1.64,r*1.64,r*.28);const g2=x.createRadialGradient(-r*.3,-r*.4,r*.05,0,0,r*1.2);g2.addColorStop(0,'rgba(255,255,255,.55)');g2.addColorStop(.45,a);g2.addColorStop(1,A.shade(b,-8));x.fillStyle=g2;x.fill();
   x.save();x.translate(0,r*.03);shapeP(x,i,r*.42);x.fillStyle='rgba(255,255,255,.42)';x.fill();x.lineWidth=Math.max(1,r*.05);x.strokeStyle='rgba(255,255,255,.5)';x.stroke();x.restore();
   x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(-r*.45,-r*.6,r*.3,r*.13,-.45,0,7);x.fill();
  }else{const r=T*.38;
   x.save();x.translate(2,3);shapeP(x,i,r);x.fillStyle='rgba(0,0,0,.25)';x.fill();x.restore();
   const g=x.createRadialGradient(-r*.35,-r*.45,r*.05,0,0,r*1.2);g.addColorStop(0,'#fff');g.addColorStop(.25,a);g.addColorStop(1,b);shapeP(x,i,r);x.fillStyle=g;x.fill();x.lineWidth=Math.max(1.5,r*.08);x.strokeStyle='rgba(20,10,50,.6)';x.stroke();
   x.save();shapeP(x,i,r);x.clip();x.fillStyle='rgba(255,255,255,.45)';x.beginPath();x.ellipse(-r*.3,-r*.45,r*.45,r*.22,-.5,0,7);x.fill();x.restore();
   x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.arc(-r*.38,-r*.4,r*.1,0,7);x.fill()}
  return c})}
 A.tipEl.style.whiteSpace='normal';A.tipEl.style.textAlign='center';A.tipEl.style.width='92vw';A.tipEl.style.maxWidth='520px';A.tipEl.style.borderRadius='16px';
 A.onResize=()=>{const top=128,bot=cfg.boosters?84:26;T=Math.floor(Math.min((A.W-16)/NX,(A.H-top-bot)/NY));OX=Math.floor((A.W-NX*T)/2);OY=Math.floor(top+(A.H-top-bot-NY*T)/2);makeSpr();A.tipEl.style.top=(cfg.boosters?A.H-116:A.H-64)+'px'};
 A.onResize();
 /* ---------- επίπεδα ---------- */
 const PAT=[['score'],['color'],['crate'],['special'],['carpet'],['color','crate'],['score','special'],['carpet','color'],['crate','carpet'],['color','special'],['crate','color','special'],['carpet','crate','color']];
 function genLevel(n){const R=rng(n*7919+(cfg.seed||1)),pat=PAT[(n-1)%PAT.length],d=Math.min(n,36);
  NC=n<3?4:(royal?5:(n<7?5:6));if(royal&&n<2)NC=4;
  const gl=[];const usedC=new Set();const cn=cfg.colorNames;
  for(const t of pat){
   if(t=='score'){const v=Math.round((2600+d*450)/100)*100;gl.push({t,need:v,have:0,txt:`Κέρδισε ${v} πόντους`})}
   else if(t=='color'){let k;do{k=Math.floor(R()*NC)}while(usedC.has(k));usedC.add(k);const v=12+Math.floor(d*.7);gl.push({t,k,need:Math.min(v,34),have:0,txt:`Μάζεψε ${Math.min(v,34)} ${cn[k]}`})}
   else if(t=='crate'){const v=Math.min(4+Math.floor(d/2),14);gl.push({t,need:v,have:0,txt:`Σπάσε ${v} ${cfg.crateName}`})}
   else if(t=='carpet'){const v=Math.min(8+d,36);gl.push({t,need:v,have:0,txt:`${cfg.carpetVerb} ${v} ${cfg.carpetName}`})}
   else if(t=='special'){const v=Math.min(3+Math.floor(d/4),9);gl.push({t,need:v,have:0,txt:`Φτιάξε ${v} ειδικά κομμάτια`})}}
  const crates=[],carpet=[];
  const cr=gl.find(g=>g.t=='crate');if(cr){const free=[];for(let y=1;y<NY-1;y++)for(let x=0;x<NX;x++)free.push([x,y]);for(let i=0;i<cr.need;i++){const j=Math.floor(R()*free.length);const [x,y]=free.splice(j,1)[0];crates.push([x,y,n>10&&R()<.35?2:1])}}
  const ca=gl.find(g=>g.t=='carpet');if(ca){const cells=[];const cxm=(NX-1)/2,cym=(NY-1)/2+.3;for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)cells.push([x,y,Math.abs(x-cxm)*1.0+Math.abs(y-cym)*(n%2?1.4:.7)+R()*.6]);cells.sort((a,b)=>a[2]-b[2]);for(let i=0;i<ca.need;i++)carpet.push([cells[i][0],cells[i][1]])}
  const mv=Math.max(15,25-Math.floor(n/6))+3*(gl.length-1);
  return {moves:mv,goals:gl,crates,carpet}}
 /* ---------- ταμπλό ---------- */
 const rc=()=>A.ri(0,NC-1);
 const mk=(k,oy=0)=>({k,sp:null,ox:0,oy,s:1});
 function newGrid(){for(let tries=0;tries<40;tries++){grid=[];cp=[];for(let y=0;y<NY;y++){grid.push(Array(NX).fill(null));cp.push(Array(NX).fill(false))}
   for(const [x,y,h] of lvInfo.crates)grid[y][x]={crate:h,max:h,k:-2,sp:null,ox:0,oy:0,s:1};
   for(const [x,y] of lvInfo.carpet)cp[y][x]=true;
   for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){if(grid[y][x])continue;let k,g=0;do{k=rc();g++}while(g<30&&((x>1&&isC(x-1,y)&&isC(x-2,y)&&grid[y][x-1].k==k&&grid[y][x-2].k==k)||(y>1&&isC(x,y-1)&&isC(x,y-2)&&grid[y-1][x].k==k&&grid[y-2][x].k==k)||(x>0&&y>0&&isC(x-1,y)&&isC(x,y-1)&&isC(x-1,y-1)&&grid[y][x-1].k==k&&grid[y-1][x].k==k&&grid[y-1][x-1].k==k)));grid[y][x]=mk(k,-(NY-y+2)*T)}
   if(!findMatches().clear.length&&findMoves().length)return}}
 function startLv(n){level=n;lvInfo=genLevel(n);goals=lvInfo.goals;moves=maxMoves=lvInfo.moves;score=0;sel=null;busy=false;combo=0;hintT=0;fxl=[];tool=null;state='play';newGrid();
  A.tip(`Επίπεδο ${n}: `+goals.map(g=>g.txt).join(' · '),4200)}
 /* ---------- αναζήτηση συνδυασμών ---------- */
 function findMatches(prefer){const runs=[],sq=[];
  for(let y=0;y<NY;y++){let s=0;for(let x=1;x<=NX;x++){if(x<NX&&isC(s,y)&&isC(x,y)&&grid[y][x].k==grid[y][s].k)continue;if(x-s>=3&&isC(s,y))runs.push({dir:'h',cells:Array.from({length:x-s},(_,i)=>({x:s+i,y}))});s=x}}
  for(let x=0;x<NX;x++){let s=0;for(let y=1;y<=NY;y++){if(y<NY&&isC(x,s)&&isC(x,y)&&grid[y][x].k==grid[s][x].k)continue;if(y-s>=3&&isC(x,s))runs.push({dir:'v',cells:Array.from({length:y-s},(_,i)=>({x,y:s+i}))});s=y}}
  for(let y=0;y<NY-1;y++)for(let x=0;x<NX-1;x++){if(isC(x,y)&&isC(x+1,y)&&isC(x,y+1)&&isC(x+1,y+1)){const k=grid[y][x].k;if(grid[y][x+1].k==k&&grid[y+1][x].k==k&&grid[y+1][x+1].k==k)sq.push({cells:[{x,y},{x:x+1,y},{x,y:y+1},{x:x+1,y:y+1}]})}}
  const clear=new Map();for(const r of runs.concat(sq))for(const c of r.cells)clear.set(key(c.x,c.y),c);
  const pf=cells=>{const pr=prefer&&cells.find(c=>prefer.some(p=>p.x==c.x&&p.y==c.y)&&!grid[c.y][c.x].sp);if(pr)return pr;const ns=cells.filter(c=>!grid[c.y][c.x].sp);return ns.length?ns[ns.length>>1]:cells[cells.length>>1]};
  const used=new Set(),posUsed=new Set(),sps=[];
  const put=(pos,sp,k,cells)=>{const kk=key(pos.x,pos.y);if(posUsed.has(kk))return;posUsed.add(kk);sps.push({pos,sp,k});cells.forEach(c=>used.add(key(c.x,c.y)))};
  for(const r of runs)if(r.cells.length>=5)put(pf(r.cells),'bomb',-1,r.cells);
  for(const h of runs.filter(r=>r.dir=='h'))for(const v of runs.filter(r=>r.dir=='v')){const ix=h.cells.find(c=>v.cells.some(d=>d.x==c.x&&d.y==c.y));if(ix&&grid[ix.y][ix.x].k==grid[v.cells[0].y][v.cells[0].x].k&&!h.cells.some(c=>used.has(key(c.x,c.y))&&0)){if(!used.has(key(ix.x,ix.y)))put(ix,'box',grid[ix.y][ix.x].k,h.cells.concat(v.cells))}}
  for(const r of runs)if(r.cells.length==4&&!r.cells.some(c=>used.has(key(c.x,c.y))))put(pf(r.cells),r.dir=='h'?'v':'h',grid[r.cells[0].y][r.cells[0].x].k,r.cells);
  for(const s of sq)if(!s.cells.some(c=>used.has(key(c.x,c.y))))put(pf(s.cells),'fly',grid[s.cells[0].y][s.cells[0].x].k,s.cells);
  return {clear:[...clear.values()],sps}}
 function sw(a,b){const t=grid[a.y][a.x];grid[a.y][a.x]=grid[b.y][b.x];grid[b.y][b.x]=t}
 function swappable(a,b){const p=grid[a.y][a.x],q=grid[b.y][b.x];return p&&q&&!p.crate&&!q.crate}
 function validSwap(a,b){const p=grid[a.y][a.x],q=grid[b.y][b.x];if(p.sp=='bomb'||q.sp=='bomb'||(p.sp&&q.sp))return true;sw(a,b);const ok=findMatches().clear.length>0;sw(a,b);return ok}
 function findMoves(){const out=[];for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)for(const [dx,dy] of [[1,0],[0,1]]){const X=x+dx,Y=y+dy;if(X>=NX||Y>=NY||!swappable({x,y},{x:X,y:Y}))continue;if(validSwap({x,y},{x:X,y:Y}))out.push([{x,y},{x:X,y:Y}])}
  if(!out.length)for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)if(grid[y][x]&&grid[y][x].sp)out.push([{x,y},{x,y}]);return out}
 /* ---------- στόχοι ---------- */
 const gcount=(t,k)=>{for(const g of goals)if(g.t==t&&(t!='color'||g.k==k))g.have=Math.min(g.need,g.have+1)};
 const allDone=()=>goals.every(g=>g.t=='score'?score>=g.need:g.have>=g.need);
 /* ---------- καθάρισμα / εκρήξεις ---------- */
 function pickTarget(skip){const cr=[],nd=[],any=[];for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const g=grid[y][x];if(!g||skip.has(key(x,y)))continue;if(g.crate)cr.push({x,y});else if(g.k>=0){any.push({x,y});if(goals.some(q=>q.t=='color'&&q.k==g.k&&q.have<q.need))nd.push({x,y})}}
  return A.pick(cr.length?cr:nd.length?nd:any.length?any:[null])}
 async function clearCells(cells,opts={}){const seen=new Set(),list=[],dmg=new Set();
  const add=(x,y,blast)=>{if(!inb(x,y))return;const g=grid[y][x];if(!g)return;const k=key(x,y);if(g.crate){if(blast)dmg.add(k);return}if(seen.has(k))return;seen.add(k);list.push({x,y})};
  cells.forEach(c=>add(c.x,c.y,true));let big=0;
  for(let i=0;i<list.length;i++){const {x,y}=list[i],g=grid[y][x];if(!g.sp)continue;const px=OX+(x+.5)*T,py=OY+(y+.5)*T;big++;
   if(g.sp=='h'){for(let X=0;X<NX;X++)add(X,y,true);fxl.push({t:0,type:'row',x:px,y:py})}
   else if(g.sp=='v'){for(let Y=0;Y<NY;Y++)add(x,Y,true);fxl.push({t:0,type:'col',x:px,y:py})}
   else if(g.sp=='box'){for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)add(x+dx,y+dy,true);fxl.push({t:0,type:'ring',x:px,y:py,r:2.6});A.boom(.35)}
   else if(g.sp=='fly'){for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])add(x+dx,y+dy,true);const t=pickTarget(seen);if(t){add(t.x,t.y,true);fxl.push({t:0,type:'fly',x:px,y:py,x2:OX+(t.x+.5)*T,y2:OY+(t.y+.5)*T})}}
   else if(g.sp=='bomb'){const cnt={};for(let Y=0;Y<NY;Y++)for(let X=0;X<NX;X++)if(isC(X,Y)){cnt[grid[Y][X].k]=(cnt[grid[Y][X].k]||0)+1}let bk=-1,bn=0;for(const k in cnt)if(cnt[k]>bn){bn=cnt[k];bk=+k}for(let Y=0;Y<NY;Y++)for(let X=0;X<NX;X++)if(isC(X,Y)&&grid[Y][X].k==bk){add(X,Y,true);fxl.push({t:0,type:'zap',x:px,y:py,x2:OX+(X+.5)*T,y2:OY+(Y+.5)*T})}}}
  if(opts.adj!==false)for(const {x,y} of list)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(inb(X,Y)&&grid[Y][X]&&grid[Y][X].crate)dmg.add(key(X,Y))}
  let pts=0;for(const {x,y} of list){const g=grid[y][x];pts+=g.sp?40:20;if(g.k>=0)gcount('color',g.k);A.burst(OX+(x+.5)*T,OY+(y+.5)*T,7,[g.k>=0?PAL[g.k][0]:'#fff','#fff'],180,.55,T*.07,300);g.dead=1;if(cp[y][x]){cp[y][x]=false;gcount('carpet');A.burst(OX+(x+.5)*T,OY+(y+.5)*T,5,[royal?'#ffd84d':'#ff9bd2','#fff'],140,.5,T*.06,200)}}
  for(const k of dmg){const x=k%NX,y=Math.floor(k/NX),g=grid[y][x];g.crate--;g.s=1.18;shakeT=.15;A.tone(220,.08,'square',.06);A.burst(OX+(x+.5)*T,OY+(y+.5)*T,6,royal?['#c8863c','#8a5524']:['#bdeaff','#fff'],150,.5,T*.07,300);
   if(g.crate<=0){g.dead=1;gcount('crate');pts+=60;A.coin();if(cp[y][x]){cp[y][x]=false;gcount('carpet')}}}
  const mul=1+Math.min(combo,4)*.4;pts=Math.round(pts*mul);score+=pts;
  if(list.length){const c=list[list.length>>1];A.text(OX+(c.x+.5)*T,OY+(c.y+.5)*T,'+'+pts,combo>1?'#ffe14d':'#fff',T*.5)}
  if(big)shakeT=.3;if(list.length)[0,4,7,12].slice(0,Math.min(4,1+combo)).forEach((s,i)=>A.tone(600*Math.pow(2,s/12),.1,'square',.05,0,i*.05));
  await wait(big?330:210);for(const {x,y} of list)if(grid[y][x]&&grid[y][x].dead)grid[y][x]=null;for(const k of dmg){const x=k%NX,y=Math.floor(k/NX);if(grid[y][x]&&grid[y][x].dead)grid[y][x]=null}}
 /* ---------- βαρύτητα ---------- */
 async function fall(){for(let x=0;x<NX;x++){let y=NY-1;while(y>=0){if(grid[y][x]&&grid[y][x].crate){y--;continue}let y1=y;while(y>=0&&!(grid[y][x]&&grid[y][x].crate))y--;const y0=y+1;
    let w=y1;for(let Y=y1;Y>=y0;Y--){if(grid[Y][x]){if(w!=Y){grid[w][x]=grid[Y][x];grid[w][x].oy+=(Y-w)*T;grid[Y][x]=null}w--}}
    for(let Y=w;Y>=y0;Y--)grid[Y][x]=mk(rc(),-(w-Y+1)*T-T*1.3-(y1-y0)*0)}}
  await wait(270)}
 /* ---------- αλυσίδα ---------- */
 async function cascade(prefer){while(true){const m=findMatches(prefer);if(!m.clear.length)break;combo++;mood=1;if(combo>2)A.tip(['Τέλεια! ✨','Υπέροχα! 🌟','Φανταστικά! 🎉','Απίστευτο! 🔥'][Math.min(3,combo-3)],1200);
   await clearCells(m.clear);for(const s of m.sps){grid[s.pos.y][s.pos.x]={k:royal?-1:s.k,sp:s.sp,ox:0,oy:0,s:1.5};gcount('special');A.coin()}
   await fall();prefer=null;
}
  if(state=='play'&&!findMoves().length){A.tip('Καμία κίνηση… ανακάτεμα! 🔀');await wait(450);shuffle()}}
 function shuffle(){const cells=[];for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)if(grid[y][x]&&!grid[y][x].crate)cells.push({x,y,g:grid[y][x]});
  for(let t=0;t<60;t++){const gs=cells.map(c=>c.g).sort(()=>Math.random()-.5);cells.forEach((c,i)=>{grid[c.y][c.x]=gs[i];gs[i].ox=A.rnd(-T,T);gs[i].oy=A.rnd(-T,T)});if(!findMatches().clear.length&&findMoves().length)return}
  newGrid()}
 /* ---------- συνδυασμοί ειδικών ---------- */
 function comboKill(a,b){const ga=grid[a.y][a.x],gb=grid[b.y][b.x],sa=ga.sp,sb=gb.sp,L=[];
  const rowcol=(x,y,rw,cw)=>{for(let dy=-rw;dy<=rw;dy++)if(inb(0,y+dy))for(let X=0;X<NX;X++)L.push({x:X,y:y+dy});for(let dx=-cw;dx<=cw;dx++)if(inb(x+dx,0))for(let Y=0;Y<NY;Y++)L.push({x:x+dx,y:Y})};
  if(sa=='bomb'||sb=='bomb'){const bp=sa=='bomb'?a:b,o=sa=='bomb'?gb:ga;fxl.push({t:0,type:'ring',x:OX+(bp.x+.5)*T,y:OY+(bp.y+.5)*T,r:3});A.win();
   if(o.sp=='bomb'){for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)L.push({x,y});return L}
   let ck=o.k;if(ck<0){const cn={};for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)if(isC(x,y))cn[grid[y][x].k]=(cn[grid[y][x].k]||0)+1;let bn=0;for(const k in cn)if(cn[k]>bn){bn=cn[k];ck=+k}}
   L.push(bp);for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)if(isC(x,y)&&grid[y][x].k==ck){if(o.sp)grid[y][x].sp=o.sp=='h'||o.sp=='v'?(Math.random()<.5?'h':'v'):o.sp;L.push({x,y})}
   return L}
  const nrm=s=>s=='h'||s=='v'?'rk':s;const ta=nrm(sa),tb=nrm(sb);
  ga.sp=null;gb.sp=null;A.boom(.5);shakeT=.4;
  if(ta=='rk'&&tb=='rk'){fxl.push({t:0,type:'row',x:OX+(b.x+.5)*T,y:OY+(b.y+.5)*T},{t:0,type:'col',x:OX+(b.x+.5)*T,y:OY+(b.y+.5)*T});rowcol(b.x,b.y,0,0)}
  else if((ta=='box'&&tb=='rk')||(ta=='rk'&&tb=='box')){fxl.push({t:0,type:'row',x:OX+(b.x+.5)*T,y:OY+(b.y+.5)*T},{t:0,type:'col',x:OX+(b.x+.5)*T,y:OY+(b.y+.5)*T});rowcol(b.x,b.y,1,1)}
  else if(ta=='box'&&tb=='box'){fxl.push({t:0,type:'ring',x:OX+(b.x+.5)*T,y:OY+(b.y+.5)*T,r:5});for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++)L.push({x:b.x+dx,y:b.y+dy})}
  else{ // έλικας + κάτι
   const fa=ta=='fly',oth=fa?gb:ga,ofs=fa?sb:sa,fp=fa?a:b;const tg=pickTarget(new Set());L.push(a,b);for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])L.push({x:fp.x+dx,y:fp.y+dy});
   if(tg){const gg=grid[tg.y][tg.x];if(gg&&!gg.crate&&ofs&&ofs!='fly')gg.sp=ofs;L.push(tg);fxl.push({t:0,type:'fly',x:OX+(fp.x+.5)*T,y:OY+(fp.y+.5)*T,x2:OX+(tg.x+.5)*T,y2:OY+(tg.y+.5)*T})}}
  return L.filter(c=>inb(c.x,c.y))}
 /* ---------- κινήσεις ---------- */
 async function afterMove(){busy=false;mood=0;checkEnd()}
 async function trySwap(a,b){if(!swappable(a,b)){A.tone(200,.1,'square',.05);return}busy=true;hintT=0;const P=grid[a.y][a.x],Q=grid[b.y][b.x];sw(a,b);P.ox=(a.x-b.x)*T;P.oy=(a.y-b.y)*T;Q.ox=(b.x-a.x)*T;Q.oy=(b.y-a.y)*T;A.tone(500,.08,'sine',.06,700);await wait(170);
  if(P.sp=='bomb'||Q.sp=='bomb'||(P.sp&&Q.sp)){moves--;combo=0;const kill=comboKill(a,b);await clearCells(kill,{adj:true});await fall();await cascade();return afterMove()}
  if(!findMatches().clear.length){sw(a,b);P.ox=(b.x-a.x)*T;P.oy=(b.y-a.y)*T;Q.ox=(a.x-b.x)*T;Q.oy=(a.y-b.y)*T;A.tone(200,.12,'square',.05);await wait(180);busy=false;return}
  moves--;combo=0;await cascade([a,b]);afterMove()}
 async function tapSpecial(p){busy=true;hintT=0;moves--;combo=0;A.blip(900);await clearCells([p]);await fall();await cascade();afterMove()}
 async function useHammer(p){busy=true;tool=null;A.set('coins',coins()-cfg.cost.hammer);combo=0;A.boom(.3);await clearCells([p]);await fall();await cascade();afterMove()}
 /* ---------- τέλος επιπέδου ---------- */
 function checkEnd(){if(state!='play')return;if(allDone())return winSeq();if(moves<=0){state='lose';A.lose();const can=cfg.boosters&&coins()>=cfg.cost.moves;
   A.gameOver({title:'Τελείωσαν οι κινήσεις',score,msg:'Ξαναδοκίμασε — είσαι κοντά!',buttons:[...(can?[{label:`➕ +5 κινήσεις (${cfg.cost.moves}🪙)`,c:'c3',fn:()=>{A.set('coins',coins()-cfg.cost.moves);moves=5;state='play';A.startMode(0);}}]:[]),{label:'🔁 Ξανά',fn:()=>{A.startMode(0);startLv(level)}},{label:'🏠 Μενού',c:'c3',fn:()=>A.toMenu()}]})}}
 async function winSeq(){state='bonus';busy=true;A.win();A.tip('Επιτυχία! Οι κινήσεις που περίσσεψαν γίνονται βόμβες! 💥',2500);await wait(500);
  const left=moves;let n=Math.min(left,8);for(let i=0;i<n;i++){moves--;const cs=[];for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)if(isC(x,y)&&!grid[y][x].sp)cs.push({x,y});if(!cs.length)break;const c=A.pick(cs);grid[c.y][c.x].sp=A.pick(['h','v','box','fly']);grid[c.y][c.x].s=1.6;await wait(220);combo=1;await clearCells([c]);await fall()}
  moves=0;score+=left*150;await wait(200);state='win';
  const st=left>=maxMoves*.4?3:left>=maxMoves*.15?2:1;const nl=level+1;if(nl>A.get('lv',1))A.set('lv',nl);const bonus=20+st*10;if(cfg.boosters)A.set('coins',coins()+bonus);
  const bs=A.get('stars',{});bs[level]=Math.max(bs[level]||0,st);A.set('stars',bs);
  A.gameOver({title:'Μπράβο! 🎉',score,stars:st,msg:`Πέρασες το επίπεδο ${level}!`+(cfg.boosters?` +${bonus}🪙`:''),delay:500,buttons:[{label:'➡ Επίπεδο '+nl,fn:()=>{A.startMode(0);startLv(nl)}},{label:'🏠 Μενού',c:'c3',fn:()=>A.toMenu()}]})}
 /* ---------- είσοδος ---------- */
 function at(e){const x=Math.floor((e.clientX-OX)/T),y=Math.floor((e.clientY-OY)/T);return inb(x,y)?{x,y}:null}
 function boosterRects(){const bw=Math.min(118,(A.W-32)/3),gap=8,tw=bw*3+gap*2,x0=(A.W-tw)/2,y=A.H-70;return ['hammer','shuffle','moves'].map((id,i)=>({id,x:x0+i*(bw+gap),y,w:bw,h:56}))}
 A.cv.addEventListener('pointerdown',e=>{if(!A.running||state!='play'||A.paused)return;A.ac();
  if(cfg.boosters){for(const r of boosterRects())if(e.clientX>=r.x&&e.clientX<=r.x+r.w&&e.clientY>=r.y&&e.clientY<=r.y+r.h){if(busy)return;const cost=cfg.cost[r.id];if(coins()<cost){A.tip('Δεν έχεις αρκετά νομίσματα 🪙 — κέρδισε περισσότερα περνώντας επίπεδα!',2200);return}
    if(r.id=='hammer'){tool=tool=='hammer'?null:'hammer';A.tip(tool?'🔨 Πάτα ένα κομμάτι ή κιβώτιο για να το σπάσεις':'Ακυρώθηκε',1800)}
    else if(r.id=='shuffle'){A.set('coins',coins()-cost);A.blip(500);shuffle()}
    else{A.set('coins',coins()-cost);moves+=3;A.coin();A.tip('+3 κινήσεις!',1200)}return}}
  if(busy)return;const p=at(e);if(!p)return;const g=grid[p.y][p.x];if(!g)return;
  if(tool=='hammer'){useHammer(p);return}
  if(sel&&Math.abs(sel.x-p.x)+Math.abs(sel.y-p.y)==1){const s=sel;sel=null;down=null;trySwap(s,p);return}
  if(g.crate){A.tone(180,.08,'square',.05);return}
  down={...p,cx:e.clientX,cy:e.clientY,moved:false,tap:!!(royal&&g.sp&&!sel)};if(down.tap)return;
  if(sel&&sel.x==p.x&&sel.y==p.y&&g.sp){sel=null;down=null;tapSpecial(p);return}
  sel=p;A.blip(700)});
 A.cv.addEventListener('pointermove',e=>{if(!down||busy)return;const dx=e.clientX-down.cx,dy=e.clientY-down.cy;if(Math.hypot(dx,dy)>T*.4){const q=Math.abs(dx)>Math.abs(dy)?{x:down.x+Math.sign(dx),y:down.y}:{x:down.x,y:down.y+Math.sign(dy)};const d=down;down=null;sel=null;if(inb(q.x,q.y))trySwap(d,q)}});
 addEventListener('pointerup',()=>{if(down&&down.tap&&!busy&&state=='play'&&A.running){const d=down;down=null;tapSpecial({x:d.x,y:d.y});return}if(down&&!busy&&state=='play'){const g=grid[down.y][down.x];if(g&&g.sp&&sel&&sel.x==down.x&&sel.y==down.y){/* μονό άγγιγμα σε ειδικό: ενεργοποίηση στο επόμενο άγγιγμα */}}down=null});
 /* ---------- μενού ---------- */
 A.setup({id:cfg.id,title:cfg.title,emoji:cfg.emoji,title2:cfg.title2,cardBg:cfg.cardBg,desc:cfg.desc,
  modes:[{label:'▶ Παίξε',small:'επίπεδο 1',fn:()=>startLv(1)},{label:'🚀 Συνέχεια',small:' ',c:'c4',fn:()=>startLv(A.get('lv',1))},{label:'🗺️ Επιλογή επιπέδου',small:' ',c:'c2',fn:()=>{A.toMenu();pickLevel()}}],help:cfg.help,
  bestText:()=>'🏆 Έφτασες στο επίπεδο '+A.get('lv',1)+(cfg.boosters?'  ·  🪙 '+coins():''),
  onMenu:()=>{const bs=A.menuEl.querySelectorAll('.abt'),lv=A.get('lv',1);bs[1].querySelector('small').textContent='επίπεδο '+lv;bs[1].style.display=lv>1?'':'none';bs[2].style.display=lv>1?'':'none'}});
 function pickLevel(){const lv=A.get('lv',1),st=A.get('stars',{});const o=document.createElement('div');o.className='aov';let h='<div class="acard"><h1 style="font-size:34px">Διάλεξε επίπεδο</h1><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin:14px 0;max-height:46vh;overflow:auto">';
  for(let i=1;i<=lv;i++)h+=`<button class="abt c3" data-l="${i}" style="padding:8px 2px;font-size:18px">${i}<small>${'⭐'.repeat(st[i]||0)||'·'}</small></button>`;h+='</div><button class="abt c5" data-x="1">✖ Πίσω</button></div>';o.innerHTML=h;document.body.appendChild(o);
  o.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{o.remove();A.startMode(0);startLv(+b.dataset.l)});o.querySelector('[data-x]').onclick=()=>o.remove()}
 /* ---------- σχεδίαση ---------- */
 function drawSpecial(c,g,X,Y,t,sc){const r=T*.42;c.save();c.translate(X,Y);c.scale(sc,sc);
  if(g.sp=='h'||g.sp=='v'){if(g.sp=='v')c.rotate(Math.PI/2);c.fillStyle='rgba(255,255,255,.95)';c.strokeStyle='rgba(20,10,50,.75)';c.lineWidth=2;for(const s of [-1,1]){c.beginPath();c.moveTo(s*r*.78,0);c.lineTo(s*r*.3,-r*.34);c.lineTo(s*r*.3,-r*.14);c.lineTo(s*r*.05,-r*.14);c.lineTo(s*r*.05,r*.14);c.lineTo(s*r*.3,r*.14);c.lineTo(s*r*.3,r*.34);c.closePath();c.fill();c.stroke()}}
  else if(g.sp=='box'){const p=1+Math.sin(t*6)*.06;c.scale(p,p);c.fillStyle='#1f1b3a';c.beginPath();c.arc(0,r*.05,r*.5,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.ellipse(-r*.18,-r*.15,r*.16,r*.1,-.6,0,7);c.fill();c.strokeStyle='#c9a15b';c.lineWidth=3;c.beginPath();c.moveTo(r*.15,-r*.42);c.quadraticCurveTo(r*.4,-r*.62,r*.55,-r*.5);c.stroke();c.fillStyle='#ffb020';c.beginPath();c.arc(r*.55,-r*.5,r*.14+Math.sin(t*14)*r*.04,0,7);c.fill();c.fillStyle='#fff';c.font=`800 ${r*.5}px 'Anek Greek'`;c.textAlign='center';c.textBaseline='middle';c.fillText('TNT',0,r*.08)}
  else if(g.sp=='fly'){c.fillStyle='#fff';c.strokeStyle='rgba(20,10,50,.8)';c.lineWidth=2;c.rotate(t*9);for(const a of [0,Math.PI/2*2]){c.save();c.rotate(a);c.beginPath();c.ellipse(r*.42,0,r*.42,r*.15,0,0,7);c.fill();c.stroke();c.restore()}c.fillStyle='#ffd23f';c.beginPath();c.arc(0,0,r*.2,0,7);c.fill();c.stroke()}
  c.restore()}
 function drawBomb(c,X,Y,t,sc){c.save();c.translate(X,Y);c.rotate(t*1.5);c.scale(sc,sc);const r=T*.4;const cg=c.createConicGradient?c.createConicGradient(0,0,0):null;if(cg){PAL.forEach(([a],i)=>cg.addColorStop(i/6,a));cg.addColorStop(1,PAL[0][0]);c.fillStyle=cg}else c.fillStyle='#fff';c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle='#1a1446';c.lineWidth=2.5;c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(0,0,r*.4,0,7);c.fill();c.fillStyle='#ffd23f';c.beginPath();for(let k=0;k<10;k++){const a=k/10*6.283-Math.PI/2,rr=k%2?r*.14:r*.32;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.fill();c.restore()}
 function drawCrate(c,g,X,Y,sc){const s=T*.92*sc,x=X-s/2,y=Y-s/2;
  if(royal){A.rr(c,x,y,s,s,s*.1);c.fillStyle=g.max>1?'#7a7f8c':'#b9793a';c.fill();c.lineWidth=2.5;c.strokeStyle='#4b2a0e';c.stroke();
   c.strokeStyle='rgba(75,42,14,.8)';c.lineWidth=2;for(let i=1;i<4;i++){c.beginPath();c.moveTo(x+4,y+s*i/4);c.lineTo(x+s-4,y+s*i/4);c.stroke()}
   c.beginPath();c.moveTo(x+6,y+6);c.lineTo(x+s-6,y+s-6);c.moveTo(x+s-6,y+6);c.lineTo(x+6,y+s-6);c.strokeStyle=g.max>1?'#d6dae6':'#e6a85f';c.lineWidth=4;c.stroke();
   if(g.max>1&&g.crate<2){c.strokeStyle='#2b1604';c.lineWidth=2;c.beginPath();c.moveTo(x+s*.2,y+s*.3);c.lineTo(x+s*.5,y+s*.5);c.lineTo(x+s*.4,y+s*.8);c.stroke()}
   c.fillStyle='#ffd23f';for(const [a,b] of [[.12,.12],[.88,.12],[.12,.88],[.88,.88]]){c.beginPath();c.arc(x+s*a,y+s*b,s*.05,0,7);c.fill()}
  }else{A.rr(c,x,y,s,s,s*.18);const gg=c.createLinearGradient(x,y,x+s,y+s);gg.addColorStop(0,'rgba(220,246,255,.95)');gg.addColorStop(1,g.max>1&&g.crate>1?'rgba(110,190,240,.95)':'rgba(160,215,250,.9)');c.fillStyle=gg;c.fill();c.lineWidth=2.5;c.strokeStyle='#ffffffcc';c.stroke();
   c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;c.beginPath();c.moveTo(x+s*.18,y+s*.3);c.lineTo(x+s*.4,y+s*.12);c.moveTo(x+s*.22,y+s*.5);c.lineTo(x+s*.3,y+s*.4);c.stroke();
   if(g.crate<g.max||g.max==1&&false){c.strokeStyle='rgba(60,120,180,.8)';c.lineWidth=2;c.beginPath();c.moveTo(x+s*.5,y+s*.15);c.lineTo(x+s*.4,y+s*.5);c.lineTo(x+s*.6,y+s*.62);c.lineTo(x+s*.5,y+s*.9);c.stroke()}
   if(g.max>1){c.fillStyle='#1e4b7a';c.font=`800 ${s*.34}px 'Anek Greek'`;c.textAlign='center';c.textBaseline='middle';c.fillText(g.crate,X,Y+2)}}}
 function drawCarpet(c,x,y){const X=OX+x*T,Y=OY+y*T;if(royal){A.rr(c,X+1,Y+1,T-2,T-2,T*.12);c.fillStyle='#b3142f';c.fill();c.strokeStyle='#ffd23f';c.lineWidth=2.5;c.stroke();c.strokeStyle='rgba(255,210,63,.55)';c.lineWidth=1.2;A.rr(c,X+T*.2,Y+T*.2,T*.6,T*.6,T*.08);c.stroke()}
  else{A.rr(c,X+1,Y+1,T-2,T-2,T*.2);c.fillStyle='rgba(255,140,210,.55)';c.fill();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=2;c.stroke()}}
 function drawFx(c,dt){for(const f of fxl){f.t+=dt;const k=Math.min(1,f.t/.45);c.save();c.globalAlpha=1-k*k;
   if(f.type=='row'){c.fillStyle='#fff';c.shadowColor='#7df';c.shadowBlur=20;c.fillRect(OX,f.y-T*.18*(1-k),NX*T,T*.36*(1-k)+2)}
   else if(f.type=='col'){c.fillStyle='#fff';c.shadowColor='#7df';c.shadowBlur=20;c.fillRect(f.x-T*.18*(1-k),OY,T*.36*(1-k)+2,NY*T)}
   else if(f.type=='ring'){c.strokeStyle='#ffd23f';c.lineWidth=T*.3*(1-k)+2;c.beginPath();c.arc(f.x,f.y,T*f.r*k,0,7);c.stroke()}
   else if(f.type=='fly'){const x=f.x+(f.x2-f.x)*k,y=f.y+(f.y2-f.y)*k-Math.sin(k*3.14)*T*.9;c.globalAlpha=1;c.fillStyle='#fff';c.translate(x,y);c.rotate(f.t*20);c.fillRect(-T*.3,-T*.05,T*.6,T*.1);c.fillRect(-T*.05,-T*.3,T*.1,T*.6)}
   else if(f.type=='zap'){c.strokeStyle='#fff';c.lineWidth=3;c.shadowColor='#f9f';c.shadowBlur=14;c.beginPath();c.moveTo(f.x,f.y);c.lineTo((f.x+f.x2)/2+A.rnd(-8,8),(f.y+f.y2)/2+A.rnd(-8,8));c.lineTo(f.x2,f.y2);c.stroke()}
   c.restore()}fxl=fxl.filter(f=>f.t<.5)}
 function drawTop(c,t){const W=A.W,bw=Math.min(W-12,NX*T+16),bx=(W-bw)/2;
  c.fillStyle=royal?'rgba(60,10,30,.72)':'rgba(20,8,60,.6)';A.rr(c,bx,8,Math.max(80,bw-104),112,18);c.fill();if(royal){c.strokeStyle='#ffd23f';c.lineWidth=2.5;c.stroke()}
  let tx=bx+14;if(cfg.drawMascot){cfg.drawMascot(c,bx+8,10,56,t,mood);tx=bx+70}
  c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='left';c.font=`800 ${Math.min(21,W*.048)}px 'Anek Greek'`;c.fillText(`Επίπεδο ${level}`,tx,26);
  c.textAlign='right';c.fillStyle='#ffe14d';c.fillText(`👆 ${moves}`,bx+Math.max(80,bw-104)-12,26);
  const n=goals.length,gx=bx+10,gw=Math.max(80,bw-104)-20,cw=Math.min(112,(gw-(n-1)*6)/n);const total=cw*n+(n-1)*6;let x=bx+8+(Math.max(80,bw-104)-16-total)/2;const y=48,h=64;
  for(const g of goals){const done=g.t=='score'?score>=g.need:g.have>=g.need;c.fillStyle=done?'rgba(60,200,110,.55)':'rgba(255,255,255,.14)';A.rr(c,x,y,cw,h,12);c.fill();
   const ix=x+cw/2,iy=y+22;
   if(g.t=='color'){const sp=spr[g.k];c.drawImage(sp,ix-T*.35,iy-T*.35,T*.7,T*.7)}
   else if(g.t=='crate'){drawCrate(c,{crate:1,max:1},ix,iy,.55)}
   else if(g.t=='carpet'){const s=T*.55;if(royal){A.rr(c,ix-s/2,iy-s/2,s,s,4);c.fillStyle='#b3142f';c.fill();c.strokeStyle='#ffd23f';c.lineWidth=2;c.stroke()}else{A.rr(c,ix-s/2,iy-s/2,s,s,6);c.fillStyle='rgba(255,140,210,.8)';c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke()}}
   else{c.font=`${T*.5}px 'Anek Greek'`;c.textAlign='center';c.fillStyle='#fff';c.fillText(g.t=='score'?'⭐':'✨',ix,iy)}
   c.textAlign='center';c.fillStyle='#fff';c.font=`800 ${Math.min(17,cw*.17)}px 'Anek Greek'`;
   const rem=g.t=='score'?Math.max(0,g.need-score):g.need-g.have;c.fillText(done?'✔':rem,ix,y+h-14);x+=cw+6}}
 function drawBoosters(c){if(!cfg.boosters)return;const rs=boosterRects(),lab={hammer:['🔨','Σφυρί'],shuffle:['🔀','Ανάκατεμα'],moves:['➕','+3 κινήσεις']};
  for(const r of rs){const on=tool=='hammer'&&r.id=='hammer',ok=coins()>=cfg.cost[r.id];c.fillStyle=on?'#ffd23f':'rgba(20,8,60,.7)';A.rr(c,r.x,r.y,r.w,r.h,14);c.fill();c.strokeStyle=ok?'#ffd23f':'rgba(255,255,255,.3)';c.lineWidth=2;c.stroke();
   c.textAlign='center';c.textBaseline='middle';c.font=`${r.h*.4}px 'Anek Greek'`;c.fillStyle='#fff';c.fillText(lab[r.id][0],r.x+r.w*.24,r.y+r.h*.5);c.font=`800 ${Math.min(13,r.w*.12)}px 'Anek Greek'`;c.fillStyle=on?'#4a2a00':'#fff';c.fillText(lab[r.id][1],r.x+r.w*.64,r.y+r.h*.35);c.fillStyle=ok?(on?'#4a2a00':'#ffd23f'):'#ff9a9a';c.fillText('🪙 '+cfg.cost[r.id],r.x+r.w*.64,r.y+r.h*.72)}}
 A.loop((dt,t)=>{A.stepFX(dt);const W=A.W,H=A.H;if(A.running&&!busy&&state=='play')hintT+=dt;
  if(cfg.drawBg)cfg.drawBg(cx,W,H,t);else{const g=cx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#3b1d8f');g.addColorStop(1,'#a3247a');cx.fillStyle=g;cx.fillRect(0,0,W,H)}
  if(!grid.length)return;
  cx.save();if(shakeT>0){shakeT=Math.max(0,shakeT-dt);cx.translate(A.rnd(-1,1)*shakeT*14,A.rnd(-1,1)*shakeT*14)}
  cx.fillStyle=royal?'rgba(40,12,30,.7)':'rgba(20,8,60,.55)';A.rr(cx,OX-10,OY-10,NX*T+20,NY*T+20,22);cx.fill();if(royal){cx.strokeStyle='#ffd23f';cx.lineWidth=3;cx.stroke()}
  for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){cx.fillStyle=(x+y)%2?'rgba(255,255,255,.08)':'rgba(255,255,255,.14)';A.rr(cx,OX+x*T+2,OY+y*T+2,T-4,T-4,T*.2);cx.fill();if(cp[y][x])drawCarpet(cx,x,y)}
  let hint=null;if(hintT>6&&!busy&&A.running&&state=='play'){const m=findMoves();hint=m[0]}
  cx.save();cx.beginPath();cx.rect(OX-10,OY-6,NX*T+20,NY*T+16);cx.clip();
  for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const c=grid[y][x];if(!c||c.dead)continue;c.ox+=(0-c.ox)*Math.min(1,dt*14);c.oy+=(0-c.oy)*Math.min(1,dt*11);c.s+=(1-c.s)*Math.min(1,dt*14);
   const X=OX+(x+.5)*T+c.ox,Y=OY+(y+.5)*T+c.oy;let sc=c.s;if(sel&&sel.x==x&&sel.y==y)sc*=1+Math.sin(t*10)*.08;if(hint&&hint.some(h=>h.x==x&&h.y==y))sc*=1+Math.sin(t*8)*.12;
   if(c.crate){drawCrate(cx,c,X,Y,sc);continue}
   if(c.sp=='bomb'){drawBomb(cx,X,Y,t,sc);continue}
   if(royal&&c.sp){cx.save();cx.translate(X,Y);cx.scale(sc,sc);const gr=cx.createRadialGradient(0,0,T*.05,0,0,T*.46);gr.addColorStop(0,'rgba(255,245,200,.95)');gr.addColorStop(.6,'rgba(255,210,63,.55)');gr.addColorStop(1,'rgba(255,210,63,0)');cx.fillStyle=gr;cx.beginPath();cx.arc(0,0,T*.46+Math.sin(t*8)*2,0,7);cx.fill();cx.restore();drawSpecial(cx,c,X,Y,t,sc);continue}
   const z=T*sc;cx.drawImage(spr[c.k],X-z/2,Y-z/2,z,z);if(c.sp)drawSpecial(cx,c,X,Y,t,sc);
   if(cp[y][x]){cx.save();A.rr(cx,OX+x*T+1.5,OY+y*T+1.5,T-3,T-3,T*.14);cx.fillStyle=royal?'rgba(200,20,50,.22)':'rgba(255,120,200,.25)';cx.fill();cx.lineWidth=3;cx.strokeStyle=royal?'#ffd23f':'#ffd0ee';cx.globalAlpha=.9;cx.stroke();cx.restore()}
   if(sel&&sel.x==x&&sel.y==y){cx.strokeStyle='#fff';cx.lineWidth=3;A.rr(cx,OX+x*T+3,OY+y*T+3,T-6,T-6,T*.2);cx.stroke()}}
  cx.restore();drawFx(cx,dt);cx.restore();
  if(A.running||state!='idle'){drawTop(cx,t);drawBoosters(cx)}
  A.drawFX()});
 window.M3.dbg={get grid(){return grid},get T(){return T},get OX(){return OX},get OY(){return OY},get moves(){return moves},set moves(v){moves=v},get goals(){return goals},get score(){return score},set score(v){score=v},get busy(){return busy},get state(){return state},startLv,trySwap,tapSpecial,findMatches,findMoves,get level(){return level},cp:()=>cp,get fxl(){return fxl},checkEnd,shuffle};
}};
})();
