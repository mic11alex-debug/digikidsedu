@echo off
chcp 65001 >nul
title Katharismos Ypologisti - Shortcut Virus
net session >nul 2>&1
if errorlevel 1 (
    echo Zitountai dikaiomata diaxeiristi...
    powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
    exit /b
)
powershell -NoProfile -ExecutionPolicy Bypass -Command "$f='%~f0'; $c=[IO.File]::ReadAllText($f,[Text.Encoding]::UTF8); $m='#PS'+'START'; $i=$c.LastIndexOf($m); & ([ScriptBlock]::Create($c.Substring($i)))"
echo.
pause
goto :eof

#PSSTART
# =====================================================================
#  ΚΑΘΑΡΙΣΜΟΣ ΥΠΟΛΟΓΙΣΤΗ από τον ιό συντομεύσεων (Shortcut Virus)
#  - Σταματά τα scripts του ιού
#  - Καθαρίζει την αυτόματη εκκίνηση (Registry, Startup, Task Scheduler)
#    για ΟΛΟΥΣ τους λογαριασμούς του υπολογιστή (π.χ. λογαριασμό μαθητών)
#  - Σαρώνει με Windows Defender
#  - Προαιρετικά: προστασίες για το εργαστήριο
#  Τίποτα δεν διαγράφεται οριστικά: γίνεται αντίγραφο / καραντίνα.
# =====================================================================
$ErrorActionPreference = 'SilentlyContinue'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8; [Console]::InputEncoding = [Text.Encoding]::UTF8 } catch {}
# Για αυτόματες δοκιμές: απαντήσεις από τη μεταβλητή AKIDA_ANSWERS (χωρισμένες με |)
$ans = New-Object System.Collections.Queue
if ($env:AKIDA_ANSWERS) { foreach ($x in ($env:AKIDA_ANSWERS -split '\|')) { $ans.Enqueue($x) } }
function RH([string]$p) { if ($ans.Count -gt 0) { $v = [string]$ans.Dequeue(); Write-Host "$p : $v"; return $v }; return (Read-Host $p) }

$log   = New-Object System.Collections.ArrayList
$stats = @{ procs = 0; reg = 0; files = 0; tasks = 0 }

function Log([string]$t, [string]$c = 'Gray') {
    Write-Host $t -ForegroundColor $c
    [void]$log.Add("$(Get-Date -Format 'HH:mm:ss')  $t")
}
function Ask([string]$q) {
    $a = (RH "$q  [Enter = Ναι, 0 = Όχι]").Trim().ToLower()
    return -not ($a -in @('0', 'n', 'no', 'ο', 'ό', 'όχι', 'οχι'))
}
function SetDword([string]$path, [string]$name, [int]$val) {
    if (-not (Test-Path $path)) { New-Item -Path $path -Force | Out-Null }
    New-ItemProperty -Path $path -Name $name -Value $val -PropertyType DWord -Force | Out-Null
}

$denyKey = 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\RemovableStorageDevices\{53f5630d-b6bf-11d0-94f2-00a0c91efb8b}'
$wshKeys = @('HKLM:\SOFTWARE\Microsoft\Windows Script Host\Settings', 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows Script Host\Settings')

Clear-Host
Log '==========================================================' Cyan
Log '   ΚΑΘΑΡΙΣΜΟΣ ΥΠΟΛΟΓΙΣΤΗ από τον ιό συντομεύσεων' Cyan
Log '==========================================================' Cyan
Log ''
Log '   1) Καθαρισμός υπολογιστή (προτείνεται)' White
Log '   2) Αναίρεση των προστασιών εργαστηρίου (εκτέλεση από USB, Windows Script Host)' White
Log ''
$choice = (RH 'Επιλογή (1 ή 2)').Trim()

if ($choice -eq '2') {
    Remove-ItemProperty -Path $denyKey -Name 'Deny_Execute'
    foreach ($k in $wshKeys) { SetDword $k 'Enabled' 1 }
    Log 'Έγινε αναίρεση: επιτρέπεται ξανά η εκτέλεση από USB και το Windows Script Host.' Green
    Log 'Κάντε επανεκκίνηση για να ισχύσει.' Yellow
    return
}
if ($choice -ne '1') { Log 'Ακύρωση.' Red; return }

$stamp = Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'
$q = Join-Path $env:SystemDrive "Karantina_PC\$stamp"
New-Item -ItemType Directory -Path $q -Force | Out-Null

$pat = '(?i)\b(wscript|cscript|mshta)(\.exe)?\b|\.(vbs|vbe|js|jse|wsf|wsh|hta)\b'
$scriptExt = '\.(vbs|vbe|js|jse|wsf|wsh|hta)$'

function Quarantine($item, [string]$why) {
    $dest = Join-Path $q (($item.FullName -replace '[\\/:]', '__') + '.karantina')
    try {
        $item.Attributes = 'Normal'
        Move-Item -LiteralPath $item.FullName -Destination $dest -Force -ErrorAction Stop
        $stats.files++
        Log "   [καραντίνα] $($item.FullName)  ($why)" Magenta
    } catch { Log "   [σφάλμα] Δεν μετακινήθηκε: $($item.FullName)" Red }
}

# ---------- Φόρτωση των λογαριασμών χρηστών ----------
New-PSDrive -Name HKU -PSProvider Registry -Root HKEY_USERS | Out-Null
$profiles = @(Get-CimInstance Win32_UserProfile | Where-Object { -not $_.Special -and $_.LocalPath -and (Test-Path $_.LocalPath) })
$hives  = New-Object System.Collections.ArrayList
$loaded = New-Object System.Collections.ArrayList
foreach ($p in $profiles) {
    if (Test-Path "HKU:\$($p.SID)") { [void]$hives.Add("HKU:\$($p.SID)") }
    else {
        $tmp = 'AKIDA_' + ($p.SID -replace '[^0-9]', '')
        $dat = Join-Path $p.LocalPath 'NTUSER.DAT'
        if (Test-Path $dat) {
            reg load "HKU\$tmp" "$dat" 2>$null | Out-Null
            if ($LASTEXITCODE -eq 0) { [void]$hives.Add("HKU:\$tmp"); [void]$loaded.Add($tmp) }
        }
    }
}
Log "Λογαριασμοί χρηστών που θα ελεγχθούν: $($profiles.Count)" Gray

# ---------- 1. Τερματισμός scripts ----------
Log ''
Log '[1/6] Τερματισμός ενεργών scripts του ιού...' Cyan
foreach ($pr in @(Get-Process -Name wscript, cscript, mshta)) {
    Log "   Τερματισμός: $($pr.Name) (PID $($pr.Id))" Magenta
    Stop-Process -Id $pr.Id -Force
    $stats.procs++
}
if ($stats.procs -eq 0) { Log '   Δεν βρέθηκαν ενεργά scripts.' Green }

# ---------- 2. Registry ----------
Log ''
Log '[2/6] Έλεγχος αυτόματης εκκίνησης στο Registry...' Cyan
$runKeys = @(
    'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run',
    'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\RunOnce',
    'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Run',
    'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\RunOnce'
)
foreach ($h in $hives) {
    $runKeys += "$h\Software\Microsoft\Windows\CurrentVersion\Run"
    $runKeys += "$h\Software\Microsoft\Windows\CurrentVersion\RunOnce"
}
$found = New-Object System.Collections.ArrayList
foreach ($k in $runKeys) {
    if (-not (Test-Path $k)) { continue }
    $props = Get-ItemProperty -Path $k
    foreach ($pp in $props.PSObject.Properties) {
        if ($pp.Name -like 'PS*') { continue }
        if ("$($pp.Value)" -match $pat) { [void]$found.Add([pscustomobject]@{ Key = $k; Name = $pp.Name; Data = "$($pp.Value)" }) }
    }
}
if ($found.Count -eq 0) { Log '   Δεν βρέθηκαν ύποπτες καταχωρήσεις.' Green }
else {
    foreach ($e in $found) { Log "   Ύποπτο: [$($e.Name)] = $($e.Data)" Yellow }
    if (Ask "   Να αφαιρεθούν οι $($found.Count) καταχωρήσεις; (κρατιέται αντίγραφο)") {
        $n = 0
        foreach ($e in $found) {
            $n++
            $regPath = $e.Key -replace '^HKLM:', 'HKLM' -replace '^HKU:', 'HKU'
            reg export "$regPath" (Join-Path $q "registry_$n.reg") /y 2>$null | Out-Null
            Remove-ItemProperty -Path $e.Key -Name $e.Name
            $stats.reg++
            Log "   [αφαιρέθηκε] $($e.Name)" Magenta
        }
    }
}
# Winlogon (μερικές παραλλαγές αλλάζουν το Shell / Userinit)
$wl = 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon'
$shell = (Get-ItemProperty $wl).Shell
$uinit = (Get-ItemProperty $wl).Userinit
if ("$shell" -match $pat) { Set-ItemProperty $wl -Name Shell -Value 'explorer.exe'; $stats.reg++; Log "   [διόρθωση] Winlogon Shell ήταν: $shell" Magenta }
if ("$uinit" -match $pat) { Set-ItemProperty $wl -Name Userinit -Value "$env:SystemRoot\system32\userinit.exe,"; $stats.reg++; Log "   [διόρθωση] Winlogon Userinit ήταν: $uinit" Magenta }

# ---------- 3. Αρχεία (Startup, AppData, Temp) ----------
Log ''
Log '[3/6] Έλεγχος φακέλων Startup, AppData και Temp...' Cyan
$wsh = New-Object -ComObject WScript.Shell
$startupDirs = @("$env:ProgramData\Microsoft\Windows\Start Menu\Programs\StartUp")
$flatDirs    = @($env:ProgramData, "$env:SystemRoot\Temp")
foreach ($p in $profiles) {
    $startupDirs += Join-Path $p.LocalPath 'AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup'
    $flatDirs    += Join-Path $p.LocalPath 'AppData\Roaming'
    $flatDirs    += Join-Path $p.LocalPath 'AppData\Local'
    $flatDirs    += Join-Path $p.LocalPath 'AppData\Local\Temp'
}
foreach ($d in $startupDirs) {
    foreach ($it in @(Get-ChildItem -LiteralPath $d -Force -File)) {
        if ($it.Name -match $scriptExt) { Quarantine $it 'script στην Εκκίνηση'; continue }
        if ($it.Extension -eq '.lnk') {
            try { $s = $wsh.CreateShortcut($it.FullName); if ("$($s.TargetPath) $($s.Arguments)" -match $pat) { Quarantine $it 'συντόμευση που τρέχει script' } } catch {}
        }
    }
}
foreach ($d in $flatDirs) {
    foreach ($it in @(Get-ChildItem -LiteralPath $d -Force -File)) {
        if ($it.Name -match $scriptExt) { Quarantine $it 'script' }
    }
}
if ($stats.files -eq 0) { Log '   Δεν βρέθηκαν ύποπτα αρχεία.' Green }

# ---------- 4. Task Scheduler ----------
Log ''
Log '[4/6] Έλεγχος προγραμματισμένων εργασιών (Task Scheduler)...' Cyan
$badTasks = @(Get-ScheduledTask | Where-Object {
    $_.TaskPath -notlike '\Microsoft\*' -and
    (@($_.Actions | Where-Object { "$($_.Execute) $($_.Arguments)" -match $pat }).Count -gt 0)
})
if ($badTasks.Count -eq 0) { Log '   Δεν βρέθηκαν ύποπτες εργασίες.' Green }
else {
    foreach ($t in $badTasks) {
        $a = ($t.Actions | ForEach-Object { "$($_.Execute) $($_.Arguments)" }) -join ' | '
        Log "   Ύποπτη εργασία: $($t.TaskPath)$($t.TaskName)  ->  $a" Yellow
    }
    if (Ask "   Να διαγραφούν οι $($badTasks.Count) εργασίες; (κρατιέται αντίγραφο)") {
        foreach ($t in $badTasks) {
            $safe = ($t.TaskName -replace '[^\w\-]', '_')
            Export-ScheduledTask -TaskName $t.TaskName -TaskPath $t.TaskPath | Set-Content (Join-Path $q "task_$safe.xml") -Encoding Unicode
            Unregister-ScheduledTask -TaskName $t.TaskName -TaskPath $t.TaskPath -Confirm:$false
            $stats.tasks++
            Log "   [διαγράφηκε] $($t.TaskName)" Magenta
        }
    }
}

# ---------- 5. Windows Defender ----------
Log ''
Log '[5/6] Windows Defender...' Cyan
$st = Get-MpComputerStatus
if (-not $st -or -not $st.AntivirusEnabled) {
    Log '   Το Windows Defender δεν είναι ενεργό (ίσως υπάρχει άλλο antivirus).' Yellow
    Log '   Κάντε πλήρη σάρωση με το antivirus που είναι εγκατεστημένο.' Yellow
} else {
    Log '   Ενημέρωση ορισμών ιών...' Gray
    Update-MpSignature
    Log '   Τύπος σάρωσης:  1 = Γρήγορη (λίγα λεπτά)   2 = Πλήρης (πολλή ώρα)   0 = Χωρίς σάρωση' White
    $sc = (RH '   Επιλογή').Trim()
    $since = Get-Date
    if ($sc -eq '1') { Log '   Γρήγορη σάρωση σε εξέλιξη...' Gray; Start-MpScan -ScanType QuickScan }
    elseif ($sc -eq '2') { Log '   Πλήρης σάρωση σε εξέλιξη... (μην κλείσετε το παράθυρο)' Gray; Start-MpScan -ScanType FullScan }
    if ($sc -in @('1', '2')) {
        $det = @(Get-MpThreatDetection | Where-Object { $_.InitialDetectionTime -ge $since.AddMinutes(-1) })
        if ($det.Count -gt 0) {
            Log "   Το Defender εντόπισε $($det.Count) απειλές:" Yellow
            foreach ($d in $det) { $nm = (Get-MpThreat -ThreatID $d.ThreatID).ThreatName; Log "     - $nm" Yellow }
        } else { Log '   Η σάρωση δεν βρήκε απειλές.' Green }
    }
}

# ---------- 6. Προστασίες ----------
Log ''
Log '[6/6] Προστασία για το μέλλον...' Cyan
SetDword 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer' 'NoDriveTypeAutoRun' 255
SetDword 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer' 'NoAutorun' 1
Log '   [ok] Απενεργοποιήθηκε το AutoRun σε όλους τους δίσκους.' Green

if (Ask '   Να εμφανίζονται οι επεκτάσεις (.lnk, .vbs) και τα κρυφά αρχεία σε όλους τους λογαριασμούς;') {
    foreach ($h in $hives) {
        $adv = "$h\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced"
        SetDword $adv 'HideFileExt' 0
        SetDword $adv 'Hidden' 1
    }
    Log '   [ok] Θα ισχύσει από την επόμενη σύνδεση χρήστη.' Green
}
Log ''
Log '   ΙΣΧΥΡΗ ΠΡΟΣΤΑΣΙΑ Α: Απαγόρευση εκτέλεσης προγραμμάτων από USB.' White
Log '   Τα παιδιά θα ανοίγουν κανονικά έγγραφα/εικόνες, αλλά κανένα πρόγραμμα ή ιός δεν θα τρέχει από το USB.' DarkGray
Log '   (Το «Katharismos_USB.bat» τότε πρέπει να αντιγραφεί πρώτα στον υπολογιστή.)' DarkGray
if (Ask '   Ενεργοποίηση;') { SetDword $denyKey 'Deny_Execute' 1; Log '   [ok] Ενεργοποιήθηκε.' Green }
Log ''
Log '   ΙΣΧΥΡΗ ΠΡΟΣΤΑΣΙΑ Β: Απενεργοποίηση Windows Script Host (.vbs/.js).' White
Log '   Ο ιός συντομεύσεων είναι συνήθως .vbs, οπότε δεν θα μπορεί να τρέξει. Σπάνια το χρειάζονται άλλα προγράμματα.' DarkGray
if (Ask '   Ενεργοποίηση;') { foreach ($k in $wshKeys) { SetDword $k 'Enabled' 0 }; Log '   [ok] Ενεργοποιήθηκε.' Green }

# ---------- Ξεφόρτωμα λογαριασμών ----------
Remove-Variable wsh -ErrorAction SilentlyContinue
[gc]::Collect(); [gc]::WaitForPendingFinalizers()
foreach ($t in $loaded) { reg unload "HKU\$t" 2>$null | Out-Null }

# ---------- Σύνοψη ----------
Log ''
Log '==========================================================' Cyan
Log '   ΑΠΟΤΕΛΕΣΜΑ' Cyan
Log "   Scripts που τερματίστηκαν         : $($stats.procs)" White
Log "   Καταχωρήσεις Registry             : $($stats.reg)" White
Log "   Αρχεία σε καραντίνα               : $($stats.files)" White
Log "   Προγραμματισμένες εργασίες        : $($stats.tasks)" White
Log "   Καραντίνα και αντίγραφα: $q" White
Log '==========================================================' Cyan
Log ''
Log 'Κάντε ΕΠΑΝΕΚΚΙΝΗΣΗ και μετά καθαρίστε τα USB με το «Katharismos_USB.bat».' Yellow
$log | Set-Content -LiteralPath (Join-Path $q 'anafora.txt') -Encoding UTF8
