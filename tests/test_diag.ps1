$ErrorActionPreference = 'Continue'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
New-Item -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Force | Out-Null
New-Item -ItemType Directory "$env:APPDATA\Xyzq" -Force | Out-Null
Copy-Item C:\Windows\System32\cmd.exe "$env:APPDATA\Xyzq\svchost32.exe"
New-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run' -Name Xyzq -Value "$env:APPDATA\Xyzq\svchost32.exe /k" -Force | Out-Null
Start-Process "$env:APPDATA\Xyzq\svchost32.exe" -ArgumentList '/k ping -n 600 127.0.0.1' -WindowStyle Hidden
Start-Sleep 2
cmd /c "windows\Diagnosi_Iou.bat < nul"
$r = Get-ChildItem ([Environment]::GetFolderPath('Desktop')) -Filter 'Diagnosi_Iou_*.txt' | Select-Object -Last 1
Write-Host "REPORT FILE: $($r.Name)"
Get-Content $r.FullName -Encoding UTF8
$t = Get-Content $r.FullName -Raw -Encoding UTF8
if ($t -match 'svchost32' -and $t -match 'Xyzq') { Write-Host 'DIAG OK'; exit 0 } else { Write-Host 'DIAG FAIL'; exit 1 }
