#!/bin/bash
# Hedef Adaları uygulamasını arka planda başlatır ve penceresini açar (macOS).
cd "$(dirname "$0")/../uygulama" || exit 1
NODE="$(command -v node)"
for y in /opt/homebrew/bin/node /usr/local/bin/node; do
  if [ -z "$NODE" ] && [ -x "$y" ]; then NODE="$y"; fi
done
if [ -z "$NODE" ]; then
  echo "Node.js bulunamadı. Önce \"Claude olmadan kur\" dosyasını aç. / Node.js not found. Open \"Claude olmadan kur\" first."
  read -r -p "Enter "
  exit 1
fi
nohup "$NODE" server.js --ac >/dev/null 2>&1 &
disown
echo "Hedef Adaları açılıyor. Bu pencereyi kapatabilirsin. / Hedef Adaları is opening. You can close this window."
