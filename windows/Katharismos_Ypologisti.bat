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
$stats = @{ procs = 0; reg = 0; files = 0; tasks = 0; miner = 0; reboot = 0 }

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

$pat = '(?i)\b(wscript|cscript|mshta)(\.exe)?\b|\.(vbs|vbe|js|jse|wsf|wsh|hta)\b|svctrl64|svcinsty64|console_zero|\\[ux]\d{4,}\.(dll|exe|dat)'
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

# ---------- 1β. Ιός-εξορύκτης (CoinMiner: υπηρεσία u######, sysvolume) ----------
Log ''
Log '[1β] Έλεγχος για τον ιό-εξορύκτη (υπηρεσία u######, svctrl64, sysvolume)...' Cyan
Add-Type -Namespace AKIDA -Name K32 -MemberDefinition '[DllImport("kernel32.dll", SetLastError=true, CharSet=CharSet.Unicode)] public static extern bool MoveFileEx(string a, string b, int f);'
function QFile([string]$p, [string]$why) {
    $plain = $p -replace '^\\\\\?\\', ''
    $src = '\\?\' + $plain
    $dest = Join-Path $q (($plain -replace '[\\/: ]', '_') + '.karantina')
    try {
        [IO.File]::SetAttributes($src, [IO.FileAttributes]::Normal)
        [IO.File]::Move($src, '\\?\' + $dest)
        $stats.files++
        Log "   [καραντίνα] $plain  ($why)" Magenta
    } catch {
        if ([AKIDA.K32]::MoveFileEx($src, $null, 4)) {
            $stats.reboot++
            Log "   [μετά την επανεκκίνηση] $($plain): είναι κλειδωμένο, θα διαγραφεί στην επανεκκίνηση" Yellow
        } else { Log "   [σφάλμα] Δεν αφαιρέθηκε: $plain" Red }
    }
}
$sys32  = Join-Path $env:SystemRoot 'System32'
$svcRe  = '^[uxUX]\d{4,}$'
$found2 = New-Object System.Collections.ArrayList
$svcs = @(Get-ChildItem 'HKLM:\SYSTEM\CurrentControlSet\Services' | Where-Object { $_.PSChildName -match $svcRe })
foreach ($s in $svcs) {
    $img = (Get-ItemProperty $s.PSPath).ImagePath
    $dll = (Get-ItemProperty (Join-Path $s.PSPath 'Parameters')).ServiceDll
    [void]$found2.Add("Υπηρεσία: $($s.PSChildName)   $img   $dll")
}
$hostKey = 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Svchost'
$groups = @((Get-ItemProperty $hostKey).PSObject.Properties | Where-Object { $_.Name -notlike 'PS*' -and $_.Value -is [array] -and @($_.Value | Where-Object { $_ -match $svcRe }).Count -gt 0 })
foreach ($g in $groups) { [void]$found2.Add("Ομάδα svchost «$($g.Name)»: " + (@($g.Value | Where-Object { $_ -match $svcRe }) -join ', ')) }
$minerNames = '^(svctrl64\.exe|svcinsty64\.exe|svcldr64\.dat|console_zero\.exe|crypti\.exe|[uxUX]\d{4,}\.(dll|dat|exe|vbs|bat|bin))$'
$minerFiles = @(Get-ChildItem -LiteralPath $sys32 -Force -File | Where-Object { $_.Name -match $minerNames })
$minerDirs  = @('wsvcz', 'Winsvcf' | ForEach-Object { Join-Path $sys32 $_ } | Where-Object { Test-Path -LiteralPath $_ })
foreach ($x in $minerFiles) { [void]$found2.Add("Αρχείο: $($x.FullName)") }
foreach ($x in $minerDirs)  { [void]$found2.Add("Φάκελος: $x") }
$fakeWin = '\\?\' + $env:SystemRoot + ' '
$hasFakeWin = [IO.Directory]::Exists($fakeWin)
if ($hasFakeWin) { [void]$found2.Add("Ψεύτικος φάκελος «$($env:SystemRoot) » (με κενό στο τέλος του ονόματος)") }
$mtRe = '(?i)svctrl64|svcinsty64|console_zero|\\[ux]\d{4,}\.(dll|exe|vbs|dat|bat)|sysvolume'
$minerTasks = @(Get-ScheduledTask | Where-Object { $_.TaskName -match '^(console_zero|svctrl64|svcinsty64)$' -or @($_.Actions | Where-Object { "$($_.Execute) $($_.Arguments)" -match $mtRe }).Count -gt 0 })
foreach ($t in $minerTasks) { [void]$found2.Add("Εργασία: $($t.TaskPath)$($t.TaskName)") }
$minerProcs = @(Get-CimInstance Win32_Process | Where-Object {
    $_.Name -match '^(svctrl64|svcinsty64|console_zero|crypti|xmrig|[ux]\d{4,})\.exe$' -or
    ($_.Name -match '^(rundll32|printui|wscript|cscript)\.exe$' -and "$($_.CommandLine) $($_.ExecutablePath)" -match '(?i)\\[ux]\d{4,}\.(dll|vbs)|Windows \\|sysvolume')
})
foreach ($p in $minerProcs) { [void]$found2.Add("Διεργασία: $($p.Name) (PID $($p.ProcessId))") }

if ($found2.Count -eq 0) { Log '   Δεν βρέθηκαν ίχνη του ιού-εξορύκτη.' Green }
else {
    Log '   ΒΡΕΘΗΚΑΝ ΙΧΝΗ ΤΟΥ ΙΟΥ-ΕΞΟΡΥΚΤΗ (CoinMiner):' Red
    foreach ($x in $found2) { Log "   - $x" Yellow }
    # Βιβλιοθήκες που αφήνει ο ιός στο System32 (δεν είναι αρχεία των Windows)
    $libNames = 'libcrypto-3-x64.dll', 'libcurl.dll', 'libiconv-2.dll', 'libintl-9.dll', 'libpq.dll', 'libssl-3-x64.dll', 'libwinpthread-1.dll', 'zlib1.dll', 'ucrtbased.dll', 'vcruntime140d.dll'
    $libFiles = @($libNames | ForEach-Object { Join-Path $sys32 $_ } | Where-Object { Test-Path -LiteralPath $_ })
    foreach ($x in $libFiles) { Log "   - Βιβλιοθήκη του ιού: $x" Yellow }
    if (Ask '   Να καθαριστεί ο ιός-εξορύκτης; (κρατιούνται αντίγραφα)') {
        $stats.miner = 1
        foreach ($p in $minerProcs) { Stop-Process -Id $p.ProcessId -Force; $stats.procs++; Log "   [τερματισμός] $($p.Name)" Magenta }
        foreach ($t in $minerTasks) {
            $safe = ($t.TaskName -replace '[^\w\-]', '_')
            Export-ScheduledTask -TaskName $t.TaskName -TaskPath $t.TaskPath | Set-Content (Join-Path $q "task_$safe.xml") -Encoding Unicode
            Unregister-ScheduledTask -TaskName $t.TaskName -TaskPath $t.TaskPath -Confirm:$false
            $stats.tasks++; Log "   [εργασία διαγράφηκε] $($t.TaskName)" Magenta
        }
        if ($groups.Count -gt 0) {
            reg export 'HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Svchost' (Join-Path $q 'svchost_groups.reg') /y 2>$null | Out-Null
            foreach ($g in $groups) {
                $keep = [string[]]@($g.Value | Where-Object { $_ -notmatch $svcRe })
                New-ItemProperty -Path $hostKey -Name $g.Name -Value $keep -PropertyType MultiString -Force | Out-Null
                $stats.reg++; Log "   [αφαιρέθηκε από την ομάδα svchost] $($g.Name)" Magenta
            }
        }
        foreach ($s in $svcs) {
            $n = $s.PSChildName
            reg export "HKLM\SYSTEM\CurrentControlSet\Services\$n" (Join-Path $q "service_$n.reg") /y 2>$null | Out-Null
            Stop-Service -Name $n -Force
            sc.exe delete $n 2>$null | Out-Null
            if (Test-Path $s.PSPath) { Remove-Item -Path $s.PSPath -Recurse -Force }
            $stats.reg++; Log "   [υπηρεσία διαγράφηκε] $n" Magenta
        }
        foreach ($x in $minerFiles) { QFile $x.FullName 'αρχείο του ιού' }
        foreach ($x in $libFiles)   { QFile $x 'βιβλιοθήκη του ιού' }
        foreach ($d in $minerDirs) {
            foreach ($x in @(Get-ChildItem -LiteralPath $d -Recurse -Force -File)) { QFile $x.FullName 'φάκελος του ιού' }
            Remove-Item -LiteralPath $d -Recurse -Force
        }
        if ($hasFakeWin) {
            foreach ($x in @([IO.Directory]::GetFiles($fakeWin, '*', 'AllDirectories'))) { QFile $x 'ψεύτικος φάκελος Windows' }
            try { [IO.Directory]::Delete($fakeWin, $true) } catch { [void][AKIDA.K32]::MoveFileEx($fakeWin, $null, 4) }
        }
    }
}

# ---------- 1γ. Εξαιρέσεις του Windows Defender ----------
Log ''
Log '[1γ] Έλεγχος εξαιρέσεων του Windows Defender...' Cyan
$pref = Get-MpPreference
$exPaths = @($pref.ExclusionPath | Where-Object { $_ })
$badEx = @($exPaths | Where-Object {
    $_ -match '^[A-Za-z]:\\?$' -or
    $_ -match '(?i)^[A-Za-z]:\\Windows ?(\\(System32|SysWOW64))?\\?$' -or
    $_ -match '(?i)sysvolume|wsvcz|Winsvcf|Windows \\|\\[ux]\d{4,}'
})
$badExProc = @($pref.ExclusionProcess | Where-Object { $_ -match '(?i)svctrl64|svcinsty64|console_zero|rundll32|svchost|printui|wscript|\\[ux]\d{4,}' })
foreach ($e in $exPaths) { if ($badEx -notcontains $e) { Log "   Εξαίρεση (φαίνεται κανονική, μένει): $e" Gray } }
if (($badEx.Count + $badExProc.Count) -eq 0) { Log '   Δεν βρέθηκαν επικίνδυνες εξαιρέσεις.' Green }
else {
    foreach ($e in $badEx + $badExProc) { Log "   ΕΠΙΚΙΝΔΥΝΗ εξαίρεση: $e  (το Defender δεν ελέγχει εκεί)" Red }
    if (Ask '   Να αφαιρεθούν αυτές οι εξαιρέσεις;') {
        ($exPaths + @($pref.ExclusionProcess)) -join "`r`n" | Set-Content (Join-Path $q 'defender_exclusions.txt') -Encoding UTF8
        foreach ($e in $badEx) { Remove-MpPreference -ExclusionPath $e; Log "   [αφαιρέθηκε] $e" Magenta; $stats.reg++ }
        foreach ($e in $badExProc) { Remove-MpPreference -ExclusionProcess $e; Log "   [αφαιρέθηκε] $e" Magenta; $stats.reg++ }
    }
}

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
if ($stats.miner) { Log '   Ιός-εξορύκτης (CoinMiner)         : ΚΑΘΑΡΙΣΤΗΚΕ' Green }
Log "   Καραντίνα και αντίγραφα: $q" White
Log '==========================================================' Cyan
Log ''
Log 'Κάντε ΕΠΑΝΕΚΚΙΝΗΣΗ και μετά καθαρίστε τα USB με το «Katharismos_USB.bat».' Yellow
if ($stats.miner -or $stats.reboot) { Log 'ΣΗΜΑΝΤΙΚΟ: Μετά την επανεκκίνηση ΤΡΕΞΤΕ ΞΑΝΑ αυτό το εργαλείο, για να βεβαιωθείτε ότι ο ιός δεν επανήλθε.' Red }
$log | Set-Content -LiteralPath (Join-Path $q 'anafora.txt') -Encoding UTF8
