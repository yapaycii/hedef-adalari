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
  # Açık pencere exe'yi ve dll'leri kilitler. Sayfa güncelleme başlayınca pencereyi kapatır; kapanana kadar beklenir.
  $exeYol = Join-Path $Kok $exeAd
  for ($i = 0; $i -lt 40 -and (Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $exeYol }); $i++) { Start-Sleep -Milliseconds 500 }
  Start-Sleep -Seconds 1
  $yedek = Join-Path $Kok ('veri\yedek-guncelleme-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
  # Bir dosya yazılamazsa (kilitli, disk dolu) eskiler geri konur; yarısı yeni yarısı eski uygulama kalmaz.
  try { foreach ($g in $giris) {
    $hedef = Join-Path $Kok ($g.Yol -replace '/', '\')
    if (Test-Path -LiteralPath $hedef) { $y = Join-Path $yedek ($g.Yol -replace '/', '\'); New-Item -ItemType Directory -Force -Path (Split-Path $y) | Out-Null; Copy-Item -LiteralPath $hedef -Destination $y -Force }
    New-Item -ItemType Directory -Force -Path (Split-Path $hedef) | Out-Null
    [IO.Compression.ZipFileExtensions]::ExtractToFile($g.E, $hedef, $true)
  } } catch {
    if (Test-Path -LiteralPath $yedek) { Get-ChildItem -LiteralPath $yedek -Recurse -File | ForEach-Object { try { Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $Kok $_.FullName.Substring($yedek.Length + 1)) -Force } catch {} } }
  }
} finally { $z.Dispose() }
# -WorkingDirectory köşeli parantezi joker sayar; kaçırılmazsa öyle bir klasörde uygulama açılmaz.
$cd = [WildcardPattern]::Escape($Kok)
$exe = Join-Path $Kok $exeAd
if (Test-Path -LiteralPath $exe) { if ($Port -ne 4180) { Start-Process -FilePath $exe -ArgumentList "--port=$Port" -WorkingDirectory $cd } else { Start-Process -FilePath $exe -WorkingDirectory $cd } }
else { Start-Process -FilePath (Join-Path $Kok 'uygulama\Baslat.cmd') -WorkingDirectory ([WildcardPattern]::Escape((Join-Path $Kok 'uygulama'))) -WindowStyle Hidden }
