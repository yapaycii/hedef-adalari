"""Hedef Adaları paketleyici.

Yaptığı üç iş (karar yok, hep aynı mekanik iş):
  1. Simgeli kurucuları derler: "Claude ile kur.exe", "Claude olmadan kur.exe"
     (kaynak: baslatici.cs, derleyici: Windows'taki hazır csc.exe, simge: uygulama/ikon.ico).
     "Hedef Adaları.exe" ortak penceredir; burada derlenmez: python ../ortak/aktar.py hedef-adalari --pencere
  2. Paylaşılacak zip'i yazar: uygulamalar/_paketler/Hedef-Adalari.zip (içinde tek klasör: "Hedef Adaları/").
  3. Eski kurulumun üzerine çalışan, internetsiz güncelleme dosyasını yazar:
     uygulamalar/_paketler/Hedef-Adalari-guncelleme-<sürüm>.bat (zipin dışında; içinde yalnız uygulama/ ve "Hedef Adaları.exe")

Çalıştırma:  python paketleme/paketle.py
Sürüm ve yenilik notları uygulama/surum.json dosyasından okunur (surum, notlar, notlar_en).
Pakete girmeyenler: veri/, Notlar/, nokta ile başlayan dosyalar (.gitignore gibi).
"""
import base64, io, json, os, subprocess, sys, zipfile
from pathlib import Path

UYG = Path(__file__).resolve().parents[1]  # deponun kökü = paketin içeriği
CIKTI = UYG.parent / '_paketler'
KAYNAK = Path(__file__).with_name('baslatici.cs')
CSC = Path(os.environ.get('WINDIR', r'C:\Windows')) / 'Microsoft.NET' / 'Framework64' / 'v4.0.30319' / 'csc.exe'
UST = 'Hedef Adaları'
EXELER = [('Claude olmadan kur.exe', []), ('Claude ile kur.exe', ['/define:CLAUDE'])]
DISARIDA = {'veri', 'Notlar', 'paketleme', 'README.md'}  # paketleme ve README yalnız depoda
# Önceki sürümlerde kök klasörde duran, artık uygulama/ ya da Mac/ içinde olan dosyalar. Güncelleme bunları silmez, taşır.
ESKI_KOK = ['Baslat.cmd', 'Baslat.command', 'Kur.cmd', 'Kur.command', 'KURULUM.md', 'BENIOKU.md', 'SORUNLAR.md', 'ornek-baslangic.json']

PENCERE = ['Hedef Adaları.exe', *('uygulama/pencere/' + d for d in ('pencere.json', 'Microsoft.Web.WebView2.Core.dll', 'WebView2Loader.dll', 'WebView2-LICENSE.txt'))]


def derle():
    if not CSC.exists():
        sys.exit(f'csc.exe bulunamadı: {CSC}')
    ico = UYG / 'uygulama' / 'ikon.ico'
    for ad, ek in EXELER:
        k = [str(CSC), '/nologo', '/utf8output', '/codepage:65001', '/target:winexe', '/optimize+', f'/win32icon:{ico}',
             '/r:System.Windows.Forms.dll', *ek, f'/out:{UYG / ad}', str(KAYNAK)]
        r = subprocess.run(k, capture_output=True, text=True, encoding='utf-8', errors='replace')
        if r.returncode:
            sys.exit(f'{ad} derlenemedi:\n{r.stdout}{r.stderr}')
        print('derlendi:', ad)


def dosyalar():
    for p in sorted(UYG.rglob('*')):
        g = p.relative_to(UYG)
        if p.is_dir() or g.parts[0] in DISARIDA or any(x.startswith('.') for x in g.parts):
            continue
        yield p, g.as_posix()


# Güncellemeye yalnız uygulamanın kullandığı dosyalar girer; kurulum dosyaları (kur.exe, BENIOKU, CLAUDE.md, Mac/) yalnız zip'te.
GUNCELLEMEDE = ('uygulama/', 'Hedef Adaları.exe')


def zip_yaz(hedef, ust, yalniz_uygulama=False):
    b = io.BytesIO()
    with zipfile.ZipFile(b, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p, g in dosyalar():
            if yalniz_uygulama and not g.startswith(GUNCELLEMEDE):
                continue
            zi = zipfile.ZipInfo(f'{ust}/{g}' if ust else g, date_time=(2026, 12, 24, 12, 0, 0))
            zi.create_system = 3  # Unix izinleri: Mac'te .command ve .sh çalıştırılabilir kalsın
            zi.external_attr = (0o100755 if p.suffix in ('.command', '.sh') else 0o100644) << 16
            zi.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(zi, p.read_bytes())
    if hedef:
        hedef.write_bytes(b.getvalue())
    return b.getvalue()


GUNCELLEME = r'''@echo off
rem Hedef Adalari guncellemesi (surum {surum}). Internet gerekmez.
rem Bu dosyayi "Hedef Adalari" klasorune koyup cift tikla (uygulama icinden kurulunca HA_HEDEF klasoru kullanilir). Verilerin (veri klasoru) degismez.
chcp 65001 >nul
setlocal
set "HA_BAT=%~f0"
set "HA_DIR=%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$s=[IO.File]::ReadAllText($env:HA_BAT,[Text.Encoding]::UTF8); $a=$s.LastIndexOf('#PS-BASLA'); $b=$s.LastIndexOf('#PS-BITTI'); iex $s.Substring($a,$b-$a)"
echo.
pause
exit /b

#PS-BASLA
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$tr = (Get-UICulture).TwoLetterISOLanguageName -eq 'tr'
function Y($t, $e) {{ if ($tr) {{ $t }} else {{ $e }} }}
function Gecerli($k) {{ $k -and (Test-Path -LiteralPath (Join-Path $k 'uygulama\server.js')) -and (Test-Path -LiteralPath (Join-Path $k 'uygulama\public\app.js')) }}
Write-Host ''
Write-Host (Y 'Hedef Adaları güncellemesi: sürüm {surum}' 'Hedef Adaları update: version {surum}') -ForegroundColor Cyan
Write-Host ''
$k = $env:HA_DIR.TrimEnd('\')
if ($env:HA_HEDEF -and (Gecerli $env:HA_HEDEF)) {{ $k = $env:HA_HEDEF.TrimEnd('\') }}
if (-not (Gecerli $k)) {{ $alt = Get-ChildItem -LiteralPath $k -Directory -ErrorAction SilentlyContinue | Where-Object {{ Gecerli $_.FullName }} | Select-Object -First 1; if ($alt) {{ $k = $alt.FullName }} }}
if ($env:HA_OTO -and -not (Gecerli $k)) {{ Write-Host (Y 'Uygulama klasörü bulunamadı.' 'App folder not found.'); return }}
while (-not (Gecerli $k)) {{
  Write-Host (Y 'Hedef Adaları klasörünü bulamadım. Klasörü bu pencereye sürükleyip Enter''a bas (çıkmak için boş bırak):' 'I could not find the Hedef Adaları folder. Drag the folder into this window and press Enter (leave empty to quit):')
  $k = (Read-Host).Trim().Trim('"').TrimEnd('\')
  if (-not $k) {{ Write-Host (Y 'Güncelleme yapılmadı.' 'Nothing was updated.'); return }}
  if (-not (Gecerli $k)) {{ Write-Host (Y 'Bu klasörde uygulama yok.' 'This folder does not contain the app.') -ForegroundColor Yellow }}
}}
Write-Host ((Y 'Klasör: ' 'Folder: ') + $k)

# Açık pencere exe'yi ve dll'leri kilitler; kapatılana kadar beklenir
$exeYol = Join-Path $k 'Hedef Adaları.exe'
function Acik {{ Get-Process -ErrorAction SilentlyContinue | Where-Object {{ $_.Path -eq $exeYol }} }}
if (Acik) {{ Acik | ForEach-Object {{ $_.CloseMainWindow() | Out-Null }}; Write-Host (Y 'Hedef Adaları penceresinin kapanması bekleniyor. Açıksa kapat.' 'Waiting for the Hedef Adaları window to close. Close it if it is open.'); while (Acik) {{ Start-Sleep -Milliseconds 500 }} }}

# Çalışan uygulamayı kapat (yeni sunucu dosyası ancak yeniden açılınca devreye girer)
$port = 4180
foreach ($a in @((Join-Path $k 'Baslat.cmd'), (Join-Path $k 'uygulama\Baslat.cmd'))) {{ if (Test-Path -LiteralPath $a) {{ $m = Select-String -LiteralPath $a -Pattern '--port=(\d+)' -ErrorAction SilentlyContinue | Select-Object -First 1; if ($m) {{ $port = [int]$m.Matches[0].Groups[1].Value }} }} }}
$kapanmadi = $false
try {{
  $ben = Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$port/api/ben" -TimeoutSec 3
  if ($ben.Content -match 'hedef-adalari') {{
    Write-Host (Y 'Açık olan uygulama kapatılıyor...' 'Closing the running app...')
    try {{ Invoke-WebRequest -UseBasicParsing -Method Post -Uri "http://127.0.0.1:$port/api/kapat" -Headers @{{ Origin = "http://127.0.0.1:$port" }} -ContentType 'application/json' -Body '{{}}' -TimeoutSec 5 | Out-Null }} catch {{}}
    Start-Sleep -Seconds 2
    try {{ Invoke-WebRequest -UseBasicParsing -Uri "http://127.0.0.1:$port/api/ben" -TimeoutSec 2 | Out-Null; $kapanmadi = $true }} catch {{}}
  }}
}} catch {{}}

# Üzerine yazılacak dosyaları yedekle, yenilerini yaz
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$s = [IO.File]::ReadAllText($env:HA_BAT, [Text.Encoding]::UTF8)
$p = $s.Substring($s.LastIndexOf('#PAKET#') + 7) -creplace '[^A-Za-z0-9+/=]', ''
$ms = [IO.MemoryStream]::new([byte[]][Convert]::FromBase64String($p)); $zip = [IO.Compression.ZipArchive]::new($ms)
$an = Get-Date -Format 'yyyyMMdd-HHmmss'
$yedek = Join-Path $k ('veri\yedek-guncelleme-' + $an)
$n = 0
foreach ($e in $zip.Entries) {{
  if (-not $e.Name) {{ continue }}
  $hedef = Join-Path $k ($e.FullName -creplace '/', '\')
  if (Test-Path -LiteralPath $hedef) {{ $y = Join-Path $yedek ($e.FullName -creplace '/', '\'); New-Item -ItemType Directory -Force -Path (Split-Path $y) | Out-Null; Copy-Item -LiteralPath $hedef -Destination $y -Force }}
  New-Item -ItemType Directory -Force -Path (Split-Path $hedef) | Out-Null
  [IO.Compression.ZipFileExtensions]::ExtractToFile($e, $hedef, $true)
  $n++
}}
Write-Host ((Y '{{0}} dosya güncellendi ✓' '{{0}} files updated ✓') -f $n)

# Önceki sürümün kök klasördeki başlatıcıları artık uygulama\ ve Mac\ içinde. Eskileri silinmez, taşınır.
$eski = Join-Path $k 'veri\eski-surum-dosyalari'
foreach ($f in @({eski})) {{
  $a = Join-Path $k $f
  if (Test-Path -LiteralPath $a) {{
    New-Item -ItemType Directory -Force -Path $eski | Out-Null
    $h = Join-Path $eski $f; if (Test-Path -LiteralPath $h) {{ $h = Join-Path $eski ($an + '-' + $f) }}
    Move-Item -LiteralPath $a -Destination $h
    Write-Host ('  → veri\eski-surum-dosyalari\' + (Split-Path $h -Leaf))
  }}
}}
# Masaüstü kısayolu varsa yeni başlatıcıyı (simgesiyle) göstersin
$lnk = Join-Path ([Environment]::GetFolderPath('Desktop')) 'Hedef Adaları.lnk'
if (Test-Path -LiteralPath $lnk) {{ try {{ & (Join-Path $k 'uygulama\kisayol.ps1') -Klasor (Split-Path $lnk) -Port $port | Out-Null; Write-Host (Y 'Masaüstü kısayolu yenilendi ✓' 'Desktop shortcut updated ✓') }} catch {{}} }}

Write-Host ''
Write-Host (Y 'Güncelleme tamam. Hedeflerin ve verilerin olduğu gibi duruyor.' 'Update done. Your goals and data are unchanged.') -ForegroundColor Green
Write-Host ((Y 'Eski dosyaların yedeği: ' 'Backup of the old files: ') + $yedek)
Write-Host ''
Write-Host (Y 'Yenilikler:' 'What''s new:')
Write-Host (Y '{notlar}' '{notlar_en}')
Write-Host ''
if ($kapanmadi) {{ Write-Host (Y 'Uygulama kendiliğinden kapanmadı. Yeni sürüm için Ayarlar > Uygulamayı tamamen kapat ile kapatıp "Hedef Adaları" dosyasıyla yeniden aç.' 'The app did not close by itself. To use the new version, close it from Settings > Quit the app and reopen it with the "Hedef Adaları" file.') -ForegroundColor Yellow }}
$exe = Join-Path $k 'Hedef Adaları.exe'
Write-Host (Y 'Uygulama açılıyor...' 'Opening the app...')
if (Test-Path -LiteralPath $exe) {{ if ($port -ne 4180) {{ Start-Process -FilePath $exe -ArgumentList "--port=$port" -WorkingDirectory $k }} else {{ Start-Process -FilePath $exe -WorkingDirectory $k }} }}
else {{ Start-Process -FilePath (Join-Path $k 'uygulama\Baslat.cmd') -WorkingDirectory (Join-Path $k 'uygulama') -WindowStyle Hidden }}
#PS-BITTI

#PAKET#
'''


def ps_metin(s):
    # PowerShell kıvrık tırnakları (‘ ’ ‚ ‛) da tek tırnak sayar: düz tırnağa çevirip iki katına çıkar.
    for q in '\u2018\u2019\u201a\u201b':
        s = s.replace(q, "'")
    return s.replace("'", "''")


def guncelleme_yaz(surum):
    veri = zip_yaz(None, '', yalniz_uygulama=True)
    b64 = base64.b64encode(veri).decode()
    govde = GUNCELLEME.format(surum=surum['surum'], notlar=ps_metin(surum.get('notlar', '')), notlar_en=ps_metin(surum.get('notlar_en', '')),
                              eski=', '.join(f"'{f}'" for f in ESKI_KOK))
    satirlar = '\r\n'.join(b64[i:i + 100] for i in range(0, len(b64), 100))
    hedef = CIKTI / f"Hedef-Adalari-guncelleme-{surum['surum']}.bat"
    hedef.write_bytes((govde.replace('\r\n', '\n').replace('\n', '\r\n') + satirlar + '\r\n').encode('utf-8'))
    return hedef


if __name__ == '__main__':
    surum = json.loads((UYG / 'uygulama' / 'surum.json').read_text(encoding='utf-8'))
    eksik = [d for d in PENCERE if not (UYG / d).exists()]
    if eksik:
        sys.exit('Pencere dosyaları yok, önce ortak/aktar.py --pencere: ' + ', '.join(eksik))
    CIKTI.mkdir(exist_ok=True)
    derle()
    z = CIKTI / 'Hedef-Adalari.zip'
    zip_yaz(z, UST)
    print('zip:', z, f'{z.stat().st_size // 1024} KB')
    g = guncelleme_yaz(surum)
    print('güncelleme:', g, f'{g.stat().st_size // 1024} KB')
