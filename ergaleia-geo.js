/* Δυναμική γεωμετρία: δικό μας εργαλείο (σημεία, ευθείες, κύκλοι, κάθετες, παράλληλες, τομές, μετρήσεις).
   Κάθε κατασκευή ορίζεται από τα αντικείμενα που τη δημιούργησαν, γι' αυτό μένει συνδεδεμένη όταν σέρνεις ένα σημείο. */
(function(){
const st=document.createElement('style');st.textContent=`
.geo-wrap{display:flex;flex-direction:column;gap:8px;height:calc(100vh - 118px);min-height:420px}
.emb .geo-wrap{height:calc(100vh - 36px)}
.emb .geo-bar{gap:4px}.emb .geo-bar button{padding:1px 7px;min-height:30px;font-size:12.5px;border-width:2px;border-radius:9px}.emb .geo-bar .sw{width:20px;height:20px;min-height:0}
.geo-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.geo-bar button,.geo-bar select{font:800 14px "Anek Greek",system-ui;background:var(--card);color:var(--tx);border:3px solid var(--line);border-radius:12px;padding:4px 10px;cursor:pointer;min-height:38px}
.geo-bar button.on{background:var(--sun);color:#1a1446;box-shadow:0 3px 0 var(--line)}
.geo-bar .sep{width:2px;align-self:stretch;background:var(--dot);margin:0 2px}
.geo-bar .sw{width:26px;height:26px;border-radius:50%;border:3px solid var(--line);padding:0;min-height:0}
.geo-bar .sw.on{outline:3px solid var(--grape);outline-offset:2px}
.geo-cv{flex:1;min-height:0;width:100%;border:4px solid var(--line);border-radius:16px;background:#fff;touch-action:none;display:block}
.geo-bar .chip{font:800 13px system-ui;background:#fff;border:2px dashed var(--line);border-radius:10px;padding:3px 8px;color:var(--mu)}
.geo-shp{background:var(--card);border:3px solid var(--line);border-radius:14px;padding:8px 10px}
.geo-shp label{font:800 14px system-ui;display:flex;align-items:center;gap:4px}
.geo-shp input[type=number]{width:74px;font:800 15px system-ui;border:3px solid var(--line);border-radius:10px;padding:4px 6px;min-height:34px;background:#fff;color:var(--tx)}
.geo-shp input[type=checkbox]{width:20px;height:20px}
.geo-shin{display:contents}
.geo-hint{font-size:15px;font-weight:700;color:var(--mu);min-height:22px}
@media print{.geo-bar,.geo-hint{display:none!important}}
`;document.head.appendChild(st);

tool({id:'gewmetria',g:0,icon:'📐',bg:'#a5f3fc',img:"data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20viewBox='0%200%2064%2064'%3E%3Crect%20width='64'%20height='64'%20fill='%23cffafe'/%3E%3Cg%20stroke='%231a1446'%20stroke-width='2.6'%20stroke-linejoin='round'%20stroke-linecap='round'%3E%3Cpath%20d='M10%2050L26%2012L54%2050z'%20fill='%23fde68a'/%3E%3Cpath%20d='M44%2024a24%2024%200%200%201%208%2014'%20fill='none'%20stroke-dasharray='3%203'/%3E%3Cpath%20d='M26%2012L33%2050'%20fill='none'%20stroke-dasharray='4%203'/%3E%3Cpath%20d='M30.5%2044.5h3.5V48'%20fill='none'%20stroke-width='1.8'/%3E%3C/g%3E%3Cg%20stroke='%231a1446'%20stroke-width='2'%3E%3Ccircle%20cx='10'%20cy='50'%20r='4.2'%20fill='%23e11d48'/%3E%3Ccircle%20cx='26'%20cy='12'%20r='4.2'%20fill='%232563eb'/%3E%3Ccircle%20cx='54'%20cy='50'%20r='4.2'%20fill='%2316a34a'/%3E%3Ccircle%20cx='33'%20cy='50'%20r='3'%20fill='%23f97316'/%3E%3C/g%3E%3C/svg%3E",title:'Γεωμετρία (δυναμική)',desc:'Σημεία, ευθείες, κύκλοι, κάθετες και μετρήσεις που μένουν συνδεδεμένα όταν σέρνεις.',run(b){
 const U=37.8,COLS=['#1a1446','#e11d48','#2563eb','#16a34a','#f97316','#9333ea'];
 let O=[],nid=1,G={},col=COLS[0],tool='move',pick=[],view={x:60,y:60,s:1},grid=true,snap=true,showLbl=true,undo=[],redo=[],drag=null,hover=null,cursor=null;
 let inst={ruler:{on:0,x:2,y:9,a:0},prot:{on:0,x:12,y:9,a:0},comp:{on:0,x:10,y:6,r:3,a:0}};
 const RL=15,RW=2.6,RH=[14,1.8],PR=5.5,PH=[3,-.9];
 const wrap=h('div',{class:'geo-wrap'}),bar=h('div',{class:'geo-bar'}),bar2=h('div',{class:'geo-bar'}),cv=h('canvas',{class:'geo-cv'}),hint=h('div',{class:'geo-hint'});
 const cx=cv.getContext('2d');let W=800,H=500,dpr=1;
 /* ── αποθήκευση / ιστορικό ── */
 const snap0=()=>JSON.stringify({O,nid});
 const persist=()=>store.set('geo',{O,nid,view,inst});
 const push=()=>{undo.push(snap0());if(undo.length>80)undo.shift();redo=[]};
 const load=s=>{const d=JSON.parse(s);O=d.O;nid=d.nid;pick=[];evalAll();draw()};
 /* ── υπολογισμός ── */
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const okU=(f,u)=>f.kind==='line'||(f.kind==='ray'&&u>=-1e-9)||(f.kind==='seg'&&u>=-1e-9&&u<=1+1e-9);
 const ptAt=(f,u)=>({k:'pt',x:f.px+f.dx*u,y:f.py+f.dy*u});
 function inter(f,g){const out=[];if(!f||!g)return out;
  if(f.k==='ln'&&g.k==='ln'){const det=f.dx*g.dy-f.dy*g.dx;if(Math.abs(det)<1e-9)return out;const t=((g.px-f.px)*g.dy-(g.py-f.py)*g.dx)/det,s=((g.px-f.px)*f.dy-(g.py-f.py)*f.dx)/det;if(okU(f,t)&&okU(g,s))out.push(ptAt(f,t));return out}
  if(f.k==='circ'&&g.k==='ln')[f,g]=[g,f];
  if(f.k==='ln'&&g.k==='circ'){const a=f.dx*f.dx+f.dy*f.dy,px=f.px-g.x,py=f.py-g.y,bb=2*(f.dx*px+f.dy*py),cc=px*px+py*py-g.r*g.r,d=bb*bb-4*a*cc;if(d<0||a<1e-12)return out;const sq=Math.sqrt(d);[(-bb-sq)/(2*a),(-bb+sq)/(2*a)].forEach(u=>{if(okU(f,u))out.push(ptAt(f,u))});return out}
  if(f.k==='circ'&&g.k==='circ'){const d=Math.hypot(g.x-f.x,g.y-f.y);if(d<1e-9||d>f.r+g.r||d<Math.abs(f.r-g.r))return out;const a=(f.r*f.r-g.r*g.r+d*d)/(2*d),hh=Math.sqrt(Math.max(0,f.r*f.r-a*a)),mx=f.x+a*(g.x-f.x)/d,my=f.y+a*(g.y-f.y)/d;out.push({k:'pt',x:mx+hh*(g.y-f.y)/d,y:my-hh*(g.x-f.x)/d},{k:'pt',x:mx-hh*(g.y-f.y)/d,y:my+hh*(g.x-f.x)/d});return out}
  return out}
 function calc(o){const g=i=>G[i];switch(o.t){
  case 'pt':return{k:'pt',x:o.x,y:o.y};
  case 'mid':{const a=g(o.a),c=g(o.b);return a&&c?{k:'pt',x:(a.x+c.x)/2,y:(a.y+c.y)/2}:null}
  case 'on':{const f=g(o.o);if(!f)return null;if(f.k==='circ')return{k:'pt',x:f.x+f.r*Math.cos(o.u),y:f.y+f.r*Math.sin(o.u)};return ptAt(f,o.u)}
  case 'int':{const r=inter(g(o.a),g(o.b));return r[o.n]||null}
  case 'line':case 'seg':case 'ray':{const a=g(o.a),c=g(o.b);if(!a||!c||dist(a,c)<1e-9)return null;return{k:'ln',kind:o.t,px:a.x,py:a.y,dx:c.x-a.x,dy:c.y-a.y}}
  case 'perp':{const p=g(o.p),l=g(o.l);return p&&l?{k:'ln',kind:'line',px:p.x,py:p.y,dx:-l.dy,dy:l.dx}:null}
  case 'par':{const p=g(o.p),l=g(o.l);return p&&l?{k:'ln',kind:'line',px:p.x,py:p.y,dx:l.dx,dy:l.dy}:null}
  case 'bis':{const a=g(o.a),c=g(o.b);if(!a||!c||dist(a,c)<1e-9)return null;return{k:'ln',kind:'line',px:(a.x+c.x)/2,py:(a.y+c.y)/2,dx:-(c.y-a.y),dy:c.x-a.x}}
  case 'circ':{const c=g(o.c),p=g(o.p);return c&&p?{k:'circ',x:c.x,y:c.y,r:dist(c,p)}:null}
  case 'circr':{const c=g(o.c);return c?{k:'circ',x:c.x,y:c.y,r:o.r}:null}
  case 'poly':return o.p.every(i=>g(i))?{k:'poly'}:null;
  case 'ang':{const a=g(o.a),c=g(o.b),d=g(o.c);return a&&c&&d?{k:'ang'}:null}
  case 'dist':{const a=g(o.a),c=g(o.b);return a&&c?{k:'dist'}:null}}return null}
 function evalAll(){G={};for(const o of O){try{G[o.id]=calc(o)}catch(e){G[o.id]=null}}}
 const lbl=()=>{const n=O.filter(o=>['pt','mid','on','int'].includes(o.t)).length;let s='';let i=n;do{s=String.fromCharCode(65+i%26)+s;i=Math.floor(i/26)-1}while(i>=0);return s};
 const add=o=>{o.id=nid++;o.c=o.c||col;if(['pt','mid','on','int'].includes(o.t))o.l=lbl();O.push(o);G[o.id]=calc(o);return o.id};
 /* ── συντεταγμένες ── */
 const w2s=(x,y)=>[x*U*view.s+view.x,y*U*view.s+view.y],s2w=(x,y)=>[(x-view.x)/(U*view.s),(y-view.y)/(U*view.s)];
 const evp=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*(W/r.width),(e.clientY-r.top)*(H/r.height)]};
 /* ── επιλογή αντικειμένου ── */
 function distTo(o,sx,sy){const f=G[o.id];if(!f)return 1e9;const[wx,wy]=s2w(sx,sy),k=U*view.s;
  if(f.k==='pt'){const[px,py]=w2s(f.x,f.y);return Math.hypot(px-sx,py-sy)}
  if(f.k==='ln'){const a=f.dx*f.dx+f.dy*f.dy;let u=((wx-f.px)*f.dx+(wy-f.py)*f.dy)/a;if(f.kind==='ray')u=Math.max(0,u);if(f.kind==='seg')u=Math.max(0,Math.min(1,u));return Math.hypot(f.px+f.dx*u-wx,f.py+f.dy*u-wy)*k}
  if(f.k==='circ')return Math.abs(Math.hypot(wx-f.x,wy-f.y)-f.r)*k;
  if(f.k==='poly'){let m=1e9;o.p.forEach((id,i)=>{const a=G[id],c=G[o.p[(i+1)%o.p.length]],dx=c.x-a.x,dy=c.y-a.y,uu=Math.max(0,Math.min(1,((wx-a.x)*dx+(wy-a.y)*dy)/(dx*dx+dy*dy||1)));m=Math.min(m,Math.hypot(a.x+dx*uu-wx,a.y+dy*uu-wy)*k)});return m}
  return 1e9}
 function hit(sx,sy,kinds){let best=null,bd=1e9;const R={pt:12,other:7};
  for(let i=O.length-1;i>=0;i--){const o=O[i],f=G[o.id];if(!f)continue;const isP=f.k==='pt';if(kinds==='pt'&&!isP)continue;if(kinds==='obj'&&isP)continue;if(kinds==='ln'&&f.k!=='ln')continue;if(f.k==='ang'||f.k==='dist')continue;
   const d=distTo(o,sx,sy);if(d<(isP?R.pt:R.other)&&(d<bd-(isP?4:0))){bd=d;best=o}}
  return best}
 function isFree(o){return o.t==='pt'||o.t==='on'}
 /* ── όργανα ── */
 const loc=(I,wx,wy)=>{const dx=wx-I.x,dy=wy-I.y,c=Math.cos(-I.a),s=Math.sin(-I.a);return[dx*c-dy*s,dx*s+dy*c]};
 const hingeOf=c=>{const ux=Math.cos(c.a),uy=Math.sin(c.a),hh=c.r<12?Math.sqrt(36-c.r*c.r/4):0;let vx=uy,vy=-ux;if(vy>0){vx=-vx;vy=-vy}return[c.x+ux*c.r/2+vx*hh,c.y+uy*c.r/2+vy*hh]};
 function instHit(sx,sy){const[wx,wy]=s2w(sx,sy),px=13/(U*view.s);
  const c=inst.comp;if(c.on){if(Math.hypot(wx-c.x-c.r*Math.cos(c.a),wy-c.y-c.r*Math.sin(c.a))<px)return{n:'comp',m:'r'};const hh=hingeOf(c);if(Math.hypot(wx-c.x,wy-c.y)<px||Math.hypot(wx-hh[0],wy-hh[1])<px*1.4)return{n:'comp',m:'move'}}
  const p=inst.prot;if(p.on){const[lx,ly]=loc(p,wx,wy);if(Math.hypot(lx-PH[0],ly-PH[1])<.55)return{n:'prot',m:'rot'};if((ly<=.5&&ly>=-PR&&Math.hypot(lx,ly)<=PR+.3)||(Math.abs(lx)<=PR+.3&&ly>=0&&ly<=.5))return{n:'prot',m:'move'}}
  const r=inst.ruler;if(r.on){const[lx,ly]=loc(r,wx,wy);if(Math.hypot(lx-RH[0],ly-RH[1])<.55)return{n:'ruler',m:'rot'};if(lx>=0&&lx<=RL&&ly>=0&&ly<=RW)return{n:'ruler',m:'move'}}
  return null}
 function startInst(ih,sx,sy){const I=inst[ih.n],[wx,wy]=s2w(sx,sy);drag={inst:ih.n,m:ih.m,ox:I.x-wx,oy:I.y-wy,moved:true};cv.style.cursor='grabbing'}
 function moveInst(sx,sy){const I=inst[drag.inst],[wx,wy]=s2w(sx,sy);
  if(drag.m==='move'){I.x=wx+drag.ox;I.y=wy+drag.oy}
  else if(drag.m==='rot'){const pv=drag.inst==='ruler'?[RL/2,RW/2]:[0,0],hd=drag.inst==='ruler'?RH:PH,c0=Math.cos(I.a),s0=Math.sin(I.a),px=I.x+pv[0]*c0-pv[1]*s0,py=I.y+pv[0]*s0+pv[1]*c0;let a=Math.atan2(wy-py,wx-px)-Math.atan2(hd[1]-pv[1],hd[0]-pv[0]);if(snap){const st=Math.PI/12,n=Math.round(a/st)*st;if(Math.abs(a-n)<Math.PI/60)a=n}I.a=a;const c1=Math.cos(a),s1=Math.sin(a);I.x=px-(pv[0]*c1-pv[1]*s1);I.y=py-(pv[0]*s1+pv[1]*c1)}
  else{const dx=wx-I.x,dy=wy-I.y;let r=Math.hypot(dx,dy);if(snap)r=Math.round(r*10)/10;I.r=Math.max(.3,Math.min(11.5,r));I.a=Math.atan2(dy,dx)}
  draw()}
 function drawInst(){const k=U*view.s,T=I=>{const[x,y]=w2s(I.x,I.y);cx.save();cx.translate(x,y);cx.rotate(I.a)};
  const knob=(x,y)=>{cx.beginPath();cx.arc(x*k,y*k,.45*k,0,7);cx.fillStyle='#9333ea';cx.fill();cx.lineWidth=2.5;cx.strokeStyle='#1a1446';cx.stroke();cx.fillStyle='#fff';cx.font='800 '+Math.round(.6*k)+'px system-ui';cx.textAlign='center';cx.fillText('↻',x*k,y*k+.21*k)};
  const r=inst.ruler;if(r.on){T(r);cx.fillStyle='rgba(255,226,120,.86)';cx.strokeStyle='#1a1446';cx.lineWidth=2.5;cx.beginPath();cx.rect(0,0,RL*k,RW*k);cx.fill();cx.stroke();
   cx.lineWidth=1.5;cx.fillStyle='#1a1446';cx.font='800 '+Math.max(9,Math.min(16,k*.4))+'px system-ui';cx.textAlign='center';const mm=k/10>=2.6;
   for(let i=0;i<=RL*10;i++){const m=i%10===0,h5=i%5===0;if(!m&&!h5&&!mm)continue;const len=m?.8:h5?.55:.35;cx.beginPath();cx.moveTo(i/10*k,0);cx.lineTo(i/10*k,len*k);cx.stroke();if(m&&i>0&&i<RL*10)cx.fillText(i/10,i/10*k,(len+.5)*k)}
   cx.textAlign='left';cx.fillText('0',.15*k,1.3*k);cx.fillText('εκ.',.15*k,2.1*k);knob(RH[0],RH[1]);cx.restore()}
  const p=inst.prot;if(p.on){T(p);cx.fillStyle='rgba(125,211,252,.55)';cx.strokeStyle='#1a1446';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(-PR*k,0);cx.arc(0,0,PR*k,Math.PI,2*Math.PI);cx.closePath();cx.fill();cx.stroke();cx.beginPath();cx.rect((-PR-.3)*k,0,(2*PR+.6)*k,.5*k);cx.fill();cx.stroke();
   const fine=k*PR*Math.PI/180>=2.4,fs=Math.max(8,Math.min(14,k*.34));
   for(let d=0;d<=180;d++){const m=d%10===0,h5=d%5===0;if(!m&&!h5&&!fine)continue;const len=m?.6:h5?.45:.3,th=d*Math.PI/180,c=Math.cos(th),sn=-Math.sin(th);cx.strokeStyle='#1a1446';cx.lineWidth=m?2:1.2;cx.beginPath();cx.moveTo(c*PR*k,sn*PR*k);cx.lineTo(c*(PR-len)*k,sn*(PR-len)*k);cx.stroke();
    if(m){cx.textAlign='center';cx.fillStyle='#1a1446';cx.font='800 '+fs+'px system-ui';cx.save();cx.translate(c*(PR-1.05)*k,sn*(PR-1.05)*k);cx.rotate(Math.PI/2-th);cx.fillText(d,0,fs*.35);cx.restore();cx.fillStyle='#be123c';cx.font='700 '+(fs-1)+'px system-ui';cx.save();cx.translate(c*(PR-1.7)*k,sn*(PR-1.7)*k);cx.rotate(Math.PI/2-th);cx.fillText(180-d,0,fs*.35);cx.restore()}}
   cx.strokeStyle='#1a1446';cx.lineWidth=2;cx.beginPath();cx.moveTo(-.4*k,0);cx.lineTo(.4*k,0);cx.moveTo(0,-.4*k);cx.lineTo(0,.4*k);cx.stroke();knob(PH[0],PH[1]);cx.restore()}
  const c=inst.comp;if(c.on){const[px,py]=w2s(c.x,c.y),[qx,qy]=w2s(c.x+c.r*Math.cos(c.a),c.y+c.r*Math.sin(c.a)),hg=hingeOf(c),[hx,hy]=w2s(hg[0],hg[1]);
   cx.setLineDash([6,6]);cx.strokeStyle='rgba(26,20,70,.45)';cx.lineWidth=2;cx.beginPath();cx.arc(px,py,c.r*k,0,7);cx.stroke();cx.setLineDash([]);
   for(const[x,y,co]of[[px,py,'#94a3b8'],[qx,qy,'#f97316']]){cx.lineWidth=10;cx.strokeStyle='#1a1446';cx.beginPath();cx.moveTo(x,y);cx.lineTo(hx,hy);cx.stroke();cx.lineWidth=5;cx.strokeStyle=co;cx.stroke()}
   cx.fillStyle='#1a1446';cx.beginPath();cx.arc(px,py,6,0,7);cx.fill();cx.fillStyle='#e11d48';cx.beginPath();cx.arc(qx,qy,6,0,7);cx.fill();cx.beginPath();cx.arc(hx,hy,11,0,7);cx.fillStyle='#ffd23f';cx.fill();cx.lineWidth=3;cx.strokeStyle='#1a1446';cx.stroke();
   const tx='r = '+c.r.toFixed(1).replace('.',',')+' εκ.';cx.font='800 16px system-ui';cx.textAlign='left';cx.lineWidth=5;cx.strokeStyle='#fff';cx.strokeText(tx,qx+12,qy-12);cx.fillStyle='#1a1446';cx.fillText(tx,qx+12,qy-12)}}
 /* ── στερεά σχήματα (μετακίνηση / περιστροφή χωρίς παραμόρφωση) ── */
 const grp=o=>o.t==='poly'?o.p:[o.c,o.p],pOf=id=>O.find(z=>z.id===id);
 const rigLocked=o=>grp(o).some(id=>{const q=pOf(id);return !q||q.t!=='pt'||q.lk});
 const inPoly=(o,wx,wy)=>{const P=o.p.map(id=>G[id]);let ins=false;for(let a=0,b=P.length-1;a<P.length;b=a++){if((P[a].y>wy)!==(P[b].y>wy)&&wx<(P[b].x-P[a].x)*(wy-P[a].y)/(P[b].y-P[a].y)+P[a].x)ins=!ins}return ins};
 function rigHandle(o){const P=o.p.map(id=>G[id]),n=P.length,cxw=P.reduce((t,q)=>t+q.x,0)/n,cyw=P.reduce((t,q)=>t+q.y,0)/n,mx=(P[0].x+P[1].x)/2,my=(P[0].y+P[1].y)/2;let dx=mx-cxw,dy=my-cyw;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;if(L<1e-6){dx=0;dy=-1}return{m:[mx,my],h:[mx+dx*.9,my+dy*.9]}}
 const rigList=()=>O.filter(o=>o.rig&&(o.t==='poly'||o.t==='circ')&&G[o.id]);
 const rotList=()=>O.filter(o=>o.t==='poly'&&G[o.id]&&!rigLocked(o));
 function rigHit(sx,sy){const[wx,wy]=s2w(sx,sy),rs=rigList().filter(o=>!rigLocked(o));
  for(const o of rotList())if(o.t==='poly'){const hd=rigHandle(o).h,[hx,hy]=w2s(hd[0],hd[1]);if(Math.hypot(hx-sx,hy-sy)<16)return{o,m:'rot'}}
  const pt=hit(sx,sy,'pt');if(pt){const o=rs.find(o=>grp(o).includes(pt.id));return o?{o,m:'move'}:null}
  for(let i=rs.length-1;i>=0;i--){const o=rs[i],f=G[o.id];if(o.t==='poly'?inPoly(o,wx,wy):Math.hypot(wx-f.x,wy-f.y)<=f.r+6/(U*view.s))return{o,m:'move'}}
  return null}
 function startRig(rg,sx,sy){const ids=grp(rg.o),orig=ids.map(id=>{const q=pOf(id);return[q.x,q.y]}),[wx,wy]=s2w(sx,sy);push();drag={rig:rg.o,m:rg.m,ids,orig,w0:[wx,wy],cen:[orig.reduce((t,p)=>t+p[0],0)/orig.length,orig.reduce((t,p)=>t+p[1],0)/orig.length],moved:false};cv.style.cursor='grabbing'}
 function moveRig(sx,sy){const[wx,wy]=s2w(sx,sy),d=drag;d.moved=true;
  if(d.m==='move'){let dx=wx-d.w0[0],dy=wy-d.w0[1];if(snap){dx=Math.round((d.orig[0][0]+dx)*2)/2-d.orig[0][0];dy=Math.round((d.orig[0][1]+dy)*2)/2-d.orig[0][1]}d.ids.forEach((id,i)=>{const q=pOf(id);q.x=d.orig[i][0]+dx;q.y=d.orig[i][1]+dy})}
  else{let a=Math.atan2(wy-d.cen[1],wx-d.cen[0])-Math.atan2(d.w0[1]-d.cen[1],d.w0[0]-d.cen[0]);if(snap){const st=Math.PI/12,n=Math.round(a/st)*st;if(Math.abs(a-n)<Math.PI/60)a=n}const c=Math.cos(a),s=Math.sin(a);d.ids.forEach((id,i)=>{const q=pOf(id),ux=d.orig[i][0]-d.cen[0],uy=d.orig[i][1]-d.cen[1];q.x=d.cen[0]+ux*c-uy*s;q.y=d.cen[1]+ux*s+uy*c})}
  evalAll();draw()}
 function drawRig(){if(tool!=='move')return;for(const o of rotList()){const r=rigHandle(o),[mx,my]=w2s(r.m[0],r.m[1]),[hx,hy]=w2s(r.h[0],r.h[1]);cx.strokeStyle='#1a1446';cx.lineWidth=2;cx.beginPath();cx.moveTo(mx,my);cx.lineTo(hx,hy);cx.stroke();cx.beginPath();cx.arc(hx,hy,12,0,7);cx.fillStyle='#9333ea';cx.fill();cx.lineWidth=2.5;cx.stroke();cx.fillStyle='#fff';cx.font='800 17px system-ui';cx.textAlign='center';cx.fillText('↻',hx,hy+6)}}
 /* ── σχεδίαση ── */
 function draw(){dpr=Math.min(window.devicePixelRatio||1,2);const r=cv.getBoundingClientRect();W=Math.max(300,Math.round(r.width));H=Math.max(240,Math.round(r.height));if(cv.width!==W*dpr||cv.height!==H*dpr){cv.width=W*dpr;cv.height=H*dpr}
  cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);cx.fillStyle='#fff';cx.fillRect(0,0,W,H);
  const k=U*view.s;
  if(grid){cx.lineWidth=1;const x0=Math.floor(-view.x/k)-1,x1=Math.ceil((W-view.x)/k)+1,y0=Math.floor(-view.y/k)-1,y1=Math.ceil((H-view.y)/k)+1;for(let x=x0;x<=x1;x++){cx.strokeStyle=x===0?'#94a3b8':'#e2e8f0';cx.beginPath();cx.moveTo(x*k+view.x,0);cx.lineTo(x*k+view.x,H);cx.stroke()}for(let y=y0;y<=y1;y++){cx.strokeStyle=y===0?'#94a3b8':'#e2e8f0';cx.beginPath();cx.moveTo(0,y*k+view.y);cx.lineTo(W,y*k+view.y);cx.stroke()}}
  cx.lineJoin='round';cx.lineCap='round';
  for(const o of O){const f=G[o.id];if(f&&f.k==='poly'){cx.beginPath();o.p.forEach((id,i)=>{const[x,y]=w2s(G[id].x,G[id].y);i?cx.lineTo(x,y):cx.moveTo(x,y)});cx.closePath();cx.fillStyle=o.c+'26';cx.fill();cx.strokeStyle=o.c;cx.lineWidth=3;cx.stroke()}}
  for(const o of O){const f=G[o.id];if(!f)continue;const hl=hover===o.id||pick.includes(o.id);cx.strokeStyle=o.c;cx.lineWidth=hl?5:3;
   if(f.k==='ln'){const len=(W+H)*2/k;let a=0,c=0;const nr=Math.hypot(f.dx,f.dy);if(f.kind==='line'){a=-len/nr*3;c=len/nr*3}else if(f.kind==='ray'){a=0;c=len/nr*3}else{a=0;c=1}const[x1,y1]=w2s(f.px+f.dx*a,f.py+f.dy*a),[x2,y2]=w2s(f.px+f.dx*c,f.py+f.dy*c);cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke()}
   else if(f.k==='circ'){const[x,y]=w2s(f.x,f.y);cx.beginPath();cx.arc(x,y,Math.max(1,f.r*k),0,7);cx.stroke()}
   else if(f.k==='ang'){const a=G[o.a],c=G[o.b],d=G[o.c],t1=Math.atan2(a.y-c.y,a.x-c.x),t2=Math.atan2(d.y-c.y,d.x-c.x);let df=t2-t1;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;const[x,y]=w2s(c.x,c.y);cx.beginPath();cx.arc(x,y,30,t1,t1+df,df<0);cx.stroke();const deg=Math.abs(df)*180/Math.PI,m=t1+df/2;cx.fillStyle=o.c;cx.font='800 16px system-ui';cx.textAlign='center';cx.fillText(deg.toFixed(1).replace('.',',')+'°',x+Math.cos(m)*52,y+Math.sin(m)*52+5)}
   else if(f.k==='dist'){const a=G[o.a],c=G[o.b],[x1,y1]=w2s(a.x,a.y),[x2,y2]=w2s(c.x,c.y);cx.setLineDash([6,5]);cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke();cx.setLineDash([]);cx.fillStyle='#fff';const txt=dist(a,c).toFixed(2).replace('.',',')+' εκ.';cx.font='800 16px system-ui';cx.textAlign='center';const tw=cx.measureText(txt).width;cx.fillRect((x1+x2)/2-tw/2-4,(y1+y2)/2-20,tw+8,22);cx.fillStyle=o.c;cx.fillText(txt,(x1+x2)/2,(y1+y2)/2-4)}}
  drawInst();
  for(const o of O){const f=G[o.id];if(!f||f.k!=='pt')continue;const[x,y]=w2s(f.x,f.y),hl=hover===o.id||pick.includes(o.id);cx.beginPath();cx.arc(x,y,hl?8:6,0,7);cx.fillStyle=o.lk?'#cbd5e1':isFree(o)?'#ffd23f':'#fff';cx.fill();cx.lineWidth=3;cx.strokeStyle=o.c;cx.stroke();if(o.lk){cx.font='12px system-ui';cx.textAlign='left';cx.fillText('🔒',x+6,y+18)}if(showLbl&&o.l){cx.fillStyle=o.c;cx.font='800 17px system-ui';cx.textAlign='left';cx.fillText(o.l,x+10,y-10)}}
  if(cursor&&pick.length&&['line','seg','ray','circ','bis','dist'].includes(tool)){const f=G[pick[0]];if(f){const[x1,y1]=w2s(f.x,f.y);cx.setLineDash([5,5]);cx.strokeStyle='#94a3b8';cx.lineWidth=2;cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(cursor[0],cursor[1]);cx.stroke();cx.setLineDash([])}}
  drawRig();
  persist()}
 /* ── εργαλεία ── */
 const HINTS={move:'Σύρε σημεία για να δεις τις κατασκευές να αλλάζουν. Σύρε το φόντο για μετακίνηση, ρόδα ποντικιού για ζουμ.',pt:'Πάτα στο χαρτί για σημείο, ή πάνω σε ευθεία/κύκλο για σημείο που μένει πάνω τους.',line:'Διάλεξε δύο σημεία για ευθεία.',ray:'Διάλεξε την αρχή και ένα σημείο της ημιευθείας.',seg:'Διάλεξε τα δύο άκρα του τμήματος.',circ:'Διάλεξε το κέντρο και ένα σημείο του κύκλου.',perp:'Διάλεξε ένα σημείο και μια ευθεία (με όποια σειρά).',par:'Διάλεξε ένα σημείο και μια ευθεία (με όποια σειρά).',mid:'Διάλεξε δύο σημεία για το μέσο τους.',bis:'Διάλεξε δύο σημεία για τη μεσοκάθετο.',int:'Διάλεξε δύο ευθείες ή κύκλους για να βρεις τα σημεία τομής.',poly:'Διάλεξε τις κορυφές. Πάτα ξανά την πρώτη για να κλείσει.',ang:'Διάλεξε τρία σημεία: πρώτα ένα άκρο, μετά την κορυφή, μετά το άλλο άκρο.',dist:'Διάλεξε δύο σημεία για να μετρήσεις την απόσταση.',lock:'Πάτα ένα σχήμα (ή ένα σημείο) για να το κλειδώσεις. Πάτα το ξανά για να το ξεκλειδώσεις.',del:'Πάτα ένα αντικείμενο για να σβηστεί μαζί με ό,τι εξαρτάται από αυτό.'};
 const TL=[['move','✥','Μετακίνηση'],['pt','•','Σημείο'],['line','↔','Ευθεία'],['ray','↗','Ημιευθεία'],['seg','⎯','Τμήμα'],['circ','◯','Κύκλος'],['perp','⟂','Κάθετη'],['par','∥','Παράλληλη'],['mid','⊹','Μέσο'],['bis','⫠','Μεσοκάθετος'],['int','✕','Τομή'],['poly','⬠','Πολύγωνο'],['ang','∠','Γωνία'],['dist','⇔','Απόσταση'],['lock','🔒','Κλείδωμα'],['del','🗑','Σβήσιμο']];
 const tb={};const setTool=t=>{tool=t;pick=[];for(const k in tb)tb[k].classList.toggle('on',k===t);hint.textContent=HINTS[t];cv.style.cursor=t==='move'?'grab':t==='del'?'not-allowed':'crosshair';draw()};
 TL.forEach(([k,i,l])=>{tb[k]=h('button',{type:'button',title:l,onclick:()=>setTool(k)},i+' '+l);bar.append(tb[k])});
 const ubtn=(t,f,ti)=>h('button',{type:'button',title:ti||t,onclick:f},t);
 const sws=COLS.map(c=>h('button',{type:'button',class:'sw'+(c===col?' on':''),style:'background:'+c,title:'Χρώμα',onclick:()=>{col=c;sws.forEach(x=>x.classList.toggle('on',x.style.background===c||x===sws[COLS.indexOf(c)]))}}));
 const act=()=>{evalAll();draw()};
 const gridB=ubtn('▦ Πλέγμα',()=>{grid=!grid;gridB.classList.toggle('on',grid);draw()});gridB.classList.add('on');
 const snapB=ubtn('🧲 Μαγνήτης',()=>{snap=!snap;snapB.classList.toggle('on',snap)},'Τα νέα σημεία πέφτουν στο πλέγμα');snapB.classList.add('on');
 const lblB=ubtn('Ⓐ Ονόματα',()=>{showLbl=!showLbl;lblB.classList.toggle('on',showLbl);draw()});lblB.classList.add('on');
 bar2.append(...sws,h('span',{class:'sep'}),ubtn('↶ Αναίρεση',()=>{if(undo.length){redo.push(snap0());load(undo.pop())}}),ubtn('↷ Επανάληψη',()=>{if(redo.length){undo.push(snap0());load(redo.pop())}}),h('span',{class:'sep'}),gridB,snapB,lblB,h('span',{class:'sep'}),ubtn('➕',()=>{zoom(1.25)},'Μεγέθυνση'),ubtn('➖',()=>{zoom(.8)},'Σμίκρυνση'),ubtn('⌂ Αρχική θέση',()=>{view={x:60,y:60,s:1};draw()}),h('span',{class:'sep'}),ubtn('💾 Εικόνα PNG',()=>{cv.toBlob(bl=>{const u=URL.createObjectURL(bl),a=h('a',{href:u,download:'gewmetria.png'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)})}),ubtn('🗑 Καθαρισμός',()=>{if(O.length&&confirm('Να σβηστεί όλη η κατασκευή;')){push();O=[];nid=1;pick=[];act()}}));
 function zoom(f,cxp,cyp){const mx=cxp==null?W/2:cxp,my=cyp==null?H/2:cyp,[wx,wy]=s2w(mx,my);view.s=Math.max(.2,Math.min(8,view.s*f));view.x=mx-wx*U*view.s;view.y=my-wy*U*view.s;draw()}
 /* δημιουργία σημείου από κλικ */
 function ptFrom(sx,sy,mk){const o=hit(sx,sy,'pt');if(o)return o.id;let [wx,wy]=s2w(sx,sy);const ob=mk!==false?hit(sx,sy,'obj'):null;
  if(ob&&G[ob.id]&&G[ob.id].k!=='poly'&&G[ob.id].k!=='ang'&&G[ob.id].k!=='dist'){const f=G[ob.id];if(f.k==='circ')return add({t:'on',o:ob.id,u:Math.atan2(wy-f.y,wx-f.x)});const a=f.dx*f.dx+f.dy*f.dy;let u=((wx-f.px)*f.dx+(wy-f.py)*f.dy)/a;if(f.kind==='ray')u=Math.max(0,u);if(f.kind==='seg')u=Math.max(0,Math.min(1,u));return add({t:'on',o:ob.id,u})}
  if(snap){wx=Math.round(wx*2)/2;wy=Math.round(wy*2)/2}return add({t:'pt',x:wx,y:wy})}
 function onDown(e){cv.setPointerCapture(e.pointerId);const[sx,sy]=evp(e);cursor=[sx,sy];
  {const ih=instHit(sx,sy);if(ih&&!hit(sx,sy,'pt')){startInst(ih,sx,sy);return}}
  if(tool==='move'){const rg=rigHit(sx,sy);if(rg){startRig(rg,sx,sy);return}const o=hit(sx,sy,'pt');if(o&&isFree(o)&&!o.lk){push();drag={o,moved:false}}else{drag={pan:true,x:sx,y:sy,vx:view.x,vy:view.y}}cv.style.cursor='grabbing';return}
  if(tool==='del'){const o=hit(sx,sy);if(o){push();const rm=new Set([o.id]);let ch=true;while(ch){ch=false;for(const q of O){if(rm.has(q.id))continue;const refs=[q.a,q.b,q.c,q.p,q.l,q.o].concat(Array.isArray(q.p)?q.p:[]).filter(v=>typeof v==='number');if(refs.some(v=>rm.has(v))){rm.add(q.id);ch=true}}}O=O.filter(q=>!rm.has(q.id));act()}return}
  if(tool==='lock'){let o=hit(sx,sy);if(!o){const[wx,wy]=s2w(sx,sy);for(let i=O.length-1;i>=0&&!o;i--){const q=O[i];if(q.t!=='poly')continue;const P=q.p.map(id=>G[id]);let ins=false;for(let a=0,b=P.length-1;a<P.length;b=a++){if((P[a].y>wy)!==(P[b].y>wy)&&wx<(P[b].x-P[a].x)*(wy-P[a].y)/(P[b].y-P[a].y)+P[a].x)ins=!ins}if(ins)o=q}}
   if(!o)return;const ids=o.t==='poly'?o.p:o.t==='circ'?[o.c,o.p]:['pt','on'].includes(o.t)?[o.id]:[o.a,o.b].filter(v=>v!=null);const pts=ids.map(id=>O.find(q=>q.id===id)).filter(q=>q&&isFree(q));if(!pts.length){toast0('Αυτό το αντικείμενο μένει στη θέση του όταν κλειδωθούν τα σημεία από τα οποία φτιάχτηκε.');return}
   push();const to=pts.some(q=>!q.lk);pts.forEach(q=>q.lk=to?1:0);act();hint.textContent=to?'🔒 Κλειδώθηκε. Δεν μετακινείται πια.':'🔓 Ξεκλειδώθηκε.';setTimeout(()=>hint.textContent=HINTS[tool],2000);return}
  if(tool==='pt'){push();ptFrom(sx,sy);act();return}
  if(tool==='int'){const o=hit(sx,sy,'obj');if(!o||!['ln','circ'].includes(G[o.id].k))return;if(!pick.length){pick=[o.id];draw();return}if(pick[0]===o.id)return;push();const A=pick[0],B=o.id,n=inter(G[A],G[B]).length;if(!n){toast0('Δεν τέμνονται (ή η τομή είναι έξω από το τμήμα).')}for(let i=0;i<n;i++)add({t:'int',a:A,b:B,n:i});pick=[];act();return}
  if(tool==='perp'||tool==='par'){const ln=hit(sx,sy,'ln'),p=hit(sx,sy,'pt');let P=pick.find(i=>G[i].k==='pt'),L=pick.find(i=>G[i].k==='ln');if(p&&!P)P=p.id;else if(ln&&!L)L=ln.id;else if(!p&&!ln&&!P){P=ptFrom(sx,sy,false)}else if(p&&P&&!L){P=p.id}
   pick=[P,L].filter(v=>v!=null);if(P!=null&&L!=null){push();add({t:tool,p:P,l:L});pick=[]}act();return}
  const need={line:2,ray:2,seg:2,circ:2,mid:2,bis:2,dist:2,ang:3}[tool];
  if(tool==='poly'){const o=hit(sx,sy,'pt');if(o&&pick.length>=3&&o.id===pick[0]){push();add({t:'poly',p:pick.slice()});pick=[];act();return}if(o&&pick.includes(o.id))return;push();pick.push(o?o.id:ptFrom(sx,sy));act();return}
  if(need){const id=ptFrom(sx,sy);if(pick.includes(id)){draw();return}if(!pick.length)push();pick.push(id);if(pick.length===need){const[a,c,d]=pick;if(tool==='circ')add({t:'circ',c:a,p:c});else if(tool==='mid')add({t:'mid',a,b:c});else if(tool==='ang')add({t:'ang',a,b:c,c:d});else add({t:tool,a,b:c});pick=[]}act()}}
 const toast0=t=>{hint.textContent='⚠ '+t;setTimeout(()=>hint.textContent=HINTS[tool],2500)};
 function onMove(e){const[sx,sy]=evp(e);cursor=[sx,sy];
  if(drag){if(drag.inst){moveInst(sx,sy);return}if(drag.rig){moveRig(sx,sy);return}if(drag.pan){view.x=drag.vx+(sx-drag.x);view.y=drag.vy+(sy-drag.y);draw();return}drag.moved=true;const o=drag.o;let[wx,wy]=s2w(sx,sy);if(o.t==='pt'){if(snap){wx=Math.round(wx*10)/10;wy=Math.round(wy*10)/10}o.x=wx;o.y=wy}else{const f=G[o.o];if(f.k==='circ')o.u=Math.atan2(wy-f.y,wx-f.x);else{const a=f.dx*f.dx+f.dy*f.dy;let u=((wx-f.px)*f.dx+(wy-f.py)*f.dy)/a;if(f.kind==='ray')u=Math.max(0,u);if(f.kind==='seg')u=Math.max(0,Math.min(1,u));o.u=u}}evalAll();draw();return}
  const o=hit(sx,sy,tool==='move'?'pt':undefined);const hv=o?o.id:null;if(hv!==hover){hover=hv;if(tool==='move')cv.style.cursor=hv&&isFree(o)&&!o.lk?'pointer':'grab'}draw()}
 function onUp(){if(drag&&!drag.pan&&!drag.moved)undo.pop();drag=null;if(tool==='move')cv.style.cursor='grab';evalAll();draw()}
 cv.addEventListener('pointerdown',onDown);cv.addEventListener('pointermove',onMove);cv.addEventListener('pointerup',onUp);cv.addEventListener('pointercancel',onUp);
 cv.addEventListener('pointerleave',()=>{cursor=null;hover=null;draw()});
 cv.addEventListener('wheel',e=>{e.preventDefault();const[sx,sy]=evp(e);zoom(e.deltaY<0?1.12:.89,sx,sy)},{passive:false});
 const onKey=e=>{if(!$('#panel').classList.contains('on')||/input|textarea|select/i.test(e.target.tagName))return;if(e.key==='Escape'){pick=[];draw()}else if((e.ctrlKey||e.metaKey)&&e.key==='z'){if(undo.length){redo.push(snap0());load(undo.pop())}e.preventDefault()}};
 document.addEventListener('keydown',onKey);
 const ro=window.ResizeObserver?new ResizeObserver(()=>draw()):null;
 /* ── όργανα & σχήματα (κουμπιά) ── */
 const bar3=h('div',{class:'geo-bar'}),shp=h('div',{class:'geo-bar geo-shp',style:'display:none'});
 const ib={},ihint={ruler:'Χάρακας: σύρε τον για να τον μετακινήσεις, το μωβ ↻ τον γυρίζει. 1 κουτί = 1 εκ.',prot:'Μοιρογνωμόνιο: σύρε το, το μωβ ↻ το γυρίζει. Το κέντρο είναι ο σταυρός.',comp:'Διαβήτης: σύρε το σημάδι (κόκκινο) για να αλλάξεις το άνοιγμα, την άκρη με τη βελόνα για να τον μετακινήσεις.'};
 const syncInst=()=>{for(const n in ib)ib[n].classList.toggle('on',!!inst[n].on);cb.style.display=inst.comp.on?'':'none'};
 const togInst=n=>{const I=inst[n];I.on=I.on?0:1;if(I.on){const[cxw,cyw]=s2w(W/2,H/2);if(n==='ruler'){I.x=cxw-RL/2;I.y=cyw+1;I.a=0}else if(n==='prot'){I.x=cxw;I.y=cyw+PR/2+1;I.a=0}else{I.x=cxw-I.r/2;I.y=cyw+2;I.a=0}hint.textContent=ihint[n];setTimeout(()=>{if(hint.textContent===ihint[n])hint.textContent=HINTS[tool]},6000)}syncInst();draw()};
 ib.ruler=ubtn('📏 Χάρακας',()=>togInst('ruler'));ib.prot=ubtn('📐 Μοιρογνωμόνιο',()=>togInst('prot'));ib.comp=ubtn('🧭 Διαβήτης',()=>togInst('comp'));
 const cb=ubtn('✏️ Χάραξε κύκλο',()=>{const c=inst.comp;push();const a=add({t:'pt',x:+c.x.toFixed(2),y:+c.y.toFixed(2)}),q=add({t:'pt',x:+(c.x+c.r*Math.cos(c.a)).toFixed(2),y:+(c.y+c.r*Math.sin(c.a)).toFixed(2)});add({t:'circ',c:a,p:q});act()},'Βάζει στο χαρτί τον κύκλο που δείχνει ο διαβήτης');
 const shB=ubtn('🔷 Σχήματα με διαστάσεις',()=>{const on=shp.style.display==='none';shp.style.display=on?'':'none';shB.classList.toggle('on',on)});
 bar3.append(ib.ruler,ib.prot,ib.comp,cb,h('span',{class:'sep'}),shB,h('span',{class:'chip'},'1 κουτί = 1 εκ.'));
 const reg=(n,sd)=>{const R=sd/(2*Math.sin(Math.PI/n));return Array.from({length:n},(_,i)=>[R*Math.cos(-Math.PI/2+2*Math.PI*i/n),R*Math.sin(-Math.PI/2+2*Math.PI*i/n)])};
 const para=(b,c,t)=>{const th=t*Math.PI/180,dx=c*Math.cos(th),dy=c*Math.sin(th);return[[0,dy],[b,dy],[b+dx,0],[dx,0]]};
 const SH={sq:{n:'Τετράγωνο',f:[['Πλευρά',4,'εκ.']],v:([a])=>[[0,0],[a,0],[a,a],[0,a]]},
  rect:{n:'Ορθογώνιο',f:[['Μήκος',6,'εκ.'],['Πλάτος',4,'εκ.']],v:([a,b])=>[[0,0],[a,0],[a,b],[0,b]]},
  rtri:{n:'Ορθογώνιο τρίγωνο',f:[['Κάθετη α',4,'εκ.'],['Κάθετη β',3,'εκ.']],v:([a,b])=>[[0,b],[a,b],[0,0]]},
  eq:{n:'Ισόπλευρο τρίγωνο',f:[['Πλευρά',5,'εκ.']],v:([a])=>[[0,a*.866025],[a,a*.866025],[a/2,0]]},
  iso:{n:'Ισοσκελές τρίγωνο',f:[['Βάση',4,'εκ.'],['Ύψος',5,'εκ.']],v:([b,hh])=>[[0,hh],[b,hh],[b/2,0]]},
  par:{n:'Παραλληλόγραμμο',f:[['Βάση',6,'εκ.'],['Πλευρά',4,'εκ.'],['Γωνία',60,'°']],v:([b,c,t])=>para(b,c,t),ang:2},
  rho:{n:'Ρόμβος',f:[['Πλευρά',4,'εκ.'],['Γωνία',60,'°']],v:([a,t])=>para(a,a,t),ang:1},
  trap:{n:'Ισοσκελές τραπέζιο',f:[['Μεγάλη βάση',7,'εκ.'],['Μικρή βάση',3,'εκ.'],['Ύψος',3,'εκ.']],v:([a,b,hh])=>[[0,hh],[a,hh],[(a+b)/2,0],[(a-b)/2,0]]},
  reg:{n:'Πολύγωνο με Ν πλευρές (κανονικό)',f:[['Πλευρές = γωνίες',5,''],['Πλευρά',3,'εκ.']],v:([n,a])=>reg(Math.round(n),a),poly:0},
  circ:{n:'Κύκλος',f:[['Ακτίνα',3,'εκ.']],circle:1}};
 const shSel=h('select',{},...Object.keys(SH).map(k=>h('option',{value:k},SH[k].n))),shIn=h('span',{class:'geo-shin'}),shLen=h('input',{type:'checkbox',checked:true}),shLk=h('input',{type:'checkbox'}),shRig=h('input',{type:'checkbox',checked:true});
 const shFill=()=>{shIn.textContent='';SH[shSel.value].f.forEach(([l,v,u])=>shIn.append(h('label',{},l+' ',h('input',{type:'number',step:'any',min:'0',value:v}),u)))};
 shSel.onchange=shFill;shFill();
 const shMake=()=>{const d=SH[shSel.value],val=[...shIn.querySelectorAll('input')].map(i=>parseFloat(String(i.value).replace(',','.')));
  const bad=m=>{toast0(m);return null};
  if(val.some(v=>!(v>0)))return bad('Βάλε θετικούς αριθμούς σε όλα τα πεδία.');
  if(val.some((v,i)=>d.f[i][2]==='εκ.'&&v>40))return bad('Μέχρι 40 εκ. για κάθε διάσταση.');
  if(d.ang!=null&&!(val[d.ang]>0&&val[d.ang]<180))return bad('Η γωνία πρέπει να είναι ανάμεσα στο 0° και στο 180°.');
  if(d.poly===0&&(val[0]<3||val[0]>30||Math.round(val[0])!==val[0]))return bad('Οι πλευρές να είναι ακέραιος αριθμός από 3 ως 30.');
  const[cxw,cyw]=s2w(W/2,H/2);push();let ids;
  if(d.circle){const x=Math.round(cxw),y=Math.round(cyw),a=add({t:'pt',x,y}),q=add({t:'pt',x:+(x+val[0]).toFixed(3),y});add({t:'circ',c:a,p:q,rig:shRig.checked?1:0});if(shLen.checked)add({t:'dist',a,b:q});if(shLk.checked)[a,q].forEach(i=>O.find(z=>z.id===i).lk=1);act();return}
  const P=d.v(val),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),mx=Math.min(...xs),my=Math.min(...ys),w=Math.max(...xs)-mx,hh=Math.max(...ys)-my,bx=Math.round(cxw-w/2),by=Math.round(cyw-hh/2);
  ids=P.map(p=>add({t:'pt',x:+(bx+p[0]-mx).toFixed(3),y:+(by+p[1]-my).toFixed(3)}));add({t:'poly',p:ids.slice(),rig:shRig.checked?1:0});
  if(shLen.checked)ids.forEach((id,i)=>add({t:'dist',a:id,b:ids[(i+1)%ids.length]}));if(shLk.checked)ids.forEach(i=>O.find(z=>z.id===i).lk=1);act()};
 shp.append(shSel,shIn,h('label',{},shLen,'Με τα μήκη των πλευρών'),h('label',{title:'Το σχήμα σέρνεται και γυρίζει ολόκληρο, χωρίς να αλλάζουν οι πλευρές και οι γωνίες του'},shRig,'Στερεό (μένει ίδιο)'),h('label',{},shLk,'Κλειδωμένο'),ubtn('✔ Δημιουργία',shMake,'Φτιάχνει το σχήμα στη μέση του χαρτιού'));
 wrap.append(bar,bar2,bar3,shp,hint,cv);b.append(wrap);
 const sv=store.get('geo',null);if(sv&&sv.O){O=sv.O;nid=sv.nid;view=sv.view||view;if(sv.inst)for(const k in inst)Object.assign(inst[k],sv.inst[k]||{})}else{
  const A=add({t:'pt',x:2,y:5,c:COLS[2]}),B=add({t:'pt',x:8,y:5,c:COLS[2]}),C=add({t:'pt',x:5,y:1,c:COLS[2]});add({t:'poly',p:[A,B,C],c:COLS[2]})}
 evalAll();syncInst();setTool('move');if(ro)ro.observe(cv);setTimeout(draw,50);
 return()=>{document.removeEventListener('keydown',onKey);if(ro)ro.disconnect()}}});
})();
