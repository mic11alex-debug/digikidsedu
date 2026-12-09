$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$fail = 0
function Check([bool]$ok, [string]$what) {
    if ($ok) { Write-Host "  OK    $what" -ForegroundColor Green } else { Write-Host "  FAIL  $what" -ForegroundColor Red; $script:fail++ }
}
function RegVal($k, $n) { (Get-ItemProperty -Path $k -Name $n -ErrorAction SilentlyContinue).$n }

# ---------- Δημιουργία "μολυσμένου" υπολογιστή (ακίνδυνα ψεύτικα αρχεία) ----------
$run = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
$runM = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run'
New-Item -Path $run -Force -ErrorAction SilentlyContinue | Out-Null
New-ItemProperty $run -Name FakeWorm -Value "wscript.exe //B `"$env:APPDATA\fake.vbs`"" -Force | Out-Null
New-ItemProperty $run -Name LegitApp -Value 'C:\Windows\notepad.exe' -Force | Out-Null
New-ItemProperty $runM -Name FakeWorm2 -Value 'C:\Windows\System32\wscript.exe //B C:\ProgramData\w.vbs' -Force | Out-Null
$startup = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Startup"
New-Item -ItemType Directory $startup -Force | Out-Null
Set-Content "$startup\fake.vbs" 'x'
Set-Content "$env:APPDATA\fake.vbs" 'x'
Set-Content "$env:APPDATA\keep.txt" 'x'
Set-Content 'C:\ProgramData\w.vbs' 'x'
$act = New-ScheduledTaskAction -Execute 'wscript.exe' -Argument 'C:\ProgramData\w.vbs'
Register-ScheduledTask -TaskName 'FakeWormTask' -Action $act -Trigger (New-ScheduledTaskTrigger -AtLogOn) -Force | Out-Null
$act2 = New-ScheduledTaskAction -Execute 'C:\Windows\notepad.exe'
Register-ScheduledTask -TaskName 'LegitTask' -Action $act2 -Trigger (New-ScheduledTaskTrigger -AtLogOn) -Force | Out-Null
New-Item -ItemType Directory C:\tmpw -Force | Out-Null
Set-Content C:\tmpw\sleep.vbs 'WScript.Sleep 600000'
Start-Process wscript.exe -ArgumentList '//B C:\tmpw\sleep.vbs'
Start-Sleep 2
Check (@(Get-Process wscript -ErrorAction SilentlyContinue).Count -ge 1) '(προετοιμασία) τρέχει ψεύτικο script'

$mp = Get-MpComputerStatus -ErrorAction SilentlyContinue
$defOn = [bool]($mp -and $mp.AntivirusEnabled)
Write-Host "Defender ενεργό: $defOn"
# Απαντήσεις: μενού 1 | registry ναι | tasks ναι | [σάρωση 0] | επεκτάσεις ναι | USB exec ναι | WSH ναι
$a = @('1', '', '')
if ($defOn) { $a += '0' }
$a += @('', '', '')
$env:AKIDA_ANSWERS = $a -join '|'
cmd /c "windows\Katharismos_Ypologisti.bat < nul"

Write-Host '--- ΕΛΕΓΧΟΙ ΚΑΘΑΡΙΣΜΟΥ ---'
Check (@(Get-Process wscript -ErrorAction SilentlyContinue).Count -eq 0) 'το script του ιού σταμάτησε'
Check ($null -eq (RegVal $run 'FakeWorm')) 'Run (χρήστης): FakeWorm αφαιρέθηκε'
Check ($null -eq (RegVal $runM 'FakeWorm2')) 'Run (υπολογιστής): FakeWorm2 αφαιρέθηκε'
Check ($null -ne (RegVal $run 'LegitApp')) 'Run: LegitApp ΔΕΝ πειράχτηκε'
Check (-not (Test-Path "$startup\fake.vbs")) 'Startup\fake.vbs αφαιρέθηκε'
Check (-not (Test-Path "$env:APPDATA\fake.vbs")) 'AppData\fake.vbs αφαιρέθηκε'
Check (Test-Path "$env:APPDATA\keep.txt") 'AppData\keep.txt ΔΕΝ πειράχτηκε'
Check (-not (Test-Path 'C:\ProgramData\w.vbs')) 'ProgramData\w.vbs αφαιρέθηκε'
Check ($null -eq (Get-ScheduledTask -TaskName FakeWormTask -ErrorAction SilentlyContinue)) 'εργασία FakeWormTask αφαιρέθηκε'
Check ($null -ne (Get-ScheduledTask -TaskName LegitTask -ErrorAction SilentlyContinue)) 'εργασία LegitTask ΔΕΝ πειράχτηκε'
$q = Get-ChildItem 'C:\Karantina_PC' -Directory | Select-Object -Last 1
Write-Host "--- Καραντίνα: $($q.FullName) ---"; Get-ChildItem $q.FullName | ForEach-Object { "  $($_.Name)" }
Check (@(Get-ChildItem $q.FullName -Filter *.karantina).Count -ge 3) 'αρχεία στην καραντίνα'
Check (@(Get-ChildItem $q.FullName -Filter *.reg).Count -ge 1) 'αντίγραφο registry'
Check (@(Get-ChildItem $q.FullName -Filter task_*.xml).Count -ge 1) 'αντίγραφο εργασίας'
Check ((RegVal 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer' 'NoDriveTypeAutoRun') -eq 255) 'AutoRun απενεργοποιήθηκε'
Check ((RegVal 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced' 'HideFileExt') -eq 0) 'εμφάνιση επεκτάσεων'
$deny = 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\RemovableStorageDevices\{53f5630d-b6bf-11d0-94f2-00a0c91efb8b}'
Check ((RegVal $deny 'Deny_Execute') -eq 1) 'απαγόρευση εκτέλεσης από USB'
Check ((RegVal 'HKLM:\SOFTWARE\Microsoft\Windows Script Host\Settings' 'Enabled') -eq 0) 'Windows Script Host απενεργοποιήθηκε'
# Μετά την απενεργοποίηση WSH, ένα .vbs δεν πρέπει να τρέχει
Set-Content C:\tmpw\hello.vbs 'WScript.Echo "TREXEI"'
$o = (cmd /c "cscript //nologo C:\tmpw\hello.vbs 2>&1") -join ' '
Write-Host "cscript: $o"
Check ($o -notmatch 'TREXEI') 'με WSH κλειστό, ένα .vbs δεν μπορεί να τρέξει'
Get-Process wscript -ErrorAction SilentlyContinue | Stop-Process -Force

Write-Host '--- ΑΝΑΙΡΕΣΗ (επιλογή 2) ---'
$env:AKIDA_ANSWERS = '2'
cmd /c "windows\Katharismos_Ypologisti.bat < nul"
Check ($null -eq (RegVal $deny 'Deny_Execute')) 'αναίρεση: εκτέλεση από USB επιτρέπεται'
Check ((RegVal 'HKLM:\SOFTWARE\Microsoft\Windows Script Host\Settings' 'Enabled') -eq 1) 'αναίρεση: WSH ενεργό'
$o = (cmd /c "cscript //nologo C:\tmpw\hello.vbs 2>&1") -join ' '
Check ($o -match 'TREXEI') 'μετά την αναίρεση, τα .vbs τρέχουν ξανά'

if ($fail) { Write-Host "ΑΠΟΤΥΧΙΕΣ: $fail" -ForegroundColor Red; exit 1 } else { Write-Host 'ΟΛΑ ΟΚ' -ForegroundColor Green; exit 0 }
