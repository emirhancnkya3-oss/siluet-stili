# Kamp: "Ormanda mahsur kaldılar"

65 saniyelik dikey film: **9:16, 1080×1920, 24 kare/sn** (YouTube Shorts / Reels). Silüet stili: siyah çöp adamlar ve sıcak kenar ışığı, düz boyalı setler, alan derinliği, ince sinema bandı.

- **Atmosfer:** Karanlık ve gerilimli ama korku değil. Gece mavisi, sisli orman. Sıcak turuncu renk yalnızca kamp ateşinde, fenerlerde, araba farlarında ve brandada.
- **Karakterler:** Ahmet (turuncu kapüşonlu), eşi (bordo, bere), küçük çocuk (sarı, kısa boylu). Üçü de silüet, kenar ışıklı.
- **Mekânlar:** Üç set var:
  1. **Kamp alanı:** çadır, ateş, ağaç halkası, açıklık ve küçük bir kaya tepesi.
  2. **Orman yolu:** araba ve devrilmiş ağaçlar.
  3. **Bilgi kartı sahnesi:** koyu lacivert zemin, büyük numaralar ve telefon ekranları.

## Seslendirme

ElevenLabs'ten tek parça kayıt geldi (`voice/Kamp.mp3`, tek anlatıcı, 62,9 sn). `engine/audio/split_voice.py` kaydı işledi:
- Konuşma tanıma (faster-whisper medium, Türkçe) her kelimenin zamanını buldu.
- Tanınan kelimeler metinle eşleştirildi. Altyazıda yazım ve noktalama senin metninden geliyor.
- Kayıt, cümle aralarındaki en sessiz noktadan 25 satıra kesildi: `voice/satir/L01.wav … L25.wav`.
- Satırlar, kelime zamanları ve kesim noktaları `voice/satirlar.json` dosyasında.

Kayıt videoya **0,6 sn gecikmeyle** giriyor. İlk 0,6 sn sözsüz bir soğuk açılış: şimşek, sallanan çadır, gök gürültüsü. Satırlar kayıttaki yerinde duruyor, yani konuşmanın temposu hiç değişmiyor.

| # | Satır | Konuşma (video sn) |
|---|---|---|
| L01 | Ahmet, ailesiyle hafta sonu kampı için ormana geldi. | 0,66–4,03 |
| L02 | Gece bir fırtına koptu. | 4,44–5,78 |
| L03 | Sabah uyandıklarında, telefonların hiçbirinde şebeke yoktu. | 6,19–9,54 |
| L04 | Arabaya bindiler. | 10,00–10,92 |
| L05 | Ama orman yolu, devrilen ağaçlarla kapanmıştı. | 11,20–14,22 |
| L06 | Diğer yol da. | 14,61–15,33 |
| L07 | Ormanın ortasında mahsur kalmışlardı. | 15,74–17,90 |
| L08 | Çoğu insan burada aynı hatayı yapar: | 18,33–20,54 |
| L09 | panikleyip ormanın içine dalar. | 20,78–22,62 |
| L10 | Ahmet ise durdu. | 23,00–24,15 |
| L11 | Düşündü. | 24,60–25,20 |
| L12 | Ve kuralları hatırladı. | 25,49–26,86 |
| L13 | Bir: Ayrılmayın. | 27,30–28,54 |
| L14 | Herkes birlikte, kamp alanında kalır. | 28,77–31,00 |
| L15 | İki: Telefonları kapatın, şarjı koruyun. | 31,39–33,98 |
| L16 | Arada bir yüksek bir yere çıkıp sinyal arayın. | 34,20–36,38 |
| L17 | Bazen arama gitmez ama mesaj gider. | 36,62–39,01 |
| L18 | Üç: Suyu ve yiyeceği paylaştırın. | 39,38–41,66 |
| L19 | Dört: Görünür olun. | 42,04–43,40 |
| L20 | Açık alana parlak renkli bir şey serin. | 43,59–45,59 |
| L21 | Üç kez düdük çalmak, dünyanın her yerinde "yardım edin" demektir. | 46,02–49,94 |
| L22 | İkinci günün sabahı, uzaktan bir helikopter sesi geldi. | 50,55–53,65 |
| L23 | Onları bulduran şey ne şanstı ne de düdük. | 53,96–56,86 |
| L24 | Ahmet'in kampa gitmeden önce annesine attığı tek bir mesajdı: | 57,16–60,72 |
| L25 | Şu kamp alanındayız, pazar dönüyoruz. | 61,02–63,36 |

## Planlar (25 plan, yaklaşık 3,8 kesme / 10 sn)

| Saniye | Plan | Set | Ne oluyor |
|---|---|---|---|
| 0–0,7 | şimşek | kamp, gece | **Soğuk açılış, ilk kare hareketli.** Şimşek çakıyor: beyaz flaş, ağaç siluetleri bir an aydınlanıyor. Çadır rüzgârda sallanıyor, yağmur yağıyor, gök gürlüyor. Beyaz flaşla kesme |
| 0,7–4,3 | varış | kamp, alacakaranlık | Mor-turuncu akşam. Araba ağaçların arasında park etmiş. Ahmet sırtında çantayla geliyor, eşi çadırın kazığını çakıyor, çocuk ateşin başında. Ateş yanıyor, kıvılcımlar uçuyor. Yavaş itme |
| 4,3–6,1 | fırtına | kamp, gece | Gök gürültüsüyle kesme. Gece mavisi, yağmur çizgileri, şimşek iki kez çakıyor. Çadır sallanıyor, içinde fener ışığı. Ateş sönmüş, duman tütüyor |
| 6,1–8,0 | sabah | kamp, sisli sabah | Gri-mavi sis. Üçü çadırın önünde telefonlarına bakıyor. Ahmet telefonunu havaya kaldırıyor |
| 8,0–9,9 | şebeke yok | telefon yakın plan | Üç telefon yan yana. Ortadakinde büyük **"ŞEBEKE YOK"** yazısı ve üstü çizili sinyal çubukları. Yanlardakilerde de çarpı var. Kamera hafifçe itiyor |
| 9,9–11,1 | araba | orman yolu, sabah | Kapılar kapanıyor, farlar yanıyor, araba kalkıyor |
| 11,1–14,4 | yol 1 | orman yolu | Arabanın arkasından alçak plan. Farlar sisi yarıyor. Önde yolu kapatan iki devrilmiş ağaç ve kırık dallar. Araba duruyor, fren lambaları kırmızı |
| 14,4–15,6 | yol 2 | orman yolu, ikinci yol | Hızlı kesme, başka açı. Farların önünde ikinci yol da kapalı: devrilmiş tek dev gövde |
| 15,6–18,2 | mahsur | orman, yüksek plan | Kamera yükselip geri çekiliyor. Sisli ağaç denizinin ortasında küçük bir açıklık var: çadır, araba ve iki fener noktası |
| 18,2–20,6 | hata | derin orman, uyarı | Kısa uyarı sahnesi. Karanlık, sisli, derin orman. Tek bir silüet koşarak ağaçların arasına dalıyor |
| 20,6–22,8 | panik | aynı | Silüet derinlikte, sisin içinde kayboluyor. Üstüne büyük kırmızı bir **✕** damgası vuruluyor, sert bir vuruş sesi geliyor |
| 22,8–24,4 | durdu | kamp, gündüz sisi | Ahmet ateşin başında duruyor; eşi ve çocuğu arkasında. **Bant kapanıyor, görüntü soğuyor** ("Ahmet ise durdu") |
| 24,4–26,9 | düşündü | kamp, yakın | Ahmet'in yakın planı. Eli çenesinde, gözleri kısık. "Ve kuralları hatırladı" sözünde gözler açılıyor, yüzüne hafif bir ışık vuruyor. Bant açılıyor |
| 26,9–29,0 | kural 1 | kart | Büyük turuncu **1**, yanında el ele tutuşan üç figür ikonu. Altında "AYRILMAYIN" |
| 29,0–31,2 | birlikte | kamp | Üçü ateşin başında yan yana oturuyor, çocuk ortada. Ateş yeniden yanıyor |
| 31,2–34,0 | kural 2 | kart | Büyük **2**, yanında telefon ve tepe ikonu. "TELEFONLARI KAPATIN · ŞARJI KORUYUN". Telefon ikonu kararıyor, pil simgesi dolu kalıyor |
| 34,0–36,5 | tepe | kamp, kaya tepesi | Ahmet açıklığın kenarındaki kayaya çıkıp telefonu havaya kaldırıyor. Ekranda tek bir çubuk yanıp sönüyor |
| 36,5–39,2 | mesaj gider | telefon yakın plan | Telefon ekranı. Önce "Arama başarısız" ve kırmızı ✕, sonra mesaj balonu ve "Gönderildi ✓" |
| 39,2–42,0 | kural 3 | kart | Büyük **3**, yanında su şişesi ikonu. "SUYU VE YİYECEĞİ PAYLAŞTIRIN". Şişe üç eşit çizgiyle bölünüyor |
| 42,0–43,6 | kural 4 | kart | Büyük **4**, yanında turuncu branda ve düdük ikonu. "GÖRÜNÜR OLUN" |
| 43,6–46,0 | branda | kamp, açıklık, yüksek açı | Ahmet ile eşi parlak turuncu brandayı açıklığa seriyor; branda gri-yeşil zeminde parlıyor |
| 46,0–50,3 | düdük | kamp | Çocuk düdüğü üç kez çalıyor (46,3 / 47,3 / 48,3). Her çalışta ses halkaları yayılıyor, ekranda **📢 ×3** işareti beliriyor (megafon ikonu çizilerek yapılıyor) |
| 50,3–54,0 | helikopter | kamp, ikinci günün şafağı | Pembe-turuncu şafak, sis. Ağaçların üstünde helikopter silüeti beliriyor, arama ışığı ormanı tarıyor. Aile brandanın yanında el sallıyor |
| 54,0–57,0 | bulundu | kamp | Arama ışığı aileyi buluyor ve üstlerinde duruyor. Helikopter alçalıyor, rüzgârdan branda dalgalanıyor |
| 57,0–60,6 | mesaj | telefon, geriye dönüş | Sıcak renkli geriye dönüş: kamptan önce. Ahmet'in telefonunda "Anne" sohbeti açık, mesaj yazılıyor |
| 60,6–65,0 | final | telefon yakın plan | Gönderilmiş mesaj balonu: **"Şu kamp alanındayız, pazar dönüyoruz."** ✓✓. Kamera mesaja yaklaşıyor, sonra kararma |

## Sinema bandı (dikey kare)

Bant dikey karede de var. Üstte ve altta 62 px, yani 1080 genişlikte referansla aynı kalınlık. Görünen alan 1080×1796.

Bant bir yerde 128 piksele kapanıyor: **22,8–26,9** ("Ahmet ise durdu. Düşündü. Ve kuralları hatırladı."). Bu filmde "güç", Ahmet'in paniğe kapılmayıp düşünmesi. Bant kapalıyken görüntü soğuyor, kapanırken alçak bir ses kabarması duyuluyor. Toplam 4,1 sn, filmin %6'sı (referans: %0–22).

## Altyazı

- **Font:** Inter Black. Türkçe harflerin hepsi var (ğ, ş, ı, İ, ö, ü, ç) ve sistemde kurulu.
- **Boyut:** orta, 60 px (1080 genişlikte).
- **Yerleşim:** en fazla iki satır. Uzun cümle eşit parçalara bölünüyor, iki satır da dengeli kırılıyor; tek kelime yalnız kalmıyor.
- **Konum:** karenin %70'i hizasında (y = 1335). Shorts ve Reels'in alttaki başlık ve buton alanının üstünde, sağdaki butonlardan da uzak.
- **Okunurluk:** krem renk, ince koyu dış çizgi ve yumuşak gölge. Arkasında kutu yok.
- **Vurgu:** o an söylenen kelime sıcak turuncuya dönüyor (kelime zamanları `satirlar.json` içinde).
- **Bilgi kartları ve telefonlar:** kartın büyük numarası, ikonu ve telefon ekranı üst yarıda; altyazı onların altında, aynı yerde kalıyor.

## Ses

- **Müzik** (numpy ile sentez, örnek yok; ses yükselince müzik geri çekiliyor):

  | Saniye | Bölüm | Ne çalıyor |
  |---|---|---|
  | 0–18 | Gerilim | D minör, alçak drone, kalp atışı gibi bas nabız |
  | 18–23 | Panik | Disonant bir sting ve kırmızı ✕ vuruşu |
  | 23–27 | Düşünme | Müzik inceliyor, tek bir piyano notası |
  | 27–50 | Kurallar | Kararlı, hafif ritimli bir nabız ve kartlarda "tık" vurguları |
  | 50 sonrası | Umut | Helikopterle birlikte büyüyen pad, finalde F majöre çözülen umutlu piyano |

- **Efektler** (standart seviye, sesin altında):
  - Doğa: gök gürültüsü (açılış ve fırtına), yağmur ve rüzgâr, ateş çıtırtısı, sabah sisi ambiyansı.
  - Araba: kapı, motor, fren.
  - Telefon: ekran blip sesleri, "mesaj gönderildi" sesi.
  - Uyarı: kırmızı ✕ vuruşu.
  - Kurtarma: üç düdük ve uzaktan yaklaşan helikopter rotoru.
- **Ses düzeyi:** -15 LUFS, tepe -1,5 dBTP.

## Olgular (metindeki kuralların dayanağı)

| İddia | Dayanak |
|---|---|
| Ayrılmayın, kamp alanında kalın | Arama-kurtarma ekiplerinin standart tavsiyesi: kaybolan kişi ya da grup yerinde kalırsa bulunması kolaylaşır |
| Telefonu kapatıp şarjı koruyun, yüksek yerde sinyal arayın | Telefon sinyal ararken pili hızlı tüketir. Yükseklik kapsama alanını artırır |
| Arama gitmez ama mesaj gider | SMS çok az veri taşır ve zayıf sinyalde tekrar denenir. Sesli arama ise sürekli bağlantı ister |
| Parlak renk görünürlüğü artırır | Turuncu branda havadan kolay görülür |
| Üç düdük = yardım | Üçlü sinyal (üç düdük, üç ışık, üç ateş) yaygın kabul gören bir imdat işaretidir |
| Bulunmalarını sağlayan şey: gidilecek yeri ve dönüş gününü birine söylemek | Doğa güvenliğinin ilk kuralı. Arama, dönüş günü geçince bu bilgiyle başlar |

## Dosyalar

- `story.js`: setler, planlar, oyunculuk, altyazı, sinema bandı. `SIZE = [1080, 1920]` ile dikey kare.
- `paint.js`: gökyüzü, çam katmanları, sis, çadır, ateş, araba, kaya, branda, helikopter ve ışık hüzmeleri.
- `ui.js`: kural kartları (numara ve ikon) ile telefon ekranları.
- `ses.py`: müzik, efektler ve ambiyans. `engine/audio/mix.py` bu dosyayı çalıştırıyor.
- `voice/Kamp.mp3`: ElevenLabs'ten gelen ham kayıt.
- `voice/metin.txt`: seslendirilen metin.
- `voice/satir/`: kayıttan kesilen satırlar.
- `voice/satirlar.json`: satırlar ve kelime zamanları.
- `voice/ses.json`: `tek_parca: true` ayarı. Satırlar tek kazançla seviyeleniyor ve müzik yalnızca konuşulan yerlerde kısılıyor.

`engine/` klasöründen yeniden üretmek için:

```bash
python audio/split_voice.py ../stories/kamp ../stories/kamp/voice/Kamp.mp3 ../stories/kamp/voice/metin.txt   # yalnızca ses değişirse
node render.mjs kamp --stills=2,9,24,28,47,62 --scale=0.5
node render.mjs kamp --cues
python audio/mix.py ../stories/kamp
node render.mjs kamp --name=kamp_v1
```
