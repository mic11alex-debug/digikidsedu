/* Κουμπιά «Σώσε ως PDF» και «Σώσε ως Word» για εργαλεία με καμβά.
   Χρήση: KX.attach('#png') — δίπλα στο κουμπί αποθήκευσης εικόνας. */
(function(){
function enc(t){return new TextEncoder().encode(t)}
function cat(arr){let n=0;arr.forEach(a=>n+=a.length);const o=new Uint8Array(n);let i=0;arr.forEach(a=>{o.set(a,i);i+=a.length});return o}

function mkPdf1(p,land){const W=land?841.89:595.28,H=land?595.28:841.89,m=28,sc=Math.min((W-2*m)/p.w,(H-2*m)/p.h),w=p.w*sc,h=p.h*sc,x=(W-w)/2,y=(H-h)/2,parts=[],off=[];let len=0;const add=a=>{parts.push(a);len+=a.length};
 const obj=(n,b)=>{off[n]=len;add(enc(n+' 0 obj\n'));add(typeof b=='string'?enc(b):b);add(enc('\nendobj\n'))};
 const c='q '+w.toFixed(2)+' 0 0 '+h.toFixed(2)+' '+x.toFixed(2)+' '+y.toFixed(2)+' cm /Im0 Do Q';
 add(enc('%PDF-1.4\n'));obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>');
 obj(4,'<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream');
 obj(5,cat([enc('<< /Type /XObject /Subtype /Image /Width '+p.w+' /Height '+p.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.u.length+' >>\nstream\n'),p.u,enc('\nendstream')]));
 const xr=len;let x2='xref\n0 6\n0000000000 65535 f \n';for(let q=1;q<=5;q++)x2+=String(off[q]).padStart(10,'0')+' 00000 n \n';
 add(enc(x2+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF'));return new Blob(parts,{type:'application/pdf'})}
const CT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CT[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zip(files){const loc=[],cen=[];let off=0;const u16=v=>[v&255,v>>8&255],u32=v=>[v&255,v>>8&255,v>>16&255,v>>24&255];
 files.forEach(f=>{const nm=enc(f.n),d=f.d,c=crc(d);const h=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(d.length),...u32(d.length),...u16(nm.length),...u16(0)]);
  loc.push(h,nm,d);const ch=new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(c),...u32(d.length),...u32(d.length),...u16(nm.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]);
  cen.push(ch,nm);off+=h.length+nm.length+d.length});
 const cd=cat(cen),end=new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(cd.length),...u32(off),0,0]);
 return new Blob([...loc,cd,end],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})}

function mkDocx1(p,land){const aw=land?27.7:19,ah=land?19:27.7,sc=Math.min(aw/p.w,(ah-.6)/p.h),CX=Math.round(p.w*sc*360000),CY=Math.round(p.h*sc*360000);
 const para='<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+CX+'" cy="'+CY+'"/><wp:docPr id="1" name="Κάρτα"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="1" name="karta.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+CX+'" cy="'+CY+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
 const doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>'+para+'<w:sectPr>'+(land?'<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>':'<w:pgSz w:w="11906" w:h="16838"/>')+'<w:pgMar w:top="567" w:right="567" w:bottom="567" w:left="567" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>';
 return zip([{n:'[Content_Types].xml',d:enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')},
  {n:'_rels/.rels',d:enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')},
  {n:'word/document.xml',d:enc(doc)},{n:'word/_rels/document.xml.rels',d:enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/p1.jpg"/></Relationships>')},
  {n:'word/media/p1.jpg',d:p.u}])}

let cap=null,capT=0;const orig=HTMLCanvasElement.prototype.toBlob;
const say=t=>{try{if(typeof msg=='function'){msg(t);return}}catch(e){}const d=document.getElementById('kxmsg')||(()=>{const e=document.createElement('div');e.id='kxmsg';e.style.cssText='position:fixed;left:50%;bottom:16px;transform:translateX(-50%);background:#1a1446;color:#fff;padding:8px 16px;border-radius:12px;font:700 15px system-ui;z-index:99';document.body.appendChild(e);return e})();d.textContent=t;d.style.display='block';clearTimeout(say.t);say.t=setTimeout(()=>d.style.display='none',4000)};
async function out(name,blob){try{if(typeof saveFile=='function'){await saveFile(name,blob);return}}catch(e){}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
HTMLCanvasElement.prototype.toBlob=function(cb,type,q){if(!cap)return orig.call(this,cb,type,q);const kind=cap;cap=null;const src=this,w=src.width,h=src.height;
 const t=document.createElement('canvas');t.width=w;t.height=h;const x=t.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(src,0,0);
 orig.call(t,async b=>{try{const p={w,h,u:new Uint8Array(await b.arrayBuffer())},land=w>h,base=(location.pathname.split('/').pop()||'karta').replace(/\.html.*$/,'');
  if(kind=='pdf'){await out(base+'.pdf',mkPdf1(p,land));say('📄 Σώθηκε το PDF!')}else{await out(base+'.docx',mkDocx1(p,land));say('📝 Σώθηκε το αρχείο Word!')}}catch(e){say('Κάτι πήγε στραβά. Δοκίμασε ξανά.');console.error(e)}},'image/jpeg',.93)};
window.KX={attach(sel){const b=document.querySelector(sel);if(!b)return;const mk=(kind,txt)=>{const n=b.cloneNode(false);n.removeAttribute('id');n.innerHTML=txt;n.onclick=e=>{e.preventDefault();cap=kind;clearTimeout(capT);capT=setTimeout(()=>cap=null,6000);b.click()};return n};
 const p=mk('pdf','📄 Σώσε ως PDF'),d=mk('docx','📝 Σώσε ως Word');b.after(p);p.after(d)}};
})();
