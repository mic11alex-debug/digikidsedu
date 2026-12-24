/* Γεωμετρία 3D και Βελονοπίνακας: δικά μας εργαλεία (ορθογραφική προβολή με Canvas 2D, χωρίς εξωτερικές βιβλιοθήκες). */
(function(){
const st=document.createElement('style');st.textContent=`
.g3-info{display:flex;flex-wrap:wrap;gap:6px 14px;font:700 13.5px "Anek Greek",system-ui;color:var(--tx);background:var(--card);border:3px solid var(--line);border-radius:12px;padding:6px 12px}
.g3-info b{color:var(--grape)}
.g3-md{margin-top:8px}
.g3-md summary{cursor:pointer;font:800 14px "Anek Greek",system-ui;color:var(--tx);background:var(--sun);color:#1a1446;border:3px solid var(--line);border-radius:12px;padding:6px 12px;list-style:none;box-shadow:0 3px 0 var(--line)}
.g3-md summary::-webkit-details-marker{display:none}
.g3-meas{border:3px solid var(--line);border-radius:12px;background:var(--card);overflow:auto;margin-top:6px}
.g3-meas table{border-collapse:collapse;width:100%;font:700 13.5px "Anek Greek",system-ui;color:var(--tx)}
.g3-meas td,.g3-meas th{padding:4px 10px;border-top:2px solid var(--line);text-align:left}
.g3-meas th{background:var(--sun);color:#1a1446;border-top:0}
.g3-meas td.f{color:var(--mu);font-weight:600}
.g3-meas td.v{color:var(--grape);white-space:nowrap}
.g3-chip{display:inline-flex;align-items:center;gap:4px;border:3px solid var(--line);border-radius:12px;padding:1px 4px 1px 10px;font:800 13px "Anek Greek",system-ui;background:var(--card);color:var(--tx)}
.g3-chip.on{background:var(--sun);color:#1a1446}.g3-chip button{border:0;background:transparent;cursor:pointer;font-size:14px;padding:0 4px;color:inherit}
.g3-in{display:inline-flex;gap:8px;flex-wrap:wrap;align-items:center}
.g3-in label{font:700 13px "Anek Greek",system-ui;color:var(--tx)}
.g3-in input[type=number]{width:62px;font:700 14px system-ui;border:3px solid var(--line);border-radius:10px;padding:3px 6px;background:var(--card);color:var(--tx)}
`;document.head.appendChild(st);
const $0=(a,b)=>Array.from({length:a},(_,i)=>b(i));
const LET='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const lab=i=>i<26?LET[i]:LET[i%26]+Math.floor(i/26);
const fmt=n=>{const r=Math.round(n*100)/100;return String(r).replace('.',',')};

/* ===================== ΓΕΩΜΕΤΡΙΑ 3D ===================== */
tool({id:'gewmetria3d',g:0,icon:'🧊',bg:'#c7d2fe',img:"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#e0e7ff'/><g stroke='#1a1446' stroke-width='3' stroke-linejoin='round'><path d='M10 24l12-9h30v30l-12 9H10z' fill='#fca5a5'/><path d='M10 24h30l12-9M40 24v30' fill='none'/><path d='M10 24l12-9h30l-12 9z' fill='#fecdd3'/><path d='M40 24l12-9v30l-12 9z' fill='#e11d48'/><path d='M10 24h30v30H10z' fill='#fb7185'/></g></svg>"),title:'Γεωμετρία 3D',desc:'Κύβος, πρίσμα, πυραμίδα, κύλινδρος, κώνος και σφαίρα με πραγματικές διαστάσεις. Σύρε για να τα γυρίσεις και δες όγκο και εμβαδόν.',run(b){
 const wrap=h('div',{class:'geo-wrap'}),bar=h('div',{class:'geo-bar'}),bar2=h('div',{class:'geo-bar'}),cv=h('canvas',{class:'geo-cv'}),hint=h('div',{class:'geo-hint'},'Σύρε για να γυρίσεις την εικόνα · ρόδα ή τσίμπημα για ζουμ · Shift+σύρσιμο ή δεξί κουμπί για μετακίνηση.');
 const info=h('div',{class:'g3-info'}),meas=h('div',{class:'g3-meas'}),measBox=h('details',{class:'g3-md'},h('summary',{},'📏 Μετρήσεις και τύποι (εμβαδόν βάσης, όγκος…)'),meas),chips=h('div',{class:'geo-bar'});
 const cx=cv.getContext('2d');let W=800,H=500,dpr=1;
 const COLS=['#e11d48','#2563eb','#16a34a','#f97316','#9333ea','#0891b2'];
 let S=store.get('geo3d',null)||{};
 let solids=S.solids||[],sel=S.sel!=null?S.sel:-1,cam=S.cam||{yaw:-.62,pit:.5,sc:30,px:0,py:0};
 let opt=Object.assign({axes:true,floor:true,names:true,hidden:true,ticks:true},S.opt||{});
 let col=COLS[0],spin=false,nid=S.nid||1;
 const save=()=>store.set('geo3d',{solids,sel,cam,opt,nid});
 /* ---- δομή στερεών ---- */
 const TYPES={
  cube:{n:'Κύβος',f:[['Ακμή',5]]},
  box:{n:'Ορθογώνιο παραλληλεπίπεδο',f:[['Μήκος',6],['Πλάτος',4],['Ύψος',3]]},
  prism:{n:'Πρίσμα (κανονική βάση)',f:[['Πλευρές βάσης',3],['Πλευρά βάσης',4],['Ύψος',6]]},
  pyr:{n:'Πυραμίδα (κανονική βάση)',f:[['Πλευρές βάσης',4],['Πλευρά βάσης',5],['Ύψος',6]]},
  tet:{n:'Κανονικό τετράεδρο',f:[['Ακμή',6]]},
  cyl:{n:'Κύλινδρος',f:[['Ακτίνα',3],['Ύψος',6]]},
  cone:{n:'Κώνος',f:[['Ακτίνα',3],['Ύψος',6]]},
  sph:{n:'Σφαίρα',f:[['Ακτίνα',3]]}};
 const ringPts=(n,a)=>{const R=a/(2*Math.sin(Math.PI/n));return $0(n,i=>{const t=-Math.PI/2+Math.PI/n+2*Math.PI*i/n;return[R*Math.cos(t),R*Math.sin(t)]})};
 /* επιστρέφει {V,F} για πολύεδρα, ή {curved} */
 const build=s=>{const p=s.p;let base,hh,apex=false;
  if(s.t==='cube')base=[[-p[0]/2,-p[0]/2],[p[0]/2,-p[0]/2],[p[0]/2,p[0]/2],[-p[0]/2,p[0]/2]],hh=p[0];
  else if(s.t==='box')base=[[-p[0]/2,-p[1]/2],[p[0]/2,-p[1]/2],[p[0]/2,p[1]/2],[-p[0]/2,p[1]/2]],hh=p[2];
  else if(s.t==='prism'){base=ringPts(Math.round(p[0]),p[1]);hh=p[2]}
  else if(s.t==='pyr'){base=ringPts(Math.round(p[0]),p[1]);hh=p[2];apex=true}
  else if(s.t==='tet'){base=ringPts(3,p[0]);hh=p[0]*Math.sqrt(2/3);apex=true}
  else return {curved:s.t};
  const n=base.length,V=base.map(q=>[q[0],q[1],0]);let F=[];
  if(apex){V.push([0,0,hh]);F.push($0(n,i=>n-1-i));for(let i=0;i<n;i++)F.push([i,(i+1)%n,n])}
  else{base.forEach(q=>V.push([q[0],q[1],hh]));F.push($0(n,i=>n-1-i));F.push($0(n,i=>n+i));for(let i=0;i<n;i++)F.push([i,(i+1)%n,n+(i+1)%n,n+i])}
  /* προσανατολισμός προς τα έξω */
  const c=[0,0,0];V.forEach(v=>{c[0]+=v[0];c[1]+=v[1];c[2]+=v[2]});c.forEach((_,i)=>c[i]/=V.length);
  F=F.map(f=>{const nn=nrm(V,f),fc=cen(V,f);return nn[0]*(fc[0]-c[0])+nn[1]*(fc[1]-c[1])+nn[2]*(fc[2]-c[2])>0?f:f.slice().reverse()});
  return{V,F}};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const nrm=(V,f)=>{let n=[0,0,0];for(let i=1;i<f.length-1;i++){const c=cross(sub(V[f[i]],V[f[0]]),sub(V[f[i+1]],V[f[0]]));n=[n[0]+c[0],n[1]+c[1],n[2]+c[2]]}const l=Math.hypot(...n)||1;return n.map(x=>x/l)};
 const cen=(V,f)=>{const c=[0,0,0];f.forEach(i=>{c[0]+=V[i][0];c[1]+=V[i][1];c[2]+=V[i][2]});return c.map(x=>x/f.length)};
 const areaF=(V,f)=>{let n=[0,0,0];for(let i=1;i<f.length-1;i++){const c=cross(sub(V[f[i]],V[f[0]]),sub(V[f[i+1]],V[f[0]]));n=[n[0]+c[0],n[1]+c[1],n[2]+c[2]]}return Math.hypot(...n)/2};
 const measure=s=>{const g=build(s),p=s.p,PI=Math.PI;
  if(g.curved==='cyl')return{vol:PI*p[0]*p[0]*p[1],area:2*PI*p[0]*(p[0]+p[1]),txt:'Βάσεις: 2 · Παράπλευρη επιφάνεια: 1'};
  if(g.curved==='cone'){const l=Math.hypot(p[0],p[1]);return{vol:PI*p[0]*p[0]*p[1]/3,area:PI*p[0]*(p[0]+l),txt:'Γενέτειρα: '+fmt(l)+' εκ.'}}
  if(g.curved==='sph')return{vol:4/3*PI*p[0]**3,area:4*PI*p[0]*p[0],txt:'Διάμετρος: '+fmt(2*p[0])+' εκ.'};
  const{V,F}=g;let area=0,vol=0;F.forEach(f=>{area+=areaF(V,f);for(let i=1;i<f.length-1;i++){const a=V[f[0]],b=V[f[i]],c=V[f[i+1]];vol+=(a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]))/6}});
  const E=V.length+F.length-2;return{vol:Math.abs(vol),area,txt:'Κορυφές: '+V.length+' · Ακμές: '+E+' · Έδρες: '+F.length}};

 /* ---- αναλυτικές μετρήσεις με τύπους ---- */
 const details=s=>{const p=s.p,PI=Math.PI,n=Math.round(p[0]),R=[],f=fmt,sq=Math.sqrt;
  const row=(a,b,v,u)=>R.push([a,b,f(v)+' '+(u||'εκ.')]);
  const poly=(N,a)=>N*a*a/(4*Math.tan(PI/N));
  if(s.t==='cube'){const a=p[0];row('Εμβαδόν βάσης','Εβ = α²',a*a,'εκ²');row('Περίμετρος βάσης','Π = 4·α',4*a);row('Ύψος','υ = α',a);row('Παράπλευρο εμβαδόν','Επ = 4·α²',4*a*a,'εκ²');row('Ολικό εμβαδόν','Ε = 6·α²',6*a*a,'εκ²');row('Όγκος','V = α³',a**3,'εκ³');row('Διαγώνιος έδρας','δ = α·√2',a*sq(2));row('Διαγώνιος στερεού','Δ = α·√3',a*sq(3))}
  else if(s.t==='box'){const[a,b,c]=p;row('Εμβαδόν βάσης','Εβ = μ·π',a*b,'εκ²');row('Περίμετρος βάσης','Π = 2·(μ+π)',2*(a+b));row('Ύψος','υ',c);row('Παράπλευρο εμβαδόν','Επ = Π·υ',2*(a+b)*c,'εκ²');row('Ολικό εμβαδόν','Ε = 2·(μ·π+π·υ+μ·υ)',2*(a*b+b*c+a*c),'εκ²');row('Όγκος','V = Εβ·υ',a*b*c,'εκ³');row('Διαγώνιος βάσης','δ = √(μ²+π²)',Math.hypot(a,b));row('Διαγώνιος στερεού','Δ = √(μ²+π²+υ²)',Math.hypot(a,b,c))}
  else if(s.t==='prism'){const a=p[1],h=p[2],Eb=poly(n,a),Pb=n*a;row('Εμβαδόν βάσης','Εβ = ν·α²/(4·εφ(π/ν))',Eb,'εκ²');row('Περίμετρος βάσης','Π = ν·α',Pb);row('Ύψος','υ',h);row('Παράπλευρο εμβαδόν','Επ = Π·υ',Pb*h,'εκ²');row('Ολικό εμβαδόν','Ε = 2·Εβ + Επ',2*Eb+Pb*h,'εκ²');row('Όγκος','V = Εβ·υ',Eb*h,'εκ³')}
  else if(s.t==='pyr'){const a=p[1],h=p[2],Eb=poly(n,a),Pb=n*a,ap=a/(2*Math.tan(PI/n)),l=Math.hypot(h,ap);row('Εμβαδόν βάσης','Εβ = ν·α²/(4·εφ(π/ν))',Eb,'εκ²');row('Περίμετρος βάσης','Π = ν·α',Pb);row('Ύψος','υ',h);row('Απόστημα έδρας','λ = √(υ²+ρ²)',l);row('Παράπλευρο εμβαδόν','Επ = Π·λ/2',Pb*l/2,'εκ²');row('Ολικό εμβαδόν','Ε = Εβ + Επ',Eb+Pb*l/2,'εκ²');row('Όγκος','V = Εβ·υ/3',Eb*h/3,'εκ³')}
  else if(s.t==='tet'){const a=p[0],Eb=sq(3)/4*a*a;row('Εμβαδόν βάσης','Εβ = α²·√3/4',Eb,'εκ²');row('Περίμετρος βάσης','Π = 3·α',3*a);row('Ύψος','υ = α·√(2/3)',a*sq(2/3));row('Παράπλευρο εμβαδόν','Επ = 3·Εβ',3*Eb,'εκ²');row('Ολικό εμβαδόν','Ε = α²·√3',4*Eb,'εκ²');row('Όγκος','V = α³·√2/12',a**3*sq(2)/12,'εκ³')}
  else if(s.t==='cyl'){const r=p[0],h=p[1];row('Εμβαδόν βάσης','Εβ = π·r²',PI*r*r,'εκ²');row('Περιφέρεια βάσης','Π = 2·π·r',2*PI*r);row('Ύψος','υ',h);row('Παράπλευρο εμβαδόν','Επ = 2·π·r·υ',2*PI*r*h,'εκ²');row('Ολικό εμβαδόν','Ε = 2·π·r·(r+υ)',2*PI*r*(r+h),'εκ²');row('Όγκος','V = π·r²·υ',PI*r*r*h,'εκ³')}
  else if(s.t==='cone'){const r=p[0],h=p[1],l=Math.hypot(r,h);row('Εμβαδόν βάσης','Εβ = π·r²',PI*r*r,'εκ²');row('Περιφέρεια βάσης','Π = 2·π·r',2*PI*r);row('Ύψος','υ',h);row('Γενέτειρα','λ = √(r²+υ²)',l);row('Παράπλευρο εμβαδόν','Επ = π·r·λ',PI*r*l,'εκ²');row('Ολικό εμβαδόν','Ε = π·r·(r+λ)',PI*r*(r+l),'εκ²');row('Όγκος','V = π·r²·υ/3',PI*r*r*h/3,'εκ³')}
  else if(s.t==='sph'){const r=p[0];row('Διάμετρος','δ = 2·r',2*r);row('Μέγιστος κύκλος (εμβαδόν)','Ε = π·r²',PI*r*r,'εκ²');row('Μέγιστος κύκλος (περιφέρεια)','Π = 2·π·r',2*PI*r);row('Εμβαδόν επιφάνειας','Ε = 4·π·r²',4*PI*r*r,'εκ²');row('Όγκος','V = 4·π·r³/3',4/3*PI*r**3,'εκ³')}
  return R};
 /* ---- κάμερα ---- */
 const proj=(p)=>{const c=Math.cos(cam.yaw),s=Math.sin(cam.yaw),x1=p[0]*c-p[1]*s,y1=p[0]*s+p[1]*c,cp=Math.cos(cam.pit),sp=Math.sin(cam.pit);
  return{x:W/2+cam.px+x1*cam.sc,y:H*.62+cam.py-(p[2]*cp+y1*sp)*cam.sc,d:y1*cp-p[2]*sp}};
 const W3=()=>{const c=Math.cos(cam.yaw),s=Math.sin(cam.yaw),cp=Math.cos(cam.pit),sp=Math.sin(cam.pit);
  /* y1 = x s + y c ; βάθος d = y1 cp − z sp ; προς θεατή w = −∇d */
  return[-s*cp,-c*cp,sp]};
 const lineS=(a,b,dash,w,color)=>{cx.setLineDash(dash?[6,5]:[]);cx.lineWidth=w||2;cx.strokeStyle=color||'#1a1446';cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke();cx.setLineDash([])};
 const off=(s,i)=>[s.ox,s.oy,0];
 const hull=pts=>{pts=pts.slice().sort((a,b)=>a.x-b.x||a.y-b.y);const cr=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x),lo=[],up=[];
  for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
  for(const p of pts.slice().reverse()){while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
  return lo.slice(0,-1).concat(up.slice(0,-1))};
 const fillPoly=(pts,color,al)=>{cx.beginPath();pts.forEach((p,i)=>i?cx.lineTo(p.x,p.y):cx.moveTo(p.x,p.y));cx.closePath();cx.globalAlpha=al;cx.fillStyle=color;cx.fill();cx.globalAlpha=1};
 const circ3=(r,z,ox,oy,n=72)=>$0(n,i=>{const t=2*Math.PI*i/n;return[ox+r*Math.cos(t),oy+r*Math.sin(t),z,t]});
 const drawSolid=(s,isSel)=>{const g=build(s),w=W3(),lw=isSel?3:2.4,ox=s.ox,oy=s.oy;
  if(!g.curved){
   const V=g.V.map(v=>[v[0]+ox,v[1]+oy,v[2]]),P=V.map(proj);
   const fr=g.F.map(f=>{const n=nrm(V,f);return n[0]*w[0]+n[1]*w[1]+n[2]*w[2]>1e-6});
   /* έδρες από το πίσω προς το μπροστά */
   const order=g.F.map((f,i)=>({i,d:f.reduce((a,k)=>a+P[k].d,0)/f.length})).sort((a,b)=>b.d-a.d);
   order.forEach(({i})=>fillPoly(g.F[i].map(k=>P[k]),s.c,fr[i]?.42:.22));
   /* ακμές */
   const eds=new Map();g.F.forEach((f,i)=>f.forEach((k,j)=>{const l=f[(j+1)%f.length],key=Math.min(k,l)+'_'+Math.max(k,l);if(!eds.has(key))eds.set(key,{a:k,b:l,f:[]});eds.get(key).f.push(i)}));
   if(opt.hidden)eds.forEach(e=>{if(!e.f.some(i=>fr[i]))lineS(P[e.a],P[e.b],true,lw*.8,'#1a1446aa')});
   eds.forEach(e=>{if(e.f.some(i=>fr[i]))lineS(P[e.a],P[e.b],false,lw)});
   if(opt.names){cx.font='800 15px system-ui';cx.textAlign='center';cx.textBaseline='middle';V.forEach((v,k)=>{const vis=g.F.some((f,i)=>fr[i]&&f.includes(k));if(!vis&&!opt.hidden)return;
     const q=P[k],cxs=P.reduce((a,p)=>a+p.x,0)/P.length,cys=P.reduce((a,p)=>a+p.y,0)/P.length,dx=q.x-cxs,dy=q.y-cys,l=Math.hypot(dx,dy)||1;
     cx.fillStyle=vis?'#1a1446':'#1a144688';cx.beginPath();cx.arc(q.x,q.y,3.2,0,6.3);cx.fill();cx.fillText(lab(k),q.x+dx/l*13,q.y+dy/l*13)})}
   return}
  /* καμπύλα */
  const R=s.p[0],t=g.curved;
  if(t==='sph'){const c=proj([ox,oy,R]),r=R*cam.sc;cx.beginPath();cx.arc(c.x,c.y,r,0,6.3);cx.globalAlpha=.4;cx.fillStyle=s.c;cx.fill();cx.globalAlpha=1;cx.lineWidth=lw;cx.strokeStyle='#1a1446';cx.stroke();
   const eq=circ3(R,R,ox,oy);eq.forEach((p,i)=>{const q=eq[(i+1)%eq.length],front=Math.cos(p[3]+.0436)*w[0]+Math.sin(p[3]+.0436)*w[1]>0;if(front||opt.hidden)lineS(proj(p),proj(q),!front,front?lw*.8:lw*.7,front?'#1a1446':'#1a1446aa')});
   cx.fillStyle='#1a1446';cx.beginPath();cx.arc(c.x,c.y,3.2,0,6.3);cx.fill();return}
  const h=s.p[1],ring=(z,n=72)=>circ3(R,z,ox,oy,n);
  const top=ring(h),bot=ring(0),all=t==='cyl'?top.concat(bot):bot.concat([[ox,oy,h]]);
  const hp=hull(all.map(proj));fillPoly(hp,s.c,.4);
  const faceUp=w[2]>0,seg=(arr,capFacing,zOnly)=>arr.forEach((p,i)=>{const q=arr[(i+1)%arr.length],tm=p[3]+Math.PI/72,front=Math.cos(tm)*w[0]+Math.sin(tm)*w[1]>0;
   const vis=capFacing||front;if(vis||opt.hidden)lineS(proj(p),proj(q),!vis,vis?lw:lw*.8,vis?'#1a1446':'#1a1446aa')});
  const phi=Math.atan2(w[1],w[0]),rho=Math.hypot(w[0],w[1]);
  if(t==='cyl'){seg(top,faceUp);seg(bot,!faceUp);
   if(rho>1e-3)[phi+Math.PI/2,phi-Math.PI/2].forEach(a=>lineS(proj([ox+R*Math.cos(a),oy+R*Math.sin(a),0]),proj([ox+R*Math.cos(a),oy+R*Math.sin(a),h]),false,lw))}
  else{seg(bot,!faceUp);const ap=proj([ox,oy,h]);
   const cc=rho>1e-3?-R*w[2]/(h*rho):2;
   if(Math.abs(cc)<=1){const d=Math.acos(cc);[phi+d,phi-d].forEach(a=>lineS(proj([ox+R*Math.cos(a),oy+R*Math.sin(a),0]),ap,false,lw))}
   else if(opt.hidden||1){/* κοιτάμε από πολύ ψηλά/χαμηλά: ένα απλό σχήμα */}
   cx.fillStyle='#1a1446';cx.beginPath();cx.arc(ap.x,ap.y,3.2,0,6.3);cx.fill()}
  /* κέντρο βάσης */
  const o=proj([ox,oy,0]);cx.fillStyle='#1a1446aa';cx.beginPath();cx.arc(o.x,o.y,2.6,0,6.3);cx.fill()};
 /* ---- άξονες και δάπεδο ---- */
 const drawFloor=()=>{const R=12,w=W3();
  if(opt.floor){const c=[[-R,-R],[R,-R],[R,R],[-R,R]].map(q=>proj([q[0],q[1],0]));fillPoly(c,w[2]>0?'#94a3b8':'#cbd5e1',.28);
   cx.strokeStyle='#64748b55';cx.lineWidth=1;for(let i=-R;i<=R;i++){let a=proj([i,-R,0]),b=proj([i,R,0]);cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke();a=proj([-R,i,0]);b=proj([R,i,0]);cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(b.x,b.y);cx.stroke()}}};
 const drawAxes=()=>{if(!opt.axes)return;const L=11,ax=[['x','#dc2626',[1,0,0]],['y','#16a34a',[0,1,0]],['z','#2563eb',[0,0,1]]];
  cx.font='700 11px system-ui';cx.textAlign='center';cx.textBaseline='middle';
  ax.forEach(([nm,c,d])=>{const a=proj(d.map(v=>-v*L*(nm==='z'?0:1))),b=proj(d.map(v=>v*L));lineS(a,b,false,1.8,c);
   const e=proj(d.map(v=>v*(L+.9)));cx.fillStyle=c;cx.font='800 14px system-ui';cx.fillText(nm,e.x,e.y);
   if(opt.ticks){cx.font='700 10.5px system-ui';for(let i=-L+1;i<L;i++){if(!i||(nm==='z'&&i<0))continue;const p=proj(d.map(v=>v*i)),dx=nm==='z'?6:0,dy=nm==='z'?0:5;
     cx.strokeStyle=c;cx.lineWidth=1.5;cx.beginPath();cx.moveTo(p.x-3,p.y-3);cx.lineTo(p.x+3,p.y+3);cx.stroke();
     if(i%2===0){cx.fillStyle=c;cx.fillText(i,p.x-(nm==='z'?11:0),p.y+(nm==='z'?0:12))}}}})};
 const draw=()=>{cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#eef2ff');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  drawFloor();drawAxes();
  const order=solids.map((s,i)=>({s,i,d:proj([s.ox,s.oy,0]).d})).sort((a,b)=>b.d-a.d);
  order.forEach(({s,i})=>drawSolid(s,i===sel));
  /* τίτλος διαστάσεων του επιλεγμένου */
  info.textContent='';
  const s=solids[sel];if(s){const m=measure(s);info.append(h('span',{},h('b',{},TYPES[s.t].n+': '),TYPES[s.t].f.map((f,i)=>f[0].toLowerCase()+' '+fmt(s.p[i])+' εκ.').join(', ')),h('span',{},'Όγκος: ',h('b',{},fmt(m.vol)+' εκ³')),h('span',{},'Εμβαδόν επιφάνειας: ',h('b',{},fmt(m.area)+' εκ²')),h('span',{},m.txt))}
  else info.append('Διάλεξε στερεό και πάτησε «Προσθήκη».');
  meas.textContent='';if(s){const t=h('table',{},h('tr',{},h('th',{},'Μέτρηση «'+TYPES[s.t].n+'»'),h('th',{},'Τύπος'),h('th',{},'Τιμή')));details(s).forEach(([x,y,z])=>t.append(h('tr',{},h('td',{},x),h('td',{class:'f'},y),h('td',{class:'v'},z))));meas.append(t)}
  chips.textContent='';solids.forEach((s2,i)=>{const c=h('span',{class:'g3-chip'+(i===sel?' on':'')},h('span',{style:'width:12px;height:12px;border-radius:50%;background:'+s2.c+';border:2px solid #1a1446;display:inline-block'}),h('button',{type:'button',onclick:()=>{sel=i;save();draw()}},TYPES[s2.t].n),h('button',{type:'button',title:'Σβήσιμο',onclick:()=>{solids.splice(i,1);sel=Math.min(sel,solids.length-1);save();draw()}},'✕'));chips.append(c)});
 };
 const ext=s=>{const p=s.p;if(s.t==='cube')return p[0]*.71;if(s.t==='box')return Math.hypot(p[0],p[1])/2;if(s.t==='tet'||s.t==='prism'||s.t==='pyr')return p[1===1&&s.t!=='tet'?1:0]/(2*Math.sin(Math.PI/(s.t==='tet'?3:Math.round(p[0]))));return p[0]};
 const fitView=()=>{if(!solids.length)return;const keep=Object.assign({},cam);cam.px=0;cam.py=0;cam.sc=1;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  solids.forEach(s=>{const g=build(s);let pts=[];if(!g.curved)pts=g.V.map(v=>[v[0]+s.ox,v[1]+s.oy,v[2]]);else{const R=s.p[0],h2=g.curved==='sph'?2*R:s.p[1];for(let k=0;k<24;k++){const t=k*Math.PI/12;pts.push([s.ox+R*Math.cos(t),s.oy+R*Math.sin(t),0],[s.ox+R*Math.cos(t),s.oy+R*Math.sin(t),h2])}}
   pts.forEach(q=>{const c=Math.cos(cam.yaw),sn=Math.sin(cam.yaw),x=q[0]*c-q[1]*sn,y1_=q[0]*sn+q[1]*c,Y=q[2]*Math.cos(cam.pit)+y1_*Math.sin(cam.pit);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,Y);y1=Math.max(y1,Y)})});
  const sc=Math.max(10,Math.min(60,Math.min(W*.72/Math.max(x1-x0,1),H*.62/Math.max(y1-y0,1))));cam.sc=sc;cam.px=-(x0+x1)/2*sc;cam.py=H/2-H*.62+(y0+y1)/2*sc;void keep};
 /* ---- φόρμα προσθήκης ---- */
 const typeSel=h('select',{},...Object.keys(TYPES).map(k=>h('option',{value:k},TYPES[k].n))),inp=h('span',{class:'g3-in'});
 const fillIn=()=>{inp.textContent='';TYPES[typeSel.value].f.forEach(([l,v])=>inp.append(h('label',{},l+' ',h('input',{type:'number',step:'any',min:'0',value:v}),' εκ.')))};
 typeSel.onchange=fillIn;fillIn();
 const warn=m=>{hint.textContent='⚠ '+m;setTimeout(()=>hint.textContent=HT,2800)};const HT=hint.textContent;
 const add=()=>{const t=typeSel.value,p=[...inp.querySelectorAll('input')].map(i=>parseFloat(String(i.value).replace(',','.')));
  if(p.some(v=>!(v>0)))return warn('Βάλε θετικούς αριθμούς σε όλα τα πεδία.');if(p.some(v=>v>40))return warn('Μέχρι 40 εκ. για κάθε διάσταση.');
  if((t==='prism'||t==='pyr')&&(p[0]<3||p[0]>20||Math.round(p[0])!==p[0]))return warn('Οι πλευρές της βάσης να είναι ακέραιος από 3 ως 20.');
  const ns={t,p};let ox=0;if(solids.length)ox=Math.max(...solids.map(s=>s.ox+ext(s)))+ext(ns)+1.5;
  solids.push({id:nid++,t,p,c:col,ox,oy:0});sel=solids.length-1;fitView();save();draw()};
 const sw=COLS.map(c=>h('button',{type:'button',class:'sw'+(c===col?' on':''),style:'background:'+c,title:'Χρώμα',onclick:e=>{col=c;sw.forEach(x=>x.classList.toggle('on',x===e.currentTarget));if(solids[sel]){solids[sel].c=c;save();draw()}}}));
 bar.append(typeSel,inp,...sw,h('button',{type:'button',onclick:add,title:'Προσθέτει το στερεό στον χώρο'},'✔ Προσθήκη'));
 const tg=(k,t)=>{const bt=h('button',{type:'button',class:opt[k]?'on':'',onclick:()=>{opt[k]=!opt[k];bt.classList.toggle('on',opt[k]);save();draw()}},t);return bt};
 const view=(t,yaw,pit)=>h('button',{type:'button',title:'Σταθερή θέση κάμερας',onclick:()=>{cam.yaw=yaw;cam.pit=pit;save();draw()}},t);
 const spinB=h('button',{type:'button',title:'Αυτόματη περιστροφή',onclick:()=>{spin=!spin;spinB.classList.toggle('on',spin);if(spin)tick()}},'🔄 Περιστροφή');
 const tick=()=>{if(!spin||!cv.isConnected)return;cam.yaw+=.012;draw();requestAnimationFrame(tick)};
 bar2.append(tg('axes','Άξονες'),tg('ticks','Αριθμοί'),tg('floor','Δάπεδο'),tg('names','Ονόματα κορυφών'),tg('hidden','Κρυφές ακμές'),h('span',{class:'sep',style:'width:2px;align-self:stretch;background:var(--dot)'}),view('Μπροστά',0,.0),view('Πάνω',0,1.5),view('Πλάγια',-.62,.5),spinB,
  h('button',{type:'button',onclick:()=>{fitView();save();draw()},title:'Χωράει όλα τα στερεά στην οθόνη'},'⌂ Προσαρμογή'),
  h('button',{type:'button',onclick:()=>{const a=document.createElement('a');a.download='geometria-3d.png';a.href=cv.toDataURL('image/png');a.click()}},'💾 Εικόνα'),
  h('button',{type:'button',onclick:()=>{if(solids.length&&!confirm('Να σβηστούν όλα τα στερεά;'))return;solids=[];sel=-1;save();draw()}},'🗑 Καθαρισμός'));
 wrap.append(bar,bar2,chips,info,hint,cv);b.append(wrap,measBox);
 /* ---- αλληλεπίδραση ---- */
 const ptrs=new Map();let last=null,pinch=0;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.offsetX,y:e.offsetY});if(ptrs.size===2){const [a,c]=[...ptrs.values()];pinch=Math.hypot(a.x-c.x,a.y-c.y)}last={x:e.offsetX,y:e.offsetY,pan:e.shiftKey||e.button===2||e.button===1};cv.style.cursor='grabbing'});
 cv.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.offsetX,y:e.offsetY});
  if(ptrs.size===2){const [a,c]=[...ptrs.values()],d=Math.hypot(a.x-c.x,a.y-c.y);if(pinch){cam.sc=Math.max(8,Math.min(120,cam.sc*d/pinch))}pinch=d;draw();return}
  if(!last)return;const dx=e.offsetX-last.x,dy=e.offsetY-last.y;last.x=e.offsetX;last.y=e.offsetY;
  if(last.pan){cam.px+=dx;cam.py+=dy}else{cam.yaw+=dx*.009;cam.pit=Math.max(-1.52,Math.min(1.52,cam.pit+dy*.009))}draw()});
 const up=e=>{ptrs.delete(e.pointerId);if(!ptrs.size){last=null;pinch=0;cv.style.cursor='grab';save()}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('contextmenu',e=>e.preventDefault());cv.style.cursor='grab';cv.style.touchAction='none';
 cv.addEventListener('wheel',e=>{e.preventDefault();cam.sc=Math.max(8,Math.min(120,cam.sc*(e.deltaY<0?1.1:.9)));save();draw()},{passive:false});
 const fit=()=>{const r=cv.getBoundingClientRect();dpr=window.devicePixelRatio||1;W=Math.max(300,r.width);H=Math.max(260,r.height);cv.width=W*dpr;cv.height=H*dpr;draw()};
 const ro=window.ResizeObserver?new ResizeObserver(fit):null;if(ro)ro.observe(cv);
 if(!solids.length){solids.push({id:nid++,t:'cube',p:[5],c:COLS[0],ox:0,oy:0});sel=0}
 setTimeout(()=>{fit();if(!S.cam){fitView();draw()}},30);
 return()=>{spin=false;if(ro)ro.disconnect()}}});

/* ===================== ΒΕΛΟΝΟΠΙΝΑΚΑΣ ===================== */
tool({id:'belonopinakas',g:0,icon:'📍',bg:'#fde68a',img:"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#fef3c7'/><rect x='6' y='6' width='52' height='52' rx='7' fill='#d6a35c' stroke='#1a1446' stroke-width='3'/><path d='M18 18L44 18L44 38L26 46Z' fill='#f43f5e55' stroke='#e11d48' stroke-width='4' stroke-linejoin='round'/><g fill='#fff7ed' stroke='#1a1446' stroke-width='1.6'><circle cx='18' cy='18' r='3'/><circle cx='31' cy='18' r='3'/><circle cx='44' cy='18' r='3'/><circle cx='18' cy='32' r='3'/><circle cx='31' cy='32' r='3'/><circle cx='44' cy='32' r='3'/><circle cx='18' cy='46' r='3'/><circle cx='26' cy='46' r='3'/><circle cx='44' cy='46' r='3'/></g></svg>"),title:'Βελονοπίνακας',desc:'Ψηφιακός βελονοπίνακας με λάστιχα: φτιάξε σχήματα πάνω στις καρφίτσες και μέτρησε εμβαδόν και περίμετρο.',run(b){
 const wrap=h('div',{class:'geo-wrap'}),bar=h('div',{class:'geo-bar'}),bar2=h('div',{class:'geo-bar'}),cv=h('canvas',{class:'geo-cv'}),hint=h('div',{class:'geo-hint'}),info=h('div',{class:'g3-info',style:'flex-direction:column;gap:3px'});
 const cx=cv.getContext('2d');let W=800,H=500,dpr=1;
 const COLS=['#e11d48','#2563eb','#16a34a','#f97316','#9333ea','#0891b2','#facc15'];
 const shade=(hex,k)=>{const n=parseInt(hex.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return 'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')'};
 let S=store.get('geoboard',null)||{};
 let kind=S.kind||'sq',N=S.N||11,bands=S.bands||[],col=COLS[0],mode='draw',cur=null,hover=-1,drag=null,wdrag=null,hl=null,showNum=!!S.showNum,showM=S.showM!==false,undo=[];
 const save=()=>store.set('geoboard',{kind,N,bands,showNum,showM});
 const snap=()=>JSON.stringify(bands),push=()=>{undo.push(snap());if(undo.length>60)undo.shift()};
 /* πείροι: συντεταγμένες σε μονάδες (απόσταση δύο γειτονικών πείρων = 1) */
 let pegs=[];
 const mk=()=>{pegs=[];pegMap=new Map();
  if(kind==='sq')for(let j=0;j<N;j++)for(let i=0;i<N;i++)pegs.push({x:i,y:j,i,j});
  else if(kind==='iso'){const rows=Math.round(N*1.1);for(let j=0;j<rows;j++)for(let i=0;i<N;i++)pegs.push({x:i+(j%2?.5:0),y:j*Math.sqrt(3)/2,i,j})}
  else{const n=12,R=5;pegs.push({x:0,y:0,i:0,j:0});for(let k=0;k<n;k++){const t=-Math.PI/2+2*Math.PI*k/n;pegs.push({x:R*Math.cos(t),y:R*Math.sin(t),i:k+1,j:0})}for(let k=0;k<n;k++){const t=-Math.PI/2+2*Math.PI*k/n;pegs.push({x:R/2*Math.cos(t),y:R/2*Math.sin(t),i:k+13,j:0})}}pegs.forEach((p,i)=>pegMap.set(pk(p.x,p.y),i))};
 let pegMap=new Map();const pk=(x,y)=>Math.round(x*1000)+','+Math.round(y*1000);
 let sc=30,ox=20,oy=20;
 const layout=()=>{const xs=pegs.map(p=>p.x),ys=pegs.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),pad=34;
  sc=Math.min((W-2*pad)/Math.max(.001,x1-x0),(H-2*pad)/Math.max(.001,y1-y0));ox=W/2-(x0+x1)/2*sc;oy=H/2-(y0+y1)/2*sc};
 const P=i=>({x:ox+pegs[i].x*sc,y:oy+pegs[i].y*sc});
 const near=(sx,sy,r=sc*.5)=>{let bi=-1,bd=r;pegs.forEach((p,i)=>{const q=P(i),d=Math.hypot(q.x-sx,q.y-sy);if(d<bd){bd=d;bi=i}});return bi};
 const poly=pts=>pts.map(i=>pegs[i]);
 const shoelace=q=>{let a=0;q.forEach((p,i)=>{const n=q[(i+1)%q.length];a+=p.x*n.y-n.x*p.y});return Math.abs(a)/2};
 const perim=(q,closed)=>{let s=0;for(let i=0;i<q.length-(closed?0:1);i++){const a=q[i],c=q[(i+1)%q.length];s+=Math.hypot(a.x-c.x,a.y-c.y)}return s};
 const segX=(a,c,d,e)=>{const o=(p,q,r)=>Math.sign((q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x));return o(a,c,d)*o(a,c,e)<0&&o(d,e,a)*o(d,e,c)<0};
 const selfX=q=>{const n=q.length;for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;if(segX(q[i],q[(i+1)%n],q[j],q[(j+1)%n]))return true}return false};
 const gcd=(a,c)=>c?gcd(c,a%c):a;
 const inside=(p,q)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++){if((q[i].y>p.y)!==(q[j].y>p.y)&&p.x<(q[j].x-q[i].x)*(p.y-q[i].y)/(q[j].y-q[i].y)+q[i].x)r=!r}return r};
 const onSeg=(p,a,c)=>Math.abs((c.x-a.x)*(p.y-a.y)-(c.y-a.y)*(p.x-a.x))<1e-6&&p.x>=Math.min(a.x,c.x)-1e-6&&p.x<=Math.max(a.x,c.x)+1e-6&&p.y>=Math.min(a.y,c.y)-1e-6&&p.y<=Math.max(a.y,c.y)+1e-6;
 const stat=bd=>{const q=poly(bd.pts);if(!bd.closed||q.length<3)return{per:perim(q,false),open:true};
  const out={per:perim(q,true),area:shoelace(q),cross:selfX(q)};
  if(kind==='sq'&&!out.cross){let B=0;q.forEach((p,i)=>{const n=q[(i+1)%q.length];B+=gcd(Math.abs(n.x-p.x),Math.abs(n.y-p.y))});let I=0;pegs.forEach(p=>{if(inside(p,q)&&!q.some((a,i)=>onSeg(p,a,q[(i+1)%q.length])))I++});out.B=B;out.I=I}
  return out};
 const draw=()=>{cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  const xs=pegs.map(p=>P(pegs.indexOf(p)));const mx=Math.min(...xs.map(p=>p.x)),Mx=Math.max(...xs.map(p=>p.x)),my=Math.min(...xs.map(p=>p.y)),My=Math.max(...xs.map(p=>p.y)),pd=sc*.6;
  cx.fillStyle='#d6a35c';cx.strokeStyle='#1a1446';cx.lineWidth=4;
  if(kind==='circ'){cx.beginPath();cx.arc((mx+Mx)/2,(my+My)/2,(Mx-mx)/2+pd,0,6.3);cx.fill();cx.stroke()}else{cx.beginPath();cx.roundRect(mx-pd,my-pd,Mx-mx+2*pd,My-my+2*pd,16);cx.fill();cx.stroke()}
  /* ίνες ξύλου */
  cx.save();if(kind==='circ'){cx.beginPath();cx.arc((mx+Mx)/2,(my+My)/2,(Mx-mx)/2+pd-3,0,6.3);cx.clip()}
  cx.strokeStyle='#b9854388';cx.lineWidth=1;for(let y=my-pd+10;y<My+pd;y+=14){cx.beginPath();cx.moveTo(mx-pd+6,y);cx.lineTo(Mx+pd-6,y+3);cx.stroke()}
  cx.restore();
  const drawBand=(pts,closed,c,live,glow)=>{if(!pts.length)return;const q=pts.map(P),lw=Math.max(5,sc*.17);const path=()=>{cx.beginPath();q.forEach((p,i)=>i?cx.lineTo(p.x,p.y):cx.moveTo(p.x,p.y));if(closed)cx.closePath()};
   cx.lineJoin='round';cx.lineCap='round';
   if(closed&&q.length>2){path();cx.globalAlpha=.16;cx.fillStyle=c;cx.fill();cx.globalAlpha=1}
   cx.save();cx.shadowColor='rgba(40,20,0,.45)';cx.shadowBlur=lw*.9;cx.shadowOffsetX=lw*.35;cx.shadowOffsetY=lw*.55;path();cx.lineWidth=lw;cx.strokeStyle=shade(c,.62);cx.stroke();cx.restore();
   if(glow){path();cx.lineWidth=lw+8;cx.strokeStyle='rgba(255,255,255,.75)';cx.stroke()}
   path();cx.lineWidth=lw;cx.strokeStyle=shade(c,.62);cx.stroke();
   path();cx.lineWidth=lw*.72;cx.strokeStyle=c;cx.stroke();
   cx.save();cx.translate(-lw*.12,-lw*.14);path();cx.lineWidth=Math.max(1.5,lw*.2);cx.strokeStyle='rgba(255,255,255,.55)';cx.stroke();cx.restore()};
  bands.forEach(bd=>drawBand(bd.pts,bd.closed,bd.c,false,bd===hl));
  if(cur){drawBand(cur.pts,false,cur.c);const l=P(cur.pts[cur.pts.length-1]);if(cur.m){cx.setLineDash([6,5]);cx.lineWidth=3;cx.strokeStyle=cur.c;cx.beginPath();cx.moveTo(l.x,l.y);cx.lineTo(cur.m.x,cur.m.y);cx.stroke();cx.setLineDash([])}}
  /* πείροι */
  const used=new Set();bands.concat(cur?[cur]:[]).forEach(bd=>bd.pts.forEach(i=>used.add(i)));
  pegs.forEach((p,i)=>{const q=P(i),r=Math.max(4,sc*.13);
   cx.beginPath();cx.arc(q.x+r*.25,q.y+r*.4,r,0,6.3);cx.fillStyle='rgba(60,30,0,.35)';cx.fill();
   const gr=cx.createRadialGradient(q.x-r*.35,q.y-r*.35,r*.1,q.x,q.y,r);gr.addColorStop(0,i===hover?'#fffbe0':'#ffffff');gr.addColorStop(1,i===hover?'#facc15':used.has(i)?'#d4d4d8':'#c9b79a');
   cx.beginPath();cx.arc(q.x,q.y,r,0,6.3);cx.fillStyle=gr;cx.fill();cx.lineWidth=1.8;cx.strokeStyle='#1a1446';cx.stroke();
   if(i===hover||used.has(i)){cx.beginPath();cx.arc(q.x,q.y,r*.35,0,6.3);cx.fillStyle='#1a1446';cx.fill()}
   if(showNum&&kind==='sq'&&sc>22){cx.fillStyle='#1a1446';cx.font='700 10px system-ui';cx.textAlign='center';cx.fillText('('+p.i+','+(N-1-p.j)+')',q.x,q.y+r+11)}});
  info.textContent='';
  if(showM){if(!bands.length)info.append('Δεν υπάρχει λάστιχο ακόμη.');bands.forEach((bd,i)=>{const s=stat(bd),r=h('div',{style:'display:flex;gap:8px;align-items:center;flex-wrap:wrap'},h('span',{style:'width:14px;height:14px;border-radius:50%;background:'+bd.c+';border:2px solid #1a1446;flex:none'}),h('b',{},'Λάστιχο '+(i+1)+': '));
   if(s.open)r.append('ανοιχτή γραμμή, μήκος '+fmt(s.per)+' μονάδες');else{r.append('Εμβαδόν ',h('b',{},fmt(s.area)),' τ.μ. · Περίμετρος ',h('b',{},fmt(s.per)),' μονάδες');if(s.cross)r.append(' · (το σχήμα τέμνει τον εαυτό του, το εμβαδόν είναι προσεγγιστικό)');if(s.B!=null)r.append(' · Pick: ',fmt(s.I)+' εσωτερικοί + '+s.B+'/2 − 1 = '+fmt(s.I+s.B/2-1))}
   r.append(h('button',{type:'button',style:'border:0;background:transparent;cursor:pointer;font-size:14px',title:'Σβήσιμο λάστιχου',onclick:()=>{push();bands.splice(i,1);save();draw()}},'✕'));info.append(r)})}
 };
 const fit=()=>{let r=cv.getBoundingClientRect();if(r.width<700&&pegs.length){const xs=pegs.map(p=>p.x),ys=pegs.map(p=>p.y),rw=Math.max(...xs)-Math.min(...xs)+1.6,rh=Math.max(...ys)-Math.min(...ys)+1.6,hh=Math.round(Math.max(260,Math.min(innerHeight*.7,r.width*rh/rw)));if(cv.style.height!==hh+'px'){cv.style.height=hh+'px';cv.style.flex='none';r=cv.getBoundingClientRect()}}else if(cv.style.height){cv.style.height='';cv.style.flex='';r=cv.getBoundingClientRect()}dpr=window.devicePixelRatio||1;W=Math.max(300,r.width);H=Math.max(260,r.height);cv.width=W*dpr;cv.height=H*dpr;layout();draw()};
 const HINTS={draw:'Πάτα καρφίτσες για να τεντώσεις λάστιχο. Για να κλείσει, πάτα ξανά την πρώτη καρφίτσα (ή «Κλείσιμο»). Esc = ακύρωση.',move:'Σύρε μια γωνία για να αλλάξεις το σχήμα, ή σύρε το ίδιο το λάστιχο για να το μετακινήσεις ολόκληρο.',del:'Πάτα πάνω σε λάστιχο για να το σβήσεις.'};
 const setMode=m=>{mode=m;cur=null;for(const k in mb)mb[k].classList.toggle('on',k===m);hint.textContent=HINTS[m];cv.style.cursor=m==='move'?'grab':m==='del'?'not-allowed':'crosshair';draw()};
 const mb={};const mkB=(k,t)=>mb[k]=h('button',{type:'button',onclick:()=>setMode(k)},t);
 const finish=close=>{if(!cur)return;if(cur.pts.length>=2){push();bands.push({pts:cur.pts,closed:close&&cur.pts.length>=3,c:cur.c});save();const us=bands.map(x=>x.c),nx=COLS.find(c=>!us.includes(c));if(nx){col=nx;colB.forEach((x,k)=>x.classList.toggle('on',COLS[k]===nx))}}cur=null;draw()};
 const colB=COLS.map(c=>h('button',{type:'button',class:'sw'+(c===col?' on':''),style:'background:'+c,title:'Χρώμα λάστιχου',onclick:e=>{col=c;colB.forEach(x=>x.classList.toggle('on',x===e.currentTarget));if(cur)cur.c=c;draw()}}));
 const kindSel=h('select',{},h('option',{value:'sq'},'Τετράγωνος'),h('option',{value:'iso'},'Τριγωνικός (ισομετρικός)'),h('option',{value:'circ'},'Κυκλικός')),nSel=h('select',{},...[5,6,7,8,9,10,11,12,15].map(n=>h('option',{value:n},n+'×'+n+' καρφίτσες')));
 kindSel.value=kind;nSel.value=String(N);
 const rebuild=()=>{kind=kindSel.value;N=+nSel.value;nSel.style.display=kind==='circ'?'none':'';if(bands.length&&!confirm('Αν αλλάξεις πίνακα θα σβηστούν τα λάστιχα. Συνέχεια;')){kindSel.value=S.kind||kind;return}bands=[];cur=null;mk();save();fit()};
 kindSel.onchange=rebuild;nSel.onchange=rebuild;
 bar.append(mkB('draw','🪢 Λάστιχο'),mkB('move','✥ Μετακίνηση'),mkB('del','🗑 Σβήσιμο λάστιχου'),...colB,h('button',{type:'button',onclick:()=>finish(true),title:'Κλείνει το σχήμα που φτιάχνεις'},'⭕ Κλείσιμο'),h('button',{type:'button',onclick:()=>{if(!undo.length)return;bands=JSON.parse(undo.pop());cur=null;save();draw()}},'↶ Αναίρεση'));
 bar2.append(kindSel,nSel,h('button',{type:'button',class:showNum?'on':'',onclick:e=>{showNum=!showNum;e.currentTarget.classList.toggle('on',showNum);save();draw()},title:'Συντεταγμένες καρφίτσας (μόνο στον τετράγωνο)'},'Αριθμοί'),h('button',{type:'button',class:showM?'on':'',onclick:e=>{showM=!showM;e.currentTarget.classList.toggle('on',showM);save();draw()}},'Μετρήσεις'),
  h('button',{type:'button',onclick:()=>{if(bands.length&&!confirm('Να σβηστούν όλα τα λάστιχα;'))return;push();bands=[];cur=null;save();draw()}},'🗑 Καθαρισμός'),
  h('button',{type:'button',onclick:()=>{const a=document.createElement('a');a.download='belonopinakas.png';a.href=cv.toDataURL('image/png');a.click()}},'💾 Εικόνα'));
 wrap.append(bar,bar2,hint,cv,info);b.append(wrap);
 const pos=e=>[e.offsetX,e.offsetY];
 cv.addEventListener('pointermove',e=>{const[x,y]=pos(e);hover=near(x,y);if(cur)cur.m={x,y};if(drag){drag.m={x,y}}draw()});
 cv.addEventListener('pointerleave',()=>{hover=-1;if(cur)cur.m=null;draw()});
 const distSeg=(p,a,c)=>{const dx=c.x-a.x,dy=c.y-a.y,l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l));return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)};
 cv.addEventListener('pointerdown',e=>{const[x,y]=pos(e),i=near(x,y);cv.setPointerCapture(e.pointerId);
  if(mode==='draw'){if(i<0)return;
   if(!cur){cur={pts:[i],c:col,m:null}}
   else if(i===cur.pts[0]&&cur.pts.length>=3){finish(true);return}
   else if(i!==cur.pts[cur.pts.length-1])cur.pts.push(i);
   draw()}
  else if(mode==='move'){for(const bd of bands)for(let k=0;k<bd.pts.length;k++){const q=P(bd.pts[k]);if(Math.hypot(q.x-x,q.y-y)<Math.max(14,sc*.35)){push();drag={bd,k};cv.style.cursor='grabbing';return}}
   for(let k=bands.length-1;k>=0;k--){const bd=bands[k],q=bd.pts.map(P);let hit=false;const m=bd.closed?q.length:q.length-1;for(let s=0;s<m;s++)if(distSeg({x,y},q[s],q[(s+1)%q.length])<Math.max(9,sc*.22))hit=true;
    if(hit){let v=0,bdist=1e9;q.forEach((p,j)=>{const d=Math.hypot(p.x-x,p.y-y);if(d<bdist){bdist=d;v=j}});push();wdrag={bd,v,orig:bd.pts.slice(),ox:x-q[v].x,oy:y-q[v].y,moved:false};hl=bd;cv.style.cursor='grabbing';draw();return}}}
  else if(mode==='del'){for(let k=bands.length-1;k>=0;k--){const bd=bands[k],q=bd.pts.map(P);let hit=false;const m=bd.closed?q.length:q.length-1;for(let s=0;s<m;s++)if(distSeg({x,y},q[s],q[(s+1)%q.length])<Math.max(8,sc*.2))hit=true;if(bd.closed&&q.length>2&&inside({x,y},q))hit=true;if(hit){push();bands.splice(k,1);save();draw();return}}}});
 cv.addEventListener('pointerup',e=>{if(wdrag){if(!wdrag.moved)undo.pop();wdrag=null;hl=null;cv.style.cursor='grab';save();draw();return}if(drag){const[x,y]=pos(e),i=near(x,y,sc*.7);if(i>=0&&!drag.bd.pts.some((p,k)=>k!==drag.k&&p===i))drag.bd.pts[drag.k]=i;else undo.pop();drag=null;cv.style.cursor='grab';save();draw()}});
 /* ζωντανή μετακίνηση γωνίας */
 const oldDraw=draw;
 cv.addEventListener('pointermove',e=>{if(wdrag){const[x,y]=pos(e),t=near(x-wdrag.ox,y-wdrag.oy,sc*.9);if(t>=0){const a=pegs[wdrag.orig[wdrag.v]],c=pegs[t],dx=c.x-a.x,dy=c.y-a.y,np=[];for(const i of wdrag.orig){const j=pegMap.get(pk(pegs[i].x+dx,pegs[i].y+dy));if(j==null)break;np.push(j)}if(np.length===wdrag.orig.length){wdrag.bd.pts=np;wdrag.moved=true}}oldDraw();return}if(!drag)return;const[x,y]=pos(e),i=near(x,y,sc*.7);if(i>=0&&!drag.bd.pts.some((p,k)=>k!==drag.k&&p===i))drag.bd.pts[drag.k]=i;oldDraw()});
 cv.addEventListener('dblclick',()=>{if(mode==='draw'&&cur)finish(cur.pts.length>=3)});
 const onKey=e=>{if(!cv.isConnected)return;if(e.key==='Escape'){cur=null;draw()}else if(e.key==='Enter')finish(true)};document.addEventListener('keydown',onKey);
 cv.style.touchAction='none';
 mk();nSel.style.display=kind==='circ'?'none':'';
 const ro=window.ResizeObserver?new ResizeObserver(fit):null;if(ro)ro.observe(cv);
 setMode('draw');setTimeout(fit,30);
 return()=>{document.removeEventListener('keydown',onKey);if(ro)ro.disconnect()}}});
})();
