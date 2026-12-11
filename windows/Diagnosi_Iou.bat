@echo off
chcp 65001 >nul
title Diagnosi iou - DigiKidsEdu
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
#  ΔΙΑΓΝΩΣΗ ΙΟΥ (μόνο ανάγνωση: ΔΕΝ αλλάζει και ΔΕΝ διαγράφει τίποτα)
#  Γράφει μια αναφορά στην Επιφάνεια Εργασίας για να τη στείλετε.
# =====================================================================
$ErrorActionPreference = 'SilentlyContinue'
try { [Console]::OutputEncoding = [Text.Encoding]::UTF8 } catch {}
$out = New-Object System.Collections.ArrayList
function W([string]$t) { [void]$out.Add($t) }
function Sec([string]$t) { W ''; W ('=' * 70); W "  $t"; W ('=' * 70); Write-Host "  ... $t" -ForegroundColor Cyan }
$wsh = New-Object -ComObject WScript.Shell
function LnkInfo([string]$p) {
    try { $s = $wsh.CreateShortcut($p); return "-> $($s.TargetPath) $($s.Arguments)" } catch { return '-> (δεν διαβάζεται)' }
}
$scr = '\.(exe|dll|vbs|vbe|js|jse|wsf|wsh|hta|ps1|bat|cmd|scr|pif|com|lnk|tmp)$'

Write-Host 'ΔΙΑΓΝΩΣΗ ΙΟΥ: συλλογή στοιχείων (1-3 λεπτά)...' -ForegroundColor Yellow
W "ΑΝΑΦΟΡΑ ΔΙΑΓΝΩΣΗΣ ΙΟΥ  $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
$os = Get-CimInstance Win32_OperatingSystem
W "Υπολογιστής: $env:COMPUTERNAME   Windows: $($os.Caption) $($os.Version)   Χρήστης: $env:USERNAME"

Sec '0. ΓΝΩΣΤΟΣ ΙΟΣ-ΕΞΟΡΥΚΤΗΣ (CoinMiner: υπηρεσία u######, svctrl64, sysvolume)'
$sys32 = Join-Path $env:SystemRoot 'System32'
$hits = 0
foreach ($sv in @(Get-ChildItem 'HKLM:\SYSTEM\CurrentControlSet\Services' | Where-Object { $_.PSChildName -match '^[uxUX]\d{4,}$' })) {
    W "ΥΠΗΡΕΣΙΑ: $($sv.PSChildName)  $((Get-ItemProperty $sv.PSPath).ImagePath)  $((Get-ItemProperty (Join-Path $sv.PSPath 'Parameters')).ServiceDll)"; $hits++
}
$hk = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Svchost'
foreach ($g in @($hk.PSObject.Properties | Where-Object { $_.Name -notlike 'PS*' -and $_.Value -is [array] })) {
    $m = @($g.Value | Where-Object { $_ -match '^[uxUX]\d{4,}$' }); if ($m.Count) { W "ΟΜΑΔΑ svchost $($g.Name): $($m -join ', ')"; $hits++ }
}
foreach ($x in @(Get-ChildItem -LiteralPath $sys32 -Force | Where-Object { $_.Name -match '^(svctrl64\.exe|svcinsty64\.exe|svcldr64\.dat|console_zero\.exe|crypti\.exe|wsvcz|Winsvcf|[uxUX]\d{4,}\.(dll|dat|exe|vbs|bat|bin)|libcurl\.dll|libpq\.dll|libcrypto-3-x64\.dll|libssl-3-x64\.dll|ucrtbased\.dll|vcruntime140d\.dll)$' })) {
    W "ΑΡΧΕΙΟ: $($x.FullName)  [$($x.LastWriteTime)]"; $hits++
}
if ([IO.Directory]::Exists('\\?\' + $env:SystemRoot + ' ')) { W "ΨΕΥΤΙΚΟΣ ΦΑΚΕΛΟΣ: «$($env:SystemRoot) » (με κενό)"; $hits++ }
if ($hits -eq 0) { W 'Δεν βρέθηκαν ίχνη.' } else { W "ΣΥΜΠΕΡΑΣΜΑ: υπάρχουν $hits ίχνη του ιού-εξορύκτη." }

Sec '1. ANTIVIRUS'
$av = Get-CimInstance -Namespace root\SecurityCenter2 -ClassName AntiVirusProduct
foreach ($a in $av) { W "Εγκατεστημένο antivirus: $($a.displayName)" }
$mp = Get-MpComputerStatus
if ($mp) {
    W "Defender ενεργό: $($mp.AntivirusEnabled)   Προστασία πραγματικού χρόνου: $($mp.RealTimeProtectionEnabled)"
    W "Ορισμοί ιών: $($mp.AntivirusSignatureLastUpdated)   Τελευταία γρήγορη σάρωση: $($mp.QuickScanEndTime)   Πλήρης: $($mp.FullScanEndTime)"
} else { W 'Defender: δεν απαντά' }
foreach ($d in @(Get-MpThreatDetection | Sort-Object InitialDetectionTime -Descending | Select-Object -First 15)) {
    $n = (Get-MpThreat -ThreatID $d.ThreatID).ThreatName
    W "Εντοπισμός: $($d.InitialDetectionTime)  $n  $($d.Resources -join '; ')"
}
$ex = (Get-MpPreference).ExclusionPath
if ($ex) { W "ΕΞΑΙΡΕΣΕΙΣ Defender (φάκελοι): $($ex -join '; ')" }
$exp = (Get-MpPreference).ExclusionProcess
if ($exp) { W "ΕΞΑΙΡΕΣΕΙΣ Defender (διεργασίες): $($exp -join '; ')" }

Sec '2. USB / ΑΦΑΙΡΟΥΜΕΝΟΙ ΔΙΣΚΟΙ (ρίζα)'
$drv = @(Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=2')
if ($drv.Count -eq 0) { W 'Δεν είναι συνδεδεμένο USB. (Βάλτε ένα μολυσμένο USB και ξανατρέξτε το για καλύτερη διάγνωση.)' }
foreach ($d in $drv) {
    W "--- $($d.DeviceID) $($d.VolumeName)"
    $lp = '\\?\' + $d.DeviceID + '\'
    foreach ($e in @([IO.Directory]::GetFileSystemEntries($lp))) {
        $nm = [IO.Path]::GetFileName($e); $at = [IO.File]::GetAttributes($e)
        $shown = $nm; if ($nm.Trim() -eq '') { $shown = '(ΧΩΡΙΣ ΟΝΟΜΑ, κωδικοί: ' + (($nm.ToCharArray() | ForEach-Object { 'U+{0:X4}' -f [int]$_ }) -join ' ') + ')' }
        $line = "  $shown  [$at]"
        if ($nm -like '*.lnk') { $line += '  ' + (LnkInfo ($d.DeviceID + '\' + $nm)) }
        W $line
        if (($at -band [IO.FileAttributes]::Directory) -and ($nm.Trim() -eq '' -or ($at -band [IO.FileAttributes]::Hidden))) {
            foreach ($e2 in @([IO.Directory]::GetFileSystemEntries($e) | Select-Object -First 25)) { W "      $([IO.Path]::GetFileName($e2))  [$([IO.File]::GetAttributes($e2))]" }
        }
    }
}

Sec '3. ΑΥΤΟΜΑΤΗ ΕΚΚΙΝΗΣΗ (Registry Run) - ΟΛΕΣ οι καταχωρήσεις'
New-PSDrive -Name HKU -PSProvider Registry -Root HKEY_USERS | Out-Null
$profiles = @(Get-CimInstance Win32_UserProfile | Where-Object { -not $_.Special -and $_.LocalPath -and (Test-Path $_.LocalPath) })
$hives = @(); $loaded = @()
foreach ($p in $profiles) {
    if (Test-Path "HKU:\$($p.SID)") { $hives += ,@("HKU:\$($p.SID)", $p.LocalPath) }
    else {
        $tmp = 'DIAG_' + ($p.SID -replace '[^0-9]', '')
        reg load "HKU\$tmp" (Join-Path $p.LocalPath 'NTUSER.DAT') 2>$null | Out-Null
        if ($LASTEXITCODE -eq 0) { $hives += ,@("HKU:\$tmp", $p.LocalPath); $loaded += $tmp }
    }
}
$keys = @(
    'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Run', 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\RunOnce',
    'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Run', 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\RunOnce',
    'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\Explorer\Run'
)
foreach ($h in $hives) {
    $keys += "$($h[0])\Software\Microsoft\Windows\CurrentVersion\Run"
    $keys += "$($h[0])\Software\Microsoft\Windows\CurrentVersion\RunOnce"
    $keys += "$($h[0])\Software\Microsoft\Windows\CurrentVersion\Policies\Explorer\Run"
    $keys += "$($h[0])\Software\Microsoft\Windows NT\CurrentVersion\Windows"
}
foreach ($k in $keys) {
    if (-not (Test-Path $k)) { continue }
    $props = (Get-ItemProperty $k).PSObject.Properties | Where-Object { $_.Name -notin @('PSPath', 'PSParentPath', 'PSChildName', 'PSDrive', 'PSProvider') }
    if ($k -like '*CurrentVersion\Windows') { $props = $props | Where-Object { $_.Name -in @('Load', 'Run') -and $_.Value } }
    foreach ($pp in $props) { W "[$k]  $($pp.Name) = $($pp.Value)" }
}
$wl = Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon'
W "Winlogon Shell = $($wl.Shell)    Userinit = $($wl.Userinit)"
$ifeo = Get-ChildItem 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Image File Execution Options' | Where-Object { (Get-ItemProperty $_.PSPath).Debugger }
foreach ($i in $ifeo) { W "IFEO Debugger: $($i.PSChildName) -> $((Get-ItemProperty $i.PSPath).Debugger)" }

Sec '4. ΦΑΚΕΛΟΙ ΕΚΚΙΝΗΣΗΣ (Startup)'
$sd = @("$env:ProgramData\Microsoft\Windows\Start Menu\Programs\StartUp")
foreach ($p in $profiles) { $sd += Join-Path $p.LocalPath 'AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup' }
foreach ($d in $sd) {
    foreach ($it in @(Get-ChildItem -LiteralPath $d -Force -File)) {
        $l = "$($it.FullName)  [$($it.LastWriteTime)]"; if ($it.Extension -eq '.lnk') { $l += '  ' + (LnkInfo $it.FullName) }; W $l
    }
}

Sec '5. ΠΡΟΓΡΑΜΜΑΤΙΣΜΕΝΕΣ ΕΡΓΑΣΙΕΣ (εκτός Microsoft)'
foreach ($t in @(Get-ScheduledTask | Where-Object { $_.TaskPath -notlike '\Microsoft\*' })) {
    $a = ($t.Actions | ForEach-Object { "$($_.Execute) $($_.Arguments)" }) -join ' | '
    W "$($t.TaskPath)$($t.TaskName)  [$($t.State)]  ->  $a"
}

Sec '6. ΔΙΕΡΓΑΣΙΕΣ ΠΟΥ ΤΡΕΧΟΥΝ (εκτός φακέλων Windows / Program Files)'
$sys = @($env:SystemRoot, $env:ProgramFiles, ${env:ProgramFiles(x86)}) | Where-Object { $_ }
foreach ($pr in @(Get-CimInstance Win32_Process | Sort-Object Name)) {
    $path = $pr.ExecutablePath
    $suspHost = $pr.Name -match '^(wscript|cscript|mshta|rundll32|regsvr32|powershell|cmd|conhost)\.exe$' -and $pr.CommandLine -and $pr.CommandLine -match '(?i)\.(vbs|vbe|js|jse|wsf|dll|hta|ps1)\b|AppData|ProgramData|Temp|[A-Z]:\\[^C]'
    $outside = $path -and -not ($sys | Where-Object { $path -like "$_*" })
    if ($outside -or $suspHost) { W "$($pr.Name) (PID $($pr.ProcessId))  $($pr.CommandLine)" }
}

Sec '7. ΥΠΟΠΤΑ ΑΡΧΕΙΑ ΣΕ AppData / ProgramData / Temp (τελευταίοι 6 μήνες)'
$since = (Get-Date).AddDays(-180)
$dirs = @($env:ProgramData, "$env:SystemRoot\Temp", "$env:PUBLIC")
foreach ($p in $profiles) { $dirs += @((Join-Path $p.LocalPath 'AppData\Roaming'), (Join-Path $p.LocalPath 'AppData\Local'), (Join-Path $p.LocalPath 'AppData\Local\Temp')) }
$seen = @{}
foreach ($d in $dirs) {
    $items = @(Get-ChildItem -LiteralPath $d -Force -File) + @(Get-ChildItem -LiteralPath $d -Force -Directory | ForEach-Object { Get-ChildItem -LiteralPath $_.FullName -Force -File })
    foreach ($it in $items) {
        if ($seen[$it.FullName]) { continue }; $seen[$it.FullName] = 1
        if ($it.Name -match $scr -and $it.LastWriteTime -ge $since -and $it.FullName -notmatch '\\(Microsoft|Packages|Google\\Chrome|Mozilla)\\') {
            W "$($it.FullName)  [$($it.LastWriteTime.ToString('yyyy-MM-dd'))]  $([math]::Round($it.Length/1KB)) KB  [$($it.Attributes)]"
        }
    }
}

Sec '8. WMI (κρυφή αυτόματη εκκίνηση)'
foreach ($c in @('__EventFilter', 'CommandLineEventConsumer', 'ActiveScriptEventConsumer', '__FilterToConsumerBinding')) {
    foreach ($o in @(Get-CimInstance -Namespace root\subscription -ClassName $c)) {
        W "$c : $($o.Name) $($o.Query) $($o.CommandLineTemplate) $($o.ScriptFileName) $(if ($o.ScriptText) { $o.ScriptText.Substring(0, [math]::Min(200, $o.ScriptText.Length)) })"
    }
}

Sec '9. ΥΠΗΡΕΣΙΕΣ ΑΠΟ ΑΣΥΝΗΘΙΣΤΟΥΣ ΦΑΚΕΛΟΥΣ'
foreach ($s in @(Get-CimInstance Win32_Service | Where-Object { $_.PathName -match '(?i)AppData|ProgramData|\\Temp\\|\\Users\\|wscript|cscript|\.vbs' })) {
    W "$($s.Name) [$($s.State)]  $($s.PathName)"
}

Sec '10. ΡΥΘΜΙΣΕΙΣ'
$wshE = (Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows Script Host\Settings').Enabled
$deny = (Get-ItemProperty 'HKLM:\SOFTWARE\Policies\Microsoft\Windows\RemovableStorageDevices\{53f5630d-b6bf-11d0-94f2-00a0c91efb8b}').Deny_Execute
W "Windows Script Host Enabled = $wshE    Απαγόρευση εκτέλεσης από USB = $deny"
$kar = Get-ChildItem "$env:SystemDrive\Karantina_PC" -Directory | Select-Object -Last 1
if ($kar) { W "Τελευταία καραντίνα: $($kar.FullName)"; Get-ChildItem $kar.FullName | ForEach-Object { W "   $($_.Name)" } }

Remove-Variable wsh; [gc]::Collect(); [gc]::WaitForPendingFinalizers()
foreach ($t in $loaded) { reg unload "HKU\$t" 2>$null | Out-Null }

$file = Join-Path ([Environment]::GetFolderPath('Desktop')) ("Diagnosi_Iou_${env:COMPUTERNAME}_" + (Get-Date -Format 'yyyy-MM-dd_HH-mm') + '.txt')
$out | Set-Content -LiteralPath $file -Encoding UTF8
Write-Host ''
Write-Host 'Έτοιμο! Η αναφορά αποθηκεύτηκε στην Επιφάνεια Εργασίας:' -ForegroundColor Green
Write-Host "   $file" -ForegroundColor White
Write-Host 'Στείλτε αυτό το αρχείο για να δούμε πού κρύβεται ο ιός.' -ForegroundColor Yellow
Start-Process notepad.exe $file
