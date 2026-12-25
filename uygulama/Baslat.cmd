@echo off
rem Hedef Adalari uygulamasini arka planda baslatir ve penceresini acar (Windows).
rem Normalde kokteki "Hedef Adalari.exe" kullanilir; bu dosya onun yedegi.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js bulunamadi. Once kokteki "Claude olmadan kur" dosyasini calistir.
  pause
  exit /b 1
)
set "HEDEF_KLASOR=%~dp0"
powershell -NoProfile -WindowStyle Hidden -Command "Start-Process node -ArgumentList 'server.js','--ac' -WorkingDirectory $env:HEDEF_KLASOR -WindowStyle Hidden"
