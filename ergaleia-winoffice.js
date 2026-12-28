/* Σενάριο Windows: μετατροπή Word/Excel/PowerPoint ↔ PDF με το Microsoft Office του υπολογιστή (COM) */
(function(){
const PS=(o)=>{const L=[
'#PSBEGIN',
'[Console]::OutputEncoding=[Text.Encoding]::UTF8',
'$root=$env:DKE_DIR.TrimEnd("\\")',
'$sub=$'+(o.sub?'true':'false'),
'$out=Join-Path $root "'+(o.mode==='pdf'?'PDF':'Word')+'"',
'New-Item -ItemType Directory -Force -Path $out | Out-Null',
'$word=$null;$xl=$null;$pp=$null;$ok=0;$bad=0',
'function Free($o){if($o){try{[void][Runtime.InteropServices.Marshal]::ReleaseComObject($o)}catch{}}}',
'function Target($f,$ext){$d=Join-Path $out ($f.BaseName+$ext);if(Test-Path -LiteralPath $d){$d=Join-Path $out ($f.BaseName+"-"+$f.Extension.TrimStart(".")+$ext)};return $d}'];
if(o.mode==='pdf')L.push(
'$files=Get-ChildItem -LiteralPath $root -File -Recurse:$sub | Where-Object {$_.Extension -match "^\\.(docx?|xlsx?|xlsm|pptx?)$" -and $_.FullName -notlike "$out*" -and $_.Name -notlike \'~$*\'}',
'foreach($f in $files){',
' try{',
'  $dst=Target $f ".pdf"',
'  if($f.Extension -match "^\\.docx?$"){if(-not $word){$word=New-Object -ComObject Word.Application;$word.Visible=$false;$word.DisplayAlerts=0};$d=$word.Documents.Open($f.FullName,$false,$true);$d.ExportAsFixedFormat($dst,17);$d.Close($false)}',
'  elseif($f.Extension -match "^\\.xls"){if(-not $xl){$xl=New-Object -ComObject Excel.Application;$xl.Visible=$false;$xl.DisplayAlerts=$false};$wb=$xl.Workbooks.Open($f.FullName,0,$true);$wb.ExportAsFixedFormat(0,$dst);$wb.Close($false)}',
'  else{if(-not $pp){$pp=New-Object -ComObject PowerPoint.Application};$p=$pp.Presentations.Open($f.FullName,-1,0,0);$p.SaveAs($dst,32);$p.Close()}',
'  Write-Host ("OK     "+$f.Name);$ok++',
' }catch{Write-Host ("ΛΑΘΟΣ  "+$f.Name+" : "+$_.Exception.Message);$bad++}',
'}');
else L.push(
'$files=Get-ChildItem -LiteralPath $root -File -Recurse:$sub -Filter *.pdf | Where-Object {$_.FullName -notlike "$out*"}',
'foreach($f in $files){',
' try{',
'  $dst=Target $f ".docx"',
'  if(-not $word){$word=New-Object -ComObject Word.Application;$word.Visible=$false;$word.DisplayAlerts=0}',
'  $d=$word.Documents.Open($f.FullName,$false,$true);$d.SaveAs2($dst,16);$d.Close($false)',
'  Write-Host ("OK     "+$f.Name);$ok++',
' }catch{Write-Host ("ΛΑΘΟΣ  "+$f.Name+" : "+$_.Exception.Message);$bad++}',
'}');
L.push('if($word){try{$word.Quit()}catch{}};if($xl){try{$xl.Quit()}catch{}};if($pp){try{$pp.Quit()}catch{}}',
'Free $word;Free $xl;Free $pp',
'Write-Host ""',
'Write-Host ("Τελείωσε: "+$ok+" αρχεία, "+$bad+" με λάθος. Τα αποτελέσματα είναι στον φάκελο: "+$out)',
'if($files.Count -eq 0){Write-Host "Δεν βρέθηκαν αρχεία σε αυτόν τον φάκελο."}');
return L.join('\r\n')};
const bat=o=>['@echo off','chcp 65001 >nul','set "DKE_DIR=%~dp0"',
'powershell -NoProfile -ExecutionPolicy Bypass -Command "$t=Get-Content -Raw -Encoding UTF8 -LiteralPath \'%~f0\'; iex $t.Substring($t.IndexOf(\'#PS\'+\'BEGIN\')+8)"',
'echo.','pause','exit /b',PS(o)].join('\r\n')+'\r\n';
tool({id:'winoffice',g:2,icon:'📑',bg:'#fde68a',title:'Word, Excel, PowerPoint ↔ PDF',desc:'Σενάριο που μετατρέπει όλα τα αρχεία ενός φακέλου με το Office του υπολογιστή.',badge:'Windows',run(b){
 const o={mode:'pdf',sub:false},prev=h('pre',{class:'code'});
 const gen=()=>prev.textContent=bat(o);
 const rad=(v,l)=>h('label',{style:'display:block;margin:6px 0'},h('input',{type:'radio',name:'wom',checked:o.mode===v,onchange:()=>{o.mode=v;gen()}}),' '+l);
 const sub=h('label',{style:'display:block;margin:6px 0'},h('input',{type:'checkbox',onchange:e=>{o.sub=e.target.checked;gen()}}),' Και οι υποφάκελοι');
 b.append(h('div',{class:'note'},'Χρειάζεται Microsoft Office στον υπολογιστή. Δεν έχει δοκιμαστεί σε Windows από τον δημιουργό: δοκίμασέ το πρώτα σε λίγα αρχεία.'),
  h('div',{class:'card'},h('h3',null,'Τι να κάνει'),rad('pdf','Word, Excel, PowerPoint → PDF'),rad('word','PDF → Word'),sub,
   h('div',{class:'row'},h('button',{class:'btn y',type:'button',onclick:()=>download('Office_PDF.bat',bat(o),'application/octet-stream')},'⬇ Λήψη σεναρίου (.bat)'))),
  h('div',{class:'card'},h('h3',null,'Πώς να το χρησιμοποιήσεις'),h('ol',null,h('li',null,'Βάλε το αρχείο .bat μέσα στον φάκελο με τα αρχεία σου.'),h('li',null,'Διπλό κλικ πάνω του.'),h('li',null,'Τα αποτελέσματα μπαίνουν σε νέο φάκελο δίπλα στα αρχεία (PDF ή Word).')),h('p',{class:'mu'},'Για να ενώσεις τα PDF σε ένα, χρησιμοποίησε μετά τα «Εργαλεία PDF και εικόνας».')),
  h('div',{class:'card'},h('h3',null,'Προεπισκόπηση'),prev));gen()}});
})();
