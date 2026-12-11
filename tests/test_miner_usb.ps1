$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$fail = 0
function Check([bool]$ok, [string]$what) {
    if ($ok) { Write-Host "  OK    $what" -ForegroundColor Green } else { Write-Host "  FAIL  $what" -ForegroundColor Red; $script:fail++ }
}
# ---------- Προσομοίωση USB μολυσμένου από τον ιό-εξορύκτη ----------
$u = 'C:\minerusb'
Remove-Item $u -Recurse -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory "$u\sysvolume", "$u\USB Drive\Φωτογραφίες" -Force | Out-Null
'u566387.vbs', 'u566387.bat', 'u566387.dat', 'u566387.bin' | ForEach-Object { Set-Content "$u\sysvolume\$_" 'fake' }
Set-Content "$u\USB Drive\Εργασία.docx" 'doc'
Set-Content "$u\USB Drive\Φωτογραφίες\a.jpg" 'img'
(Get-Item "$u\sysvolume" -Force).Attributes = 'Directory, Hidden, System'
(Get-Item "$u\USB Drive" -Force).Attributes = 'Directory, Hidden, System'
$wsh = New-Object -ComObject WScript.Shell
$s = $wsh.CreateShortcut("$u\USB Drive.lnk"); $s.TargetPath = 'C:\Windows\System32\wscript.exe'; $s.Arguments = 'sysvolume\u566387.vbs'; $s.Save()
subst T: $u

$env:AKIDA_ANSWERS = 'τ||||||'
cmd /c "windows\Katharismos_USB.bat < nul"
$env:AKIDA_ANSWERS = ''

Write-Host '--- USB μετά ---'; Get-ChildItem $u -Force -Recurse | ForEach-Object { "  $($_.FullName)  [$($_.Attributes)]" }
Write-Host '--- ΕΛΕΓΧΟΙ ---'
Check (Test-Path "$u\Εργασία.docx") 'Εργασία.docx επανήλθε στη ρίζα'
Check (Test-Path "$u\Φωτογραφίες\a.jpg") 'Φωτογραφίες\a.jpg επανήλθε'
Check (-not (Test-Path "$u\USB Drive")) 'ο κρυφός φάκελος «USB Drive» αφαιρέθηκε'
Check (-not (Test-Path "$u\sysvolume")) 'ο φάκελος sysvolume αφαιρέθηκε'
Check (-not (Test-Path "$u\USB Drive.lnk")) 'η συντόμευση «USB Drive.lnk» αφαιρέθηκε'
$q = Get-ChildItem ([Environment]::GetFolderPath('Desktop') + '\Karantina_USB') -Directory | Select-Object -Last 1
Check (@(Get-ChildItem $q.FullName -Filter 'sysvolume*').Count -ge 4) 'τα αρχεία του sysvolume είναι στην καραντίνα'
subst T: /d
if ($fail) { Write-Host "ΑΠΟΤΥΧΙΕΣ: $fail" -ForegroundColor Red; exit 1 } else { Write-Host 'ΟΛΑ ΟΚ' -ForegroundColor Green; exit 0 }
