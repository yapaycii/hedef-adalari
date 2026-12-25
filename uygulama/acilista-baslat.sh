#!/bin/bash
# macOS açılışında uygulamayı pencere açmadan başlatır. Kaldırmak için: --kaldir
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
PL="$HOME/Library/LaunchAgents/com.hedefadalari.uygulama.plist"
if [ "$1" = "--kaldir" ]; then
  launchctl unload "$PL" 2>/dev/null || true
  rm -f "$PL"; echo "KALDIRILDI"; exit 0
fi
NODE="$(command -v node || true)"
for y in /opt/homebrew/bin/node /usr/local/bin/node; do
  if [ -z "$NODE" ] && [ -x "$y" ]; then NODE="$y"; fi
done
[ -n "$NODE" ] || { echo "Node.js bulunamadı."; exit 1; }
x() { printf '%s' "$1" | sed -e 's/&/\&amp;/g' -e 's/</\&lt;/g' -e 's/>/\&gt;/g'; }
mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PL" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>com.hedefadalari.uygulama</string>
  <key>ProgramArguments</key><array><string>$(x "$NODE")</string><string>server.js</string></array>
  <key>WorkingDirectory</key><string>$(x "$DIR")</string>
  <key>EnvironmentVariables</key><dict><key>PATH</key><string>$(x "$HOME")/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string></dict>
  <key>RunAtLoad</key><true/>
</dict>
</plist>
PLIST
launchctl unload "$PL" 2>/dev/null || true
launchctl load "$PL"
echo "EKLENDI: $PL"
