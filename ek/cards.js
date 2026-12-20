/* DigiKidsEdu — κοινά εργαλεία για παιχνίδια με τραπουλόχαρτα */
(function(){
const K=window.K={SU:['♠','♥','♦','♣'],RK:['','A','2','3','4','5','6','7','8','9','10','J','Q','K']};
K.red=c=>c.s==1||c.s==2;
K.shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
K.deck=(n=1,suits=[0,1,2,3])=>{const d=[];for(let k=0;k<n;k++)for(const s of suits)for(let r=1;r<=13;r++)d.push({s,r,up:false});return K.shuf(d)};
K.name=c=>K.RK[c.r]+K.SU[c.s];
const st=document.createElement('style');st.textContent=`
.cd{position:relative;width:var(--cw,54px);height:calc(var(--cw,54px)*1.4);border-radius:calc(var(--cw,54px)*.12);background:#fff;border:2px solid #334155;display:inline-block;vertical-align:top;cursor:pointer;box-shadow:0 2px 0 rgba(0,0,0,.2);color:#1e293b;font-weight:700;line-height:1;user-select:none;-webkit-user-select:none;flex:none;transition:transform .12s}
.cd i{position:absolute;left:9%;top:6%;font-style:normal;font-size:calc(var(--cw,54px)*.3);text-align:center}
.cd b{position:absolute;left:0;right:0;top:36%;text-align:center;font-size:calc(var(--cw,54px)*.52);font-weight:400}
.cd.r{color:#dc2626}
.cd.dn{background:repeating-linear-gradient(45deg,#2563eb 0 5px,#1d4ed8 5px 10px);border-color:#1e3a8a;box-shadow:inset 0 0 0 3px #fff,0 2px 0 rgba(0,0,0,.2)}
.cd.dn i,.cd.dn b{display:none}
.cd.sel{outline:4px solid #f59e0b;z-index:5}
.cd.hint{outline:4px solid #22c55e}
.cd.gh{opacity:.35}
.slot{width:var(--cw,54px);height:calc(var(--cw,54px)*1.4);border-radius:calc(var(--cw,54px)*.12);border:2px dashed rgba(255,255,255,.55);display:inline-flex;align-items:center;justify-content:center;color:rgba(255,255,255,.6);font-size:calc(var(--cw,54px)*.5);flex:none;vertical-align:top}
.felt{background:radial-gradient(circle at 50% 30%,#16a34a,#15803d 60%,#14532d);border:4px solid #14532d;border-radius:16px;padding:10px}
`;document.head.appendChild(st);
K.html=(c,up,cls,attrs,style)=>{if(up===undefined)up=c.up;return '<div class="cd'+(up?(K.red(c)?' r':''):' dn')+(cls?' '+cls:'')+'" '+(attrs||'')+(style?' style="'+style+'"':'')+'>'+(up?'<i>'+K.RK[c.r]+'<br>'+K.SU[c.s]+'</i><b>'+(c.r>10?K.RK[c.r]:K.SU[c.s])+'</b>':'')+'</div>'};
K.fit=(el,cols,gap,max)=>{const f=()=>{const w=el.clientWidth||innerWidth-24;document.documentElement.style.setProperty('--cw',Math.max(30,Math.min(max||80,Math.floor((w-gap*(cols+1))/cols)))+'px')};f();addEventListener('resize',()=>{f();K.onfit&&K.onfit()})};
})();
