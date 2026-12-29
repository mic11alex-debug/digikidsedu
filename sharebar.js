(function(){
  if(window.top!==window||document.getElementById('shbar'))return;
  var cs=document.currentScript,u=(cs&&cs.hasAttribute('data-page'))?location.origin+location.pathname:location.origin+'/',t=(cs&&cs.getAttribute('data-title'))||'DigiKidsEdu',e=encodeURIComponent;
  var L=[['viber','viber://forward?text='+e(t+' '+u),'Viber'],
   ['whatsapp','https://wa.me/?text='+e(t+' '+u),'WhatsApp'],
   ['facebook','https://www.facebook.com/sharer/sharer.php?u='+e(u),'Facebook'],
   ['x','https://twitter.com/intent/tweet?text='+e(t)+'&url='+e(u),'X'],
   ['telegram','https://t.me/share/url?url='+e(u)+'&text='+e(t),'Telegram'],
   ['messenger','fb-messenger://share?link='+e(u),'Messenger']];
  var bg=(cs&&cs.getAttribute('data-bg'))||'#ffd23f',fg=(cs&&cs.getAttribute('data-fg'))||'#1a1446';
  var st=document.createElement('style');
  st.textContent='#shbar{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:900;display:flex;align-items:center;font:800 14px system-ui,sans-serif}'+
  '#shbar .tg{width:30px;height:52px;border:3px solid #1a1446;border-right:0;border-radius:14px 0 0 14px;background:'+bg+';color:'+fg+';cursor:pointer;padding:0;font:inherit;font-size:16px;box-shadow:0 3px 0 #1a1446}'+
  '#shbar .ls{display:none;flex-direction:column;gap:8px;padding:10px 8px;background:#fff;border:3px solid #1a1446;border-right:0;border-radius:14px 0 0 14px;box-shadow:0 3px 0 #1a1446;margin-right:-3px}'+
  '#shbar.open .ls{display:flex}#shbar.open .tg{border-radius:0}'+
  '#shbar .ls a,#shbar .ls button{width:40px;height:40px;border-radius:12px;border:0;padding:0;background:none;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:22px}'+
  '#shbar .ls img{width:36px;height:36px;display:block}'+
  '#shbar .ls a:hover,#shbar .ls button:hover{transform:scale(1.1)}@media print{#shbar{display:none}}';
  document.head.appendChild(st);
  var w=document.createElement('div');w.id='shbar';w.setAttribute('data-noi18n','1');
  var h='<button class="tg" type="button" aria-label="Share" aria-expanded="false">◀</button><div class="ls">';
  L.forEach(function(a){h+='<a target="_blank" rel="noopener" href="'+a[1]+'" aria-label="'+a[2]+'" title="'+a[2]+'"><img src="/img/share/'+a[0]+'.png" alt=""></a>'});
  h+='<a href="mailto:?subject='+e(t)+'&body='+e(u)+'" aria-label="Email" title="Email"><span style="width:36px;height:36px;border-radius:50%;background:#60a5fa;display:flex;align-items:center;justify-content:center;font-size:18px;color:#fff">✉</span></a>';
  h+='<button type="button" class="cp" aria-label="Copy link" title="Copy link"><span style="width:36px;height:36px;border-radius:50%;background:#94a3b8;display:flex;align-items:center;justify-content:center;font-size:18px">🔗</span></button></div>';
  w.innerHTML=h;document.body.appendChild(w);
  var tg=w.querySelector('.tg');
  tg.onclick=function(){var o=w.classList.toggle('open');tg.textContent=o?'▶':'◀';tg.setAttribute('aria-expanded',o)};
  w.querySelector('.cp').onclick=function(){var b=this.firstChild,done=function(){b.textContent='✓';setTimeout(function(){b.textContent='🔗'},1500)};
    try{navigator.clipboard.writeText(u).then(done,function(){})}catch(x){var i=document.createElement('input');i.value=u;document.body.appendChild(i);i.select();try{document.execCommand('copy');done()}catch(y){}i.remove()}};
})();
