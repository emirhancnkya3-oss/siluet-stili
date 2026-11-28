# Uykuyla Savaş: "Eğer hiç uyumadan saatlerce bilgisayar oynarsan başına neler gelir?"

58 saniye, **9:16 dikey (1080×1920)**, 24 kare/sn. YouTube Shorts / Reels için, silüet "What If" stilinde. Metin kullanıcının verdiği metin: sözcükleri, anlamı ve sırası değişmedi, yalnızca satırlara bölündü. Bitmiş video: `ornek/uykuyla-savas.mp4`.

## Hook formülüne nasıl oturuyor

Metin saat saat ilerleyen bir hikâye. Sıra korunduğu için formülün dört adımı metnin kendi akışına yerleştirildi (bkz. `analiz/script.md`):

| Adım | Bu hikâyede | Saniye |
|---|---|---|
| 4. Başlık sorusu | İlk cümle zaten başlık sorusu. "neler gelir?" sözünde başlık kartı ("50 SAAT UYKUSUZ / UYKUYLA SAVAŞ") ve "boom" geliyor | 0–5,8 |
| 1. Güç iş başında | "Güç" burada uykuya karşı savaş: kahve, enerji içeceği, soğuk su, tokat | 5,8–30,5 |
| 2. Tanık | Sözsüz iki tanık: lavabodaki aynada yansıması ve 50. saatte köşedeki gölge (aslında kapı askısındaki mont) | 27–44 |
| 3. Sayı | Sağ üstte büyük saat sayacı (0 → 8 → 20 → 30 → 40 → 50), altında fincan ve kutu sayacı. Masadaki ve yerdeki fincanlar ve kutular da çoğalıyor | her bölüm |
| Son | Ders cümlesi: "Uykuyla savaşırsın, ama o her zaman kazanır." | 53,4–56,5 |

**Konuşan karakter:** oyuncu iki kez konuşuyor ("Bir maç daha.", "Uyumak yok!").

## Ses (ElevenLabs)

- **Ham kayıtlar:** `voice/ham/` içinde üç dosya var.
  - `Anlatici.mp3`: anlatıcının 24 satırı tek parça.
  - `Oyuncu1.mp3` ve `Oyuncu2.mp3`: oyuncunun iki satırı.
- **Kesme:** `voice/kes.py` anlatıcı kaydını sessizliklerden 26 parçaya böldü (ffmpeg silencedetect, -40 dB, ≥0,25 sn).
  - Bu, 24 satır ve iki satır-içi duraklama demek: "Uyku kaçtı… | şimdilik." ve "Uykuyla savaşırsın, | ama o her zaman kazanır."
  - Bölünme bir konuşma tanıma dökümüyle (faster-whisper) doğrulandı.
  - Oyuncu dosyalarının sonundaki sessiz nefes kesildi.
- **Zamanlama:** satırlar, planların ihtiyacı olan boşluklarla filme yerleştirildi: başlık kartı, yudum, kutu, fincanın kırılması, yığılma. Çıktılar `voice/satir/L01.wav … L26.wav` ve `voice/satirlar.json`. Bu dosyada her satırın başlangıcı, süresi ve **kelime zamanları** var; kelime zamanları altyazıları sürüyor.
- **Satır sınırında küçük fark:** anlatıcı "uzanıyor ve… fincan" diye okumuş; duraklama "ve"den sonra geliyor. Bu yüzden "ve" L22'nin sesine ve altyazısına ait.
- **Yeniden üretmek için:** `python voice/kes.py` (hikâye klasöründen). Ardından `engine/` klasöründen `node render.mjs uykuyla-savas --cues=1` ve `python audio/mix.py ../stories/uykuyla-savas`.

## Metin ve zamanlar (99 kelime)

| # | Kim | Satır | Başlangıç |
|---|---|---|---|
| L01 | anlatıcı | Eğer hiç uyumadan saatlerce bilgisayar oynarsan başına neler gelir? | 0,30 |
| L02 | anlatıcı | Gece yarısı. | 5,80 |
| L03 | oyuncu | "Bir maç daha." | 6,90 |
| L04 | anlatıcı | Enerjisi tavan. | 8,43 |
| L05 | anlatıcı | Göz kapakları ağırlaşıyor. | 9,99 |
| L06 | anlatıcı | Hemen bir fincan kahve. | 11,73 |
| L07 | anlatıcı | Uyku kaçtı… şimdilik. | 14,15 |
| L08 | anlatıcı | Esniyor, kafası düşüyor. | 16,33 |
| L09 | anlatıcı | Bu sefer enerji içeceği. | 18,50 |
| L10 | anlatıcı | Kalbi hızlanıyor ama oynamaya devam. | 20,53 |
| L11 | anlatıcı | Ekran bulanıklaşıyor. | 23,17 |
| L12 | anlatıcı | Lavaboya koşup yüzüne soğuk su çarpıyor. | 24,80 |
| L13 | anlatıcı | Kendine tokat atıyor. | 27,43 |
| L14 | oyuncu | "Uyumak yok!" | 29,05 |
| L15 | anlatıcı | Mouse elinde, gözleri açık… | 30,69 |
| L16 | anlatıcı | ama beyni saniyelerce uyuyor. | 32,89 |
| L17 | anlatıcı | Mikro uyku. | 35,28 |
| L18 | anlatıcı | Farkında bile değil. | 36,62 |
| L19 | anlatıcı | Elleri titriyor, başı zonkluyor. | 38,09 |
| L20 | anlatıcı | Odanın köşesinde bir gölge kıpırdıyor. | 40,52 |
| L21 | anlatıcı | Ama orada kimse yok. | 43,05 |
| L22 | anlatıcı | Son bir kahveye uzanıyor… ve | 44,53 |
| L23 | anlatıcı | fincan elinden düşüyor. | 46,30 |
| L24 | anlatıcı | Ekran kararıyor. | 48,91 |
| L25 | anlatıcı | Vücudu, onun vermediği kararı verdi. | 50,52 |
| L26 | anlatıcı | Uykuyla savaşırsın, ama o her zaman kazanır. | 53,37 |

**Tempo:** 99 kelime 58 saniyede, saniyede 1,7 kelime. Konuşma yaklaşık 44 saniye sürüyor, 14 saniye sözsüz (%24).

## Dikey kadraj

- **Bant:** sinema bandı dikeyde de üstte ve altta. Kısa kenara göre sayıldığı için 16:9'daki ile aynı piksel: açıkken 62, dar hâlde 128 piksel.
- **Kompozisyon:** dikey kadrajda oyuncu ile monitör yan yana sığmıyor. Kurulum şöyle:
  - Planlar çoğunlukla yakın: yüz, eller, fincan, kutu.
  - Geniş planlarda oyuncu kadrajın solunda, monitör sağında duruyor. Üstte duvar, saat ve poster var; altta masa ve yerdeki kutular.
- **Sayaç (sağ üst):** büyük turuncu saat sayısı, altında "SAAT UYANIK", fincan ve kutu sayısı. Shorts arayüzünün sağ alttaki düğmelerinden ve alttaki başlığından uzakta.
- **Altyazı:** ortada, yüksekliğin yaklaşık %72'sinde. Kelime kelime ilerliyor, söylenen kelime turuncu yanıyor. Oyuncunun sözleri tırnak içinde ve kremsi.
- **Başlık kartı:** ekranın üst yarısında, altyazıyla çakışmıyor.
- **Font:** Inter Display Black ve Inter (sistemde kurulu, Türkçe harfleri var).

## Set ve ışık

- **Oda:**
  - Karanlık. Tek ışık monitör: oyun ekranı turuncu-kehribar, duvarda, masada ve yerde sıcak ışık havuzları var, ateş ettikçe titriyor.
  - Masanın altında turuncu LED şerit.
  - Perdeler kapalı. Aradaki ince ışık şeridinin rengi günün saatine göre değişiyor: gece mavi, gündüz krem, şafak turuncu.
  - Duvar saati gerçek saati gösteriyor: 00:00, 08:00, 20:00, 06:00, 16:00, 02:00.
- **Banyo (30. saat):** soğuk mavi fayanslar, lavabo, ayna (yansıması camın arkasında), tavanda tek soğuk ampul.
- **Biriken şeyler:**

  | Saat | Boş fincan | Kutu |
  |---|---|---|
  | 0 | 0 | 0 |
  | 8 | 1 | 0 |
  | 20 | 3 | 1 |
  | 30 | 4 | 3 |
  | 40 | 6 | 4 |
  | 50 | 8 | 6 |

- **Ekran kararınca:** monitör ışığı bir CRT çizgisine katlanıp sönüyor. Odada yalnızca perdenin arasındaki ay ışığı ve monitörün bekleme ışığı kalıyor; karakterin kenar ışığı soğuk maviye dönüyor.

## Sinema bandı

| Saniye | Nerede | Neden |
|---|---|---|
| 32,85–36,25 | mikro uyku planı (kesmeyle) | Gözler açık ve donuk, oyunda "ELENDİN", müzik boğuklaşıyor. İrkilince bant açılıyor |
| 41,35–42,95 | köşe planının içinde, "gölge" sözünde | Duvardaki gölge kıpırdıyor. Montun göründüğü kesmede bant açılıyor |
| 46,2–48,55 | fincan düşüyor (kesmeyle) | Ağır çekim: fincan elden kayıyor ve 48,15'te yerde kırılıyor |

Toplam 7,4 saniye, sürenin %13'ü (referans hook'larında %0–22).

## Planlar (27 plan)

| Saniye | Plan | Ne oluyor |
|---|---|---|
| 0–3,3 | açılış | Karanlık oda, monitör ve oyuncu. Kamera yavaşça itiyor. Sayaç 0 |
| 3,3–5,75 | başlık | Duvar ve monitörün ışığı üstüne başlık kartı, 4,72'de "boom" |
| 5,75–6,8 | saat | Duvar saati 00:00 |
| 6,8–8,3 | yüz | Kulaklıklı oyuncu: "Bir maç daha." |
| 8,3–9,8 | eller | Klavye ve mouse, ekranda patlamalar |
| 9,8–11,55 | gözler | Sayaç 8. Göz kapakları ağırlaşıyor |
| 11,55–14,05 | kahve | Fincanı alıyor. Yudum: kenar dudakta, gözler kapalı |
| 14,05–16,05 | masa | Fincan masaya; gözler açılıyor, "şimdilik"te yeniden düşüyor |
| 16,05–18,35 | esneme | Sayaç 20. Esniyor, kafası düşüyor ve irkiliyor |
| 18,35–20,75 | kutu | Kutuyu alıyor, açıyor (köpük), bir dikişte içiyor |
| 20,75–22,95 | kalp | Göğsünde nabızla atan sıcak bir ışık, kalp atışı sesi; oynamaya devam |
| 22,95–24,75 | bulanık | Sayaç 30. Monitör: bulanık, çift görüntü |
| 24,75–26,15 | banyo | Lavaboya koşuyor, su akıyor |
| 26,15–27,25 | su | Yüzüne su çarpıyor, damlalar sıçrıyor |
| 27,25–28,85 | ayna | Aynada yansıması. Kendine tokat atıyor (kamera sarsıntısı) |
| 28,85–30,5 | ayna yakın | Yumruklar havada: "Uyumak yok!" |
| 30,5–32,85 | mouse | Sayaç 40. Mouse elinde, gözler açık |
| 32,85–36,25 | mikro uyku | Bant kapalı, donuk bakış, oyunda "ELENDİN". İrkilme |
| 36,35–37,9 | irkilme | Hiçbir şey olmamış gibi oynamaya devam |
| 37,9–40,4 | titreme | Sayaç 50. Eller titriyor, başında zonklama halkaları |
| 40,4–42,95 | köşe | Omzunun üstünden karanlık köşe. Bant kapanıyor, gölge kıpırdıyor |
| 42,95–44,3 | mont | Kesme, bant açılıyor: kapıdaki askıda sadece bir mont |
| 44,3–46,2 | uzanış | Titreyen eli son fincana uzanıyor ve kaldırıyor |
| 46,2–48,6 | düşüş | Bant kapalı, ağır çekim: fincan düşüyor, kırılıyor; kahve birikintisi |
| 48,6–50,35 | ekran | Ekran sönüyor; oda karanlık |
| 50,35–53,1 | yığılma | Ay ışığında sandalyeden yavaşça kayıp yere uzanıyor |
| 53,1–58 | son | Yerde uyuyor, nefes alıp veriyor, başının üstünde "z". Kamera çekiliyor, kararma |

Final dramatik ama korkunç değil: kan yok, yaralanma yok. Gölge bir yanılsama olarak çözülüyor. Son karede karakterin yalnızca uyuduğu açık.

**Kesme sıklığı:** 58 saniyede 26 kesme, 10 saniyede 4,5 (referansta 2,4–4,8).

## Müzik ve efektler (`muzik.py`)

- **Müzik:** la minör, 92 bpm.
  - **Giriş:** müzik kutusu, başlıkta "boom".
  - **0. saat:** hızlı arpej.
  - **8. saat:** aynı ezgi, yavaş.
  - **20. saat:** kalp atışlı bas.
  - **30. saat:** soğuk, huzursuz pad.
  - **40. saat:** drone; mikro uykuda müzik boğuklaşıyor.
  - **50. saat:** seyrek ve gergin; gölgede alçak bir küme, fincana doğru yükselen ses. Ekran kararınca müzik kesiliyor.
  - **Final:** sıcak akorlar üstünde yumuşak piyano.
- **Efektler:** tuşlar, oyun sesleri, sayaç (tik ve glitch), fincan, yudum, kutu açılışı ve köpük, yutkunma, kalp, adımlar, musluk, su, tokat, irkilme, zonklama, gölge, kırılma, ekranın kapanması, yığılma, nefes.
- **Bant kapanınca:** alçak bir kabarma.
- **Ses düzeyi:** -15 LUFS, tepe -1,5 dBFS.

## Olgular

| İddia | Dayanak | Not |
|---|---|---|
| Mikro uyku: gözler açıkken bile beyin saniyelerce "uyuyabilir" | Uyku yoksunluğu araştırmalarında tanımlı; kişi çoğu zaman fark etmiyor | Metinde "saniyelerce" denildi |
| Kafein ve enerji içeceği kalp atışını hızlandırabilir | Bilinen yan etki | Abartılmadı |
| Uzun uykusuzlukta algı bozuklukları ve görsel yanılsamalar | Uyku yoksunluğu çalışmalarında bildiriliyor | Gölge yanılsama olarak gösteriliyor, kesin saat iddiası yok |
| Vücut sonunda uykuyu zorla alır | Uyku baskısı birikiyor, mikro uykular sıklaşıyor | Final: bayılma değil, uykuya yenilme |

Bunlar yayından önce kaynaklarıyla doğrulanmalı. Video uykusuzluğu özendirmiyor; sonundaki ders tersini söylüyor.
