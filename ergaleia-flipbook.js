/* Βιβλίο με γύρισμα σελίδας (flipbook): δικό μας εργαλείο, δουλεύει μόνο στον browser. PDF ή εικόνες → βιβλίο· λήψη ως αρχείο HTML που ανοίγει μόνο του. */
(function(){
const FCSS=`
.fb{--fb-bg:#2b2a4c;font-family:system-ui,Arial,sans-serif;color:#fff;user-select:none;-webkit-user-select:none}
.fb *{box-sizing:border-box}
.fb-stage{position:relative;background:radial-gradient(circle at 50% 40%,#4a4980,var(--fb-bg));border-radius:14px;overflow:auto;height:var(--fb-h,62vh);min-height:300px;display:grid;place-items:center;touch-action:pan-y}
.fb-book{position:relative;perspective:2400px;transform-origin:center center;transition:transform .2s}
.fb-pg{position:absolute;top:0;overflow:hidden;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.45)}
.fb-pg img{width:100%;height:100%;display:block;object-fit:fill;pointer-events:none;-webkit-user-drag:none}
.fb-pg.blank{background:#f3f1ea}
.fb-fl{position:absolute;top:0;transform-style:preserve-3d;transform-origin:left center;z-index:5}
.fb-fl .f,.fb-fl .b{position:absolute;inset:0;overflow:hidden;background:#fff;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.fb-fl .b{transform:rotateY(180deg)}
.fb-fl .f img,.fb-fl .b img{width:100%;height:100%;display:block;pointer-events:none}
.fb-fl .sh{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.28),rgba(0,0,0,0) 40%);pointer-events:none}
.fb-fl .b .sh{background:linear-gradient(270deg,rgba(0,0,0,.28),rgba(0,0,0,0) 40%)}
.fb-spine{position:absolute;top:0;width:30px;margin-left:-15px;height:100%;background:linear-gradient(90deg,rgba(0,0,0,0),rgba(0,0,0,.22) 50%,rgba(0,0,0,0));pointer-events:none;z-index:4}
.fb-bar{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;padding:8px 4px;color:inherit}
.fb-bar button{font:700 18px system-ui;border:3px solid #1a1446;background:#fff;color:#1a1446;border-radius:12px;padding:4px 12px;cursor:pointer;box-shadow:0 3px 0 #1a1446}
.fb-bar button:active{transform:translateY(2px);box-shadow:none}.fb-bar button:disabled{opacity:.4}
.fb-bar input[type=range]{flex:1 1 160px;max-width:380px}
.fb-bar .n{font-weight:700;min-width:110px;text-align:center;color:var(--fb-fg,#1a1446)}
.fb:fullscreen{background:var(--fb-bg);padding:8px;display:flex;flex-direction:column}.fb:fullscreen .fb-stage{flex:1;height:auto}
`;
function bookView(root,pages,o){
 o=o||{};const N=pages.length,E=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
 const stage=E('div','fb-stage'),book=E('div','fb-book'),bar=E('div','fb-bar');stage.append(book);root.classList.add('fb');root.append(stage,bar);
 let dbl=true,s=0,pw=300,ph=400,zoom=1,busy=false,rt=pages[0].w/pages[0].h||.7;
 const nS=()=>dbl?Math.floor(N/2)+1:N;
 const img=i=>{const e=E('img');e.src=pages[i].u;e.draggable=false;return e};
 const pageEl=(i,x)=>{const d=E('div','fb-pg'+(i==null?' blank':''));d.style.cssText='left:'+x+'px;width:'+pw+'px;height:'+ph+'px';if(i!=null)d.append(img(i));return d};
 const idx=(sp)=>dbl?[sp===0?null:2*sp-1,2*sp<N?2*sp:null]:[null,sp];
 const L=sp=>dbl?(sp===0?null:2*sp-1):null,R=sp=>dbl?(2*sp<N?2*sp:null):sp;
 function size(){const sw=stage.clientWidth-24,sh=stage.clientHeight-24;dbl=o.mode?o.mode==='d':stage.clientWidth>=640;
  const cols=dbl?2:1;ph=Math.min(sh,sw/cols/rt);if(ph<120)ph=120;pw=Math.round(ph*rt);ph=Math.round(ph);book.style.width=pw*cols+'px';book.style.height=ph+'px'}
 let Lp,Rp,sp;
 function draw(){book.innerHTML='';const cols=dbl?2:1,l=dbl?L(s):null,r=dbl?R(s):s;
  if(dbl){book.append(Lp=pageEl(l,0),Rp=pageEl(r,pw));const sg=E('div','fb-spine');sg.style.left=pw+'px';book.append(sg);if(l==null)Lp.style.visibility='hidden';if(r==null)Rp.style.visibility='hidden'}
  else{book.append(Rp=pageEl(r,0))}
  book.style.transform='scale('+zoom+')';upd()}
 function upd(){const t=bar.querySelector('.n'),r=bar.querySelector('input'),a=bar.querySelector('.pv'),b=bar.querySelector('.nx');
  const l=dbl?L(s):null,rr=dbl?R(s):s,lab=dbl?(l!=null&&rr!=null?(l+1)+'–'+(rr+1):(l!=null?l+1:rr+1)):(s+1);t.textContent='Σελίδα '+lab+' / '+N;r.max=nS()-1;r.value=s;a.disabled=s<=0;b.disabled=s>=nS()-1}
 function flip(dir,to){if(busy)return;const ns=to==null?s+dir:to;if(ns<0||ns>=nS()||ns===s)return;
  if(Math.abs(ns-s)!==1){s=ns;draw();return}busy=true;const fwd=ns>s,fl=E('div','fb-fl'),F=E('div','f'),B=E('div','b');
  const cur=dbl?[L(s),R(s)]:[null,s],nxt=dbl?[L(ns),R(ns)]:[null,ns];
  const mk=(d,i)=>{if(i!=null)d.append(img(i));const sh=E('div','sh');d.append(sh)};
  fl.style.cssText='left:'+(dbl?pw:0)+'px;width:'+pw+'px;height:'+ph+'px';
  let from,toA;
  if(fwd){mk(F,cur[1]);mk(B,dbl?nxt[0]:null);if(!dbl)B.style.background='#f3f1ea';
   if(dbl){Rp.innerHTML='';if(nxt[1]!=null){Rp.append(img(nxt[1]));Rp.style.visibility='visible'}else Rp.style.visibility='hidden'}else{Rp.innerHTML='';Rp.append(img(ns))}
   from=0;toA=-180}
  else{mk(F,dbl?nxt[1]:ns);mk(B,dbl?cur[0]:null);if(!dbl)B.style.background='#f3f1ea';
   if(dbl){Lp.innerHTML='';if(nxt[0]!=null){Lp.append(img(nxt[0]));Lp.style.visibility='visible'}else Lp.style.visibility='hidden'}
   from=-180;toA=0}
  fl.style.transform='rotateY('+from+'deg)';book.append(fl);fl.getBoundingClientRect();
  fl.style.transition='transform .75s cubic-bezier(.45,.05,.3,1)';fl.style.transform='rotateY('+toA+'deg)';
  const fin=()=>{fl.remove();s=ns;busy=false;draw()};let dn=0;fl.addEventListener('transitionend',()=>{if(!dn){dn=1;fin()}});setTimeout(()=>{if(!dn){dn=1;fin()}},900)}
 const btn=(t,c,f,ti)=>{const b=E('button',c);b.textContent=t;b.type='button';b.title=ti||'';b.onclick=f;return b};
 const rng=E('input');rng.type='range';rng.min=0;rng.value=0;rng.oninput=()=>flip(0,+rng.value);
 const n=E('span','n');
 bar.append(btn('⏮','',()=>flip(0,0),'Αρχή'),btn('◀','pv',()=>flip(-1),'Προηγούμενη'),n,rng,btn('▶','nx',()=>flip(1),'Επόμενη'),btn('⏭','',()=>flip(0,nS()-1),'Τέλος'),
  btn('🔍−','',()=>{zoom=Math.max(1,zoom-.5);book.style.transform='scale('+zoom+')'},'Σμίκρυνση'),btn('🔍+','',()=>{zoom=Math.min(3,zoom+.5);book.style.transform='scale('+zoom+')'},'Μεγέθυνση'),
  btn('⛶','',()=>{if(document.fullscreenElement)document.exitFullscreen();else(root.requestFullscreen||root.webkitRequestFullscreen||function(){}).call(root)},'Πλήρης οθόνη'));
 let x0=null,t0=0;stage.addEventListener('pointerdown',e=>{if(zoom>1)return;x0=e.clientX;t0=Date.now()});
 stage.addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>45)flip(dx<0?1:-1);else if(Date.now()-t0<400){const r=book.getBoundingClientRect(),f=(e.clientX-r.left)/r.width;if(f>.7)flip(1);else if(f<.3)flip(-1)}});
 root.tabIndex=0;root.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='PageDown')flip(1);else if(e.key==='ArrowLeft'||e.key==='PageUp')flip(-1);else if(e.key==='Home')flip(0,0);else if(e.key==='End')flip(0,nS()-1)});
 let wl=0;const rs=()=>{const w=stage.clientWidth;if(w===wl)return;wl=w;const od=dbl;size();if(od!==dbl){s=dbl?Math.floor(s/1):s}draw()};
 const keepPage=()=>{};
 window.addEventListener('resize',()=>{const od=dbl,cur=dbl?(L(s)!=null?L(s):R(s)):s;size();if(od!==dbl)s=dbl?Math.floor((cur+1)/2):Math.min(N-1,Math.max(0,cur));if(s>=nS())s=nS()-1;draw()});
 size();draw();setTimeout(()=>{size();draw()},60);
 return{go:i=>flip(0,i)}}
const SV="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='#ede9fe'/><g stroke='#1a1446' stroke-width='3' stroke-linejoin='round' stroke-linecap='round'><path d='M32 14c-6-4-16-4-24-1v35c8-3 18-3 24 1z' fill='#fff'/><path d='M32 14c6-4 16-4 24-1v35c-8-3-18-3-24 1z' fill='#fde68a'/><path d='M32 14v35' fill='none'/></g><g stroke='#1a1446' stroke-width='2.2' stroke-linecap='round'><path d='M13 22c5-1 10-1 15 1M13 29c5-1 10-1 15 1M13 36c5-1 10-1 15 1'/></g><path d='M38 24c6-2 11-2 14-1v10c-3-1-8-1-14 1z' fill='#f87171' stroke='#1a1446' stroke-width='2.2' stroke-linejoin='round'/><path d='M43 8c5 0 9 3 10 7' fill='none' stroke='#7b4dff' stroke-width='3.5' stroke-linecap='round'/><path d='M53 9l1 7-6-3z' fill='#7b4dff' stroke='#7b4dff' stroke-width='1.5' stroke-linejoin='round'/></svg>";
const VP='/ek/vendor/pk/',_l={};
const lib=n=>_l[n]||(_l[n]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=VP+n;s.onload=ok;s.onerror=()=>{delete _l[n];no(new Error(n))};document.head.appendChild(s)}));
const st=document.createElement('style');st.textContent=FCSS+'.fb-note{margin:8px 0;font-weight:700}';document.head.appendChild(st);
const dlb=(bl,n)=>{const u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)};
tool({id:'flipbook',g:1,icon:'📖',bg:'#ede9fe',img:"data:image/svg+xml,"+encodeURIComponent(SV),title:'Βιβλίο με γύρισμα σελίδας',desc:'Κάνε ένα PDF ή εικόνες βιβλίο που ξεφυλλίζεται.',run(b){
 const msg=h('div',{class:'mu fb-note'}),view=h('div'),inf=h('input',{type:'file',accept:'.pdf,application/pdf,image/*',multiple:true,style:'display:none'}),tin=h('input',{type:'text',placeholder:'Τίτλος βιβλίου (προαιρετικά)',style:'width:min(280px,100%)'});
 let P=null,cur=null;
 const dl=h('button',{class:'btn s',type:'button',style:'display:none',onclick:exp},'⬇ Λήψη ως αρχείο (ανοίγει μόνο του)');
 const pick=h('button',{class:'btn g',type:'button',onclick:()=>inf.click()},'📂 Επιλογή PDF ή εικόνων');
 b.append(h('div',{class:'card'},h('div',{class:'row'},pick,tin,dl,inf),h('p',{class:'mu',style:'margin:6px 0'},'Διάλεξε ένα PDF ή πολλές εικόνες (με τη σειρά που θέλεις τις σελίδες). Δουλεύει μόνο στη συσκευή σου και δεν ανεβάζει τίποτα.'),msg),view);
 inf.onchange=async()=>{const fs=[...inf.files].sort((a,z)=>a.name.localeCompare(z.name,undefined,{numeric:true}));inf.value='';if(fs.length)await build(fs)};
 const fit=(w,h)=>{const m=Math.max(w,h),k=m>1500?1500/m:1;return k};
 async function build(fs){P=[];view.innerHTML='';dl.style.display='none';try{
   for(const f of fs){
    if(/pdf$/i.test(f.name)||f.type==='application/pdf'){await lib('pdf.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=VP+'pdf.worker.min.js';const doc=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise,n=Math.min(doc.numPages,150);
     for(let i=1;i<=n;i++){msg.textContent='Φόρτωση σελίδας '+i+' από '+n+'…';const pg=await doc.getPage(i),v0=pg.getViewport({scale:1}),k=Math.min(2,1300/Math.max(v0.width,v0.height)),vp=pg.getViewport({scale:k}),c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:g,viewport:vp}).promise;P.push({u:c.toDataURL('image/jpeg',.82),w:c.width,h:c.height})}
     if(doc.numPages>n)msg.textContent='Μπήκαν οι πρώτες '+n+' σελίδες.'}
    else if((f.type||'').startsWith('image/')||/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name)){msg.textContent='Φόρτωση εικόνας '+f.name+'…';
     const r=await new Promise((ok,no)=>{const fr=new FileReader();fr.onload=()=>ok(fr.result);fr.onerror=no;fr.readAsDataURL(f)});
     const im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=r}),k=fit(im.width,im.height),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);P.push({u:c.toDataURL('image/jpeg',.85),w:c.width,h:c.height})}
   }
   if(!P.length){msg.textContent='Δεν βρέθηκαν σελίδες.';return}
   msg.textContent=P.length+' σελίδες. Πάτα στις άκρες της σελίδας, σύρε ή χρησιμοποίησε τα βελάκια.';dl.style.display='';
   const root=h('div');view.append(root);cur=bookView(root,P);
  }catch(e){console.error(e);msg.textContent='⚠️ Δεν άνοιξε το αρχείο.'}}
 async function exp(){if(!P)return;const t=(tin.value.trim()||'Βιβλίο'),sz=P.reduce((a,p)=>a+p.u.length,0);
  const code='<!doctype html><html lang="el"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+t.replace(/[<&]/g,'')+'</title><style>html,body{margin:0;height:100%;background:#2b2a4c;--fb-fg:#fff}body{display:flex;flex-direction:column}.fb{flex:1;display:flex;flex-direction:column;padding:8px}.fb-stage{flex:1;height:auto!important}h1{color:#fff;font:700 20px system-ui;margin:6px 10px}'+FCSS+'</style></head><body><h1>'+t.replace(/[<&]/g,'')+'</h1><div id="r" class="fb"></div><script>var PAGES='+JSON.stringify(P)+';('+bookView.toString()+')(document.getElementById("r"),PAGES);<\/script></body></html>';
  dlb(new Blob([code],{type:'text/html'}),t.replace(/[\\/:*?"<>|]/g,'_')+'.html');
  if(sz>25e6)msg.textContent='Το αρχείο είναι μεγάλο ('+Math.round(sz/1e6)+' MB).'}
 b.append(h('p',{class:'mu'},'Το αρχείο που κατεβάζεις ανοίγει με διπλό κλικ σε οποιονδήποτε browser, χωρίς internet.'))}});
})();
