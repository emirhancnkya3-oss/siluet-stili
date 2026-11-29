# Brandon: "Bir film setinde, kurusıkı olması gereken bir silah…"

55,6 saniye, **9:16 dikey (1080×1920)**, 24 kare/sn. YouTube Shorts / Reels için, silüet stilinde. Gerçek bir olay: Brandon Lee'nin 1993'te bir film setinde, namluda sıkışmış bir parça yüzünden hayatını kaybetmesi.

## Ton ve sınırlar

- Ton saygılı ve ağır. Alay ve abartı yok. Kan yok, vurulma anı yok, silahın birine doğrultulduğu bir görüntü yok.
- Brandon Lee ve Bruce Lee birebir çizilmiyor. Sade, temsilî silüetler var, yanlarında isim etiketleri ("Brandon Lee · temsilî", "Bruce Lee").
- Filmin karakterine benzer kostüm ya da makyaj yok. Film adı ve logosu hiçbir yerde geçmiyor; Bruce Lee'nin filminin adı da geçmiyor.
- Tetik anı: yalnızca beyaz bir flaş ("fırlatıyor" sözünde) ve ani kararma. Karakter gösterilmiyor, silah sesi yok.
- Namlu kısmı sade bir şema: bir namlu kesiti ve içinde sıkışmış küçük parça.

## Ses (ElevenLabs, tek anlatıcı)

- **Ham kayıt:** `voice/ham/Brandon.mp3`, 49,7 saniye, metnin tamamı tek parça. Kök klasörden buraya taşındı; kökteki diğer mp3'lere (`Sili-Anlatici.mp3`, `Sili-Kahraman.mp3`) dokunulmadı.
- **Kesme:** SKILL.md'deki ElevenLabs akışı uygulandı.
  - Kayıt sessizliklerden (≥0,25 sn, -40 dB) 17 parçaya bölündü.
  - Kelime zamanları konuşma tanımayla çıkarıldı (faster-whisper, `voice/whisper.json`); anlatıcı metni bire bir okumuş.
  - Eşleştirmede birkaç düzeltme yapıldı: konuşma tanımanın ikiye böldüğü "kurusıkı" ve "Sahnede" birleştirildi; "1993" ve "28" okunan kelimelerine dağıtıldı.
  - Anlatıcı "Tetik çekiliyor… ve" dedikten sonra duraklıyor. Bu yüzden "ve" L12'nin sesine ve altyazısına ait.
- **Çıktılar:** `voice/satir/L01–L17.wav` ve `voice/satirlar.json` (her satırın başlangıcı, süresi ve kelime zamanları).
- **Zaman çizgisi:** satırlar ağır bir tempoyla yerleştirildi. Flaş ve kararma için "fırlatıyor" ile "Brandon kurtarılamıyor" arasına 1,2 saniyelik sessizlik kondu; sonda 3,2 saniyelik sessiz bir kuyruk var. Konuşma 49,7 saniye, film 55,6 saniye.
- **Yeniden üretmek için:** `python voice/kes.py` (hikâye klasöründen).

## Metin ve zamanlar

| # | Satır | Başlangıç |
|---|---|---|
| L01 | Bir film setinde, kurusıkı olması gereken bir silah… | 0,45 |
| L02 | gerçek bir mermi gibi ateş etti. | 4,10 |
| L03 | Yıl bin dokuz yüz doksan üç. | 6,67 |
| L04 | Amerika, Kuzey Karolina. | 8,62 |
| L05 | Yirmi sekiz yaşındaki Brandon Lee, kariyerinin en büyük filmini çekiyor. | 10,54 |
| L06 | Babası, efsane dövüş ustası Bruce Lee. | 14,98 |
| L07 | Filmin neredeyse tamamı çekilmiş. Birkaç hafta sonra da evlenecek. | 17,90 |
| L08 | Sahnede bir oyuncu ona silah doğrultuyor. | 22,01 |
| L09 | İçinde sadece kurusıkı fişek var. | 24,75 |
| L10 | Ama kimsenin bilmediği bir şey var. | 27,14 |
| L11 | Önceki bir çekimden, sahte bir merminin ucu namluda sıkışıp kalmış. | 29,41 |
| L12 | Tetik çekiliyor… ve | 34,04 |
| L13 | fişek, o parçayı gerçek bir mermi gibi fırlatıyor. | 35,33 |
| L14 | Brandon kurtarılamıyor. | 39,79 |
| L15 | Film onsuz tamamlanıyor ve ölümünden sonra vizyona giriyor. | 41,69 |
| L16 | Tıpkı yirmi yıl önce babasının en ünlü filmi gibi. | 45,57 |
| L17 | Bugün baba ve oğul, Seattle'da yan yana yatıyor. | 49,30 |

**Tempo:** 113 kelime 55,6 saniyede, saniyede 2 kelime.

## Mekânlar (3 set)

1. **Film seti (gece):**
   - Karanlık bir stüdyo: projektörler ve sehpaları, bir sinema kamerası (kırmızı kayıt ışığı), kablolar, bez sandalyeler, havada hafif sis.
   - Işık sıcak (projektörler), set soğuk mavi-mor.
2. **Bilgi kartı ve şemalar:** koyu lacivert zemin üzerinde değişen sade çizimler:
   - harita ve yer/yıl kartı,
   - baba-oğul silüeti,
   - takvim,
   - kurusıkı fişek şeması,
   - namlu kesiti,
   - sinema perdesi,
   - iki tarih.
3. **Mezarlık (Seattle):** gri ve yağmurlu, çam ağaçları, yan yana iki sade mezar taşı (isimsiz).

## Planlar (16 plan)

| Saniye | Set | Plan | Ne oluyor |
|---|---|---|---|
| 0–3,85 | set | set | İlk karede hareket: klaket ışıkta "tak" diye kapanıyor. Gece stüdyosu, sis, projektör ışığı; kamera yavaşça ilerliyor |
| 3,85–6,3 | set | ışık | Sinema kamerasına ve projektöre yakın plan; kırmızı kayıt ışığı. Gerilimli bir duraklama |
| 6,3–10,3 | kart | yıl | ABD haritası silüeti, Kuzey Karolina'da parlayan bir nokta. "KUZEY KAROLİNA · 1993" |
| 10,3–14,65 | set | Brandon | Projektör ışığında duran temsilî bir oyuncu silüeti (sade kıyafet), etrafında ekip. Etiket: "Brandon Lee · temsilî" |
| 14,65–17,7 | kart | baba | Sıcak arka ışıkta baba-oğul silüeti: diz çökmüş bir baba ve yanında küçük bir çocuk. Etiketler: "Bruce Lee" ve "Brandon" |
| 17,7–19,9 | set | çekim planı | Sette bir çekim panosu: günlerin neredeyse hepsinin üstü çizilmiş, birkaç gün kalmış |
| 19,9–21,65 | kart | takvim | Takvimde bir gün kalp işaretiyle daire içine alınmış: "DÜĞÜN" |
| 21,65–24,5 | set | monitör | Kamera monitöründe uzaktan, küçük iki oyuncu silüeti (sahne çekiliyor). Silah gösterilmiyor; uzak ve sade |
| 24,5–26,9 | kart | fişek | Şema: ucu kapalı bir kurusıkı fişek, etiket "KURUSIKI: MERMİSİZ" |
| 26,9–29,1 | kart | bilinmeyen | Şema karanlıkta bekliyor; namlu çizgisi beliriyor |
| 29,1–37,85 | kart | namlu | Bant kapanıyor. Namlu kesiti; içinde sıkışmış küçük parça turuncu bir halkayla vurgulanıyor, etiket "SIKIŞMIŞ PARÇA". "Tetik çekiliyor"da şema yavaşça yaklaşıyor |
| 37,85–39,6 | — | kararma | "fırlatıyor" sözünde (37,85) tek bir beyaz flaş ve ani kararma. Ekran karanlık; yalnızca altyazı |
| 39,6–43,4 | set | boş sandalye | Tek bir ışığın altında setteki boş bez sandalye. Kamera yavaşça yaklaşıyor |
| 43,4–45,4 | kart | perde | Boş bir sinema salonu, perdede "1994" parlıyor |
| 45,4–48,9 | kart | yirmi yıl | Yan yana iki film makarası ikonu: "1973" ve "1994", aralarında "20 YIL" |
| 48,9–55,6 | mezarlık | Seattle | Yağmurlu, sakin bir mezarlık; yan yana iki mezar taşı. Kamera yavaşça geri çekiliyor, kararma |

**Kesme sıklığı:** 56 saniyede 15 kesme, 10 saniyede 2,7. Konu ağır olduğu için referans aralığının (2,4–4,8) alt ucunda.

## Sinema bandı

| Saniye | Nerede | Neden |
|---|---|---|
| 29,1–37,85 | namlu şeması (kesmeyle) | "Kimsenin bilmediği şey" ortaya çıkıyor; flaşa kadar kapalı kalıyor |

Toplam 8,75 saniye, sürenin %16'sı (referansta %0–22).

## Ekran yazıları

- **Altyazı:** orta boy (56 px), ekranın yaklaşık %73 yüksekliğinde, kelime kelime; söylenen kelime turuncu yanıyor.
- **Etiketler:**
  - Kartlar: "KUZEY KAROLİNA · 1993", "DÜĞÜN", "KURUSIKI: MERMİSİZ", "SIKIŞMIŞ PARÇA", "1994", "1973 · 1994 · 20 YIL".
  - İsim etiketleri: "Brandon Lee · temsilî", "Bruce Lee", "Brandon".
- **Font:** Inter Display ve Inter (sistemde kurulu, Türkçe harfleri var).

## Müzik ve efektler

- **Müzik:** re minör, ağır ve hüzünlü: yavaş piyano ve yumuşak yaylı pad.
  - **Flaşta:** müzik kesiliyor; kararma boyunca yalnızca çok alçak bir drone.
  - **Boş sandalyede:** tek bir piyano.
  - **Mezarlık:** müzik yavaşça sessizleşiyor, sonda yalnızca yağmur kalıyor.
  - **Seviye:** konuşmanın yaklaşık 10 dB altında. Önceki videoda müziğin yüksek bulunmasından yola çıkarak bunu baştan böyle ayarlıyorum.
- **Efektler (minimum, sesin altında):** klaketin "tak"ı, projektörün hafif uğultusu, flaşta yalnızca alçak ve boğuk bir kabarma (silah sesi değil), mezarlıkta yağmur.

## Olgular (yayından önce kaynaklarıyla doğrulanmalı)

| İddia | Bildiğim | Not |
|---|---|---|
| 1993, Kuzey Karolina | 31 Mart 1993, Wilmington, Kuzey Karolina'daki bir stüdyoda | — |
| 28 yaşında | 1965 doğumlu, 28 yaşındaydı | — |
| Filmin neredeyse tamamı çekilmişti | Çekimlerin bitmesine birkaç gün kalmıştı | — |
| Birkaç hafta sonra evlenecekti | Nisan 1993 ortası için bir düğün planlanmıştı | — |
| Namluda sıkışmış sahte mermi parçası, kurusıkı fişekle fırladı | Önceki bir çekimde hazırlanan sahte bir merminin ucu namluda kalmış, kurusıkı fişek onu fırlatmıştı | — |
| Film ölümünden sonra vizyona girdi | 1994'te | Film adı videoda geçmiyor |
| 20 yıl önce babasının en ünlü filmi de ölümünden sonra çıkmıştı | Bruce Lee Temmuz 1973'te öldü; en ünlü filmi birkaç gün sonra vizyona girdi | Film adı videoda geçmiyor |
| Seattle'da yan yana | Seattle'daki Lake View Mezarlığı'nda yan yana gömülüler | Mezar taşları isimsiz çiziliyor |

Bu bilgiler eğitim verilerime dayanıyor; bu oturumda kaynak taraması yapmadım. Gerçek ve hassas bir olay olduğu için yayından önce kontrol edilmesini öneririm.
