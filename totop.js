(function(){
  if(window.top!==window||document.getElementById('dkeTop'))return;
  function init(){
    var st=document.createElement('style');
    st.textContent='#dkeTop{position:fixed;right:18px;bottom:18px;width:48px;height:48px;border-radius:50%;border:3px solid #1a1446;background:#fff;color:#1a1446;box-shadow:0 3px 0 #1a1446;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:0;z-index:2147482000;opacity:0;pointer-events:none;transform:translateY(10px);transition:opacity .2s,transform .2s}#dkeTop.on{opacity:1;pointer-events:auto;transform:none}#dkeTop:hover{background:#ffd23f}#dkeTop:focus-visible{outline:3px solid #7b4dff;outline-offset:2px}#dkeTop svg{width:24px;height:24px}@media(max-width:520px){#dkeTop{right:12px;bottom:12px;width:44px;height:44px}}@media(prefers-reduced-motion:reduce){#dkeTop{transition:none}}@media print{#dkeTop{display:none!important}}';
    document.head.appendChild(st);
    var b=document.createElement('button');b.id='dkeTop';b.type='button';b.setAttribute('data-noi18n','1');
    b.setAttribute('aria-label',(localStorage.getItem('dke_lang')==='en')?'Back to top':'Πάνω');
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg>';
    b.onclick=function(){var r=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;window.scrollTo({top:0,behavior:r?'auto':'smooth'})};
    document.body.appendChild(b);
    function u(){b.classList.toggle('on',(window.pageYOffset||document.documentElement.scrollTop)>400)}
    window.addEventListener('scroll',u,{passive:true});u();
  }
  if(document.body)init();else document.addEventListener('DOMContentLoaded',init);
})();
