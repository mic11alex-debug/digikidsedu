/* Αλλαγή μεγέθους εικόνων: δικό μας εργαλείο, δουλεύει μόνο στον browser (Canvas). Πολλές εικόνες, μέγεθος, μορφή, ποιότητα, ZIP. */
(function(){
const st=document.createElement('style');st.textContent=`
.ei-drop{border:4px dashed var(--line);border-radius:22px;padding:26px 14px;text-align:center;font-weight:800;font-size:19px;cursor:pointer;background:var(--card)}
.ei-drop.on{background:var(--sun);color:#1a1446}
.ei-set{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin:12px 0}
.ei-set label{display:block;font-weight:800;margin-bottom:3px}
.ei-set select,.ei-set input[type=number]{width:100%}
.ei-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin:12px 0}
.ei-it{background:var(--card);border:3px solid var(--line);border-radius:16px;padding:8px;font-size:13px;position:relative;text-align:center}
.ei-it img{width:100%;height:100px;object-fit:contain;background:var(--paper);border-radius:10px;display:block}
.ei-it b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:4px}
.ei-it .x{position:absolute;top:4px;right:4px;width:28px;height:28px;border-radius:50%;border:2px solid var(--line);background:var(--bad);color:#fff;font-weight:800;cursor:pointer;line-height:1;padding:0}
.ei-it a{font-weight:800;color:var(--grape)}

.ei-nav{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}
.ei-nav button{font:800 16px "Anek Greek",system-ui;background:var(--card);color:var(--tx);border:3px solid var(--line);border-radius:12px;padding:6px 16px;cursor:pointer}
.ei-nav button.on{background:var(--grape);color:#fff;box-shadow:0 3px 0 var(--line)}
.ei-pv{display:grid;grid-template-columns:1fr 1fr;gap:12px}.ei-pv>div{background:var(--card);border:3px solid var(--line);border-radius:16px;padding:8px;text-align:center;font-weight:700}
.ei-pv img{max-width:100%;max-height:300px;background:repeating-conic-gradient(#ddd 0 25%,#fff 0 50%) 0 0/16px 16px;border-radius:8px}
@media(max-width:560px){.ei-pv{grid-template-columns:1fr}}
`;document.head.appendChild(st);
const crcT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=crcT[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
async function zip(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
 for(const f of files){const nm=enc.encode(f.name),d=new Uint8Array(await f.blob.arrayBuffer()),c=crc(d);
  const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint32(14,c,true);lh.setUint32(18,d.length,true);lh.setUint32(22,d.length,true);lh.setUint16(26,nm.length,true);
  parts.push(lh.buffer,nm,d);
  const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint32(16,c,true);ch.setUint32(20,d.length,true);ch.setUint32(24,d.length,true);ch.setUint16(28,nm.length,true);ch.setUint32(42,off,true);
  cen.push(ch.buffer,nm);off+=30+nm.length+d.length}
 let cs=0;for(const p of cen)cs+=p.byteLength||p.length;
 const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
 return new Blob([...parts,...cen,e.buffer],{type:'application/zip'})}

/* TIFF: δικός μας αποκωδικοποιητής (χωρίς συμπίεση, PackBits, LZW, Deflate· RGB, γκρι, παλέτα, 8/16 bit) */
function lzw(src){const out=[];let tab=[],bits=9,pos=0,buf=0,nb=0,prev=null;const reset=()=>{tab=[];for(let i=0;i<256;i++)tab[i]=[i];tab[256]=null;tab[257]=null;bits=9};reset();
 while(true){while(nb<bits){if(pos>=src.length)return Uint8Array.from(out);buf=(buf<<8)|src[pos++];nb+=8}
  const code=(buf>>(nb-bits))&((1<<bits)-1);nb-=bits;buf&=(1<<nb)-1;
  if(code==257)break;if(code==256){reset();prev=null;continue}
  let e;if(prev===null){e=tab[code]}else{if(code<tab.length&&tab[code])e=tab[code];else e=prev.concat(prev[0]);tab.push(prev.concat(e[0]))}
  for(const v of e)out.push(v);prev=e;const n=tab.length;bits=n>=2047?12:n>=1023?11:n>=511?10:9}
 return Uint8Array.from(out)}
function packbits(src){const o=[];for(let i=0;i<src.length;){const n=src[i++]<<24>>24;if(n>=0){for(let k=0;k<=n;k++)o.push(src[i++])}else if(n!=-128){const v=src[i++];for(let k=0;k<1-n;k++)o.push(v)}}return Uint8Array.from(o)}
async function inflate(u8){const ds=new DecompressionStream('deflate');const w=ds.writable.getWriter();w.write(u8);w.close();return new Uint8Array(await new Response(ds.readable).arrayBuffer())}
async function tiff(buf){const dv=new DataView(buf),le=dv.getUint16(0)==0x4949;if(!le&&dv.getUint16(0)!=0x4d4d)throw Error('tiff');
 const u16=o=>dv.getUint16(o,le),u32=o=>dv.getUint32(o,le);if(u16(2)!=42)throw Error('tiff');
 const ifd=u32(4),n=u16(ifd),T={};
 for(let i=0;i<n;i++){const o=ifd+2+i*12,tag=u16(o),ty=u16(o+2),cnt=u32(o+4),sz={1:1,2:1,3:2,4:4,5:8,6:1,7:1,8:2,9:4,10:8,11:4,12:8}[ty]||1;let po=cnt*sz>4?u32(o+8):o+8;const a=[];
  for(let k=0;k<cnt&&k<70000;k++){a.push(ty==3?u16(po+k*2):ty==4?u32(po+k*4):dv.getUint8(po+k))}T[tag]=a}
 if(T[322]||T[324])throw Error('tiles');
 const W=T[256][0],H=T[257][0],spp=(T[277]||[1])[0],bps=(T[258]||[1])[0],comp=(T[259]||[1])[0],ph=(T[262]||[1])[0],plan=(T[284]||[1])[0],pred=(T[317]||[1])[0],rps=(T[278]||[H])[0];
 if(plan!=1||(bps!=8&&bps!=16&&bps!=1))throw Error('tiff-format');
 const offs=T[273],cnts=T[279]||[],Bps=bps==16?2:1,rowBytes=bps==1?Math.ceil(W/8):W*spp*Bps,parts=[];
 for(let i=0;i<offs.length;i++){const len=cnts[i]||buf.byteLength-offs[i];let d=new Uint8Array(buf,offs[i],Math.min(len,buf.byteLength-offs[i]));
  if(comp==5)d=lzw(d);else if(comp==32773)d=packbits(d);else if(comp==8||comp==32946)d=await inflate(d);else if(comp!=1)throw Error('tiff-comp');
  if(pred==2&&bps==8){const rows=Math.floor(d.length/rowBytes);d=Uint8Array.from(d);for(let r=0;r<rows;r++)for(let x=spp;x<W*spp;x++)d[r*rowBytes+x]=(d[r*rowBytes+x]+d[r*rowBytes+x-spp])&255}
  parts.push(d)}
 const raw=new Uint8Array(parts.reduce((a,b)=>a+b.length,0));let p0=0;for(const d of parts){raw.set(d,p0);p0+=d.length}
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),o=im.data,cm=T[320],extra=(T[338]||[0])[0];
 const at=(r,col,ch)=>bps==16?raw[r*rowBytes+(col*spp+ch)*2+(le?1:0)]:raw[r*rowBytes+col*spp+ch];
 for(let r=0;r<H;r++)for(let col=0;col<W;col++){const k=(r*W+col)*4;let R,G,B,A=255;
  if(bps==1){const v=(raw[r*rowBytes+(col>>3)]>>(7-(col&7)))&1;R=G=B=(ph==0?1-v:v)*255}
  else if(ph==3){const i=at(r,col,0),m=cm.length/3;R=cm[i]>>8;G=cm[m+i]>>8;B=cm[2*m+i]>>8}
  else if(ph==2){R=at(r,col,0);G=at(r,col,1);B=at(r,col,2);if(spp>3&&extra)A=at(r,col,3)}
  else{R=G=B=at(r,col,0);if(ph==0){R=G=B=255-R}if(spp>1&&extra)A=at(r,col,1)}
  o[k]=R;o[k+1]=G;o[k+2]=B;o[k+3]=A}
 x.putImageData(im,0,0);return c}
let heifP=null;
function heifLib(){if(!heifP)heifP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='/vendor/libheif-bundle.js';s.onload=()=>ok(window.libheif);s.onerror=()=>no(Error('heic'));document.head.append(s)});return heifP}
async function heic(buf){const lib=(await heifLib())();const d=new lib.HeifDecoder(),im=d.decode(new Uint8Array(buf));if(!im.length)throw Error('heic');
 const i=im[0],W=i.get_width(),H=i.get_height(),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),id=x.createImageData(W,H);
 await new Promise((ok,no)=>i.display(id,r=>r?ok():no(Error('heic'))));x.putImageData(id,0,0);return c}
const isExt=(f,re)=>re.test(f.name)||re.test(f.type);
const kb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const PRE=[['Οθόνη υπολογιστή (1920×1080)',1920,1080,'fit'],['Web (1280×720)',1280,720,'fit'],['Email (800×600)',800,600,'fit'],['Τετράγωνο (1080×1080)',1080,1080,'square'],['Μικρή (256×256)',256,256,'fit'],['Εικονίδιο (64×64)',64,64,'crop']];
const MODES=[['fit','Προσαρμογή (κρατά τις αναλογίες)'],['stretch','Τέντωμα (ακριβές μέγεθος)'],['center','Στο κέντρο (με φόντο)'],['crop','Κοπή (γεμίζει το μέγεθος)'],['square','Τετράγωνο (θολό φόντο)']];
tool({id:'eikones',g:1,icon:'🖼️',bg:'#bae6fd',img:"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#e0f2fe'/><g stroke='#1a1446' stroke-width='3' stroke-linejoin='round' stroke-linecap='round'><rect x='6' y='8' width='38' height='30' rx='4' fill='#fff'/><path d='M8 34l10-10 8 8 6-5 10 9' fill='#7ddc8a'/><circle cx='34' cy='17' r='4' fill='#ffd23f'/><rect x='30' y='30' width='26' height='22' rx='3' fill='#bfe3ff'/><path d='M36 46l14-12M43 34h7v7' fill='none' stroke='#e63946'/></g></svg>"),title:'Αλλαγή μεγέθους εικόνων',desc:'Μικραίνεις πολλές φωτογραφίες μαζί και τις κατεβάζεις.',run(b){
 let items=[],tab=0;
 const inp=h('input',{type:'file',accept:'image/*,.heic,.heif,.tif,.tiff,.bmp,.avif,.jpg,.jpeg',multiple:true,style:'display:none'});
 const drop=h('div',{class:'ei-drop',tabindex:0},'📂 Ρίξε εικόνες εδώ ή πάτησε');
 const hint=h('div',{class:'mu',style:'text-align:center;margin:6px 0'},'JPG, PNG, WebP, AVIF, GIF, BMP, TIFF, HEIC');
 const prof=h('select',null,h('option',{value:''},'Δικό μου μέγεθος'),PRE.map((p,i)=>h('option',{value:i},p[0])));prof.value='1';
 const W=h('input',{type:'number',min:1,max:20000,value:1280}),H=h('input',{type:'number',min:1,max:20000,value:720});
 const unit=h('select',null,h('option',{value:'px'},'pixels'),h('option',{value:'pc'},'%'));
 const mode=h('select',null,MODES.map(m=>h('option',{value:m[0]},m[1])));
 const bg=h('input',{type:'color',value:'#ffffff'});
 const noup=h('input',{type:'checkbox',checked:true});
 const rot=h('select',null,h('option',{value:0},'Χωρίς'),h('option',{value:90},'90° δεξιά'),h('option',{value:270},'90° αριστερά'),h('option',{value:180},'180°'));
 const CANAV=(()=>{try{return document.createElement('canvas').toDataURL('image/avif').indexOf('data:image/avif')==0}catch(e){return false}})();
 const AV=CANAV?h('option',{value:'avif'},'AVIF'):null;
 const fmt=h('select',null,h('option',{value:'orig'},'Ίδια με το πρωτότυπο'),h('option',{value:'jpg'},'JPG'),h('option',{value:'png'},'PNG'),h('option',{value:'webp'},'WebP'),AV);
 const q=h('input',{type:'range',min:30,max:100,value:90});const qv=h('span',null,'90%');
 const mask=h('input',{type:'text',value:'%F'});
 const sv=store.get('eikones2',null);if(sv){try{prof.value=sv.pr;W.value=sv.w;H.value=sv.h;unit.value=sv.u;mode.value=sv.m;fmt.value=sv.f;q.value=sv.q;rot.value=sv.r;mask.value=sv.k}catch(e){}}
 const fld=(l,...c)=>h('div',null,h('label',{class:'f',style:'margin-top:0'},l),...c);
 const bgBox=fld('Χρώμα φόντου',bg),qBox=fld('Ποιότητα ',q);qBox.firstChild.append(qv);
 const set=h('div',{class:'ei-set'},fld('Έτοιμο προφίλ',prof),fld('Πλάτος',W),fld('Ύψος',H),fld('Μονάδα',unit),fld('Τρόπος',mode),bgBox,fld('Περιστροφή',rot),fld('Μορφή',fmt),qBox,fld('Όνομα αρχείου (%F = όνομα)',mask));
 const noupL=h('label',{style:'font-weight:700;display:flex;gap:6px;align-items:center;margin-top:6px'},noup,'Όχι μεγέθυνση μικρών εικόνων');
 const list=h('div',{class:'ei-list'}),info=h('div',{class:'mu'}),pv=h('div');
 const go=h('button',{class:'btn g',type:'button'},'⬇ Κατέβασμα εικόνων'),zp=h('button',{class:'btn s',type:'button'},'Όλες σε ZIP');
 const clr=h('button',{class:'btn s',type:'button'},'Καθάρισμα');
 const nxt=h('button',{class:'btn',type:'button'},'Επόμενο ›');
 const bar=h('div',{class:'row'});
 const nav=h('div',{class:'ei-nav'}),pg=[h('div'),h('div'),h('div')];
 const names=['1. Εικόνες','2. Επιλογές','3. Προεπισκόπηση'];
 pg[0].append(drop,hint,inp,info,list);pg[1].append(h('div',{class:'card'},set,noupL));pg[2].append(pv);
 function ui(){qv.textContent=q.value+'%';qBox.style.display=fmt.value=='png'?'none':'';
  const m=mode.value;bgBox.style.display=(m=='center'||m=='crop'&&0)?'':'none';
  W.disabled=H.disabled=false;
  info.textContent=items.length?items.length+' εικόνες':'';
  nav.innerHTML='';names.forEach((n,i)=>nav.append(h('button',{type:'button',class:i==tab?'on':'',onclick:()=>{tab=i;ui();if(i==2)preview()}},n)));
  pg.forEach((e,i)=>e.style.display=i==tab?'':'none');
  bar.innerHTML='';
  if(tab==0){if(items.length)bar.append(nxt,clr)}else if(tab==1)bar.append(nxt);else bar.append(go,zp);
  store.set('eikones2',{pr:prof.value,w:W.value,h:H.value,u:unit.value,m:mode.value,f:fmt.value,q:q.value,r:rot.value,k:mask.value})}
 nxt.onclick=()=>{tab=Math.min(2,tab+1);ui();if(tab==2)preview()};
 prof.onchange=()=>{if(prof.value!==''){const p=PRE[+prof.value];W.value=p[1];H.value=p[2];mode.value=p[3];unit.value='px'}ui()};
 [W,H,unit].forEach(e=>e.oninput=()=>{if(e===W||e===H)prof.value='';ui()});
 [mode,fmt,q,rot,mask,bg].forEach(e=>e.oninput=ui);
 function dims(it){const r=+rot.value,sw=r==90||r==270?it.h:it.w,sh=r==90||r==270?it.w:it.h;let w=+W.value||sw,hh=+H.value||sh;
  if(unit.value=='pc'){w=Math.round(sw*w/100);hh=Math.round(sh*hh/100)}
  const m=mode.value;
  if(m=='fit'){const s=Math.min(w/sw,hh/sh);const k=noup.checked?Math.min(1,s):s;return{sw,sh,W:Math.max(1,Math.round(sw*k)),H:Math.max(1,Math.round(sh*k))}}
  if(m=='square'){const k=Math.min(1,0)||1;const side=Math.min(w,hh);return{sw,sh,W:side,H:side}}
  return{sw,sh,W:Math.max(1,w),H:Math.max(1,hh)}}
 function render(it){const d=dims(it),c=document.createElement('canvas');c.width=d.W;c.height=d.H;const x=c.getContext('2d');x.imageSmoothingQuality='high';
  const f=fmt.value=='orig'?it.ext:fmt.value;const m=mode.value;
  if(f=='jpg'||m=='center'){x.fillStyle=bg.value;x.fillRect(0,0,d.W,d.H)}
  const r=(+rot.value)*Math.PI/180;
  const put=(dx,dy,dw,dh,sx,sy,sw,sh)=>{x.save();x.translate(dx+dw/2,dy+dh/2);x.rotate(r);const iw=r==0||r==Math.PI?dw:dh,ih=r==0||r==Math.PI?dh:dw;
   if(sx==null)x.drawImage(it.img,-iw/2,-ih/2,iw,ih);else x.drawImage(it.img,sx,sy,sw,sh,-iw/2,-ih/2,iw,ih);x.restore()};
  const cover=(()=>{const s=Math.max(d.W/d.sw,d.H/d.sh);return[d.sw*s,d.sh*s]})();
  const fit=(()=>{let s=Math.min(d.W/d.sw,d.H/d.sh);if(noup.checked)s=Math.min(1,s);return[d.sw*s,d.sh*s]})();
  if(m=='fit'||m=='stretch')put(0,0,d.W,d.H);
  else if(m=='center'){put((d.W-fit[0])/2,(d.H-fit[1])/2,fit[0],fit[1])}
  else if(m=='crop'){put((d.W-cover[0])/2,(d.H-cover[1])/2,cover[0],cover[1])}
  else{x.filter='blur(16px)';put((d.W-cover[0]*1.15)/2,(d.H-cover[1]*1.15)/2,cover[0]*1.15,cover[1]*1.15);x.filter='none';put((d.W-fit[0])/2,(d.H-fit[1])/2,fit[0],fit[1])}
  return{c,d,f}}
 function out(it){const r=render(it);const mt={jpg:'image/jpeg',png:'image/png',webp:'image/webp',avif:'image/avif'}[r.f];
  return new Promise(res=>r.c.toBlob(bl=>{let n=mask.value.trim()||'%F';n=n.replace(/%F/g,it.base).replace(/%W/g,r.d.W).replace(/%H/g,r.d.H).replace(/[\\/:*?"<>|]/g,'_');res({blob:bl,name:n+'.'+r.f,W:r.d.W,H:r.d.H})},mt,q.value/100))}
 async function preview(){pv.innerHTML='';if(!items.length){pv.append(h('div',{class:'mu'},'Δεν έχεις βάλει εικόνες.'));return}
  const it=items[0],o=await out(it),u=URL.createObjectURL(o.blob);
  pv.append(h('div',{class:'ei-pv'},h('div',null,h('img',{src:it.url,alt:''}),h('div',null,'Πριν: '+it.w+'×'+it.h+' · '+kb(it.size))),h('div',null,h('img',{src:u,alt:'',onload:()=>setTimeout(()=>URL.revokeObjectURL(u),3000)}),h('div',null,'Μετά: '+o.W+'×'+o.H+' · '+kb(o.blob.size)))),h('div',{class:'mu',style:'margin-top:8px'},items.length>1?'Δείγμα: η πρώτη εικόνα από '+items.length:''))}
 function draw(){list.innerHTML='';items.forEach((it,i)=>{const x=h('button',{class:'x',type:'button','aria-label':'Αφαίρεση',onclick:()=>{URL.revokeObjectURL(it.url);items.splice(i,1);draw()}},'×');
  list.append(h('div',{class:'ei-it'},x,h('img',{src:it.url,alt:''}),h('b',{title:it.name},it.name),h('span',{class:'mu'},it.w+'×'+it.h+' · '+kb(it.size))))});ui()}
 async function load(f){const url=URL.createObjectURL(f);
  const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=url});
  if(img)return{img,url,w:img.naturalWidth,h:img.naturalHeight};
  URL.revokeObjectURL(url);let c;
  if(isExt(f,/\.tiff?$|tiff/i))c=await tiff(await f.arrayBuffer());
  else if(isExt(f,/\.hei[cf]$|hei[cf]/i))c=await heic(await f.arrayBuffer());
  else return null;
  const u=await new Promise(r=>c.toBlob(bl=>r(URL.createObjectURL(bl)),'image/jpeg',.8));return{img:c,url:u,w:c.width,h:c.height}}
 async function add(fs){const bad=[];for(const f of fs){if(!isExt(f,/^image\/|\.(jpe?g|png|webp|avif|gif|bmp|tiff?|hei[cf])$/i))continue;
  let r=null;try{r=await load(f)}catch(e){}
  if(!r){bad.push(f.name);continue}
  const ext=/\.png$|\.bmp$|\.tiff?$/i.test(f.name)?'png':/\.webp$/i.test(f.name)?'webp':/\.avif$/i.test(f.name)?(CANAV?'avif':'webp'):'jpg';
  items.push({name:f.name,base:f.name.replace(/\.[^.]+$/,''),ext,size:f.size,img:r.img,url:r.url,w:r.w,h:r.h})}
  draw();if(bad.length)info.textContent='Δεν διαβάστηκαν: '+bad.join(', ')}
 drop.onclick=()=>inp.click();drop.onkeydown=e=>{if(e.key=='Enter'||e.key==' ')inp.click()};
 inp.onchange=()=>{add([...inp.files]);inp.value=''};
 ['dragenter','dragover'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.add('on')}));
 ['dragleave','drop'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.remove('on')}));
 drop.addEventListener('drop',e=>add([...e.dataTransfer.files]));
 clr.onclick=()=>{items.forEach(i=>URL.revokeObjectURL(i.url));items=[];draw()};
 async function run(zipIt){if(!items.length){info.textContent='Δεν έχεις βάλει εικόνες.';tab=0;ui();return}
  go.disabled=zp.disabled=true;const t0=go.textContent;go.textContent='Περίμενε…';try{const res=[],seen={};
  for(const it of items){const r=await out(it);let n=r.name;if(seen[n]){const k=++seen[n];n=n.replace(/(\.[^.]+)$/,'-'+k+'$1')}else seen[n]=1;res.push({name:n,blob:r.blob})}
  const dl=(bl,name)=>{const a=h('a');a.href=URL.createObjectURL(bl);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000)};
  if(zipIt&&res.length>1)dl(await zip(res),'εικόνες.zip');else for(const r of res){dl(r.blob,r.name);await new Promise(z=>setTimeout(z,350))}
  pv.append(h('div',{class:'note'},'Έτοιμο ✔'))}catch(e){pv.append(h('div',{class:'note'},'Σφάλμα: '+e.message))}go.disabled=zp.disabled=false;go.textContent=t0}
 go.onclick=()=>run(false);zp.onclick=()=>run(true);
 b.append(nav,pg[0],pg[1],pg[2],bar);draw();
 return()=>items.forEach(i=>URL.revokeObjectURL(i.url))}});
})();
