# Hedef Adaları

Bir yıllık hedeflerin tek yerde. Her hedef bir ada; çalıştıkça büyür. Her sabah boş vaktine göre görevlerini önerir. Türkçe ve İngilizce. Windows ve Mac'te çalışır.

## İndir

1. **[Hedef-Adalari.zip dosyasını indir](https://github.com/yapaycii/hedef-adalari/releases/latest/download/Hedef-Adalari.zip)** (tek tıkla iner). Bu sayfadaki yeşil **Code** düğmesi > **Download ZIP** de aynı işi görür.
2. İnen zip'e sağ tıkla, **Tümünü ayıkla**'yı seç ve klasörü masaüstüne çıkar. Zip'in içinden çalıştırırsan kurulum yapılmaz.
3. Klasördeki dosyalardan birine çift tıkla:
   - **Claude ile kur** (önerilen): Claude hedeflerini seninle konuşarak belirler, günlük planlarını o hazırlar. Ücretli bir Claude planı (Pro ya da Max) gerekir.
   - **Claude olmadan kur**: yapay zeka olmadan çalışır, planı uygulama kendisi böler.

Bu paket baştan sona Türkçedir. İngilizce paket ayrı dosyadır: [Goal-Islands.zip](https://github.com/yapaycii/hedef-adalari/releases/latest/download/Goal-Islands.zip). Dil Ayarlar'dan da değişir; güncelleme dilini ve verilerini değiştirmez.

Mac'te klasördeki **Mac** klasörünü kullan. "Açılamıyor" derse dosyaya sağ tıkla, **Aç**'ı seç.

Windows "bilgisayarınız korundu" derse **Ek bilgi**'ye, sonra **Yine de çalıştır**'a tıkla.

Ayrıntılı kurulum ve sık sorulanlar zip'in içindeki `BENIOKU.txt` dosyasında.

## Telefondan aç

Telefonun evde aynı Wi-Fi'deyken **Ayarlar > Telefon**'dan açabilirsin. Bilgisayar kapalıyken de açmak istersen uygulamayı kendi ücretsiz Cloudflare hesabına kur: [adım adım anlatım](uygulama/bulut/KURULUM.md). Verin yalnız senin hesabına gider, Yapaycı'nın sunucusu yoktur.

## Güncelleme

Uygulamada **Ayarlar > Uygulama > Güncellemeleri denetle**'ye bas. Yeni sürüm varsa **Kur** ile tek tıkla kurulur; Ayarlar'ın yanındaki yeşil düğme yeni sürümü haber verir. Hedeflerin, günlüğün ve notların olduğu gibi kalır.

Bütün sürümler ve yenilikler: [Sürümler sayfası](https://github.com/yapaycii/hedef-adalari/releases)

## Verilerin

Hedeflerin, günlüğün ve fotoğrafların kendi bilgisayarında, uygulama klasöründeki `veri` klasöründe durur. Claude ile kullanırsan hedeflerin, görev notların ve günlük yazıların plan hazırlansın diye kendi Claude hesabına gönderilir. Seçtiğin haber konuları Bing'de aranır. Gmail'i bağlarsan uygulama günlük raporunu ve “Cevapla” dediğin maili okur; o mailin metni, cevabı birlikte yazmanız için kendi Claude hesabına gönderilir. Sen onaylamadan mail gönderilmez.

## Açık kaynak

Kod [MIT lisanslı](LICENSE): indirip kendi bilgisayarında değiştirebilir, kendi sürümünü paylaşabilirsin. Bu depoya yalnız Yapaycı yazar; kendi sürümün için **Fork**'a bas. Şunlar bunun dışında, kendi lisanslarıyla gelir: Gabarito yazı tipi ([SIL OFL](uygulama/public/gabarito-OFL.txt)), Lucide ikonları ([ISC](uygulama/public/LICENSE-Lucide.txt)) ve Microsoft WebView2 ([lisansı](uygulama/pencere/WebView2-LICENSE.txt)).

---

# Goal Islands (English)

Your goals for the year in one place. Each goal is an island that grows as you work. Every morning it suggests tasks for the time you have.

**[Download Goal-Islands.zip](https://github.com/yapaycii/hedef-adalari/releases/latest/download/Goal-Islands.zip)**, unzip it, move the **Goal Islands** folder to your desktop and double-click **Install with Claude** (needs a paid Claude plan) or **Install without Claude** (no AI). The code in this repository is in Turkish; the English package is built from it. Update from **Settings > App > Check for updates**. Your goals, journal and photos are stored on your computer. If you use Claude, your goals, task notes and journal entries are sent to your own Claude account to make your plan. The news topics you choose are searched on Bing. If you connect Gmail, the app reads your daily report and any email you press Reply on; that email's text is sent to your own Claude account so you can write the reply together. No email is sent without your approval. To open the app on your phone while the computer is off, set it up in your own free Cloudflare account; the steps are in `app/cloud/SETUP.md` in the package.

Open source under the [MIT license](LICENSE): change it on your own computer and share your own version. Only Yapaycı writes to this repository; use **Fork** for your copy. These parts come with their own licenses: the Gabarito font ([SIL OFL](uygulama/public/gabarito-OFL.txt)), Lucide icons ([ISC](uygulama/public/LICENSE-Lucide.txt)) and Microsoft WebView2 ([license](uygulama/pencere/WebView2-LICENSE.txt)).
