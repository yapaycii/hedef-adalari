# Hedef Adaları'nı kendi bulutuna kur

Bilgisayarın kapalıyken de telefondan açabilmen için uygulamanın bir kopyası **senin kendi Cloudflare hesabında** çalışır. Yapaycı'nın ya da başkasının sunucusu kullanılmaz, verini başkası görmez. Cloudflare'in ücretsiz planı tek kişinin kullanımına yeter; kart bilgisi istenmez.

Yaklaşık 10 dakika sürer. Kurmak zorunda değilsin: telefonun evde aynı Wi-Fi'deyken **Ayarlar > Telefon > Telefondan erişimi aç** yeter.

## Claude'a yaptır

Claude Code'u bu klasörde (`uygulama/bulut`) aç ve şunu yaz:

> KURULUM.md dosyasını oku, uygulamayı benim Cloudflare hesabıma kur. Giriş yapmam ya da anahtar yapıştırmam gerekince bana söyle.

## Kendin kur

1. [Cloudflare'de ücretsiz hesap aç](https://dash.cloudflare.com/sign-up) ve e-postanı doğrula.
2. Bu klasörde bir komut penceresi aç. Windows'ta klasörün adres çubuğuna `cmd` yazıp Enter'a bas. Mac'te Terminal'e `cd ` yazıp klasörü pencereye sürükle, Enter'a bas.
3. Hesabına bağlan. Tarayıcı açılır, izin ver:
   ```
   npx wrangler login
   ```
   "Ok to proceed?" diye sorarsa `y` yaz.
4. Uygulamayı yükle:
   ```
   npx wrangler deploy
   ```
   İlk seferde `workers.dev` için bir ad seçmeni ister; istediğin adı yaz. Veritabanı kendiliğinden kurulur. Sonunda `https://hedef-adalari.<adın>.workers.dev` gibi bir adres çıkar, onu kopyala.
5. Bir anahtar üret. Bu anahtar buluttaki şifrendir, parola yöneticine kaydet, kimseyle paylaşma:
   ```
   node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
   ```
6. Anahtarı buluta ver. Komut sorunca yapıştır, Enter'a bas. Yazarken ekranda görünmez:
   ```
   npx wrangler secret put ANAHTAR
   ```
7. Bilgisayardaki uygulamada **Ayarlar > Telefon > Bulut** bölümüne adresi ve anahtarı yaz, **Buluta bağlan**'a bas.
8. Telefonda adresi aç, anahtarla gir. Tarayıcının menüsünden **Ana ekrana ekle**'yi seç.

## Bilmen gerekenler

- **Buluta gidenler:** hedefler, görevler, notlar, günlük yazıları, alışveriş listesi, haberler ve günün posta raporu.
- **Gitmeyenler:** Gmail şifresi, fotoğraflar, Claude hesabı.
- **Bulutta çalışmayanlar:** Claude ile planlama ve sohbet, mail okuma ve gönderme, fotoğraf, bildirim. Bunlar bilgisayarda kalır.
- Bilgisayar açıkken iki taraf dakikada bir eşitlenir. İki yerde ayrı ayrı yapılan değişiklikler birleştirilir. Aynı alan iki yerde de değiştiyse telefondaki kalır; bilgisayardaki eski hal `veri/yedek/esitleme-oncesi.json` içindedir.

## Güncelleme

Bilgisayardaki uygulamayı güncelledikten sonra bu klasörde `npx wrangler deploy` komutunu bir kez daha çalıştır. Anahtar ve veriler yerinde kalır.

## Sorun çıkarsa

- **"Kurulum bitmedi: ANAHTAR sırrı eksik":** 6. adım yapılmamış. Komutu çalıştır, sayfayı yenile.
- **"Bulut hazır ama henüz boş":** 7. adım yapılmamış. İlk veri bilgisayardan gider.
- **Bilgisayar "Bulut anahtarı kabul edilmedi" diyor:** anahtar farklı. 5. ve 6. adımı yeniden yap, bilgisayarda bağlantıyı kesip yeni anahtarla bağlan.
- **Telefonunu kaybettin:** 5. ve 6. adımı yeni anahtarla yap. Eski anahtarla girilen bütün cihazlar çıkar.

## Kaldırma

Bilgisayarda **Bulut bağlantısını kes**'e bas. Buluttaki kopyayı da istemiyorsan [Cloudflare panelinde](https://dash.cloudflare.com) `hedef-adalari` Worker'ını ve D1 veritabanını kendin sil. Bilgisayardaki veriler kalır.

---

# Set up Hedef Adaları in your own cloud (English)

A copy of the app runs in **your own Cloudflare account**, so you can open it on your phone even when the computer is off. Nobody else's server is used. Cloudflare's free plan is enough for one person.

With Claude Code: open it in this folder and say "Read KURULUM.md and set this up in my own Cloudflare account. Tell me when I need to sign in or paste a key."

By hand, in a command window opened in this folder:

1. Create a free [Cloudflare account](https://dash.cloudflare.com/sign-up) and confirm your email.
2. `npx wrangler login` and approve in the browser.
3. `npx wrangler deploy`. Pick a `workers.dev` name if asked, then copy the address it prints.
4. `node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"` makes your key. Keep it in a password manager and don't share it.
5. `npx wrangler secret put ANAHTAR` and paste the key.
6. On the computer: **Settings > Phone > Cloud**, enter the address and the key, press **Connect to cloud**.
7. On your phone: open the address, enter the key, add the page to your home screen.

Goals, tasks, notes, journal entries, the shopping list, news and the daily mail report go to your cloud. Your Gmail password, photos and Claude account don't. Claude, mail and photos work only on the computer. After updating the app, run `npx wrangler deploy` again.
