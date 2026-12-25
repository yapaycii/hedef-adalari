# Windows acilisinda uygulamayi pencere acmadan baslatan kisayolu ekler. Kaldirmak icin: -Kaldir
param([switch]$Kaldir)
$ErrorActionPreference = 'Stop'
$yol = Join-Path ([Environment]::GetFolderPath('Startup')) 'Hedef Adalari.lnk'
if ($Kaldir) { if (Test-Path -LiteralPath $yol) { Remove-Item -LiteralPath $yol }; 'KALDIRILDI'; return }
$node = (Get-Command node).Source
$k = (New-Object -ComObject WScript.Shell).CreateShortcut($yol)
$k.TargetPath = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$k.Arguments = "-NoProfile -WindowStyle Hidden -Command `"Start-Process -FilePath '$node' -ArgumentList 'server.js' -WorkingDirectory '$PSScriptRoot' -WindowStyle Hidden`""
$k.WorkingDirectory = $PSScriptRoot
$k.WindowStyle = 7
$k.Save()
"EKLENDI: $yol"
