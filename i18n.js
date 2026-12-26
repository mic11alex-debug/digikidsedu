/* DigiKidsEdu: διακόπτης γλώσσας ΕΛ / EN. Κύρια γλώσσα τα ελληνικά. Η αγγλική μετάφραση γίνεται στη σελίδα με λεξικό (i18n-en.js). */
(function(){
 var KEY='dke_lang',L='el';
 try{var q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='el'){localStorage.setItem(KEY,q)}L=localStorage.getItem(KEY)==='en'?'en':'el'}catch(e){}
 window.DKE_LANG=L;
 var G=/[\u0370-\u03ff\u1f00-\u1fff]/;
 function norm(s){return s.replace(/\s+/g,' ').trim()}
 function tr(s){
  if(!s||!G.test(s))return s;
  var D=window.DKE_EN;if(!D)return s;
  var m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),k=norm(m[2]);if(!k)return s;
  var v=D[k];
  if(v===undefined){var nums=[];var k2=k.replace(/\d+(?:[.,]\d+)?/g,function(x){nums.push(x);return '{n}'});
   if(nums.length){v=D[k2];if(v!==undefined){var i=0;v=v.replace(/\{n\}/g,function(){return nums[i++]!==undefined?nums[i-1]:'{n}'})}}}
  if(v===undefined&&/ · |, | – | \| /.test(k)){var ch=0,parts=k.split(/( · |, | – | \| )/).map(function(x,i){if(i%2)return x;var y=D[x];if(y===undefined&&G.test(x)){var ns=[],x2=x.replace(/\d+(?:[.,]\d+)?/g,function(z){ns.push(z);return '{n}'});if(ns.length){y=D[x2];if(y!==undefined){var j=0;y=y.replace(/\{n\}/g,function(){return ns[j++]})}}}if(y===undefined)return x;ch=1;return y});if(ch)v=parts.join('')}
  if(v===undefined)v=fb(k,0);
  return v===undefined?s:m[1]+v+m[3]};
 /* εφεδρική μετάφραση: σύμβολα στην αρχή, πρόταση-πρόταση, και «τίτλος: κείμενο» */
 function one(k){var v=window.DKE_EN[k];if(v!==undefined)return v;if(/:$/.test(k)){v=window.DKE_EN[k.slice(0,-1)];if(v!==undefined)return v+':'}else{v=window.DKE_EN[k+':'];if(v!==undefined)return v.replace(/:$/,'')}var nums=[],k2=k.replace(/\d+(?:[.,]\d+)?/g,function(x){nums.push(x);return '{n}'});if(nums.length){v=window.DKE_EN[k2];if(v!==undefined){var i=0;return v.replace(/\{n\}/g,function(){return nums[i++]!==undefined?nums[i-1]:'{n}'})}}return undefined}
 function fb(k,d){
  if(d>2)return undefined;var v=one(k);if(v!==undefined)return v;
  var e=k.match(/^([^\u0370-\u03ffA-Za-z0-9]+)(\S[\s\S]*)$/);
  if(e&&G.test(e[2])){var r=fb(e[2],d+1);if(r!==undefined)return e[1]+r}
  var seps=[/(?<=[.!?…])\s+/,/(: )/,/( · )/],cap=[0,1,1];
  for(var q=0;q<seps.length;q++){var ps=k.split(seps[q]);if(ps.length>1){var ok=1,out=ps.map(function(x,ix){if(cap[q]&&ix%2)return x;if(!G.test(x))return x;var y=fb(x.trim(),d+1);if(y===undefined){ok=0;return x}return y});if(ok)return out.join(cap[q]?'':' ')}}
  return undefined}
 window.dkeT=function(s){return L==='en'?tr(String(s)):s};
 function setLang(x){try{localStorage.setItem(KEY,x)}catch(e){}if(x!==L)location.reload()}
 function build(){
  if(document.getElementById('dkeLang')||window.top!==window)return;
  var st=document.createElement('style');st.textContent='#dkeLang{position:relative;display:inline-block;vertical-align:middle;font:800 13px/1 system-ui,sans-serif;z-index:2147483000}#dkeLang>button:not(.accbtn){border:3px solid #1a1446;border-radius:14px;background:#fff;color:#1a1446;padding:6px 10px;font:inherit;cursor:pointer;box-shadow:0 3px 0 #1a1446;white-space:nowrap}#dkeLang .m{display:none;position:absolute;right:0;top:calc(100% + 6px);background:#fff;border:3px solid #1a1446;border-radius:12px;box-shadow:0 3px 0 #1a1446;overflow:hidden;min-width:110px}#dkeLang.open .m{display:block}#dkeLang .m button{display:block;width:100%;border:0;background:#fff;color:#1a1446;padding:10px 12px;font:inherit;text-align:left;cursor:pointer}#dkeLang .m button.on{background:#ffd23f}#dkeLang:has(>.accbtn){font:inherit}@media(min-width:521px){#dkeLang>.accbtn{min-height:48px}}#dkeLang.fx{position:fixed;top:8px;right:8px}@media print{#dkeLang{display:none}}';
  document.head.appendChild(st);
  var w=document.createElement('div');w.id='dkeLang';w.setAttribute('data-noi18n','1');
  var tg=document.createElement('button');tg.type='button';tg.setAttribute('aria-haspopup','true');tg.setAttribute('aria-label','Language');tg.textContent='\uD83C\uDF10 '+(L==='en'?'EN':'ΕΛ')+' \u25BE';
  var m=document.createElement('div');m.className='m';
  [['el','ΕΛ – Ελληνικά'],['en','EN – English']].forEach(function(a){var b=document.createElement('button');b.type='button';b.textContent=a[1];b.lang=a[0];if(a[0]===L)b.className='on';b.onclick=function(){setLang(a[0])};m.appendChild(b)});
  tg.onclick=function(e){e.stopPropagation();w.classList.toggle('open')};
  document.addEventListener('click',function(){w.classList.remove('open')});
  w.appendChild(tg);w.appendChild(m);
  var slot=document.querySelector('[data-lang-slot]');
  if(slot){if(document.querySelector('.srbtn'))tg.className='accbtn srbtn';slot.appendChild(w)}else{w.className='fx';document.body.appendChild(w)}}
 if(L==='en'){
  document.documentElement.lang='en';
  document.write('<script src="/i18n-en.js"><\/script>');
  var ATT=['title','placeholder','alt','aria-label'];
  var skipTag={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1};
  function node(n){
   if(n.nodeType===3){var p=n.parentNode;if(p&&(skipTag[p.nodeName]||(p.closest&&p.closest('[data-noi18n]'))))return;var v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v;return}
   if(n.nodeType!==1||skipTag[n.nodeName]||n.hasAttribute('data-noi18n'))return;
   for(var i=0;i<ATT.length;i++){var a=n.getAttribute(ATT[i]);if(a&&G.test(a)){var t=tr(a);if(t!==a)n.setAttribute(ATT[i],t)}}
   if(n.nodeName==='INPUT'&&/^(button|submit|reset)$/.test(n.type)&&G.test(n.value)){n.value=tr(n.value)}
   for(var c=n.firstChild;c;c=c.nextSibling)node(c)}
  function head(){
   document.title=tr(document.title);
   var ms=document.querySelectorAll('meta[name=description],meta[property="og:title"],meta[property="og:description"],meta[name=apple-mobile-web-app-title]');
   for(var i=0;i<ms.length;i++){var c=ms[i].getAttribute('content');if(c&&G.test(c))ms[i].setAttribute('content',tr(c))}}
  var queue=[],sched=0;
  function flush(){sched=0;var q=queue;queue=[];for(var i=0;i<q.length;i++)if(q[i].isConnected!==false)node(q[i])}
  function add(n){queue.push(n);if(!sched){sched=1;requestAnimationFrame(flush)}}
  var _a=window.alert,_c=window.confirm,_p=window.prompt;
  window.alert=function(m){return _a.call(window,tr(String(m)))};
  window.confirm=function(m){return _c.call(window,tr(String(m)))};
  window.prompt=function(m,d){return _p.call(window,tr(String(m)),d)};
  function start(){
   build();head();node(document.body);
   new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];
    if(m.type==='childList'){for(var j=0;j<m.addedNodes.length;j++)add(m.addedNodes[j])}
    else if(m.type==='characterData')add(m.target);
    else if(m.type==='attributes')add(m.target)}}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATT})}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
 }else{
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
 }
})();
