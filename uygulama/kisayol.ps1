# Masaüstüne "Hedef Adaları" kısayolunu koyar (simgesiyle) ya da -Baslat ile uygulamayı başlatır.
# Kurulum betikleri ve Claude bunu kullanır. Kısayol kökteki "Hedef Adaları.exe" dosyasını açar; o yoksa uygulama\Baslat.cmd'yi.
param([switch]$Baslat, [string]$Klasor = [Environment]::GetFolderPath('Desktop'), [int]$Port = 4180)
$kok = Split-Path $PSScriptRoot -Parent
$exe = Join-Path $kok 'Hedef Adaları.exe'
if ($Baslat) {
  if (Test-Path -LiteralPath $exe) { Start-Process -FilePath $exe -WorkingDirectory $kok }
  else { Start-Process -FilePath (Join-Path $PSScriptRoot 'Baslat.cmd') -WorkingDirectory $PSScriptRoot -WindowStyle Hidden }
  return
}
$k = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $Klasor 'Hedef Adaları.lnk'))
if (Test-Path -LiteralPath $exe) { $k.TargetPath = $exe; $k.WindowStyle = 1; if ($Port -ne 4180) { $k.Arguments = "--port=$Port" } }
else { $k.TargetPath = Join-Path $PSScriptRoot 'Baslat.cmd'; $k.WindowStyle = 7 }
$k.WorkingDirectory = $kok
$ico = Join-Path $PSScriptRoot 'ikon.ico'
if (Test-Path -LiteralPath $ico) { $k.IconLocation = "$ico,0" }
$k.Description = 'Hedef Adaları'
$k.Save()
