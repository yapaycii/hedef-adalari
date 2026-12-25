# Hedef Adaları kurulumu (Windows). Kökteki "Claude olmadan kur" ve "Claude ile kur" dosyaları bunu çalıştırır.
#   kur.ps1          Claude gerekmez: Node.js'i kurmayı teklif eder, iki soru sorar, uygulamayı açar.
#   kur.ps1 -Claude  Node.js ve Claude Code'u kurmayı teklif eder, sonra kurulumu Claude'a devreder (KURULUM.md).
param([switch]$Claude)
$ErrorActionPreference = 'Stop'
$tr = (Get-UICulture).Name -like 'tr*'
function M($t, $e) { if ($tr) { $t } else { $e } }
function Sor($t, $e) { $c = Read-Host ((M $t $e) + (M ' (E/H)' ' (Y/N)')); return $c -match '^\s*(e|y|evet|yes)' }
function Bitir($kod) { Read-Host (M 'Kapatmak için Enter''a bas' 'Press Enter to close') | Out-Null; exit $kod }
function YolYenile { $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') + ';' + (Join-Path $env:USERPROFILE '.local\bin') }
$kok = Split-Path $PSScriptRoot -Parent
try { $Host.UI.RawUI.WindowTitle = 'Hedef Adaları' } catch { }
Write-Host ''
Write-Host (M 'Hedef Adaları kuruluyor.' 'Installing Hedef Adaları (Goal Islands).') -ForegroundColor Cyan
if ($Claude) { Write-Host (M 'Claude ile kurulum: önce gerekenleri kontrol ediyorum, sonra Claude seninle hedeflerini konuşup kurulumu bitirecek.' 'Setup with Claude: first I check what is needed, then Claude talks through your goals with you and finishes the setup.') }
Write-Host ''

# Zip'in içinden çalıştırılırsa (dosyalar geçici klasördeyse) dur.
if ($kok -match '\\(Temp|Tmp)\\(Rar\$|7z|Temp\d+_[^\\]*\.zip)' -or -not (Test-Path (Join-Path $PSScriptRoot 'server.js'))) {
  Write-Host (M 'Önce klasörü zip''ten çıkar (örneğin masaüstüne sürükle), sonra çıkardığın klasörden çalıştır.' 'Extract the folder from the zip first (for example, drag it to the desktop), then run it from there.') -ForegroundColor Yellow
  Bitir 1
}

# 1. Node.js 20 ya da üstü
function NodeSurum { try { [int]((& node -v) -creplace '^v(\d+).*', '$1') } catch { 0 } }
if ((NodeSurum) -lt 20) {
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    if (Sor 'Uygulama için Node.js gerekiyor (ücretsiz). Şimdi kurulsun mu?' 'The app needs Node.js (free). Install it now?') {
      winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements
      YolYenile
    }
  }
  if ((NodeSurum) -lt 20) {
    Write-Host (M 'Node.js bulunamadı. Açılan sayfadan LTS sürümünü kur, sonra bu dosyayı yeniden çalıştır.' 'Node.js was not found. Install the LTS version from the page that opens, then run this file again.') -ForegroundColor Yellow
    Start-Process 'https://nodejs.org'
    Bitir 1
  }
}
Write-Host ('Node.js ' + (& node -v) + ' ✓')

# 2. Dil: ilk kurulumda bilgisayarın diline göre (sonra Ayarlar'dan değişir)
$veri = Join-Path $kok 'veri'
New-Item -ItemType Directory -Force -Path $veri | Out-Null
$ayar = Join-Path $veri 'ayar.json'
if (-not (Test-Path -LiteralPath $ayar)) { [IO.File]::WriteAllText($ayar, '{"dil":"' + (M 'tr' 'en') + '"}') }

function ClaudeBul {
  $y = Join-Path $env:USERPROFILE '.local\bin\claude.exe'
  if (Test-Path $y) { return $y }
  $c = Get-Command claude -ErrorAction SilentlyContinue
  if ($c) { return $c.Source }
  return $null
}

if ($Claude) {
  # 3a. Claude Code: kurulumu bundan sonra o yürütür.
  $cl = ClaudeBul
  if (-not $cl) {
    Write-Host ''
    Write-Host (M 'Claude Code bulunamadı. Bu, Claude''un bilgisayarında çalışan sürümü. Ücretli bir Claude planı (Pro ya da Max) ile çalışır; ilk açılışta hesabınla giriş yaparsın.' 'Claude Code was not found. It is the version of Claude that runs on your computer. It works with a paid Claude plan (Pro or Max); you sign in with your account the first time.')
    if (-not (Sor 'Anthropic''in resmi kurulumuyla şimdi kurulsun mu?' 'Install it now with Anthropic''s official installer?')) {
      Write-Host (M 'Tamam. Claude''suz kurmak için "Claude olmadan kur" dosyasını çalıştırabilirsin.' 'OK. To install without Claude, run the "Claude olmadan kur" file.')
      Bitir 1
    }
    try { Invoke-Expression (Invoke-RestMethod 'https://claude.ai/install.ps1') } catch { Write-Host $_.Exception.Message -ForegroundColor Yellow }
    YolYenile
    $cl = ClaudeBul
    if (-not $cl) {
      Write-Host (M 'Claude Code kurulamadı. İnternet bağlantını kontrol edip yeniden dene ya da "Claude olmadan kur" dosyasını kullan.' 'Claude Code could not be installed. Check your internet connection and try again, or use the "Claude olmadan kur" file.') -ForegroundColor Yellow
      Bitir 1
    }
  }
  Write-Host 'Claude Code ✓'
  # Git for Windows: Claude Code komutları onunla daha sorunsuz çalıştırır. Yoksa teklif et, zorunlu değil.
  if (-not (Get-Command git -ErrorAction SilentlyContinue) -and (Get-Command winget -ErrorAction SilentlyContinue)) {
    if (Sor 'Claude Code için Git önerilir (ücretsiz). Kurulsun mu?' 'Git is recommended for Claude Code (free). Install it?') { winget install -e --id Git.Git --accept-source-agreements; YolYenile }
  }
  Write-Host ''
  Write-Host (M 'Şimdi Claude açılıyor.' 'Claude is starting now.') -ForegroundColor Cyan
  Write-Host (M '- İlk kez açıyorsan giriş yapmanı ister: tarayıcıda Claude hesabınla onayla.' '- If this is your first time, it asks you to sign in: approve it in the browser with your Claude account.')
  Write-Host (M '- "Bu klasöre güveniyor musun?" diye sorarsa evet de.' '- If it asks whether you trust this folder, say yes.')
  Write-Host (M '- Claude bir komut çalıştırmak için izin istediğinde ne yapacağını söyler; uygunsa onayla.' '- When Claude asks permission to run a command, it says what it will do; approve it if it looks right.')
  Write-Host (M '- Bitince /exit yazıp pencereyi kapatabilirsin.' '- When it''s done, type /exit and close the window.')
  Write-Host ''
  Set-Location $kok
  & $cl --settings (Join-Path $PSScriptRoot 'claude-kurulum.json') (M 'Hedef Adaları''nı kur' 'Install Hedef Adaları')
  exit 0
}

# 3b. Claude'suz kurulum. İsteğe bağlı: açılışta başlat, masaüstü kısayolu
if (Sor 'Bilgisayar açılınca uygulama arka planda kendiliğinden başlasın mı?' 'Start the app in the background when the computer starts?') {
  & (Join-Path $PSScriptRoot 'acilista-baslat.ps1') | Out-Null
  Write-Host (M 'Açılışta başlatma eklendi ✓' 'Added to startup ✓')
}
if (Sor 'Masaüstüne bir kısayol koyayım mı?' 'Put a shortcut on the desktop?') {
  & (Join-Path $PSScriptRoot 'kisayol.ps1') | Out-Null
  Write-Host (M 'Masaüstü kısayolu eklendi ✓' 'Desktop shortcut added ✓')
}

# 4. Claude Code var mı? Yoksa uygulama yapay zekasız çalışır.
if (-not (ClaudeBul)) {
  Write-Host ''
  Write-Host (M 'Not: Claude Code bulunamadı. Uygulama yapay zekasız çalışır ve günlük planını kendisi hazırlar. Sonradan "Claude ile kur" dosyasını çalıştırırsan Claude''lu özellikler de açılır; verilerin kaybolmaz.' 'Note: Claude Code was not found. The app runs without AI and makes your daily plan by itself. If you run the "Claude ile kur" file later, the Claude features turn on too; your data is kept.')
}

# 5. Aç
& (Join-Path $PSScriptRoot 'kisayol.ps1') -Baslat | Out-Null
Write-Host ''
Write-Host (M 'Hazır. Uygulama birkaç saniye içinde açılır; ilk hedefini oradan ekleyebilirsin.' 'Done. The app opens in a few seconds; add your first goal there.') -ForegroundColor Green
Start-Sleep -Seconds 6
