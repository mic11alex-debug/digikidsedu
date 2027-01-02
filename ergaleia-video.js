/* Εργαλεία βίντεο και ήχου: δουλεύουν μόνο στον browser (ffmpeg.wasm, φορτώνεται μόνο όταν χρειαστεί). Κανένα αρχείο δεν ανεβαίνει πουθενά. */
(function(){
const VF='/vendor/ff/';
const svg=(bg,body)=>"data:image/svg+xml,"+encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' fill='"+bg+"'/><g stroke='#1a1446' stroke-width='3' stroke-linejoin='round' stroke-linecap='round'>"+body+"</g></svg>");
const SV_ED=svg('#fee2e2',"<rect x='6' y='14' width='38' height='28' rx='4' fill='#fff'/><path d='M44 24l14-8v28l-14-8z' fill='#fca5a5'/><path d='M14 50h36' stroke='#7c3aed'/><path d='M22 46v8M40 46v8' stroke='#f59e0b'/><path d='M20 22l14 6-14 6z' fill='#ef4444'/>");
const SV_SJ=svg('#dbeafe',"<rect x='5' y='8' width='26' height='18' rx='3' fill='#fff'/><rect x='33' y='8' width='26' height='18' rx='3' fill='#fde68a'/><path d='M8 36h48' stroke='#ef4444' stroke-dasharray='4 5'/><path d='M22 46l-6 8h12zM42 46l-6 8h12z' fill='#a7f3d0'/><path d='M32 30v10'/>");
const SV_AU=svg('#dcfce7',"<path d='M10 28v10h10l12 10V18L20 28z' fill='#fde68a'/><path d='M40 24c4 5 4 11 0 16M46 18c7 8 7 20 0 28' fill='none'/><circle cx='54' cy='14' r='0' fill='none'/><path d='M8 54h48' stroke='#7c3aed'/>");
const SV_MP=svg('#fef3c7',"<circle cx='18' cy='44' r='7' fill='#a7f3d0'/><circle cx='42' cy='40' r='7' fill='#a7f3d0'/><path d='M25 44V14l24-6v32' fill='none'/><path d='M25 22l24-6' fill='none'/>");
const st=document.createElement('style');st.textContent='.vd-p{width:100%;height:18px;accent-color:#7c3aed}.vd-msg{margin:8px 0;font-weight:700}.vd-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:10px 0}.vd-grid label{display:flex;flex-direction:column;gap:4px;font-weight:700;font-size:15px}.vd-grid input,.vd-grid select{font:inherit;padding:6px;border:3px solid #1a1446;border-radius:10px;background:#fff}.vd-prev{max-width:100%;max-height:300px;border-radius:12px;border:3px solid #1a1446;background:#000;display:block;margin:8px 0}.vd-li{display:flex;gap:6px;align-items:center;margin:6px 0;flex-wrap:wrap}.vd-li b{flex:1 1 160px;overflow:hidden;text-overflow:ellipsis}.vd-tabs{display:flex;gap:8px;margin-bottom:8px}.vd-tabs .btn.on{outline:4px solid #f59e0b}';
document.head.appendChild(st);
const dl=(bl,n)=>{const u=URL.createObjectURL(bl),a=document.createElement('a');a.href=u;a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000)};
const _l={};const lib=n=>_l[n]||(_l[n]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=n;s.onload=ok;s.onerror=()=>{delete _l[n];no(new Error(n))};document.head.appendChild(s)}));
/* κοινός φορτωτής ffmpeg */
const FF={ff:null,prom:null,logs:[],onp:null,
 async load(say){if(FF.ff&&FF.ff.loaded)return FF.ff;if(FF.prom)return FF.prom;
  FF.prom=(async()=>{try{say&&say('Φόρτωση του προγράμματος (μία φορά, ~32 MB)…');await lib(VF+'ffmpeg.js');
   const bufs=await Promise.all(['p00','p01'].map(n=>fetch(VF+'core.wasm.'+n).then(r=>{if(!r.ok)throw new Error(n);return r.arrayBuffer()})));
   const wasm=URL.createObjectURL(new Blob(bufs,{type:'application/wasm'})),core=URL.createObjectURL(new Blob([await(await fetch(VF+'ffmpeg-core.js')).text()],{type:'text/javascript'}));
   const f=new FFmpegWASM.FFmpeg();f.on('log',e=>{FF.logs.push(e.message);if(FF.logs.length>400)FF.logs.shift()});f.on('progress',e=>{FF.onp&&FF.onp(e.progress)});
   await f.load({coreURL:core,wasmURL:wasm,classWorkerURL:location.origin+VF+'814.ffmpeg.js'});FF.ff=f;return f}catch(e){FF.prom=null;throw e}})();
  return FF.prom},
 stop(){try{FF.ff&&FF.ff.terminate()}catch(e){}FF.ff=null;FF.prom=null},
 async put(name,file){await FF.ff.writeFile(name,new Uint8Array(await file.arrayBuffer()))},
 async get(name){const d=await FF.ff.readFile(name);return d},
 async rm(...n){for(const x of n){try{await FF.ff.deleteFile(x)}catch(e){}}},
 async run(args){FF.logs=[];const r=await FF.ff.exec(args);return r},
 async probe(name){FF.logs=[];try{await FF.ff.exec(['-hide_banner','-i',name])}catch(e){}const t=FF.logs.join('\n'),m=t.match(/Duration:\s*(\d+):(\d+):([\d.]+)/),v=t.match(/Stream[^\n]*Video:[^\n]*?(\d{2,5})x(\d{2,5})/);
  return{dur:m?(+m[1])*3600+(+m[2])*60+parseFloat(m[3]):0,audio:/Stream[^\n]*Audio:/.test(t),video:!!v,w:v?+v[1]:0,h:v?+v[2]:0}}};
const ext=n=>{const m=/\.([a-z0-9]{2,4})$/i.exec(n);return m?m[1].toLowerCase():'bin'};
const base=n=>n.replace(/\.[^.]+$/,'');
const fmt=s=>{s=Math.max(0,s);const m=Math.floor(s/60);return m+':'+('0'+(s-m*60).toFixed(1)).slice(-4)};
const pt=s=>{s=String(s).trim().replace(',','.');if(!s)return NaN;const p=s.split(':').map(Number);if(p.some(isNaN))return NaN;return p.reduce((a,x)=>a*60+x,0)};
const BIG=400*1024*1024;

function shell(b,h,o){ /* κοινό περίβλημα: μήνυμα, μπάρα, ακύρωση */
 const msg=h('div',{class:'mu vd-msg'}),pr=h('progress',{class:'vd-p',max:1,value:0,style:'display:none'}),cancel=h('button',{class:'btn r',type:'button',style:'display:none'},'✖ Ακύρωση');
 const S={msg,pr,cancel,say:t=>{msg.textContent=t},busy(on){pr.style.display=on?'block':'none';cancel.style.display=on?'inline-block':'none';if(!on)pr.value=0},
  async exec(work){S.busy(true);FF.onp=p=>{pr.value=Math.max(0,Math.min(1,p))};let cancelled=false;cancel.onclick=()=>{cancelled=true;FF.stop();S.say('Ακυρώθηκε.');S.busy(false)};
   try{await FF.load(S.say);const r=await work();S.busy(false);return r}catch(e){S.busy(false);if(!cancelled){S.say('Δεν έγινε: '+(e&&e.message&&!/^called FFmpeg/.test(e.message)?'το αρχείο δεν διαβάστηκε ή η μνήμη δεν φτάνει. Δοκίμασε μικρότερο αρχείο.':'διακόπηκε.'));console.warn(e)}return null}finally{FF.onp=null}}};
 return S}

function mkPick(h,label,accept,multi,onfiles){const inf=h('input',{type:'file',accept,multiple:!!multi,style:'display:none'});inf.onchange=()=>{const fs=[...inf.files];inf.value='';if(fs.length)onfiles(fs)};
 return[h('button',{class:'btn g',type:'button',onclick:()=>inf.click()},label),inf]}
const warnBig=(fs,S)=>{if(fs.some(f=>f.size>BIG)){S.say('Μεγάλο αρχείο (πάνω από 400 MB): μπορεί να αργήσει ή να μην χωρέσει στη μνήμη.');return true}return false};

/* ---------- 1. Επεξεργασία βίντεο ---------- */
tool({id:'vidit',g:1,icon:'🎬',bg:'#fee2e2',img:SV_ED,title:'Επεξεργασία βίντεο',desc:'Κόψε, γύρισε, μίκρυνε, άλλαξε ταχύτητα και ήχο.',run(b){
 const S=shell(b,h);let F=null,info=null,url=null;
 const v=h('video',{class:'vd-prev',controls:true,style:'display:none'});
 const I=(t,a)=>h('input',a);
 const t0=h('input',{type:'text',value:'0:00',inputmode:'decimal'}),t1=h('input',{type:'text',value:'',inputmode:'decimal'});
 const sel=(opts)=>h('select',null,opts.map(([v,t])=>h('option',{value:v},t)));
 const rot=sel([['','Όχι'],['transpose=1','90° δεξιά'],['transpose=2','90° αριστερά'],['hflip,vflip','180°'],['hflip','Καθρέφτης (αριστερά-δεξιά)'],['vflip','Καθρέφτης (πάνω-κάτω)']]);
 const crp=sel([['','Όχι'],['crop=min(iw\\,ih):min(iw\\,ih)','Τετράγωνο (1:1)'],['crop=ih*16/9:ih','Οριζόντιο 16:9'],['crop=ih*9/16:ih','Κάθετο 9:16']]);
 const siz=sel([['','Ίδιο μέγεθος'],['720','Μικρότερο: 720p'],['480','Μικρό: 480p'],['360','Πολύ μικρό: 360p']]);
 const spd=sel([['0.5','Αργά ×0,5'],['1','Κανονική'],['1.5','Γρήγορα ×1,5'],['2','Πολύ γρήγορα ×2']]);spd.value='1';
 const vol=h('input',{type:'range',min:0,max:200,value:100});
 const flt=sel([['','Κανένα'],['hue=s=0','Ασπρόμαυρο'],['eq=brightness=0.08:contrast=1.15:saturation=1.3','Πιο ζωηρό'],['colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131','Παλιά φωτογραφία'],['negate','Αρνητικό']]);
 const fad=h('input',{type:'checkbox'});
 const go=h('button',{class:'btn',type:'button',disabled:true},'▶ Δημιουργία βίντεο'),out=h('div');
 const [pick,inf]=mkPick(h,'📂 Επιλογή βίντεο','video/*,.mp4,.mov,.webm,.mkv,.avi',false,async fs=>{F=fs[0];warnBig(fs,S);if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(F);v.src=url;v.style.display='block';out.innerHTML='';go.disabled=true;
  const r=await S.exec(async()=>{await FF.put('in.'+ext(F.name),F);return await FF.probe('in.'+ext(F.name))});
  if(r){info=r;t0.value='0:00';t1.value=fmt(r.dur).replace(/^(\d+):(\d\.)/,'$1:0$2');S.say(r.video?'Έτοιμο. Διάλεξε τι θέλεις και πάτα «Δημιουργία βίντεο».':'Αυτό δεν φαίνεται να έχει εικόνα.');go.disabled=!r.video}});
 const lab=(t,el)=>h('label',null,t,el);
 const grid=h('div',{class:'vd-grid'},lab('Από (λεπτά:δευτ.)',t0),lab('Μέχρι',t1),lab('Στροφή / καθρέφτης',rot),lab('Περικοπή',crp),lab('Μέγεθος',siz),lab('Ταχύτητα',spd),lab('Ένταση ήχου (0 = χωρίς ήχο)',vol),lab('Χρώματα',flt),lab('Σβήσιμο στην αρχή και στο τέλος',fad));
 go.onclick=async()=>{if(!F||!info)return;out.innerHTML='';
  let a=pt(t0.value),z=pt(t1.value);if(isNaN(a)||a<0)a=0;if(isNaN(z)||z<=0||z>info.dur)z=info.dur;if(z<=a+.2){S.say('Το «Μέχρι» πρέπει να είναι μετά το «Από».');return}
  const sp=+spd.value,d=z-a,od=d/sp,vf=[],af=[];
  if(crp.value)vf.push(crp.value);if(rot.value)vf.push(rot.value);if(flt.value)vf.push(flt.value);
  if(siz.value)vf.push('scale=-2:'+siz.value+':force_original_aspect_ratio=decrease');
  if(sp!==1){vf.push('setpts=PTS/'+sp);af.push('atempo='+sp)}
  if(fad.checked&&od>2){vf.push('fade=t=in:st=0:d=1,fade=t=out:st='+(od-1).toFixed(2)+':d=1');af.push('afade=t=in:st=0:d=1','afade=t=out:st='+(od-1).toFixed(2)+':d=1')}
  vf.push('scale=trunc(iw/2)*2:trunc(ih/2)*2');
  const vv=+vol.value/100;if(vv!==1&&vv>0)af.push('volume='+vv);
  const ie='in.'+ext(F.name),args=['-ss',String(a),'-t',String(d),'-i',ie,'-vf',vf.join(',')];
  if(info.audio&&vv>0){if(af.length)args.push('-af',af.join(','));args.push('-c:a','aac','-b:a','128k')}else args.push('-an');
  args.push('-c:v','libx264','-preset','ultrafast','-crf','28','-pix_fmt','yuv420p','-movflags','+faststart','out.mp4');
  go.disabled=true;S.say('Δουλεύω… (μπορεί να αργήσει αν το βίντεο είναι μεγάλο)');
  const r=await S.exec(async()=>{await FF.rm('out.mp4');const rc=await FF.run(args);if(rc!==0)throw new Error('ffmpeg '+rc);return await FF.get('out.mp4')});
  go.disabled=false;if(!r)return;const bl=new Blob([r],{type:'video/mp4'}),nm=base(F.name)+'-νέο.mp4';
  S.say('Έτοιμο! ('+(bl.size/1048576).toFixed(1)+' MB)');const pv=h('video',{class:'vd-prev',controls:true,src:URL.createObjectURL(bl)});
  out.append(pv,h('button',{class:'btn y',type:'button',onclick:()=>dl(bl,nm)},'⬇ Λήψη βίντεο'))};
 b.append(h('div',{class:'card'},h('div',{class:'row'},pick,inf,go),h('p',{class:'mu',style:'margin:6px 0'},'Δουλεύει μόνο στη συσκευή σου· το βίντεο δεν ανεβαίνει πουθενά.'),v,grid,S.msg,S.pr,S.cancel,out));
 return()=>{if(url)URL.revokeObjectURL(url);FF.stop()}}});

/* ---------- 2+3. Κόψιμο και ένωση (βίντεο / ήχος) ---------- */
function splitJoin(kind){const V=kind==='video';
 return{id:V?'vidsj':'audsj',g:1,icon:V?'✂️':'🎵',bg:V?'#dbeafe':'#fef3c7',img:V?SV_SJ:SV_MP,title:V?'Κόψιμο και ένωση βίντεο':'Κόψιμο και ένωση MP3',desc:V?'Κόψε ένα βίντεο σε κομμάτια ή ένωσε πολλά σε ένα.':'Κόψε ένα τραγούδι σε κομμάτια ή ένωσε πολλά σε ένα.',run(b){
 const S=shell(b,h),acc=V?'video/*,.mp4,.mov,.webm,.mkv,.avi':'audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac';
 const out=h('div'),area=h('div');let mode='split';
 const tabs=h('div',{class:'vd-tabs'}),tS=h('button',{class:'btn on',type:'button'},'✂️ Κόψιμο'),tJ=h('button',{class:'btn',type:'button'},'🔗 Ένωση');tabs.append(tS,tJ);
 const setMode=m=>{mode=m;tS.classList.toggle('on',m==='split');tJ.classList.toggle('on',m==='join');out.innerHTML='';S.say('');area.innerHTML='';(m==='split'?split:join)()};
 tS.onclick=()=>setMode('split');tJ.onclick=()=>setMode('join');
 const results=(parts,zipName)=>{out.innerHTML='';
  parts.forEach(p=>out.append(h('div',{class:'vd-li'},h('b',null,p.name+'  ('+(p.blob.size/1048576).toFixed(1)+' MB)'),h('button',{class:'btn y',type:'button',onclick:()=>dl(p.blob,p.name)},'⬇ Λήψη'))));
  if(parts.length>1)out.append(h('button',{class:'btn s',type:'button',onclick:async()=>{try{await lib('/ek/vendor/pk/jszip.min.js');const z=new JSZip();parts.forEach(p=>z.file(p.name,p.blob));dl(await z.generateAsync({type:'blob',compression:'STORE'}),zipName)}catch(e){S.say('Δεν φτιάχτηκε το zip.')}}},'📦 Λήψη όλων (zip)'))};
 function split(){let F=null,info=null;const mime=V?'video/':'audio/';
  const how=h('select',null,h('option',{value:'n'},'Σε ίσα κομμάτια'),h('option',{value:'t'},'Στα σημεία που γράφω')),n=h('input',{type:'number',min:2,max:30,value:2}),pts=h('input',{type:'text',placeholder:'π.χ. 1:30, 3:05'});
  const nl=h('label',null,'Πόσα κομμάτια',n),pl=h('label',{style:'display:none'},'Σημεία κοπής (λεπτά:δευτ., με κόμμα)',pts);
  how.onchange=()=>{nl.style.display=how.value==='n'?'':'none';pl.style.display=how.value==='t'?'':'none'};
  const ex=h('input',{type:'checkbox'}),exl=V?h('label',{style:'flex-direction:row;align-items:center;gap:8px'},ex,'Γρήγορο κόψιμο (λιγότερο ακριβές)'):null;
  const go=h('button',{class:'btn',type:'button',disabled:true},'✂️ Κόψε');
  const [pick,inf]=mkPick(h,V?'📂 Επιλογή βίντεο':'📂 Επιλογή ήχου',acc,false,async fs=>{F=fs[0];warnBig(fs,S);out.innerHTML='';go.disabled=true;const r=await S.exec(async()=>{await FF.put('in.'+ext(F.name),F);return await FF.probe('in.'+ext(F.name))});
   if(r){info=r;S.say('Διάρκεια: '+fmt(r.dur));go.disabled=!(r.dur>1)}});
  go.onclick=async()=>{if(!F||!info)return;let cuts=[];
   if(how.value==='n'){const k=Math.max(2,Math.min(30,+n.value||2));for(let i=1;i<k;i++)cuts.push(info.dur*i/k)}
   else{cuts=pts.value.split(/[;,]/).map(pt).filter(x=>!isNaN(x)&&x>0.5&&x<info.dur-0.5).sort((a,z)=>a-z)}
   if(!cuts.length){S.say('Γράψε τουλάχιστον ένα σημείο μέσα στη διάρκεια.');return}
   const bounds=[0,...cuts,info.dur],E=ext(F.name),parts=[];go.disabled=true;
   const r=await S.exec(async()=>{for(let i=0;i<bounds.length-1;i++){S.say('Κομμάτι '+(i+1)+' από '+(bounds.length-1)+'…');const a=bounds[i],d=bounds[i+1]-a,o='p'+i+'.'+E;await FF.rm(o);
     const args=['-ss',String(a),'-i','in.'+E,'-t',String(d)];
     if(V&&!ex.checked)args.push('-c:v','libx264','-preset','ultrafast','-crf','26','-c:a','aac');else args.push('-c','copy','-avoid_negative_ts','make_zero');
     args.push(o);const rc=await FF.run(args);if(rc!==0)throw new Error('ffmpeg');const dat=await FF.get(o);await FF.rm(o);
     parts.push({name:base(F.name)+'-μέρος'+(i+1)+'.'+E,blob:new Blob([dat],{type:mime+(E==='mp3'?'mpeg':E)})})}return true});
   go.disabled=false;if(r){S.say('Έτοιμο!');results(parts,base(F.name)+'-κομμάτια.zip')}};
  area.append(h('div',{class:'row'},pick,inf,go),h('div',{class:'vd-grid'},h('label',null,'Πώς να κόψω',how),nl,pl),exl||'',h('p',{class:'mu',style:'margin:6px 0'},V?'Το κόψιμο είναι ακριβές αλλά θέλει χρόνο. Με «γρήγορο» τα σημεία μπορεί να μετακινηθούν.':''))}
 function join(){let L=[];const lst=h('div'),go=h('button',{class:'btn',type:'button',disabled:true},'🔗 Ένωση');
  const draw=()=>{lst.innerHTML='';L.forEach((f,i)=>lst.append(h('div',{class:'vd-li'},h('b',null,(i+1)+'. '+f.name),
   h('button',{class:'btn s',type:'button',disabled:i===0,onclick:()=>{[L[i-1],L[i]]=[L[i],L[i-1]];draw()}},'↑'),h('button',{class:'btn s',type:'button',disabled:i===L.length-1,onclick:()=>{[L[i+1],L[i]]=[L[i],L[i+1]];draw()}},'↓'),h('button',{class:'btn r',type:'button',onclick:()=>{L.splice(i,1);draw()}},'✖'))));go.disabled=L.length<2};
  const [pick,inf]=mkPick(h,V?'➕ Πρόσθεσε βίντεο':'➕ Πρόσθεσε ήχους',acc,true,fs=>{warnBig(fs,S);L.push(...fs);draw()});
  go.onclick=async()=>{if(L.length<2)return;out.innerHTML='';go.disabled=true;const names=[];
   const r=await S.exec(async()=>{const pr=[];for(let i=0;i<L.length;i++){S.say('Διαβάζω '+(i+1)+' από '+L.length+'…');const nm='j'+i+'.'+ext(L[i].name);await FF.put(nm,L[i]);names.push(nm);pr.push(await FF.probe(nm))}
    const same=names.every(n=>ext(n)===ext(names[0])),E=same?ext(names[0]):(V?'mp4':'mp3'),o='joined.'+E;await FF.rm(o,'list.txt');let ok=false;
    if(same){await FF.ff.writeFile('list.txt',new TextEncoder().encode(names.map(n=>"file '"+n+"'").join('\n')));S.say('Ένωση…');const rc=await FF.run(['-f','concat','-safe','0','-i','list.txt','-c','copy',o]);ok=rc===0}
    if(!ok){S.say('Οι μορφές διαφέρουν· ξαναγράφω (πιο αργά)…');await FF.rm(o);const args=[];names.forEach(n=>args.push('-i',n));let fc='';
     if(V){const W=(pr[0].w||1280)&~1,H=(pr[0].h||720)&~1,au=pr.every(p=>p.audio);
      names.forEach((n,i)=>{fc+='['+i+':v]scale='+W+':'+H+':force_original_aspect_ratio=decrease,pad='+W+':'+H+':(ow-iw)/2:(oh-ih)/2,setsar=1,fps=25,format=yuv420p[v'+i+'];';if(au)fc+='['+i+':a]aresample=44100,aformat=channel_layouts=stereo[a'+i+'];'});
      fc+=names.map((n,i)=>'[v'+i+']'+(au?'[a'+i+']':'')).join('')+'concat=n='+names.length+':v=1:a='+(au?1:0)+'[v]'+(au?'[a]':'');
      args.push('-filter_complex',fc,'-map','[v]');if(au)args.push('-map','[a]','-c:a','aac');args.push('-c:v','libx264','-preset','ultrafast','-crf','28','-movflags','+faststart','joined.mp4');const rc=await FF.run(args);if(rc!==0)throw new Error('ffmpeg');
      return{E:'mp4',d:await FF.get('joined.mp4')}}
     names.forEach((n,i)=>{fc+='['+i+':a]aresample=44100,aformat=channel_layouts=stereo[a'+i+'];'});fc+=names.map((n,i)=>'[a'+i+']').join('')+'concat=n='+names.length+':v=0:a=1[a]';
     args.push('-filter_complex',fc,'-map','[a]','-c:a','libmp3lame','-b:a','192k','joined.mp3');const rc=await FF.run(args);if(rc!==0)throw new Error('ffmpeg');return{E:'mp3',d:await FF.get('joined.mp3')}}
    return{E,d:await FF.get(o)}});
   go.disabled=L.length<2;if(!r)return;const bl=new Blob([r.d],{type:(V?'video/':'audio/')+(r.E==='mp3'?'mpeg':r.E)}),nm=(V?'ενωμένο-βίντεο.':'ενωμένος-ήχος.')+r.E;
   S.say('Έτοιμο! ('+(bl.size/1048576).toFixed(1)+' MB)');out.innerHTML='';out.append(h(V?'video':'audio',{class:'vd-prev',controls:true,src:URL.createObjectURL(bl)}),h('button',{class:'btn y',type:'button',onclick:()=>dl(bl,nm)},'⬇ Λήψη'))};
  area.append(h('div',{class:'row'},pick,inf,go),lst,h('p',{class:'mu',style:'margin:6px 0'},'Βάλε τα αρχεία με τη σειρά που θέλεις (↑ ↓).'))}
 b.append(h('div',{class:'card'},tabs,area,S.msg,S.pr,S.cancel,out));split();
 return()=>FF.stop()}}}
tool(splitJoin('video'));tool(splitJoin('audio'));

/* ---------- 4. Βίντεο σε αρχείο ήχου ---------- */
tool({id:'vid2aud',g:1,icon:'🔊',bg:'#dcfce7',img:SV_AU,title:'Βίντεο σε αρχείο ήχου',desc:'Βγάλε τον ήχο από ένα βίντεο (MP3, M4A ή WAV).',run(b){
 const S=shell(b,h),out=h('div'),fm=h('select',null,h('option',{value:'mp3'},'MP3 (το πιο συνηθισμένο)'),h('option',{value:'m4a'},'M4A'),h('option',{value:'wav'},'WAV (μεγάλο αρχείο)'));let L=[];
 const go=h('button',{class:'btn',type:'button',disabled:true},'🔊 Βγάλε τον ήχο'),nfo=h('div',{class:'mu'});
 const [pick,inf]=mkPick(h,'📂 Επιλογή βίντεο','video/*,audio/*,.mp4,.mov,.webm,.mkv,.avi',true,fs=>{warnBig(fs,S);L=fs;nfo.textContent=fs.map(f=>f.name).join(', ');go.disabled=false;out.innerHTML=''});
 go.onclick=async()=>{if(!L.length)return;out.innerHTML='';go.disabled=true;const F=fm.value,parts=[];
  const r=await S.exec(async()=>{for(let i=0;i<L.length;i++){S.say('Αρχείο '+(i+1)+' από '+L.length+'…');const ie='v'+i+'.'+ext(L[i].name),o='a'+i+'.'+F;await FF.put(ie,L[i]);await FF.rm(o);
    const pr=await FF.probe(ie);if(!pr.audio){parts.push({name:L[i].name+' — δεν έχει ήχο',none:1});await FF.rm(ie);continue}
    const a=F==='mp3'?['-c:a','libmp3lame','-b:a','192k']:F==='m4a'?['-c:a','aac','-b:a','192k']:['-c:a','pcm_s16le'];
    const rc=await FF.run(['-i',ie,'-vn',...a,o]);if(rc!==0)throw new Error('ffmpeg');const d=await FF.get(o);await FF.rm(ie,o);
    parts.push({name:base(L[i].name)+'.'+F,blob:new Blob([d],{type:F==='mp3'?'audio/mpeg':F==='m4a'?'audio/mp4':'audio/wav'})})}return true});
  go.disabled=false;if(!r)return;S.say('Έτοιμο!');parts.forEach(p=>out.append(p.none?h('div',{class:'vd-li mu'},p.name):h('div',{class:'vd-li'},h('b',null,p.name+'  ('+(p.blob.size/1048576).toFixed(1)+' MB)'),h('audio',{controls:true,src:URL.createObjectURL(p.blob),style:'max-width:260px'}),h('button',{class:'btn y',type:'button',onclick:()=>dl(p.blob,p.name)},'⬇ Λήψη'))))};
 b.append(h('div',{class:'card'},h('div',{class:'row'},pick,inf,h('label',{class:'mu'},'Μορφή: ',fm),go),nfo,h('p',{class:'mu',style:'margin:6px 0'},'Μπορείς να διαλέξεις και πολλά βίντεο μαζί.'),S.msg,S.pr,S.cancel,out));
 return()=>FF.stop()}});
})();
