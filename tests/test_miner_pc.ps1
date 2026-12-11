$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$fail = 0
function Check([bool]$ok, [string]$what) {
    if ($ok) { Write-Host "  OK    $what" -ForegroundColor Green } else { Write-Host "  FAIL  $what" -ForegroundColor Red; $script:fail++ }
}
$s32 = "$env:SystemRoot\System32"
$hk = 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Svchost'

# ---------- Προσομοίωση μόλυνσης από τον ιό-εξορύκτη (ακίνδυνα αντίγραφα) ----------
Copy-Item "$s32\PING.EXE" "$s32\svctrl64.exe" -Force
Copy-Item "$s32\notepad.exe" "$s32\console_zero.exe" -Force
Copy-Item "$s32\notepad.exe" "$s32\svcinsty64.exe" -Force
Set-Content "$s32\u123456.dll" 'fake' ; Set-Content "$s32\x654321.dat" 'fake'
Set-Content "$s32\libpq.dll" 'fake'
New-Item -ItemType Directory "$s32\wsvcz" -Force | Out-Null; Set-Content "$s32\wsvcz\wlogz.dat" 'fake'
$fw = '\\?\' + $env:SystemRoot + ' \System32'
[IO.Directory]::CreateDirectory($fw) | Out-Null
[IO.File]::Copy("$s32\printui.exe", "$fw\printui.exe", $true)
[IO.File]::WriteAllText("$fw\printui.dll", 'fake')
sc.exe create u123456 binPath= "C:\Windows\System32\svchost.exe -k DcomLaunch" type= share start= demand | Out-Null
New-Item 'HKLM:\SYSTEM\CurrentControlSet\Services\u123456\Parameters' -Force | Out-Null
New-ItemProperty 'HKLM:\SYSTEM\CurrentControlSet\Services\u123456\Parameters' -Name ServiceDll -Value "$s32\u123456.dll" -PropertyType ExpandString -Force | Out-Null
$orig = [string[]](Get-ItemProperty $hk).DcomLaunch
New-ItemProperty $hk -Name DcomLaunch -Value ([string[]]($orig + 'u123456')) -PropertyType MultiString -Force | Out-Null
Add-MpPreference -ExclusionPath "$s32"
Register-ScheduledTask -TaskName console_zero -Action (New-ScheduledTaskAction -Execute "$s32\console_zero.exe") -Trigger (New-ScheduledTaskTrigger -AtLogOn) -Force | Out-Null
Start-Process "$s32\svctrl64.exe" -ArgumentList '-n 600 127.0.0.1' -WindowStyle Hidden
Start-Sleep 2
Check (@(Get-Process svctrl64 -ErrorAction SilentlyContinue).Count -ge 1) '(προετοιμασία) τρέχει το svctrl64'
Check ((Get-MpPreference).ExclusionPath -contains $s32) '(προετοιμασία) εξαίρεση System32 στο Defender'

# ---------- Διάγνωση πριν ----------
cmd /c "windows\Diagnosi_Iou.bat < nul" | Out-Null
$r = Get-ChildItem ([Environment]::GetFolderPath('Desktop')) -Filter 'Diagnosi_Iou_*.txt' | Select-Object -Last 1
$rt = Get-Content $r.FullName -Raw -Encoding UTF8
Write-Host '--- Διάγνωση: ενότητα 0 ---'
($rt -split "`r?`n") | Select-Object -First 25 | ForEach-Object { "  $_" }
Check ($rt -match 'ΥΠΗΡΕΣΙΑ: u123456') 'Διάγνωση: βρήκε την υπηρεσία u123456'
Check ($rt -match 'ΟΜΑΔΑ svchost DcomLaunch') 'Διάγνωση: βρήκε την καταχώρηση στο DcomLaunch'
Check ($rt -match 'ΨΕΥΤΙΚΟΣ ΦΑΚΕΛΟΣ') 'Διάγνωση: βρήκε τον ψεύτικο φάκελο Windows'
Check ($rt -match 'ΣΥΜΠΕΡΑΣΜΑ: υπάρχουν') 'Διάγνωση: συμπέρασμα ιός-εξορύκτης'

# ---------- Καθαρισμός ----------
$env:AKIDA_ANSWERS = (@('1') + @('') * 15) -join '|'
cmd /c "windows\Katharismos_Ypologisti.bat < nul"

Write-Host '--- ΕΛΕΓΧΟΙ ---'
Check (@(Get-Process svctrl64 -ErrorAction SilentlyContinue).Count -eq 0) 'σταμάτησε το svctrl64'
Check (-not (Test-Path 'HKLM:\SYSTEM\CurrentControlSet\Services\u123456')) 'διαγράφηκε η υπηρεσία u123456'
$now = [string[]](Get-ItemProperty $hk).DcomLaunch
Check (-not ($now -contains 'u123456')) 'αφαιρέθηκε από το DcomLaunch'
Check ($now.Count -eq $orig.Count) "οι κανονικές υπηρεσίες του DcomLaunch έμειναν ($($now.Count)/$($orig.Count))"
foreach ($n in 'svctrl64.exe', 'console_zero.exe', 'svcinsty64.exe', 'u123456.dll', 'x654321.dat', 'libpq.dll', 'wsvcz') {
    Check (-not (Test-Path "$s32\$n")) "αφαιρέθηκε System32\$n"
}
Check (Test-Path "$s32\notepad.exe") 'το κανονικό notepad.exe έμεινε'
Check (-not [IO.Directory]::Exists('\\?\' + $env:SystemRoot + ' ')) 'αφαιρέθηκε ο ψεύτικος φάκελος «C:\Windows »'
Check (-not ((Get-MpPreference).ExclusionPath -contains $s32)) 'αφαιρέθηκε η εξαίρεση System32 από το Defender'
Check ($null -eq (Get-ScheduledTask -TaskName console_zero -ErrorAction SilentlyContinue)) 'αφαιρέθηκε η εργασία console_zero'
$q = Get-ChildItem 'C:\Karantina_PC' -Directory | Select-Object -Last 1
Write-Host "--- Καραντίνα: $($q.FullName) ---"; Get-ChildItem $q.FullName | ForEach-Object { "  $($_.Name)" }
Check (Test-Path (Join-Path $q.FullName 'service_u123456.reg')) 'αντίγραφο της υπηρεσίας'
Check (Test-Path (Join-Path $q.FullName 'svchost_groups.reg')) 'αντίγραφο του DcomLaunch'
Check (Test-Path (Join-Path $q.FullName 'defender_exclusions.txt')) 'αντίγραφο των εξαιρέσεων'

# ---------- Δεύτερη εκτέλεση: δεν πρέπει να βρει τίποτα ----------
$env:AKIDA_ANSWERS = (@('1') + @('') * 15) -join '|'
$o = (cmd /c "windows\Katharismos_Ypologisti.bat < nul") -join "`n"
Check ($o -match 'Δεν βρέθηκαν ίχνη του ιού-εξορύκτη') 'δεύτερη εκτέλεση: καθαρός'

if ($fail) { Write-Host "ΑΠΟΤΥΧΙΕΣ: $fail" -ForegroundColor Red; exit 1 } else { Write-Host 'ΟΛΑ ΟΚ' -ForegroundColor Green; exit 0 }
