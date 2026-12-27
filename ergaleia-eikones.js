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
const kb=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const PRE=[['1920','Μεγάλη (1920 px)'],['1280','Web (1280 px)'],['800','Μεσαία (800 px)'],['640','Email (640 px)'],['256','Μικρή (256 px)'],['64','Εικονίδιο (64 px)']];
tool({id:'eikones',g:1,icon:'🖼️',bg:'#bae6fd',img:"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#e0f2fe'/><g stroke='#1a1446' stroke-width='3' stroke-linejoin='round' stroke-linecap='round'><rect x='6' y='8' width='38' height='30' rx='4' fill='#fff'/><path d='M8 34l10-10 8 8 6-5 10 9' fill='#7ddc8a'/><circle cx='34' cy='17' r='4' fill='#ffd23f'/><rect x='30' y='30' width='26' height='22' rx='3' fill='#bfe3ff'/><path d='M36 46l14-12M43 34h7v7' fill='none' stroke='#e63946'/></g></svg>"),title:'Αλλαγή μεγέθους εικόνων',desc:'Μικραίνεις πολλές φωτογραφίες μαζί. Κατεβάζεις ZIP.',run(b){
 let items=[];
 const inp=h('input',{type:'file',accept:'image/*',multiple:true,style:'display:none'});
 const drop=h('div',{class:'ei-drop',tabindex:0},'📂 Ρίξε εικόνες εδώ ή πάτησε');
 const mode=h('select',null,h('option',{value:'p'},'Έτοιμο μέγεθος'),h('option',{value:'w'},'Πλάτος σε px'),h('option',{value:'h'},'Ύψος σε px'),h('option',{value:'pc'},'Ποσοστό %'));
 const pre=h('select',null,PRE.map(p=>h('option',{value:p[0]},p[1])));pre.value='1280';
 const num=h('input',{type:'number',min:1,max:10000,value:800});
 const fmt=h('select',null,h('option',{value:'jpg'},'JPG'),h('option',{value:'png'},'PNG'),h('option',{value:'webp'},'WebP'));
 const q=h('input',{type:'range',min:30,max:100,value:85});const qv=h('span',null,'85%');
 const noup=h('input',{type:'checkbox',checked:true});
 const sv=store.get('eikones',null);if(sv){mode.value=sv.m;pre.value=sv.p;num.value=sv.n;fmt.value=sv.f;q.value=sv.q;qv.textContent=sv.q+'%'}
 const numWrap=h('div'),preWrap=h('div'),qWrap=h('div');
 const set=h('div',{class:'ei-set'},
  h('div',null,h('label',null,'Μέγεθος'),mode),preWrap,numWrap,
  h('div',null,h('label',null,'Μορφή'),fmt),qWrap);
 preWrap.append(h('label',null,'Επιλογή'),pre);
 const numLab=h('label',null,'Τιμή');numWrap.append(numLab,num);
 qWrap.append(h('label',null,'Ποιότητα ',qv),q);
 const noupL=h('label',{style:'font-weight:700;display:flex;gap:6px;align-items:center'},noup,'Όχι μεγέθυνση');
 const list=h('div',{class:'ei-list'});
 const info=h('div',{class:'mu'});
 const go=h('button',{class:'btn g',type:'button'},'⬇ Κατέβασμα ZIP');
 const clr=h('button',{class:'btn s',type:'button'},'Καθάρισμα');
 const bar=h('div',{class:'row'},go,clr);
 function ui(){const m=mode.value;preWrap.style.display=m=='p'?'':'none';numWrap.style.display=m=='p'?'none':'';numLab.textContent=m=='w'?'Πλάτος (px)':m=='h'?'Ύψος (px)':'Ποσοστό (%)';qWrap.style.display=fmt.value=='png'?'none':'';
  qv.textContent=q.value+'%';store.set('eikones',{m:mode.value,p:pre.value,n:num.value,f:fmt.value,q:q.value});info.textContent=items.length?items.length+' εικόνες':'';bar.style.display=items.length?'':'none'}
 [mode,pre,num,fmt,q].forEach(e=>e.oninput=ui);
 function size(w,hh){const m=mode.value;let s;
  if(m=='p')s=+pre.value/w;else if(m=='w')s=(+num.value||w)/w;else if(m=='h')s=(+num.value||hh)/hh;else s=(+num.value||100)/100;
  if(noup.checked&&s>1)s=1;return[Math.max(1,Math.round(w*s)),Math.max(1,Math.round(hh*s))]}
 async function conv(it){const[W,H]=size(it.w,it.h);const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const f=fmt.value;if(f=='jpg'){x.fillStyle='#fff';x.fillRect(0,0,W,H)}
  x.imageSmoothingQuality='high';x.drawImage(it.img,0,0,W,H);
  const mt={jpg:'image/jpeg',png:'image/png',webp:'image/webp'}[f];
  const bl=await new Promise(r=>c.toBlob(r,mt,q.value/100));return{blob:bl,W,H,name:it.name.replace(/\.[^.]+$/,'')+'.'+f}}
 function draw(){list.innerHTML='';items.forEach((it,i)=>{const x=h('button',{class:'x',type:'button','aria-label':'Αφαίρεση',onclick:()=>{URL.revokeObjectURL(it.url);items.splice(i,1);draw()}},'×');
  list.append(h('div',{class:'ei-it'},x,h('img',{src:it.url,alt:''}),h('b',{title:it.name},it.name),h('span',{class:'mu'},it.w+'×'+it.h+' · '+kb(it.size))))});ui()}
 async function add(fs){for(const f of fs){if(!/^image\//.test(f.type))continue;const url=URL.createObjectURL(f);
  const img=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=url});if(!img){URL.revokeObjectURL(url);continue}
  items.push({name:f.name,size:f.size,img,url,w:img.naturalWidth,h:img.naturalHeight})}draw()}
 drop.onclick=()=>inp.click();drop.onkeydown=e=>{if(e.key=='Enter'||e.key==' ')inp.click()};
 inp.onchange=()=>{add([...inp.files]);inp.value=''};
 ['dragenter','dragover'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.add('on')}));
 ['dragleave','drop'].forEach(n=>drop.addEventListener(n,e=>{e.preventDefault();drop.classList.remove('on')}));
 drop.addEventListener('drop',e=>add([...e.dataTransfer.files]));
 clr.onclick=()=>{items.forEach(i=>URL.revokeObjectURL(i.url));items=[];draw()};
 go.onclick=async()=>{go.disabled=true;go.textContent='Περίμενε…';try{const out=[],seen={};
  for(const it of items){const r=await conv(it);let n=r.name;if(seen[n]){const k=++seen[n];n=n.replace(/(\.[^.]+)$/,'-'+k+'$1')}else seen[n]=1;out.push({name:n,blob:r.blob})}
  const a=h('a'),single=out.length==1;const bl=single?out[0].blob:await zip(out);a.href=URL.createObjectURL(bl);a.download=single?out[0].name:'εικόνες.zip';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);
  info.textContent='Έτοιμο ✔'}catch(e){info.textContent='Σφάλμα: '+e.message}go.disabled=false;go.textContent='⬇ Κατέβασμα ZIP'};
 b.append(h('div',{class:'card'},drop,inp,set,noupL),info,list,bar);ui();
 return()=>items.forEach(i=>URL.revokeObjectURL(i.url))}});
})();
