# Hedef Adaları kurulumu (Claude için talimat)

Bu dosyayı okuyan Claude: kullanıcı Hedef Adaları'nı bilgisayarına kurmak istiyor. Bu talimatı baştan sona uygula. Kullanıcıyla onun dilinde (Türkçe ya da İngilizce), kısa ve sade konuş; teknik terim kullanma, kullanmak zorundaysan bir cümleyle açıkla.

Bu dosya `uygulama/` klasöründe durur. Aşağıdaki bütün yollar **kök klasöre** (içinde `uygulama/`, `Mac/` ve "Claude ile kur" dosyalarının olduğu klasöre) göredir. Komutları kök klasörde çalıştır.

## Hedef Adaları nedir
Kişisel hedef uygulaması. Kullanıcının yıllık hedefleri birer ada olarak görünür; ilerledikçe adalar büyür. Her gün o günkü boş vaktine göre görevler önerir, haftalık düzen kurar, takvim ve günlük tutar, seçtiği konulardan haber toplar. Planlama işlerini kullanıcının kendi Claude Code'u yapar.

Uygulama yalnızca bu bilgisayarda çalışır (adres: `http://127.0.0.1:4180`). Veriler kök klasördeki `veri/` klasöründe durur. Planlama için hedefler, görev notları ve günlük yazıları kullanıcının Claude hesabına gönderilir. Kullanıcı isterse uygulamayı kendi Cloudflare hesabına da kurar; o zaman veriler oraya da eşitlenir (`uygulama/bulut/KURULUM.md`). Haberler Bing'in herkese açık haber akışından okunur. Kullanıcı isterse aynı Wi-Fi'deki telefonundan anahtarlı bir adresle açabilir; uygulama internete açılmaz.

Uygulama Türkçe ve İngilizce kullanılabilir; dili Ayarlar'dan değişir. Claude Code olmadan da çalışır: o zaman günlük planı kendisi hazırlar, Claude'lu sohbetler kapalı kalır.

## Kök klasörde ne var
- `Claude ile kur.exe`: Node.js ve Claude Code'u kurmayı teklif eder, sonra Claude'u bu klasörde "Hedef Adaları'nı kur" isteğiyle açar. Seni büyük ihtimalle bu dosya başlattı.
- `Claude olmadan kur.exe`: Claude'suz kurulum. Node.js'i kurmayı teklif eder, bir soru sorar, uygulamayı açar.
- `Hedef Adaları.exe`: uygulamayı kendi penceresinde açar. İlk açılışta masaüstüne ve Başlat menüsüne kısayolunu kendisi koyar.
- `BENIOKU.txt`: kullanıcı için kısa açıklama.
- `Mac/`: macOS için aynı üç dosyanın `.command` sürümleri.
- `uygulama/`: uygulamanın kendisi ve yardımcı betikler. Exe açılmazsa yedekleri burada: `Claude ile kur.cmd`, `Claude olmadan kur.cmd`, `Baslat.cmd`.

## Kurallar
- **Başlamadan önce planı anlat ve onay al.** Önce ne yapacağını 4-5 maddede söyle, kullanıcı "tamam" demeden hiçbir şey kurma.
- **Bir şey kurmadan önce sor.** Node.js ya da Claude Code eksikse ne kuracağını ve nereden kuracağını söyle, onay bekle.
- **Şifre isteme, şifre yazma.** Yönetici şifresi ya da giriş gerekiyorsa o adımı kullanıcı kendisi yapar; sen nereye tıklayacağını söylersin.
- **Bu klasörün dışında yalnız şunu yap, o da kullanıcı isterse:** açılışta başlatma kaydı (macOS'ta ayrıca masaüstü takma adı).
- **Bu klasördeki kodu değiştirme.** Yalnız `veri/` klasörüne yazarsın.
- **Bir adım başarısız olursa** ne olduğunu düz bir cümleyle söyle, tahmin yürütme; aşağıdaki "Sorun çıkarsa" bölümüne bak.

## 1. Bilgisayarı kontrol et
"Claude ile kur" dosyası seni açtıysa Node.js ve Claude Code zaten kurulu ve giriş yapılmış demektir; aşağıdakileri yalnız birer komutla doğrula ve 2. adıma geç.

1. İşletim sistemini öğren: Windows mu, macOS mu? Başka bir sistemse kullanıcıya bu sürümün yalnız Windows ve macOS'ta denendiğini söyle.
2. **Node.js:** `node --version` çalıştır. 20 ya da üstü olmalı.
   - Windows'ta yoksa: `winget install OpenJS.NodeJS.LTS` öner. winget yoksa kullanıcıyı https://nodejs.org adresine yönlendir (LTS sürümü, kurulumu kendisi yapar). Kurulumdan sonra yeni bir terminalde yeniden kontrol et.
   - macOS'ta yoksa: `brew --version` çalışıyorsa `brew install node` öner; Homebrew yoksa kullanıcıyı https://nodejs.org adresine yönlendir (LTS, macOS Installer). Kurulum yönetici şifresi isteyebilir; bunu kullanıcı girer.
3. **Claude Code komutu:** Uygulama planlama için bilgisayardaki `claude` komutunu kullanır. Şu yerlerden birinde olmalı:
   - Windows: `%USERPROFILE%\.local\bin\claude.exe`
   - macOS: `~/.local/bin/claude`, `~/.claude/local/claude`, `/opt/homebrew/bin/claude` ya da `/usr/local/bin/claude`
   Hiçbirinde yoksa `claude --version` ile PATH'te ara.
   - Hiç yoksa kullanıcıya şunu söyle: "Claude uygulamasının içindeki Claude Code bu uygulama için yetmiyor, Claude Code'un komut satırı sürümü de gerekiyor." En kolayı kök klasördeki `Claude ile kur` dosyasını çift tıklamasıdır; o kurar. Ya da onay alırsan resmi kurulumu sen çalıştır: Windows PowerShell'de `irm https://claude.ai/install.ps1 | iex`, macOS'ta `curl -fsSL https://claude.ai/install.sh | bash`.
   - Kurulumdan sonra kullanıcıdan bir terminal açıp `claude` yazmasını ve Claude hesabıyla bir kez giriş yapmasını iste. Bunu sen yapamazsın. Giriş bitince `/exit` yazıp çıkabilir.
   - Kullanıcı Claude Code kurmak istemezse zorlama: uygulama yapay zekasız da çalışır. Bunu bir cümleyle söyle ve kuruluma devam et.
   - `claude` yukarıdaki yerlerin dışındaysa tam yolunu `veri/ayar.json` dosyasına `{"claude": "<tam yol>"}` olarak yaz (dosya varsa diğer alanları koru).
4. Claude Code'un kullanım hakkı kullanıcının Claude planından düşer. Bunu kullanıcıya bir cümleyle söyle: uygulama günde en fazla 40 kez Claude'a sorar, bu sınır Ayarlar'dan değiştirilebilir.

## 2. Hedefleri birlikte belirle
Kullanıcıya bu yıl ulaşmak istediği hedefleri sor. 3-6 hedef idealdir. İki tür hedef var:
- **Hedef:** tarihi ve ara eşikleri olan iş (dil öğrenmek, sınav, maraton).
- **Alışkanlık:** bitişi olmayan, belli günlerde tekrarlanan iş (her gün 20 sayfa okumak, haftada üç gün yürüyüş). Seçilen günlerde Bugün sayfasına kendiliğinden gelir; adası ilk 66 günde büyür, seri sayılır.

Her **hedef** için şunları netleştir; kullanıcı bilmiyorsa sen öner, o onaylasın:
- **ad:** en fazla 24 karakter ("İspanyolca", "Maraton", "Kitaplar").
- **aciklama:** en fazla 60 karakter ("A1'den B1'e", "42 km'yi bitir").
- **tarih:** hedef tarih, YYYY-AA-GG. Bilmiyorsa bir yıl sonrası.
- **ada:** adanın görünüşü, şunlardan biri:
  `almanca` (Alman bayraklı ev: Almanca ya da başka bir dil, yurt dışına taşınma; bayrak Almanya'nınki, kullanıcıya söyle), `tez` (saat kuleli okul: okul, yazı, araştırma), `dovme` (kalpli küçük dükkân: sanat, çizim, el işi, kendi işini kurma), `portfolyo` (renkli bloklardan bina: tasarım, iş, kariyer), `ehliyet` (yol, araba, trafik ışığı: ehliyet, seyahat), `kitap` (kitap kulesi: okuma; okunan kitap sayısı kadar kitap çizer), `diger` (ağaçlı bahçe: spor, sağlık, para gibi diğer her şey).
- **esikler:** hedefi 2-5 ara aşamaya böl. Her eşiğin adı ve adım sayısı olsun. Bir adım = o hedefe ait tamamlanan bir görev. Adım sayısını şöyle hesapla: o eşiğe ayrılan hafta × haftada kaç gün çalışacağı. Her eşiğe 2-4 tane örnek görev yaz (emir kipinde, dakikasıyla: "20 kelime tekrar et", 15).
- **elle:** yalnız kitap gibi sayılan hedeflerde `true`. O zaman ilerleme görevle değil, kullanıcının elle girdiği sayıyla artar.

Her **alışkanlık** için: `ad`, `aciklama`, `ada` ve `gorev` (her seferinde ne yapacağı, kaç dakika ve hangi günler: 1 Pazartesi … 7 Pazar).

Kullanıcı isterse takip etmek istediği 1-5 haber konusunu da sor (bir konu, kişi ya da site: "fotoğrafçılık", "bbc.com/turkce").

Konuşma kısa kalsın: hedefleri bir listede özetle, kullanıcı onaylayınca dosyayı yaz.

## 3. Başlangıç dosyasını yaz
**Dil:** Uygulama İngilizce açılır. Kullanıcı Türkçe konuşuyorsa `veri/ayar.json` dosyasına `"dil": "tr"` yaz (dosya varsa diğer alanları koru). Hedef adlarını ve görevleri kullanıcının dilinde yaz.

`veri/baslangic.json` dosyasını UTF-8 olarak yaz (klasör yoksa oluştur). Biçim `uygulama/ornek-baslangic.json` dosyasındakiyle aynı:

```json
{
  "hedefler": [
    {
      "ad": "İspanyolca",
      "aciklama": "A1'den B1'e",
      "tarih": "2027-12-31",
      "ada": "almanca",
      "esikler": [
        { "ad": "A1'i bitir", "adim": 24, "gorevler": [ { "ad": "20 kelime tekrar et", "dakika": 15 }, { "ad": "Kitaptan bir konu çalış", "dakika": 30 } ] }
      ]
    },
    {
      "ad": "Kitap okuma",
      "aciklama": "Her gün biraz",
      "ada": "kitap",
      "tur": "aliskanlik",
      "gorev": { "ad": "20 sayfa kitap oku", "dakika": 20, "gunler": [1, 2, 3, 4, 5, 6, 7] }
    }
  ],
  "konular": ["fotoğrafçılık"]
}
```

Uygulama bu dosyayı yalnız **ilk açılışta** okur. `veri/veri.json` zaten varsa uygulama daha önce açılmış demektir; o zaman başlangıç dosyası okunmaz. Bu durumda `veri.json` dosyasını silme ya da değiştirme. Kullanıcıya hedeflerini uygulamanın içinden "Hedefler" ekranında ekleyebileceğini söyle.

## 4. macOS'a özel hazırlık
Yalnız macOS'ta, kök klasörde çalıştır:
```bash
chmod +x Mac/*.command uygulama/kur.sh uygulama/acilista-baslat.sh
xattr -dr com.apple.quarantine . 2>/dev/null || true
```
İnternetten indirilen dosyalar macOS'ta "açılamıyor" uyarısı verebilir; ikinci satır bunu önler.

## 5. Başlat ve dene
- Windows: `Start-Process -FilePath ".\Hedef Adaları.exe"` (PowerShell). Exe açılmazsa `cmd /c uygulama\Baslat.cmd`.
- macOS: `open "Mac/Hedef Adaları.command"`.

Sonra `http://127.0.0.1:4180/api/ben` adresinin `{"uygulama":"hedef-adalari"}` döndürdüğünü kontrol et (Windows'ta `curl.exe -s`, macOS'ta `curl -s`). Uygulama penceresi açılmalı. Kullanıcıya hedeflerinin adalar olarak görünüp görünmediğini sor.

Uygulama Windows'ta kendi penceresinde açılır (Windows'un WebView2 bileşeniyle; o yoksa varsayılan tarayıcıda). macOS'ta Chrome ya da Edge varsa adres çubuğu olmayan ayrı bir pencerede, yoksa varsayılan tarayıcıda açılır.

## 6. İsteğe bağlı: açılışta başlat
Kullanıcıya sor: "Bilgisayar açılınca uygulama arka planda kendiliğinden başlasın mı?"
- Evet derse Windows'ta `powershell -NoProfile -ExecutionPolicy Bypass -File uygulama\acilista-baslat.ps1`, macOS'ta `bash uygulama/acilista-baslat.sh` çalıştır. Kaldırmak için Windows'ta aynı komutun sonuna `-Kaldir`, macOS'ta `--kaldir` eklenir.

Windows'ta kısayol için bir şey yapma; uygulama ilk açılışta kendisi koyar. macOS'ta sor: "Masaüstüne bir kısayol koyayım mı?"
- Evet derse masaüstüne `Mac/Hedef Adaları.command` için bir takma ad (alias) oluştur: `osascript -e 'tell application "Finder" to make alias file to POSIX file "<tam yol>/Mac/Hedef Adaları.command" at desktop'`. Finder izin isterse kullanıcıya izin vermesini söyle.

macOS'ta ipucu olarak söyle: Chrome'da adres çubuğundaki "uygulama olarak yükle" düğmesiyle uygulama Dock'a kendi simgesiyle eklenebilir.

## 7. Kullanıcıya kısa tanıtım
En fazla 8 kısa madde:
- **Bugün:** ana sayfa adalarındır; günün kısa listesi sağdaki Bugün kartındadır. Adaların üstündeki **Ekle** düğmesi (ya da adaların orada sağ tık) menüyü açar. **Bugünü planla** ile boş vaktini seç; görevler doğrudan adalarına gelir (Claude varsa o seçer). **Görev ekle** ile hedefsiz iş de yazılır. Yuvarlağa basınca görev biter, göreve basınca adası açılır. Adalar alanı kenarından (telefonda altından) sürüklenerek büyür ya da küçülür, çift tıklayınca ilk boyuna döner. Geniş ekranda **Adaları üste al** / **Adaları yana al** düğmesi (kartların altında ya da sağ tık menüsünde) düzeni değiştirir.
- **Hedefler:** adaların üstündeki Hedefler düğmesiyle açılır; her hedefin eşikleri ve haftalık düzeni. "Bana haftalık bir düzen kur" diyerek Claude'la plan yapabilirsin. Yeni hedef eklerken **Alışkanlık** da seçilebilir. Ekle menüsündeki **Yeni ada ekle** de aynı pencereyi açar.
- **Ada paneli:** adaya basınca açılır; üstte hedefin sıradaki eşiği, altında sekmeler: Görevler (bugünün işlerini ekle, değiştir, bitir; **Başlat** zamanlayıcıyı açar; hazır görevler ve "Neler yaptın" altta kapalı durur), Notlar, Program ve Claude (Claude varsa; Claude'un hatırladıkları da burada).
- **Notlar:** bütün hedeflerin notları tek yerde; aranır, hedefe göre süzülür, hedefsiz not da yazılır. Notlar klasöründeki dosyalara da yazılır (hedefsizler `Genel notlar.md`). Günlük bu bölümün ikinci sekmesidir.
- **Çalışma programı:** ada panelinin Program sekmesinde. Kullanıcı ne çalışmak istediğini yazar ("Üç ayda Almanca A1, günde 30 dakika"; Claude varsa programı kendisi kurar) ya da elindeki programı yapıştırır, çalışacağı günleri seçer; uygulama programı günlere böler ve her çalışma gününde sırası gelen kısmı Bugün'e koyar. Atlanan gün olursa kaldığı yerden devam eder. "Bugün bir gün daha", "Tekrar günü ekle", "Ara ver" düğmeleri var; Claude varsa "3. ünite zor geldi, yavaşlayalım" gibi bir istekle kalan programı yeniden düzenler, beğenmezse geri alınır. Programı başlangıç dosyasına sen yazma.
- **Özet:** bu haftanın ve geçen haftanın görev ve dakikaları, seri, 17 haftalık çalışma haritası ve paylaşılabilir bir kart (PNG). Claude varsa geçen haftaya kısa bir yorum yapar.
- **Ayarlar:** sağ üstteki dişli; dil, bildirimler, saatler, telefon, yedek ve sürüm burada. Değişiklik hemen kaydedilir. Yeni sürüm varsa dişlinin yanında yeşil düğme çıkar. **Posta**, Haberler'in ikinci sekmesidir.
- **Takvim**, **Günlük**, **Haberler:** ana sayfanın sağında haftalık takvim ve öne çıkan haberler durur. Bu hızlı erişim kartları başlığından tutulup sağa, sola, yukarı, aşağı sürüklenir ve bırakıldığı yerde kalır; başlığına basınca küçülür. **Hızlı erişimi düzenle** ile kartın her yerinden tutulur (telefonda basılı tutarak), boş sütunlara da bırakılır; kart gizlenir ve eklenir, adalar yana ya da üste alınır; Son notlar kartında not yazılır, silinir ve bütün notlar açılır; nota basınca not pencerede açılır, metni ve adası orada değişir. Bugünün görevleri tutup sürüklenerek sıralanır; biten günlük ada sağ tıkla kaldırılır. Randevular ve sabit işler; gün sonu notları (Claude ertesi gün küçük öneriler yapabilir, sormadan uygulamaz); seçilen konuların haberleri, günde bir kez.
- **Bildirimler:** sabah planı ve akşam kalan görevler ya da seri hatırlatması. Saatleri Ayarlar'da.
- **Telefondan aç:** Ayarlar'da açılır; aynı Wi-Fi'deki telefondan anahtarlı adresle girilir. Windows güvenlik duvarı izin sorarsa "Özel ağlar" için izin verilmeli.
- **Bulut:** bilgisayar kapalıyken de telefondan açmak isteyen, uygulamayı kendi Cloudflare hesabına kurar. Kullanıcı isterse `uygulama/bulut/KURULUM.md` dosyasını oku ve oradaki adımları uygula. Cloudflare girişini ve anahtarı yapıştırmayı kullanıcı kendisi yapar; anahtarı sohbete yazdırma.
- **Alışveriş listesi:** ana sayfadaki kart. Virgülle birden çok şey yazılır, alınana basınca listeden çıkar. İstemeyen "Hızlı erişimi düzenle" ile kaldırır.
- **Yedek:** Ayarlar'da tek dosyalık yedek indirilir ve geri yüklenir. Geri yüklemeden önce şu anki veriler `veri/yedek/` içine kopyalanır.

Hedeflerin durumu `Notlar/` klasöründe her hedef için okunur bir dosya olarak da tutulur. Günlük yedekler `veri/yedek/` içindedir.

## Sorun çıkarsa
- **"Claude Code bulunamadı":** 1. adımın 3. maddesine dön; gerekiyorsa tam yolu `veri/ayar.json` dosyasına yaz.
- **"Claude cevap veremedi":** kullanıcı terminalde `claude` yazıp giriş yaptı mı, kullanım hakkı dolmuş mu? Terminalde `claude -p "merhaba"` çalışıyorsa uygulama da çalışır.
- **Windows exe'yi açmıyor, "bilgisayarınız korundu" diyor:** dosyalar imzasız olduğu için SmartScreen uyarır. Kullanıcı *Ek bilgi* > *Yine de çalıştır* diyebilir ya da `uygulama/` içindeki aynı adlı `.cmd` dosyasını kullanabilir.
- **"4180 numaralı kapı başka bir programda":** başka bir program o kapıyı kullanıyor. Uygulamayı `"Hedef Adaları.exe" --port=4181` (macOS'ta `uygulama` klasöründe `node server.js --ac --port=4181`) ile başlat ve kullanıcıya adresi söyle. Kalıcı olsun istenirse masaüstü kısayolunun hedefine ` --port=4181` ekle.
- **Pencere açılmadı ama sunucu çalışıyor:** tarayıcıda `http://127.0.0.1:4180` adresini aç.
- **Telefondan açılmıyor:** telefon aynı Wi-Fi'de mi, bilgisayar uyku modunda mı, güvenlik duvarı izni verildi mi? Ayarlar'daki adres değiştiyse yenisini kullan.
- **macOS "açılamıyor, geliştirici doğrulanamadı" diyor:** 4. adımı yap; olmazsa kullanıcıya dosyaya sağ tıklayıp "Aç" demesini söyle.

## Güncelleme
Windows'ta kullanıcı Ayarlar > Uygulama > Güncellemeleri denetle'ye, sonra Kur'a basar (yeni sürüm varsa dişlinin yanındaki yeşil düğme de aynı yere götürür); verilere dokunulmaz. Mac'te yeni zip'i sürüm sayfasından indirir ve yalnız `uygulama` klasörünü yenisiyle değiştirir, `veri` klasörü kalır. Üzerine yazılan dosyaların yedeği `veri/yedek-guncelleme-<tarih>/` içine alınır.

## Kaldırma
Uygulamayı Ayarlar'dan kapat, açılışta başlatma kaydını kaldır (6. adımdaki komutun kaldırma hali), masaüstü kısayolunu kullanıcı silebilir, sonra bu klasörü kullanıcı kendisi silebilir. Klasör silinirse veriler de gider; isterse önce Ayarlar > Yedek ile yedek alsın. Silme işlemini sen yapma.
