/* Επεξεργασία εικόνας: δικό μας εργαλείο, δουλεύει μόνο στον browser (περικοπή, μέγεθος, στροφή, φόντο, χρώματα, σχέδιο) */
(function(){
const D=window.DKIMG;if(!D)return;
const SV="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#e0f2fe'/><g stroke='#1a1446' stroke-width='3' stroke-linejoin='round' stroke-linecap='round'><rect x='5' y='13' width='44' height='31' rx='4' fill='#38bdf8'/><path d='M21 44h12v6H21zM15 50h24v5H15z' fill='#cbd5e1'/><rect x='16' y='19' width='22' height='19' rx='2' fill='#bae6fd'/><path d='M17 37l8-10 5 6 3-3 5 7z' fill='#4ade80' stroke-width='2.5'/><path d='M12 21v-5h5M42 41v5h-5' fill='none' stroke-width='2.5'/><path d='M60 24L46 46' stroke='#64748b' stroke-width='6'/><path d='M60 24L58 27' stroke='#fde047' stroke-width='6'/><path d='M22 5l1.8 4 4.2.6-3 3 .7 4.2-3.7-2-3.7 2 .7-4.2-3-3 4.2-.6z' fill='#fde047' stroke-width='2' transform='translate(18 -3) scale(.8)'/><path d='M22 5l1.8 4 4.2.6-3 3 .7 4.2-3.7-2-3.7 2 .7-4.2-3-3 4.2-.6z' fill='#fcd34d' stroke-width='2' transform='translate(30 -1) scale(.95)'/></g></svg>";
const st=document.createElement('style');st.textContent=`
.ed-wrap{background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/16px 16px;border:3px solid var(--line);border-radius:14px;display:block;width:fit-content;max-width:100%;margin:10px auto;position:relative;line-height:0;touch-action:none}
.ed-wrap canvas{display:block;max-width:100%;max-height:72vh;width:auto;height:auto;border-radius:10px}
.ed-main{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap}
.ed-main>.card{flex:0 0 340px;max-width:100%;box-sizing:border-box}
.ed-view{flex:1 1 360px;min-width:0;overflow:auto;max-height:78vh}
.ed-view .ed-wrap{margin:0 auto}
.ed-wrap canvas.ov{position:absolute;left:0;top:0;width:100%;height:100%;max-width:none;max-height:none;cursor:crosshair}
.ed-r{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:8px 0}
.ed-r label{font-weight:700;display:flex;align-items:center;gap:6px}
.ed-r input[type=range]{width:140px}
.ed-r input[type=number]{width:90px}
.ed-drop{border:4px dashed var(--line);border-radius:22px;padding:34px 14px;text-align:center;background:var(--card);cursor:pointer;font-weight:800}
.ed-drop.on{background:var(--sun)}
.ed-sw{width:30px;height:30px;border-radius:8px;border:3px solid var(--line);display:inline-block}
`;document.head.appendChild(st);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
async function loadFile(f){const url=URL.createObjectURL(f);
 const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=url});
 if(img){const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);URL.revokeObjectURL(url);return c}
 URL.revokeObjectURL(url);
 if(D.isExt(f,/\.tiff?$|tiff/i))return D.tiff(await f.arrayBuffer());
 if(D.isExt(f,/\.hei[cf]$|hei[cf]/i))return D.heic(await f.arrayBuffer());
 return null}
function scaleTo(src,nw,nh){let c=src;while(c.width/2>=nw&&c.height/2>=nh){const t=document.createElement('canvas');t.width=Math.max(1,c.width>>1);t.height=Math.max(1,c.height>>1);const q=t.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,t.width,t.height);c=t}
 const o=document.createElement('canvas');o.width=nw;o.height=nh;const q=o.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,nw,nh);return o}
/* Αφαίρεση φόντου: από τις άκρες προς τα μέσα (ή παντού), με απαλές ακμές */
function removeBg(W,H,id,bg,tol,every,soft,seed){const d=id.data,N=W*H,thr=tol*2.5,sf=thr+soft*4;
 const dist=k=>d[k+3]===0?0:Math.sqrt((d[k]-bg[0])**2+(d[k+1]-bg[1])**2+(d[k+2]-bg[2])**2);const gone=new Uint8Array(N);
 if(every){for(let i=0;i<N;i++)if(dist(i*4)<=thr)gone[i]=1}
 else{const q=new Int32Array(N);let a=0,b=0;const push=i=>{if(!gone[i]&&dist(i*4)<=thr){gone[i]=1;q[b++]=i}};
  if(seed>=0)push(seed);else{for(let i=0;i<W;i++){push(i);push((H-1)*W+i)}for(let j=0;j<H;j++){push(j*W);push(j*W+W-1)}}
  while(a<b){const i=q[a++],px=i%W;if(px>0)push(i-1);if(px<W-1)push(i+1);if(i>=W)push(i-W);if(i<W*(H-1))push(i+W)}}
 for(let i=0;i<N;i++){const k=i*4;if(gone[i]){d[k+3]=0;continue}
  if(sf>thr){const px=i%W,nb=(px>0&&gone[i-1])||(px<W-1&&gone[i+1])||(i>=W&&gone[i-W])||(i<N-W&&gone[i+W]);
   if(nb){const e=dist(k);if(e<sf)d[k+3]=Math.round(d[k+3]*Math.max(0,(e-thr)/(sf-thr)))}}}}
function loadScript(u){return new Promise((r,j)=>{const e=document.createElement('script');e.src=u;e.onload=r;e.onerror=()=>j(Error('js'));document.head.appendChild(e)})}
let mlS=null;
async function aiMask(canvas,say){
 if(!mlS){say('Φόρτωση μοντέλου (περίπου 45 MB, μία φορά)…');if(!window.ort)await loadScript('/vendor/ml/ort.wasm.min.js');ort.env.wasm.wasmPaths='/vendor/ml/';ort.env.wasm.numThreads=1;const bs=window.DKMODEL?null:await Promise.all(['p1','p2'].map(n=>fetch('/vendor/ml/silueta.'+n).then(r=>{if(!r.ok)throw Error('m');return r.arrayBuffer()}))),mb=bs?new Uint8Array(bs[0].byteLength+bs[1].byteLength):null;if(bs){mb.set(new Uint8Array(bs[0]),0);mb.set(new Uint8Array(bs[1]),bs[0].byteLength)}
 mlS=await ort.InferenceSession.create(mb||window.DKMODEL,{executionProviders:['wasm']})}
 say('Αφαίρεση φόντου…');await new Promise(r=>setTimeout(r,30));
 const S=320,t=document.createElement('canvas');t.width=t.height=S;const q=t.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,S,S);q.imageSmoothingQuality='high';q.drawImage(canvas,0,0,S,S);
 const d=q.getImageData(0,0,S,S).data,f=new Float32Array(3*S*S),m=[.485,.456,.406],sd=[.229,.224,.225];let mx=1;
 for(let i=0;i<S*S;i++)mx=Math.max(mx,d[i*4],d[i*4+1],d[i*4+2]);
 for(let i=0;i<S*S;i++)for(let c=0;c<3;c++)f[c*S*S+i]=(d[i*4+c]/mx-m[c])/sd[c];
 const out=await mlS.run({[mlS.inputNames[0]]:new ort.Tensor('float32',f,[1,3,S,S])}),o=out[mlS.outputNames[0]].data;
 let mn=1e9,xo=-1e9;for(let i=0;i<S*S;i++){if(o[i]<mn)mn=o[i];if(o[i]>xo)xo=o[i]}
 const mc=document.createElement('canvas');mc.width=mc.height=S;const mi=new ImageData(S,S);
 for(let i=0;i<S*S;i++){const v=Math.round((o[i]-mn)/(xo-mn||1)*255);mi.data[i*4]=mi.data[i*4+1]=mi.data[i*4+2]=v;mi.data[i*4+3]=255}
 mc.getContext('2d').putImageData(mi,0,0);
 const W=canvas.width,H=canvas.height,up=document.createElement('canvas');up.width=W;up.height=H;const uq=up.getContext('2d');uq.imageSmoothingQuality='high';uq.drawImage(mc,0,0,W,H);
 const u=uq.getImageData(0,0,W,H).data,r=new Uint8Array(W*H);for(let i=0;i<W*H;i++)r[i]=u[i*4];return r}
function adjust(base,o){const W=base.width,H=base.height,out=new ImageData(new Uint8ClampedArray(base.data),W,H),d=out.data;
 const b=o.b*2.55,cc=o.c*2.55,f=(259*(cc+255))/(255*(259-cc)),s=1+o.s/100,fl=o.f;
 for(let i=0;i<d.length;i+=4){let r=d[i],g=d[i+1],bl=d[i+2];
  r+=b;g+=b;bl+=b;r=f*(r-128)+128;g=f*(g-128)+128;bl=f*(bl-128)+128;
  const y=.299*r+.587*g+.114*bl;r=y+(r-y)*s;g=y+(g-y)*s;bl=y+(bl-y)*s;
  if(fl==='bw'){r=g=bl=.299*r+.587*g+.114*bl}
  else if(fl==='sepia'){const R=.393*r+.769*g+.189*bl,G=.349*r+.686*g+.168*bl,B=.272*r+.534*g+.131*bl;r=R;g=G;bl=B}
  else if(fl==='inv'){r=255-r;g=255-g;bl=255-bl}
  d[i]=r;d[i+1]=g;d[i+2]=bl}
 return out}
tool({id:'editor',g:1,icon:'🖼️',bg:'#fce7f3',img:"data:image/svg+xml,"+encodeURIComponent(SV),title:'Επεξεργασία εικόνας',desc:'Περικοπή, μέγεθος, αφαίρεση φόντου, χρώματα και σχέδιο.',run(b){
 const cv=h('canvas'),x=cv.getContext('2d',{willReadFrequently:true}),ov=h('canvas',{class:'ov'}),ox=ov.getContext('2d');
 let Hs=[],hi=-1,name='eikona',tab='crop',orig=null,urls=[];
 const root=h('div'),inp=h('input',{type:'file',accept:'image/*,.heic,.heif,.tif,.tiff',style:'display:none'});
 const drop=h('div',{class:'ed-drop'},'📂 Πάτησε εδώ ή σύρε μια εικόνα',h('div',{class:'mu',style:'font-weight:500;margin-top:6px'},'Μπορείς και να την επικολλήσεις (Ctrl+V).'));
 drop.onclick=()=>inp.click();inp.onchange=()=>{if(inp.files[0])open(inp.files[0]);inp.value=''};
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('on')};drop.ondragleave=()=>drop.classList.remove('on');drop.ondrop=e=>{e.preventDefault();drop.classList.remove('on');const f=e.dataTransfer.files[0];if(f)open(f)};
 const ed=h('div',{style:'display:none'}),bar=h('div',{class:'ed-r'}),tabs=h('div',{class:'tabs'}),ctl=h('div',{class:'card'}),wrap=h('div',{class:'ed-wrap'},cv,ov),view=h('div',{class:'ed-view'},wrap),info=h('span',{class:'mu'}),msg=h('div',{class:'note',style:'display:none'});
 const snap=()=>x.getImageData(0,0,cv.width,cv.height);
 function setSize(w,hh){cv.width=w;cv.height=hh;ov.width=w;ov.height=hh;info.textContent=w+' × '+hh+' px'}
 function commit(){Hs.length=hi+1;Hs.push(snap());hi++;const mx=clamp(Math.floor(4e8/(cv.width*cv.height*4)),3,25);while(Hs.length>mx){Hs.shift();hi--}ui()}
 function show(i){const s=Hs[i];setSize(s.width,s.height);x.putImageData(s,0,0);hi=i;enter(tab);ui()}
 const undo=h('button',{class:'btn s',type:'button',onclick:()=>{if(hi>0)show(hi-1)}},'↶ Αναίρεση'),redo=h('button',{class:'btn s',type:'button',onclick:()=>{if(hi<Hs.length-1)show(hi+1)}},'↷ Επανάληψη');
 function ui(){undo.disabled=hi<=0;redo.disabled=hi>=Hs.length-1;info.textContent=cv.width+' × '+cv.height+' px'}
 async function open(f){msg.style.display='none';let c;try{c=await loadFile(f)}catch(e){c=null}
  if(!c){drop.firstChild.textContent='⚠️ Δεν μπόρεσα να ανοίξω το αρχείο. Δοκίμασε άλλη εικόνα.';return}
  let w=c.width,hh=c.height;const M=6000;if(Math.max(w,hh)>M){const k=M/Math.max(w,hh);w=Math.round(w*k);hh=Math.round(hh*k)}
  setSize(w,hh);x.clearRect(0,0,w,hh);x.drawImage(c,0,0,w,hh);name=(f.name||'eikona').replace(/\.[^.]+$/,'')||'eikona';
  zoom=0;applyZoom();Hs=[];hi=-1;commit();orig=Hs[0];drop.style.display='none';ed.style.display='block';enter('crop')}
 const reset=h('button',{class:'btn s',type:'button',onclick:()=>{if(orig){setSize(orig.width,orig.height);x.putImageData(orig,0,0);commit();enter(tab)}}},'⟲ Αρχική'),other=h('button',{class:'btn s',type:'button',onclick:()=>inp.click()},'📂 Άλλη εικόνα');
 let zoom=0;const zl=h('span',{class:'mu'});
 function applyZoom(){if(!zoom){cv.style.width=cv.style.height=cv.style.maxWidth=cv.style.maxHeight='';wrap.style.maxWidth='';wrap.style.width='';zl.textContent='';return}
  cv.style.width=Math.round(cv.width*zoom)+'px';cv.style.height='auto';cv.style.maxWidth=cv.style.maxHeight='none';wrap.style.maxWidth='none';zl.textContent=Math.round(zoom*100)+'%'}
 const cur=()=>zoom||(cv.clientWidth/cv.width)||1,zm=f=>{zoom=clamp(cur()*f,.05,8);applyZoom();if(tab==='crop')enter('crop')};
 const TABS=[['crop','✂️ Περικοπή'],['size','📐 Μέγεθος'],['rot','🔄 Στροφή'],['bg','🪄 Φόντο'],['col','🎨 Χρώματα'],['draw','✏️ Σχέδιο']];
 TABS.forEach(([k,t])=>tabs.append(h('button',{type:'button','data-k':k,onclick:()=>enter(k)},t)));
 const R=(...a)=>h('div',{class:'ed-r'},...a);
 const rng=(min,max,val,fn)=>{const r=h('input',{type:'range',min:String(min),max:String(max),value:String(val)});r.oninput=()=>fn(+r.value);return r};
 const btn=(t,fn,c)=>h('button',{class:'btn '+(c||''),type:'button',onclick:fn},t);
 bar.append(undo,redo,reset,other,info,btn('🔍−',()=>zm(1/1.25),'s'),btn('🔍+',()=>zm(1.25),'s'),btn('⤢ Προσαρμογή',()=>{zoom=0;applyZoom()},'s'),btn('1:1',()=>{zoom=1;applyZoom()},'s'),zl);
 /* ── κοινή διαχείριση ποντικιού/αφής στο overlay ── */
 let tool_={down:null,move:null,up:null};
 const pt=e=>{const r=ov.getBoundingClientRect();return[(e.clientX-r.left)*ov.width/r.width,(e.clientY-r.top)*ov.height/r.height,ov.width/r.width]};
 let drag=false;
 ov.addEventListener('pointerdown',e=>{if(!tool_.down)return;e.preventDefault();drag=true;try{ov.setPointerCapture(e.pointerId)}catch(_){}tool_.down(...pt(e))});
 ov.addEventListener('pointermove',e=>{const p=pt(e);if(drag&&tool_.move){e.preventDefault();tool_.move(...p)}else if(tool_.hover)tool_.hover(...p)});
 const end=e=>{if(!drag)return;drag=false;if(tool_.up)tool_.up(...pt(e))};ov.addEventListener('pointerup',end);ov.addEventListener('pointercancel',end);
 /* ── καρτέλες ── */
 let cl=null;
 function enter(k){tab=k;tool_={};ox.clearRect(0,0,ov.width,ov.height);ov.style.cursor='crosshair';ctl.innerHTML='';tabs.querySelectorAll('button').forEach(bt=>bt.classList.toggle('on',bt.dataset.k===k));({crop:tCrop,size:tSize,rot:tRot,bg:tBg,col:tCol,draw:tDraw})[k]()}
 /* Περικοπή */
 function tCrop(){let rc=null,ratio=0,mode=null,hd=null,st0=null;const W=()=>cv.width,Hh=()=>cv.height;
  const sel=h('select',null,[['0','Ελεύθερο'],['1','1:1'],['1.3333','4:3'],['1.5','3:2'],['1.7778','16:9'],['0.75','3:4'],['0.5625','9:16']].map(([v,t])=>h('option',{value:v},t)));
  const lab=h('span',{class:'mu'});
  const fit=()=>{if(!ratio)return;let w=rc.w,hh=w/ratio;if(hh>Hh()){hh=Hh();w=hh*ratio}if(w>W()){w=W();hh=w/ratio}const cx=rc.x+rc.w/2,cy=rc.y+rc.h/2;rc={x:clamp(cx-w/2,0,W()-w),y:clamp(cy-hh/2,0,Hh()-hh),w,h:hh}};
  const draw=()=>{ox.clearRect(0,0,ov.width,ov.height);if(!rc)return;const k=ov.width/ov.getBoundingClientRect().width||1;
   ox.fillStyle='rgba(0,0,0,.5)';ox.fillRect(0,0,ov.width,rc.y);ox.fillRect(0,rc.y+rc.h,ov.width,ov.height-rc.y-rc.h);ox.fillRect(0,rc.y,rc.x,rc.h);ox.fillRect(rc.x+rc.w,rc.y,ov.width-rc.x-rc.w,rc.h);
   ox.strokeStyle='#fff';ox.lineWidth=2*k;ox.strokeRect(rc.x,rc.y,rc.w,rc.h);ox.lineWidth=k;ox.strokeStyle='rgba(255,255,255,.5)';ox.beginPath();for(let i=1;i<3;i++){ox.moveTo(rc.x+rc.w*i/3,rc.y);ox.lineTo(rc.x+rc.w*i/3,rc.y+rc.h);ox.moveTo(rc.x,rc.y+rc.h*i/3);ox.lineTo(rc.x+rc.w,rc.y+rc.h*i/3)}ox.stroke();
   ox.fillStyle='#fff';ox.strokeStyle='#1a1446';ox.lineWidth=k;HP().forEach(([px,py])=>{ox.fillRect(px-6*k,py-6*k,12*k,12*k);ox.strokeRect(px-6*k,py-6*k,12*k,12*k)});
   lab.textContent=Math.round(rc.w)+' × '+Math.round(rc.h)+' px'};
  const HP=()=>[[0,0],[.5,0],[1,0],[0,.5],[1,.5],[0,1],[.5,1],[1,1]].map(([a,b])=>[rc.x+rc.w*a,rc.y+rc.h*b,a*2-1,b*2-1]);
  const hit=(px,py,k)=>{for(const p of HP())if(Math.abs(px-p[0])<=14*k&&Math.abs(py-p[1])<=14*k)return p;return null};
  rc={x:W()*.1,y:Hh()*.1,w:W()*.8,h:Hh()*.8};
  sel.onchange=()=>{ratio=+sel.value;fit();draw()};
  const rs=(dx,dy,px,py)=>{let l=st0.x,t=st0.y,r=st0.x+st0.w,b=st0.y+st0.h;px=clamp(px,0,W());py=clamp(py,0,Hh());
   if(dx<0)l=px;if(dx>0)r=px;if(dy<0)t=py;if(dy>0)b=py;if(l>r)[l,r]=[r,l];if(t>b)[t,b]=[b,t];let w=r-l,hh=b-t;
   if(ratio){if(dx&&dy){if(w/Math.max(hh,1e-6)>ratio)w=hh*ratio;else hh=w/ratio;const ax=dx<0?st0.x+st0.w:st0.x,ay=dy<0?st0.y+st0.h:st0.y;l=dx<0?ax-w:ax;t=dy<0?ay-hh:ay}
    else if(dx){hh=w/ratio;const cy=st0.y+st0.h/2;t=cy-hh/2;l=dx<0?st0.x+st0.w-w:st0.x}else{w=hh*ratio;const cx=st0.x+st0.w/2;l=cx-w/2;t=dy<0?st0.y+st0.h-hh:st0.y}
    if(w>W()||hh>Hh()||l<0||t<0||l+w>W()||t+hh>Hh()){const k=Math.min(1,W()/w,Hh()/hh);w*=k;hh*=k;l=clamp(l,0,W()-w);t=clamp(t,0,Hh()-hh)}}
   rc={x:l,y:t,w:Math.max(8,w),h:Math.max(8,hh)}};
  tool_.down=(px,py,k)=>{const p=hit(px,py,k);st0={...rc};if(p){mode='rs';hd=[p[2],p[3]]}else if(px>=rc.x&&px<=rc.x+rc.w&&py>=rc.y&&py<=rc.y+rc.h){mode='mv';hd=[px-rc.x,py-rc.y]}else{mode='new';rc={x:px,y:py,w:8,h:8};st0={x:px,y:py,w:0,h:0};hd=[1,1]}};
  tool_.move=(px,py)=>{if(mode==='mv'){rc.x=clamp(px-hd[0],0,W()-rc.w);rc.y=clamp(py-hd[1],0,Hh()-rc.h)}else rs(hd[0],hd[1],px,py);draw()};
  tool_.up=()=>{mode=null};
  tool_.hover=(px,py,k)=>{const p=hit(px,py,k);ov.style.cursor=p?(p[2]*p[3]?(p[2]===p[3]?'nwse-resize':'nesw-resize'):p[2]?'ew-resize':'ns-resize'):(px>=rc.x&&px<=rc.x+rc.w&&py>=rc.y&&py<=rc.y+rc.h?'move':'crosshair')};
  ctl.append(R(h('label',null,'Αναλογία',sel),lab),R(btn('✂ Περικοπή',()=>{const d=x.getImageData(Math.round(rc.x),Math.round(rc.y),Math.round(rc.w),Math.round(rc.h));setSize(d.width,d.height);x.putImageData(d,0,0);commit();enter('crop')},'g'),btn('Ακύρωση',()=>enter('crop'),'s')),h('div',{class:'mu'},'Σύρε πάνω στην εικόνα για να διαλέξεις περιοχή.'));
  draw()}
 /* Μέγεθος */
 function tSize(){const wI=h('input',{type:'number',min:'1',value:String(cv.width)}),hI=h('input',{type:'number',min:'1',value:String(cv.height)}),lk=h('input',{type:'checkbox',checked:true}),un=h('select',null,h('option',{value:'px'},'px'),h('option',{value:'%'},'%'));
  const ar=cv.width/cv.height;let last='w';
  wI.oninput=()=>{last='w';if(lk.checked)hI.value=un.value==='%'?wI.value:Math.max(1,Math.round(+wI.value/ar))};hI.oninput=()=>{last='h';if(lk.checked)wI.value=un.value==='%'?hI.value:Math.max(1,Math.round(+hI.value*ar))};
  un.onchange=()=>{if(un.value==='%'){wI.value=hI.value=100}else{wI.value=cv.width;hI.value=cv.height}};
  ctl.append(R(h('label',null,'Πλάτος',wI),h('label',null,'Ύψος',hI),un,h('label',null,lk,'🔒 Ίδια αναλογία')),R(btn('Εφαρμογή',()=>{let nw=+wI.value,nh=+hI.value;if(un.value==='%'){nw=Math.round(cv.width*nw/100);nh=Math.round(cv.height*nh/100)}nw=Math.round(nw);nh=Math.round(nh);
   if(!(nw>0&&nh>0))return;if(nw*nh>5e7){alert('Πολύ μεγάλη εικόνα. Διάλεξε μικρότερο μέγεθος.');return}
   const o=scaleTo(cv,nw,nh);setSize(nw,nh);x.clearRect(0,0,nw,nh);x.drawImage(o,0,0);commit();enter('size')},'g')))}
 /* Στροφή */
 function tRot(){const T=(fn,nw,nh)=>{const c=document.createElement('canvas');c.width=nw;c.height=nh;const q=c.getContext('2d');fn(q);const w0=cv.width,h0=cv.height;setSize(nw,nh);x.clearRect(0,0,nw,nh);x.drawImage(c,0,0);commit();enter('rot')};
  const src=()=>{const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);return c};
  ctl.append(R(btn('⟲ 90° αριστερά',()=>{const s=src();T(q=>{q.translate(0,s.width);q.rotate(-Math.PI/2);q.drawImage(s,0,0)},s.height,s.width)}),btn('⟳ 90° δεξιά',()=>{const s=src();T(q=>{q.translate(s.height,0);q.rotate(Math.PI/2);q.drawImage(s,0,0)},s.height,s.width)}),btn('↔ Αναστροφή',()=>{const s=src();T(q=>{q.translate(s.width,0);q.scale(-1,1);q.drawImage(s,0,0)},s.width,s.height)}),btn('↕ Αναστροφή',()=>{const s=src();T(q=>{q.translate(0,s.height);q.scale(1,-1);q.drawImage(s,0,0)},s.width,s.height)})))}
 /* Φόντο */
 function tBg(){const base=snap();let sub='click',size=Math.max(10,Math.round(Math.min(cv.width,cv.height)/25)),last=null,pts=[],mx=0,my=0;
  const tol=rng(0,100,15,()=>{}),soft=rng(0,10,2,()=>{}),ev=h('input',{type:'checkbox'}),keep=h('input',{type:'checkbox',checked:true});
  const bc=document.createElement('canvas');bc.width=base.width;bc.height=base.height;bc.getContext('2d').putImageData(base,0,0);
  const sz=rng(4,Math.max(60,Math.round(Math.min(cv.width,cv.height)/6)),size,v=>size=v);
  let mask=null,busy=false,p0=null;const say=h('div',{class:'mu'}),ens=rng(20,80,50,()=>{});
  const aiRun=async()=>{if(busy)return;busy=true;try{if(!mask){const c=document.createElement('canvas');c.width=base.width;c.height=base.height;c.getContext('2d').putImageData(base,0,0);mask=await aiMask(c,t=>say.textContent=t)}
   if(mask.ot==null){const hs=new Array(256).fill(0);for(let i=0;i<mask.length;i++)hs[mask[i]]++;let tot=mask.length,sm=0;for(let i=0;i<256;i++)sm+=i*hs[i];let wb=0,sb=0,best=0,th=128;for(let i=0;i<256;i++){wb+=hs[i];if(!wb)continue;const wf=tot-wb;if(!wf)break;sb+=i*hs[i];const mb=sb/wb,mf=(sm-sb)/wf,v=wb*wf*(mb-mf)*(mb-mf);if(v>best){best=v;th=i}}mask.ot=th/255}
   const c0=clamp(mask.ot+(+ens.value-50)/100,.1,.9),lo=c0-.12,hi=c0+.12,id=new ImageData(new Uint8ClampedArray(base.data),base.width,base.height),d=id.data;
   for(let i=0;i<mask.length;i++){let a=clamp((mask[i]/255-lo)/(hi-lo),0,1);a=a*a*(3-2*a);d[i*4+3]=Math.round(d[i*4+3]*a)}
   x.putImageData(id,0,0);commit();say.textContent='Έτοιμο. Διόρθωσε με τα εργαλεία από κάτω.'}catch(e){say.textContent='⚠️ Δεν δούλεψε η αυτόματη αφαίρεση σε αυτόν τον browser. Δοκίμασε τα εργαλεία από κάτω.'}busy=false};
  const T=[['click','🪄 Κλικ στο φόντο'],['lasso','⭕ Γύρω από το αντικείμενο'],['rect','⬜ Ορθογώνιο'],['erase','🧽 Γόμα'],['back','↩ Επαναφορά']],tb=h('div',{class:'tabs'});
  const rowT=R(h('label',null,'Ανοχή',tol),h('label',null,ev,'Όλες οι περιοχές με αυτό το χρώμα')),rowL=R(h('label',null,keep,'Κράτα ό,τι είναι μέσα')),rowB=R(h('label',null,'Μέγεθος',sz)),help=h('div',{class:'mu'});
  const H_={click:'Πάτα πάνω στο φόντο που θες να φύγει.',rect:'Σύρε ένα ορθογώνιο. Σβήνει ό,τι είναι μέσα (ή κρατά μόνο αυτό, αν το επιλέξεις).',lasso:'Σχεδίασε με το δάχτυλο ή το ποντίκι γύρω από το αντικείμενο.',erase:'Σύρε πάνω στα σημεία που θες να σβηστούν.',back:'Σύρε πάνω στα σημεία που έσβησες κατά λάθος.'};
  const set=k=>{if(k!==sub){if(k==='rect')keep.checked=false;else if(k==='lasso')keep.checked=true}sub=k;tb.querySelectorAll('button').forEach(e=>e.classList.toggle('on',e.dataset.k===k));rowT.style.display=k==='click'?'':'none';rowL.style.display=k==='lasso'||k==='rect'?'':'none';rowB.style.display=k==='erase'||k==='back'?'':'none';help.textContent=H_[k];ox.clearRect(0,0,ov.width,ov.height)};
  T.forEach(([k,t])=>tb.append(h('button',{type:'button','data-k':k,onclick:()=>set(k)},t)));
  const stroke=(px,py)=>{x.save();x.lineCap=x.lineJoin='round';x.lineWidth=size;if(sub==='erase'){x.globalCompositeOperation='destination-out';x.strokeStyle='#000'}else{x.globalCompositeOperation='source-over';x.strokeStyle=x.createPattern(bc,'no-repeat')}
   x.beginPath();x.moveTo(last[0],last[1]);x.lineTo(px+.01,py);x.stroke();x.restore();last=[px,py]};
  const ring=(px,py,k)=>{ox.clearRect(0,0,ov.width,ov.height);ox.lineWidth=2*k;ox.strokeStyle='#fff';ox.beginPath();ox.arc(px,py,size/2,0,7);ox.stroke();ox.lineWidth=k;ox.strokeStyle='#1a1446';ox.beginPath();ox.arc(px,py,size/2,0,7);ox.stroke()};
  const lasso=k=>{ox.clearRect(0,0,ov.width,ov.height);if(pts.length<2)return;ox.beginPath();pts.forEach((p,i)=>i?ox.lineTo(p[0],p[1]):ox.moveTo(p[0],p[1]));ox.closePath();ox.fillStyle='rgba(255,255,255,.25)';ox.fill();ox.lineWidth=3*k;ox.strokeStyle='#fff';ox.stroke();ox.setLineDash([8*k,6*k]);ox.lineWidth=1.5*k;ox.strokeStyle='#1a1446';ox.stroke();ox.setLineDash([])};
  tool_.down=(px,py,k)=>{mx=k;
   if(sub==='click'){const X=clamp(Math.round(px),0,cv.width-1),Y=clamp(Math.round(py),0,cv.height-1),id=snap(),i=Y*cv.width+X,d=id.data;removeBg(cv.width,cv.height,id,[d[i*4],d[i*4+1],d[i*4+2]],+tol.value,ev.checked,+soft.value,ev.checked?-1:i);x.putImageData(id,0,0);commit();return}
   if(sub==='lasso'||sub==='rect'){pts=[[px,py]];p0=[px,py];return}
   last=[px,py];stroke(px,py)};
  tool_.move=(px,py,k)=>{if(sub==='rect'){if(pts.length){pts=[p0,[px,p0[1]],[px,py],[p0[0],py]];lasso(k)}}else if(sub==='lasso'){if(pts.length){pts.push([px,py]);lasso(k)}}else if(sub!=='click'&&last){stroke(px,py);ring(px,py,k)}};
  tool_.up=()=>{if((sub==='lasso'||sub==='rect')&&pts.length){if(pts.length>=4){x.save();x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();if(keep.checked){x.globalCompositeOperation='destination-in';x.fillStyle='#000';x.fill()}else{x.globalCompositeOperation='destination-out';x.fillStyle='#000';x.fill()}x.restore();commit()}pts=[];ox.clearRect(0,0,ov.width,ov.height)}
   else if(last){last=null;commit()}};
  tool_.hover=(px,py,k)=>{if(sub==='erase'||sub==='back')ring(px,py,k)};
  const corner=()=>{const d=x.getImageData(0,0,1,1).data;return[d[0],d[1],d[2]]};
  ctl.append(R(btn('🤖 Αυτόματη αφαίρεση φόντου',aiRun,'g')),R(h('label',null,'Ένταση',ens)),say,h('hr'),tb,rowT,rowL,rowB,R(h('label',null,'Απαλές άκρες',soft)),help,R(btn('▫️ Απλή (από τις άκρες)',()=>{const id=snap();removeBg(cv.width,cv.height,id,corner(),+tol.value,false,+soft.value,-1);x.putImageData(id,0,0);commit()},'s')));
  set('click')}
 /* Χρώματα */
 function tCol(){const base=snap(),o={b:0,c:0,s:0,f:''};let raf=0;const go=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>x.putImageData(adjust(base,o),0,0))};
  const mk=(t,k)=>{const r=rng(-100,100,0,v=>{o[k]=v;go()});return h('label',null,t,r)};
  const fl=h('select',null,[['','Καμία'],['bw','Ασπρόμαυρη'],['sepia','Σέπια'],['inv','Αρνητικό']].map(([v,t])=>h('option',{value:v},t)));fl.onchange=()=>{o.f=fl.value;go()};
  ctl.append(R(mk('☀️ Φωτεινότητα','b'),mk('◐ Αντίθεση','c'),mk('🌈 Κορεσμός','s')),R(h('label',null,'Φίλτρο',fl)),R(btn('Εφαρμογή',()=>{x.putImageData(adjust(base,o),0,0);commit();enter('col')},'g'),btn('Επαναφορά',()=>enter('col'),'s')))}
 /* Σχέδιο */
 function tDraw(){let sub='brush',last=null,col='#ef4444',bs=Math.max(3,Math.round(Math.min(cv.width,cv.height)/80)),ts=Math.max(20,Math.round(cv.height/12));
  const cI=h('input',{type:'color',value:col}),mode=h('select',null,h('option',{value:'brush'},'🖌 Πινέλο'),h('option',{value:'text'},'🔤 Κείμενο')),tx=h('input',{type:'text',placeholder:'Κείμενο',style:'width:200px'}),bd=h('input',{type:'checkbox',checked:true});
  const bsR=rng(1,Math.max(60,Math.round(Math.min(cv.width,cv.height)/10)),bs,v=>bs=v),tsR=rng(10,Math.max(200,cv.height/2|0),ts,v=>ts=v);
  const bl=h('label',null,'Πάχος',bsR),tl=h('label',null,'Μέγεθος γραμμάτων',tsR),tb=h('label',null,tx),bdl=h('label',null,bd,'Έντονα');
  const sync=()=>{sub=mode.value;[tl,tb,bdl].forEach(e=>e.style.display=sub==='text'?'':'none');bl.style.display=sub==='brush'?'':'none'};mode.onchange=sync;cI.oninput=()=>col=cI.value;
  tool_.down=(px,py)=>{if(sub==='text'){const t=tx.value.trim();if(!t){tx.focus();return}x.save();x.font=(bd.checked?'bold ':'')+ts+'px system-ui,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=Math.max(2,ts/8);x.strokeStyle='rgba(255,255,255,.85)';x.strokeText(t,px,py);x.fillStyle=col;x.fillText(t,px,py);x.restore();commit();return}
   last=[px,py];x.save();x.fillStyle=col;x.beginPath();x.arc(px,py,bs/2,0,7);x.fill();x.restore()};
  tool_.move=(px,py)=>{if(sub!=='brush'||!last)return;x.save();x.strokeStyle=col;x.lineWidth=bs;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(last[0],last[1]);x.lineTo(px,py);x.stroke();x.restore();last=[px,py]};
  tool_.hover=(px,py,k)=>{ox.clearRect(0,0,ov.width,ov.height);if(sub==='brush'){ox.lineWidth=2*k;ox.strokeStyle='#fff';ox.beginPath();ox.arc(px,py,bs/2,0,7);ox.stroke();ox.lineWidth=k;ox.strokeStyle='#1a1446';ox.beginPath();ox.arc(px,py,bs/2,0,7);ox.stroke()}};
  tool_.up=()=>{if(last){last=null;commit()}};
  ctl.append(R(h('label',null,'Εργαλείο',mode),h('label',null,'Χρώμα',cI),bl,tl,tb,bdl),h('div',{class:'mu'},'Πινέλο: σύρε. Κείμενο: γράψε και πάτησε πάνω στην εικόνα.'));sync()}
 /* Λήψη */
 const fmt=h('select',null,h('option',{value:'png'},'PNG (με διαφάνεια)'),h('option',{value:'jpg'},'JPG'),h('option',{value:'webp'},'WebP')),q=h('input',{type:'range',min:'40',max:'100',value:'90',style:'width:120px'});
 const dl=btn('⬇ Λήψη εικόνας',()=>{const f=fmt.value,mime={png:'image/png',jpg:'image/jpeg',webp:'image/webp'}[f];let c=cv;
  if(f==='jpg'){c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const z=c.getContext('2d');z.fillStyle='#fff';z.fillRect(0,0,c.width,c.height);z.drawImage(cv,0,0)}
  c.toBlob(bl=>{if(!bl)return;const u=URL.createObjectURL(bl),a=h('a',{href:u,download:name+'-edit.'+f});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)},mime,+q.value/100)},'g');
 const out=h('div',{class:'card'},R(h('label',null,'Μορφή',fmt),h('label',null,'Ποιότητα',q),dl));
 ed.append(bar,tabs,h('div',{class:'ed-main'},ctl,view),out);root.append(drop,inp,msg,ed);b.append(root);
 /* πλήκτρα και επικόλληση */
 const kd=e=>{if(!hi<0&&ed.style.display==='none')return;const el=e.target;if(el&&/INPUT|TEXTAREA|SELECT/.test(el.tagName)&&el.type!=='range'&&el.type!=='checkbox')return;
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();if(hi>0)show(hi-1)}else if((e.ctrlKey||e.metaKey)&&(e.key.toLowerCase()==='y'||(e.shiftKey&&e.key.toLowerCase()==='z'))){e.preventDefault();if(hi<Hs.length-1)show(hi+1)}};
 const ps=e=>{const it=[...(e.clipboardData&&e.clipboardData.items||[])].find(i=>i.type.startsWith('image/'));if(it){const f=it.getAsFile();if(f)open(f)}};
 document.addEventListener('keydown',kd);document.addEventListener('paste',ps);
 return()=>{document.removeEventListener('keydown',kd);document.removeEventListener('paste',ps)}}});
})();
