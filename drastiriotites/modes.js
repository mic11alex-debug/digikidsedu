/* Τρόποι παιχνιδιού για το επιπρόσθετο υλικό: Ατομικό · Ομαδικό · Ανταγωνιστικό
   API: DKM.ok(pts) σωστή κίνηση (+10) · DKM.bad(pts) λάθος (−5) · DKM.end() τέλος γύρου */
(function(){
var PG=location.pathname.replace(/[^a-z0-9]/gi,'_'),KEY='dkm_lb_'+PG;
var S={mode:'solo',teams:[],cur:0,name:'',pts:0,t0:0,tick:null,done:false,secs:0};
var COL=['#e03131','#1c7ed6','#2f9e44','#e8590c'];
function $(i){return document.getElementById(i)}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(s){var m=Math.floor(s/60),x=s%60;return m+':'+(x<10?'0':'')+x}
var css=document.createElement('style');
css.textContent='#dkm{margin:14px 0}#dkm .dmc{background:#fff;border:4px solid var(--line,#1b3a17);border-radius:20px;box-shadow:0 5px 0 var(--line,#1b3a17);padding:12px 14px}#dkm .dmt{font-weight:800;font-size:15px;margin:0 0 8px;color:var(--g,#3f9b3a);letter-spacing:.04em}#dkm .dmb{display:flex;gap:8px;flex-wrap:wrap}#dkm button,#dkmo button{font:inherit;font-weight:800;cursor:pointer;border:3px solid var(--line,#1b3a17);border-radius:14px;padding:7px 14px;background:#fff;color:var(--tx,#14301a);box-shadow:0 4px 0 var(--line,#1b3a17)}#dkm button.on{background:var(--sun,#ffd23f)}#dkm .drow{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px}#dkm input{font:inherit;font-weight:700;padding:7px 10px;border:3px solid var(--line,#1b3a17);border-radius:12px;min-width:0;width:170px}#dkm .dhud{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}#dkm .dchip{border:3px solid var(--line,#1b3a17);border-radius:14px;padding:5px 12px;font-weight:800;background:#fff;color:#14301a;font-size:16px;text-align:left}#dkm,#dkm *{text-align:left}#dkm .dmt{display:block;margin:0 0 8px;text-align:left;border:0;background:none;padding:0;color:var(--g,#3f9b3a)}#dkm .dchip.dcur{box-shadow:0 0 0 4px var(--sun,#ffd23f);transform:scale(1.04)}.dpop{position:absolute;pointer-events:none;font-weight:900;font-size:22px;animation:dkp .9s forwards}@keyframes dkp{to{transform:translateY(-34px);opacity:0}}#dkmo{position:fixed;inset:0;z-index:9000;background:rgba(19,14,53,.78);display:grid;place-items:center;padding:16px}#dkmo .dc{background:#fff;color:#1a1446;border:5px solid #1a1446;border-radius:24px;box-shadow:0 10px 0 #1a1446;padding:20px;max-width:440px;width:100%;text-align:center;max-height:92vh;overflow:auto}#dkmo h3{margin:6px 0 10px;font-size:26px}#dkmo ol{text-align:left;margin:8px 0 14px;padding-left:28px;font-weight:700}#dkmo li.me{background:#fff3b0;border-radius:8px}#dkmo button{margin:4px}';
document.head.appendChild(css);
var box=document.createElement('div');box.id='dkm';
var host=document.querySelector('.hero')||document.querySelector('.wrap>*');
function mount(){var w=document.querySelector('.wrap');if(!w)return;var h=document.querySelector('.hero');if(h&&h.parentNode===w)h.insertAdjacentElement('afterend',box);else w.insertBefore(box,w.firstChild);draw()}
function cur(){return S.teams[S.cur]}
function draw(){
 var h='<div class="dmc"><p class="dmt">ΠΩΣ ΘΑ ΠΑΙΞΕΙΣ;</p><div class="dmb">'+
 '<button type="button" data-m="solo" class="'+(S.mode==='solo'?'on':'')+'">👤 Ατομικό</button>'+
 '<button type="button" data-m="team" class="'+(S.mode==='team'?'on':'')+'">👥 Ομαδικό</button>'+
 '<button type="button" data-m="comp" class="'+(S.mode==='comp'?'on':'')+'">🏆 Ανταγωνιστικό</button></div>';
 if(S.mode==='comp'&&!S.started)h+='<div class="drow"><input id="dkn" maxlength="14" placeholder="Όνομα παίκτη" value="'+esc(S.name)+'"><button type="button" id="dks">▶ Ξεκίνα</button></div><p style="margin:8px 0 0;font-size:14px;opacity:.8">+10 για κάθε σωστό, −5 για κάθε λάθος. Μετράει και ο χρόνος. Κατάταξη με πόντους και μετά χρόνο.</p>';
 if(S.mode==='team'&&!S.started)h+='<div class="drow"><span style="font-weight:800">Πόσες ομάδες;</span>'+[2,3,4].map(function(n){return '<button type="button" data-n="'+n+'" class="'+(S.nt===n?'on':'')+'">'+n+'</button>'}).join('')+'<button type="button" id="dks">▶ Ξεκίνα</button></div><p style="margin:8px 0 0;font-size:14px;opacity:.8">Οι ομάδες παίζουν με τη σειρά, μία κίνηση η καθεμιά. +10 για σωστό, −5 για λάθος.</p>';
 if(S.started){h+='<div class="dhud" id="dkh"></div>'}
 h+='</div>';box.innerHTML=h;hud()}
function hud(){var e=$('dkh');if(!e)return;var h='';
 if(S.mode==='comp'){h+='<span class="dchip">👤 '+esc(S.name||'Παίκτης')+'</span><span class="dchip" id="dkp">⭐ '+S.pts+'</span><span class="dchip" id="dkt">⏱️ '+fmt(S.secs)+'</span>'}
 else S.teams.forEach(function(t,i){h+='<span class="dchip'+(i===S.cur?' dcur':'')+'" style="background:'+t.c+'22;border-color:'+t.c+'">'+esc(t.n)+' · ⭐ '+t.p+(i===S.cur?' 👈':'')+'</span>'});
 h+='<button type="button" id="dke">🏁 Τέλος</button>';e.innerHTML=h;
 if(S.mode==='team'){var c=cur();var m=document.createElement('span');m.style.cssText='flex-basis:100%;font-weight:800';m.textContent='Σειρά: '+c.n;e.appendChild(m)}}
function start(){S.started=true;S.done=false;S.secs=0;S.t0=0;S.pts=0;clearInterval(S.tick);
 if(S.mode==='team'){var n=S.nt||2;S.teams=[];for(var i=0;i<n;i++)S.teams.push({n:'Ομάδα '+(i+1),c:COL[i],p:0,ok:0,bad:0});S.cur=0}
 else{S.name=($('dkn')&&$('dkn').value.trim())||S.name||'Παίκτης'}
 draw();if(window.DKMreset){try{window.DKMreset()}catch(e){}}}
function begin(){if(S.t0||!S.started)return;S.t0=Date.now();S.tick=setInterval(function(){S.secs=Math.round((Date.now()-S.t0)/1000);var t=$('dkt');if(t)t.textContent='⏱️ '+fmt(S.secs)},500)}
function pop(txt,col){var h=$('dkh');if(!h)return;var r=h.getBoundingClientRect();var p=document.createElement('div');p.className='dpop';p.textContent=txt;p.style.cssText='left:'+(r.left+r.width/2+scrollX)+'px;top:'+(r.top+scrollY)+'px;color:'+col;document.body.appendChild(p);setTimeout(function(){p.remove()},900)}
function act(d,good){if(!S.started||S.done||S.mode==='solo')return;begin();
 if(S.mode==='comp'){S.pts+=d;var p=$('dkp');if(p)p.textContent='⭐ '+S.pts}
 else{var t=cur();t.p+=d;if(good)t.ok++;else t.bad++;S.cur=(S.cur+1)%S.teams.length;hud()}
 pop((d>0?'+':'')+d,d>0?'#2f9e44':'#e03131')}
function lb(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
function finish(){if(!S.started||S.done)return;S.done=true;clearInterval(S.tick);if(S.t0)S.secs=Math.round((Date.now()-S.t0)/1000);
 var o=document.createElement('div');o.id='dkmo';var h='<div class="dc">';
 if(S.mode==='comp'){var L=lb();var me={n:S.name||'Παίκτης',p:S.pts,t:S.secs,id:Date.now()};L.push(me);L.sort(function(a,b){return b.p-a.p||a.t-b.t});L=L.slice(0,8);try{localStorage.setItem(KEY,JSON.stringify(L))}catch(e){}
  var rk=L.findIndex(function(x){return x.id===me.id});
  h+='<div style="font-size:54px">'+(rk===0?'🏆':'⭐')+'</div><h3>'+esc(me.n)+': '+me.p+' πόντοι</h3><p style="margin:0 0 8px">⏱️ '+fmt(me.t)+(rk>=0?' · '+(rk+1)+'η θέση στον πίνακα':'')+'</p><b>Πίνακας κορυφαίων (σε αυτόν τον υπολογιστή)</b><ol>'+L.slice(0,5).map(function(x){return '<li class="'+(x.id===me.id?'me':'')+'">'+esc(x.n)+' · '+x.p+' πόντοι · '+fmt(x.t)+'</li>'}).join('')+'</ol>'}
 else{var T=S.teams.slice().sort(function(a,b){return b.p-a.p});var tie=T.length>1&&T[0].p===T[1].p;
  h+='<div style="font-size:54px">🏆</div><h3>'+(tie?'Ισοπαλία!':'Νικήτρια: '+esc(T[0].n))+'</h3><ol>'+T.map(function(t){return '<li style="color:'+t.c+'">'+esc(t.n)+' · '+t.p+' πόντοι <span style="opacity:.7">('+t.ok+' σωστά, '+t.bad+' λάθη)</span></li>'}).join('')+'</ol>'}
 h+='<button type="button" id="dka" style="background:#7ae582">🔄 Ξανά</button><button type="button" id="dkc">Κλείσιμο</button></div>';
 o.innerHTML=h;document.body.appendChild(o);
 o.querySelector('#dka').onclick=function(){o.remove();start()};
 o.querySelector('#dkc').onclick=function(){o.remove();S.started=false;S.mode='solo';draw()}}
box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
 if(b.dataset.m){S.mode=b.dataset.m;S.started=false;S.done=false;clearInterval(S.tick);if(S.mode==='team'&&!S.nt)S.nt=2;if(S.mode==='solo'&&window.DKMreset){try{window.DKMreset()}catch(x){}}draw();return}
 if(b.dataset.n){S.nt=+b.dataset.n;draw();return}
 if(b.id==='dks'){start();return}
 if(b.id==='dke'){finish()}});
window.DKM={ok:function(p){act(p||10,true)},bad:function(p){act(-(p||5),false)},end:function(){finish()},mode:function(){return S.mode},active:function(){return S.started&&!S.done}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
