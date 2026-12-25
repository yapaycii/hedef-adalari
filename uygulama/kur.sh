#!/bin/bash
# Hedef Adaları kurulumu (macOS). Mac klasöründeki "Claude olmadan kur" ve "Claude ile kur" dosyaları bunu çalıştırır.
#   kur.sh           Claude gerekmez: Node.js'i kurmayı teklif eder, iki soru sorar, uygulamayı açar.
#   kur.sh --claude  Node.js ve Claude Code'u kurmayı teklif eder, sonra kurulumu Claude'a devreder (KURULUM.md).
cd "$(dirname "$0")/.." || exit 1
KOK="$(pwd)"
CLAUDE_ILE=0; [ "$1" = "--claude" ] && CLAUDE_ILE=1
case "$(defaults read -g AppleLocale 2>/dev/null)" in tr*) TR=1 ;; *) TR=0 ;; esac
m() { if [ "$TR" = 1 ]; then printf '%s\n' "$1"; else printf '%s\n' "$2"; fi; }
sor() { read -r -p "$(m "$1 (E/H) " "$2 (Y/N) ")" c; case "$c" in [EeYy]*) return 0 ;; *) return 1 ;; esac; }
bitir() { read -r -p "$(m "Kapatmak için Enter'a bas. " "Press Enter to close. ")"; exit "$1"; }
echo; m "Hedef Adaları kuruluyor." "Installing Hedef Adaları (Goal Islands)."
[ "$CLAUDE_ILE" = 1 ] && m "Claude ile kurulum: önce gerekenleri kontrol ediyorum, sonra Claude seninle hedeflerini konuşup kurulumu bitirecek." "Setup with Claude: first I check what is needed, then Claude talks through your goals with you and finishes the setup."
echo

# İnternetten inen dosyaların "açılamıyor" uyarısını kaldır, başlatıcıları çalıştırılabilir yap
chmod +x Mac/*.command uygulama/kur.sh uygulama/acilista-baslat.sh 2>/dev/null
xattr -dr com.apple.quarantine . 2>/dev/null || true

# 1. Node.js 20 ya da üstü
nodebul() { NODE="$(command -v node || true)"; for y in /opt/homebrew/bin/node /usr/local/bin/node; do [ -z "$NODE" ] && [ -x "$y" ] && NODE="$y"; done; }
surum() { [ -n "$NODE" ] && "$NODE" -v | sed -E 's/^v([0-9]+).*/\1/' || echo 0; }
nodebul
if [ "$(surum)" -lt 20 ]; then
  BREW="$(command -v brew || true)"; [ -z "$BREW" ] && [ -x /opt/homebrew/bin/brew ] && BREW=/opt/homebrew/bin/brew
  if [ -n "$BREW" ] && sor "Uygulama için Node.js gerekiyor (ücretsiz). Homebrew ile şimdi kurulsun mu?" "The app needs Node.js (free). Install it now with Homebrew?"; then "$BREW" install node; nodebul; fi
  if [ "$(surum)" -lt 20 ]; then
    m "Node.js bulunamadı. Açılan sayfadan LTS sürümünü (macOS Installer) kur, sonra bu dosyayı yeniden aç." "Node.js was not found. Install the LTS version (macOS Installer) from the page that opens, then open this file again."
    open "https://nodejs.org/en/download"
    bitir 1
  fi
fi
echo "Node.js $("$NODE" -v) ✓"

# 2. Dil: ilk kurulumda bilgisayarın diline göre (sonra Ayarlar'dan değişir)
mkdir -p veri
[ -f veri/ayar.json ] || { if [ "$TR" = 1 ]; then printf '{"dil":"tr"}' > veri/ayar.json; else printf '{"dil":"en"}' > veri/ayar.json; fi; }

claudebul() { CL="$(command -v claude || true)"; for y in "$HOME/.local/bin/claude" "$HOME/.claude/local/claude" /opt/homebrew/bin/claude /usr/local/bin/claude; do [ -z "$CL" ] && [ -x "$y" ] && CL="$y"; done; }
claudebul

if [ "$CLAUDE_ILE" = 1 ]; then
  # 3a. Claude Code: kurulumu bundan sonra o yürütür.
  if [ -z "$CL" ]; then
    echo
    m "Claude Code bulunamadı. Bu, Claude'un bilgisayarında çalışan sürümü. Ücretli bir Claude planı (Pro ya da Max) ile çalışır; ilk açılışta hesabınla giriş yaparsın." "Claude Code was not found. It is the version of Claude that runs on your computer. It works with a paid Claude plan (Pro or Max); you sign in with your account the first time."
    if ! sor "Anthropic'in resmi kurulumuyla şimdi kurulsun mu?" "Install it now with Anthropic's official installer?"; then
      m 'Tamam. Claude'"'"'suz kurmak için "Claude olmadan kur" dosyasını açabilirsin.' 'OK. To install without Claude, open the "Claude olmadan kur" file.'
      bitir 1
    fi
    curl -fsSL https://claude.ai/install.sh | bash
    claudebul
    if [ -z "$CL" ]; then m 'Claude Code kurulamadı. İnternet bağlantını kontrol edip yeniden dene ya da "Claude olmadan kur" dosyasını kullan.' 'Claude Code could not be installed. Check your internet connection and try again, or use the "Claude olmadan kur" file.'; bitir 1; fi
  fi
  echo "Claude Code ✓"
  echo
  m "Şimdi Claude açılıyor." "Claude is starting now."
  m "- İlk kez açıyorsan giriş yapmanı ister: tarayıcıda Claude hesabınla onayla." "- If this is your first time, it asks you to sign in: approve it in the browser with your Claude account."
  m '- "Bu klasöre güveniyor musun?" diye sorarsa evet de.' "- If it asks whether you trust this folder, say yes."
  m "- Claude bir komut çalıştırmak için izin istediğinde ne yapacağını söyler; uygunsa onayla." "- When Claude asks permission to run a command, it says what it will do; approve it if it looks right."
  m "- Bitince /exit yazıp pencereyi kapatabilirsin." "- When it's done, type /exit and close the window."
  echo
  exec "$CL" --settings uygulama/claude-kurulum.json "$(m "Hedef Adaları'nı kur" "Install Hedef Adaları")"
fi

# 3b. Claude'suz kurulum. İsteğe bağlı: açılışta başlat, masaüstü kısayolu
if sor "Bilgisayar açılınca uygulama arka planda kendiliğinden başlasın mı?" "Start the app in the background when the computer starts?"; then
  bash uygulama/acilista-baslat.sh >/dev/null && m "Açılışta başlatma eklendi ✓" "Added to startup ✓"
fi
if sor "Masaüstüne bir kısayol koyayım mı?" "Put a shortcut on the desktop?"; then
  osascript -e "tell application \"Finder\" to make alias file to POSIX file \"$KOK/Mac/Hedef Adaları.command\" at desktop" >/dev/null && m "Masaüstü kısayolu eklendi ✓" "Desktop shortcut added ✓"
fi

# 4. Claude Code var mı? Yoksa uygulama yapay zekasız çalışır.
[ -n "$CL" ] || { echo; m 'Not: Claude Code bulunamadı. Uygulama yapay zekasız çalışır ve günlük planını kendisi hazırlar. Sonradan "Claude ile kur" dosyasını açarsan Claude'"'"'lu özellikler de açılır; verilerin kaybolmaz.' 'Note: Claude Code was not found. The app runs without AI and makes your daily plan by itself. If you open the "Claude ile kur" file later, the Claude features turn on too; your data is kept.'; }

# 5. Aç
bash "Mac/Hedef Adaları.command" >/dev/null
echo; m "Hazır. Uygulama birkaç saniye içinde açılır; ilk hedefini oradan ekleyebilirsin. Bu pencereyi kapatabilirsin." "Done. The app opens in a few seconds; add your first goal there. You can close this window."
