# Hedef Adaları: uygulama içinden güncelleme. Sunucu bunu indirilen Hedef-Adalari.zip ile çalıştırır.
# Yalnız uygulama dosyaları (uygulama/ ve Hedef Adaları.exe) değişir; veri klasörü olduğu gibi kalır, üzerine yazılan dosyalar yedeklenir.
param([Parameter(Mandatory)][string]$Zip, [Parameter(Mandatory)][string]$Kok, [int]$Port = 4180)
$ErrorActionPreference = 'Stop'
$Kok = $Kok.TrimEnd('\')
if (-not (Test-Path -LiteralPath (Join-Path $Kok 'uygulama\server.js'))) { exit 1 }
$exeAd = 'Hedef Adaları.exe'
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$z = [IO.Compression.ZipFile]::OpenRead($Zip)
try {
  $giris = @($z.Entries | Where-Object { $_.Name } | ForEach-Object { [pscustomobject]@{ E = $_; Yol = ($_.FullName -replace '^[^/]+/', '') } } | Where-Object { $_.Yol -like 'uygulama/*' -or $_.Yol -eq $exeAd })
  if (-not ($giris | Where-Object { $_.Yol -eq 'uygulama/server.js' })) { exit 2 }
  try { Invoke-WebRequest -UseBasicParsing -Method Post -Uri "http://127.0.0.1:$Port/api/kapat" -Headers @{ Origin = "http://127.0.0.1:$Port" } -ContentType 'application/json' -Body '{}' -TimeoutSec 5 | Out-Null } catch {}
  for ($i = 0; $i -lt 20; $i++) { Start-Sleep -Milliseconds 500; try { Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$Port/api/ben" -TimeoutSec 1 | Out-Null } catch { break } }
  Start-Sleep -Seconds 1
  $yedek = Join-Path $Kok ('veri\yedek-guncelleme-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
  foreach ($g in $giris) {
    $hedef = Join-Path $Kok ($g.Yol -replace '/', '\')
    if (Test-Path -LiteralPath $hedef) { $y = Join-Path $yedek ($g.Yol -replace '/', '\'); New-Item -ItemType Directory -Force -Path (Split-Path $y) | Out-Null; Copy-Item -LiteralPath $hedef -Destination $y -Force }
    New-Item -ItemType Directory -Force -Path (Split-Path $hedef) | Out-Null
    [IO.Compression.ZipFileExtensions]::ExtractToFile($g.E, $hedef, $true)
  }
} finally { $z.Dispose() }
$exe = Join-Path $Kok $exeAd
if (Test-Path -LiteralPath $exe) { if ($Port -ne 4180) { Start-Process -FilePath $exe -ArgumentList "--port=$Port" -WorkingDirectory $Kok } else { Start-Process -FilePath $exe -WorkingDirectory $Kok } }
else { Start-Process -FilePath (Join-Path $Kok 'uygulama\Baslat.cmd') -WorkingDirectory (Join-Path $Kok 'uygulama') -WindowStyle Hidden }
