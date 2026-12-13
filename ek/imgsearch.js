/* Αναζήτηση εικόνων Google + επικόλληση εικόνας (Ctrl+V) για κάθε πεδίο «φωτογραφία». DigiKidsEdu */
(function(){
if(window.__imgsearch)return;window.__imgsearch=1;
var target=null,css=document.createElement('style');
css.textContent='.gis{display:inline-flex;gap:4px;align-items:center;margin:4px 4px;vertical-align:middle;max-width:100%}.gis input{width:150px;max-width:42vw;padding:6px 8px;border:2px solid #cbd5e1;border-radius:10px;font:600 14px inherit;font-family:inherit}.gis button{border:2px solid #1e293b;background:#e0f2fe;border-radius:10px;padding:5px 9px;font:700 14px inherit;font-family:inherit;cursor:pointer}.gis button:hover{background:#bae6fd}.gis-t{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1e293b;color:#fff;padding:10px 16px;border-radius:12px;font:700 15px Arial,sans-serif;z-index:99999;box-shadow:0 4px 14px #0005}';
document.head.appendChild(css);
function toast(t){var d=document.createElement('div');d.className='gis-t';d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},2600)}
function isImg(i){return i&&i.tagName=='INPUT'&&i.type=='file'&&/image/.test(i.accept||'')}
function decorate(inp){
 if(inp.__gis)return;inp.__gis=1;
 var anchor=inp.closest('label')||inp;
 if(inp.hidden||getComputedStyle(inp).display=='none'){var pv=inp.previousElementSibling;if(pv&&pv.tagName=='BUTTON')anchor=pv;else if(!inp.closest('label')){anchor=inp.nextElementSibling&&inp.nextElementSibling.tagName=='BUTTON'?inp.nextElementSibling:inp}}
 var w=document.createElement('span');w.className='gis';
 w.innerHTML='<input type="text" placeholder="🔎 Ψάξε στο Google" aria-label="Αναζήτηση εικόνας στο Google"><button type="button" title="Άνοιγμα Google Εικόνες σε νέα καρτέλα">Google Εικόνες</button>';
 var q=w.querySelector('input'),b=w.querySelector('button');
 var go=function(){target=inp;var t=q.value.trim();window.open('https://www.google.com/search?tbm=isch&tbs=sur:fc&q='+encodeURIComponent(t||'εικόνα'),'_blank','noopener');toast('Αντίγραψε την εικόνα (δεξί κλικ → Αντιγραφή εικόνας) και πάτα Ctrl+V εδώ')};
 b.onclick=go;q.onkeydown=function(e){if(e.key=='Enter'){e.preventDefault();go()}};
 anchor.parentNode.insertBefore(w,anchor.nextSibling);
 var mark=function(){target=inp};anchor.addEventListener('click',mark,true);inp.addEventListener('click',mark,true);
 if(anchor!==inp&&anchor.previousElementSibling==null){}
}
function scan(r){(r||document).querySelectorAll('input[type=file]').forEach(function(i){if(isImg(i))decorate(i)})}
document.addEventListener('paste',function(e){
 var t=e.target;if(t&&(t.tagName=='TEXTAREA'||(t.tagName=='INPUT'&&t.type!='file')||t.isContentEditable)){var ok=[].some.call(e.clipboardData&&e.clipboardData.items||[],function(i){return i.type&&i.type.indexOf('image/')==0});if(!ok)return}
 var it=[].find.call(e.clipboardData&&e.clipboardData.items||[],function(i){return i.type&&i.type.indexOf('image/')==0});if(!it)return;
 var inp=(target&&document.contains(target))?target:Array.prototype.find.call(document.querySelectorAll('input[type=file]'),isImg);if(!inp)return;
 var f=it.getAsFile();if(!f)return;e.preventDefault();
 try{var dt=new DataTransfer();dt.items.add(new File([f],'epikolisi.png',{type:f.type||'image/png'}));inp.files=dt.files;inp.dispatchEvent(new Event('change',{bubbles:true}));toast('📋 Η εικόνα επικολλήθηκε!')}catch(x){toast('Η επικόλληση δεν δουλεύει εδώ — αποθήκευσε την εικόνα και διάλεξέ την.')}
});
function init(){scan();new MutationObserver(function(m){scan()}).observe(document.body,{childList:true,subtree:true})}
if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
