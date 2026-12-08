/* Πλήρης οθόνη + ερώτηση τερματισμού για τα παιχνίδια του επιπρόσθετου υλικού */
(function(){
if(window.self!==window.top)return;
var bk=document.getElementById('bk');if(!bk)return;
var st=document.createElement('style');
st.textContent='#fsx{position:fixed;right:14px;bottom:14px;z-index:90;margin:0;cursor:pointer;font:inherit;font-weight:800;color:#1a1446;box-shadow:0 5px 0 #1a1446,0 8px 18px rgba(0,0,0,.25)}html.fsm #bk,html.fsm .tabs,html.fsm .hero,html.fsm .cta{display:none!important}html.fsm .wrap{max-width:none!important;padding:12px 18px 70px!important}html.fsm body{background:#eaf6d8}#exq2{position:fixed;inset:0;z-index:9999;background:rgba(19,14,53,.78);display:grid;place-items:center;padding:16px}#exq2 .exc{background:#fff;color:#1a1446;border:5px solid #1a1446;border-radius:24px;box-shadow:0 10px 0 #1a1446;padding:22px 20px 20px;max-width:420px;width:100%;text-align:center;font-family:inherit}#exq2 .exe{font-size:52px;line-height:1}#exq2 h3{margin:8px 0 6px;font-size:24px;font-weight:800}#exq2 p{margin:0 0 16px;color:#5a5390;font-size:16px}#exq2 .exb{display:flex;flex-direction:column;gap:12px}#exq2 button{font:inherit;font-weight:800;font-size:18px;padding:12px 16px;border-radius:16px;border:4px solid #1a1446;cursor:pointer;box-shadow:0 5px 0 #1a1446}#exq2 .exg{background:#7ae582;color:#14301a}#exq2 .exs{background:#fff;color:#1a1446}';
document.head.appendChild(st);
var go=false;
bk.addEventListener('click',function(e){
  if(go)return;e.preventDefault();e.stopImmediatePropagation();
  if(document.getElementById('exq2'))return;
  var o=document.createElement('div');o.id='exq2';o.setAttribute('role','alertdialog');
  o.innerHTML='<div class="exc"><div class="exe">🚪</div><h3>Θέλεις να τερματίσεις το παιχνίδι;</h3><p>Αν βγεις τώρα, η πρόοδος αυτού του γύρου μπορεί να χαθεί.</p><div class="exb"><button class="exg" type="button">▶ Συνέχισε το παιχνίδι</button><button class="exs" type="button">✕ Τερμάτισε</button></div></div>';
  document.body.appendChild(o);
  var close=function(){o.remove()};
  o.querySelector('.exg').onclick=close;
  o.querySelector('.exs').onclick=function(){o.remove();go=true;try{if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(x){}bk.click()};
  o.addEventListener('click',function(ev){if(ev.target===o)close()});
  o.querySelector('.exg').focus();
},true);
var de=document.documentElement,rq=de.requestFullscreen||de.webkitRequestFullscreen;
if(rq){
  var b=document.createElement('button');b.id='fsx';b.type='button';b.className=bk.className||'';b.setAttribute('aria-label','Πλήρης οθόνη');b.textContent='⛶ Πλήρης οθόνη';
  bk.insertAdjacentElement('afterend',b);
  b.onclick=function(){try{if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{rq.call(de)}}catch(e){}};
  var upd=function(){var f=document.fullscreenElement||document.webkitFullscreenElement;de.classList.toggle('fsm',!!f);b.textContent=f?'⛶ Έξοδος από πλήρη οθόνη':'⛶ Πλήρης οθόνη'};
  document.addEventListener('fullscreenchange',upd);document.addEventListener('webkitfullscreenchange',upd);
}
})();
