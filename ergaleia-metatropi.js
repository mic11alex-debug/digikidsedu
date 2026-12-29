/* Μετατροπή εικόνων + αφαίρεση φόντου: δικό μας εργαλείο, δουλεύει μόνο στον browser. Χρησιμοποιεί τους κωδικοποιητές του ergaleia-eikones.js */
(function(){
const D=window.DKIMG;if(!D)return;
const SV="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#fef3c7'/><g stroke='#1a1446' stroke-width='3' stroke-linejoin='round' stroke-linecap='round'><rect x='6' y='12' width='42' height='42' rx='6' fill='#38bdf8'/><circle cx='19' cy='25' r='5' fill='#fbbf24'/><path d='M7 50l14-17 11 12 6-6 10 11v4a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4z' fill='#4ade80'/><g transform='translate(45 20) rotate(45) scale(.72)'><rect x='-5' y='-18' width='10' height='27' fill='#fbbf24'/><path d='M-5 9h10l-5 11z' fill='#fde7b0'/><rect x='-5' y='-25' width='10' height='7' rx='2.5' fill='#f472b6'/></g></g></svg>";
const st=document.createElement('style');st.textContent=`
.mt-pv{background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/16px 16px;border:3px solid var(--line);border-radius:14px;display:inline-block;max-width:100%;line-height:0}
.mt-pv canvas{max-width:100%;height:auto;cursor:crosshair;border-radius:10px}
`;document.head.appendChild(st);
const FM=[['png','PNG'],['jpg','JPG'],['webp','WebP'],['gif','GIF'],['bmp','BMP'],['tif','TIFF']];
const CANAV=(()=>{try{return document.createElement('canvas').toDataURL('image/avif').indexOf('data:image/avif')==0}catch(e){return false}})();
async function load(f){const url=URL.createObjectURL(f);
 const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=url});
 if(img)return{img,url,w:img.naturalWidth,h:img.naturalHeight};
 URL.revokeObjectURL(url);let c;
 if(D.isExt(f,/\.tiff?$|tiff/i))c=await D.tiff(await f.arrayBuffer());else if(D.isExt(f,/\.hei[cf]$|hei[cf]/i))c=await D.heic(await f.arrayBuffer());else return null;
 const u=await new Promise(r=>c.toBlob(bl=>r(URL.createObjectURL(bl)),'image/jpeg',.8));return{img:c,url:u,w:c.width,h:c.height}}
/* Αφαίρεση φόντου: από τις άκρες προς τα μέσα (ή παντού), με απαλές ακμές */
function removeBg(cv,bg,tol,everywhere){const W=cv.width,H=cv.height,x=cv.getContext('2d'),id=x.getImageData(0,0,W,H),d=id.data;
 if(!bg){const pts=[[0,0],[W-1,0],[0,H-1],[W-1,H-1]],s=[0,0,0];for(const[a,b]of pts){const k=(b*W+a)*4;s[0]+=d[k];s[1]+=d[k+1];s[2]+=d[k+2]}bg=s.map(v=>v/4)}
 const thr=tol*2.5,soft=thr*1.5,dist=k=>Math.sqrt((d[k]-bg[0])**2+(d[k+1]-bg[1])**2+(d[k+2]-bg[2])**2);
 const gone=new Uint8Array(W*H);
 if(everywhere){for(let i=0;i<W*H;i++)if(d[i*4+3]&&dist(i*4)<=thr)gone[i]=1}
 else{const q=new Int32Array(W*H);let h=0,t=0;const push=i=>{if(!gone[i]&&dist(i*4)<=thr){gone[i]=1;q[t++]=i}};
  for(let a=0;a<W;a++){push(a);push((H-1)*W+a)}for(let b=0;b<H;b++){push(b*W);push(b*W+W-1)}
  while(h<t){const i=q[h++],px=i%W;if(px>0)push(i-1);if(px<W-1)push(i+1);if(i>=W)push(i-W);if(i<W*(H-1))push(i+W)}}
 for(let i=0;i<W*H;i++){const k=i*4;if(gone[i]){d[k+3]=0;continue}
  const px=i%W,nb=(px>0&&gone[i-1])||(px<W-1&&gone[i+1])||(i>=W&&gone[i-W])||(i<W*(H-1)&&gone[i+W]);
  if(nb){const e=dist(k);if(e<soft)d[k+3]=Math.round(255*Math.max(0,(e-thr)/(soft-thr)))}}
 x.putImageData(id,0,0)}
tool({id:'metatropi',g:1,icon:'🔄',bg:'#fde68a',img:"data:image/svg+xml,"+encodeURIComponent(SV),
title:'Μετατροπή εικόνων',desc:'Αλλάζεις τη μορφή των φωτογραφιών. Μπορείς και να αφαιρέσεις το φόντο.',run(b){
 let items=[],cur=0,pick=null;
 const inp=h('input',{type:'file',accept:'image/*,.heic,.heif,.tif,.tiff,.bmp,.avif,.jpg,.jpeg',multiple:true,style:'display:none'});
 const drop=h('div',{class:'ei-drop',tabindex:0},'📂 Ρίξε εικόνες εδώ ή πάτησε');
 const hint=h('div',{class:'mu',style:'text-align:center;margin:6px 0'},'JPG, PNG, WebP, AVIF, GIF, BMP, TIFF, HEIC');
 const fmt=h('select',null,FM.map(f=>h('option',{value:f[0]},f[1])),CANAV?h('option',{value:'avif'},'AVIF'):null);
 const q=h('input',{type:'range',min:30,max:100,value:90}),qv=h('span',null,'90%');
 const rm=h('input',{type:'checkbox'}),every=h('input',{type:'checkbox'});
 const tol=h('input',{type:'range',min:1,max:100,value:30}),tv=h('span',null,'30');
 const mask=h('input',{type:'text',value:'%F'});
 const sv=store.get('metatropi',null);if(sv){try{fmt.value=sv.f;q.value=sv.q;mask.value=sv.k;tol.value=sv.t}catch(e){}}
 const fld=(l,...c)=>h('div',null,h('label',{class:'f',style:'margin-top:0'},l),...c);
 const qBox=fld('Ποιότητα ',q);qBox.firstChild.append(qv);const tBox=fld('Ένταση ',tol);tBox.firstChild.append(tv);
 const fBox=fld('Μορφή',fmt);
 const rmL=h('label',{style:'font-weight:800;display:flex;gap:8px;align-items:center;font-size:17px'},rm,'✂️ Αφαίρεση φόντου (βγαίνει PNG)');
 const evL=h('label',{style:'font-weight:700;display:flex;gap:8px;align-items:center'},every,'Και μέσα στην εικόνα (όχι μόνο στις άκρες)');
 const auto=h('button',{class:'btn s',type:'button'},'Αυτόματο χρώμα');
 const hint2=h('div',{class:'mu'},'Πάτησε πάνω στην εικόνα στο χρώμα που θες να φύγει.');
 const pvC=h('canvas'),pvW=h('div',{class:'mt-pv'},pvC),bgBox=h('div',null,evL,tBox,hint2,h('div',{class:'row'},auto),pvW);
 const set=h('div',{class:'ei-set'},fBox,qBox,fld('Όνομα αρχείου (%F = όνομα)',mask));
 const list=h('div',{class:'ei-list'}),info=h('div',{class:'mu'});
 const go=h('button',{class:'btn g',type:'button'},'⬇ Κατέβασμα εικόνων'),zp=h('button',{class:'btn s',type:'button'},'Όλες σε ZIP'),clr=h('button',{class:'btn s',type:'button'},'Καθάρισμα');
 const bar=h('div',{class:'row'},go,zp,clr);
 function ui(){qv.textContent=q.value+'%';tv.textContent=tol.value;
  const png=rm.checked;fmt.disabled=png;if(png)fmt.value='png';
  qBox.style.display=/^(png|gif|bmp|tif)$/.test(fmt.value)?'none':'';bgBox.style.display=rm.checked&&items.length?'':'none';
  bar.style.display=items.length?'':'none';info.textContent=items.length?items.length+' εικόνες':'';
  store.set('metatropi',{f:fmt.value,q:q.value,k:mask.value,t:tol.value})}
 function full(it){const c=document.createElement('canvas');c.width=it.w;c.height=it.h;const x=c.getContext('2d');x.drawImage(it.img,0,0);return c}
 function prev(){if(!rm.checked||!items.length)return;const it=items[Math.min(cur,items.length-1)],s=Math.min(1,600/Math.max(it.w,it.h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(it.w*s));c.height=Math.max(1,Math.round(it.h*s));c.getContext('2d').drawImage(it.img,0,0,c.width,c.height);
  it.small=c.cloneNode();it.small.getContext('2d').drawImage(c,0,0);
  removeBg(c,pick,+tol.value,every.checked);pvC.width=c.width;pvC.height=c.height;pvC.getContext('2d').clearRect(0,0,c.width,c.height);pvC.getContext('2d').drawImage(c,0,0)}
 pvC.onclick=e=>{const it=items[cur];if(!it||!it.small)return;const r=pvC.getBoundingClientRect(),px=Math.floor((e.clientX-r.left)/r.width*it.small.width),py=Math.floor((e.clientY-r.top)/r.height*it.small.height),d=it.small.getContext('2d').getImageData(px,py,1,1).data;pick=[d[0],d[1],d[2]];prev()};
 auto.onclick=()=>{pick=null;prev()};
 [rm,every,tol].forEach(e=>e.oninput=()=>{ui();prev()});[fmt,q,mask].forEach(e=>e.oninput=ui);
 function draw(){list.innerHTML='';items.forEach((it,i)=>{const x=h('button',{class:'x',type:'button','aria-label':'Αφαίρεση',onclick:e=>{e.stopPropagation();URL.revokeObjectURL(it.url);items.splice(i,1);cur=0;draw()}},'×');
  list.append(h('div',{class:'ei-it',style:'cursor:pointer;'+(i==cur&&rm.checked?'border-color:var(--grape)':''),onclick:()=>{cur=i;draw()}},x,h('img',{src:it.url,alt:''}),h('b',{title:it.name},it.name),h('span',{class:'mu'},it.w+'×'+it.h+' · '+D.kb(it.size))))});ui();prev()}
 async function add(fs){const bad=[];for(const f of fs){if(!D.isExt(f,/^image\/|\.(jpe?g|png|webp|avif|gif|bmp|tiff?|hei[cf])$/i))continue;let r=null;try{r=await load(f)}catch(e){}
  if(!r){bad.push(f.name);continue}items.push({name:f.name,base:f.name.replace(/\.[^.]+$/,''),size:f.size,img:r.img,url:r.url,w:r.w,h:r.h})}
  draw();if(bad.length)info.textContent='Δεν διαβάστηκαν: '+bad.join(', ')}
 function enc(c,f){if(f=='bmp')return Promise.resolve(D.encBMP(c));if(f=='tif')return Promise.resolve(D.encTIFF(c));if(f=='gif')return Promise.resolve(D.encGIF(c));
  const mt={jpg:'image/jpeg',png:'image/png',webp:'image/webp',avif:'image/avif'}[f];return new Promise(r=>c.toBlob(r,mt,q.value/100))}
 async function conv(it){const f=fmt.value,c=full(it);if(rm.checked)removeBg(c,pick,+tol.value,every.checked);
  else if(f=='jpg'||f=='gif'||f=='bmp'||f=='tif'){const c2=document.createElement('canvas');c2.width=c.width;c2.height=c.height;const x=c2.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(c,0,0);return{blob:await enc(c2,f),f}}
  else if(f=='jpg'){}
  const f2=rm.checked?'png':f;return{blob:await enc(c,f2),f:f2}}
 async function run2(zipIt){if(!items.length)return;go.disabled=zp.disabled=true;const t0=go.textContent;go.textContent='Περίμενε…';
  try{const res=[],seen={};for(const it of items){const r=await conv(it);let n=(mask.value.trim()||'%F').replace(/%F/g,it.base).replace(/%W/g,it.w).replace(/%H/g,it.h).replace(/[\\/:*?"<>|]/g,'_')+'.'+r.f;if(seen[n]){const k=++seen[n];n=n.replace(/(\.[^.]+)$/,'-'+k+'$1')}else seen[n]=1;res.push({name:n,blob:r.blob})}
   const dl=(bl,name)=>{const a=h('a');a.href=URL.createObjectURL(bl);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000)};
   if(zipIt&&res.length>1)dl(await D.zip(res),'εικόνες.zip');else for(const r of res){dl(r.blob,r.name);await new Promise(z=>setTimeout(z,350))}
   info.textContent='Έτοιμο ✔'}catch(e){info.textContent='Σφάλμα: '+e.message}go.disabled=zp.disabled=false;go.textContent=t0}
 go.onclick=()=>run2(false);zp.onclick=()=>run2(true);
 drop.onclick=()=>inp.click();drop.onkeydown=e=>{if(e.key=='Enter'||e.key==' ')inp.click()};
 inp.onchange=()=>{add([...inp.files]);inp.value=''};
 ['dragenter','dragover'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.add('on')}));
 ['dragleave','drop'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.remove('on')}));
 drop.addEventListener('drop',e=>add([...e.dataTransfer.files]));
 clr.onclick=()=>{items.forEach(i=>URL.revokeObjectURL(i.url));items=[];cur=0;draw()};
 b.append(h('div',{class:'card'},drop,hint,inp,set,rmL,bgBox),info,list,bar);draw();
 return()=>items.forEach(i=>URL.revokeObjectURL(i.url))}});
})();
