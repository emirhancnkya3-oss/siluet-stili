# Morca: "Düşün ki yerin bin metre altındasın…"

59,6 saniye, **9:16 dikey (1080×1920)**, 24 kare/sn. YouTube Shorts / Reels için, silüet stilinde. Gerçek bir olay: Eylül 2023'te Mersin Anamur'daki Morca Mağarası'nda mahsur kalan Amerikalı mağaracı Mark Dickey'nin kurtarılışı.

**Saygı kuralları:**
- Mark birebir çizilmiyor. Kasklı, kafa lambalı, temsilî bir mağaracı silüeti kullanılıyor; ilk göründüğü planda küçük bir "temsilî çizim" notu var.
- Kan gösterilmiyor. Kan nakli sade bir serum torbasıyla anlatılıyor.
- Ton ciddi ve sıcak; espri ve alay yok.
- Kurtarıcıların farklı renk kaskları çok uluslu ekibi anlatıyor. Bayrak ya da kurum logosu kullanılmıyor (kızılhaç gibi koruma altındaki işaretler dahil).

## Ses (ElevenLabs, tek anlatıcı)

- **Ham kayıt:** `voice/ham/Morca.mp3`, 55,5 saniye, metnin tamamı tek parça. Kök klasörden buraya taşındı; kökteki diğer mp3'lere dokunulmadı.
- **Kesme:** SKILL.md'deki akış uygulandı.
  - Kayıt sessizliklerden (≥0,25 sn, -40 dB) 16 parçaya bölündü.
  - Kelime zamanları konuşma tanımayla çıkarıldı (faster-whisper, `voice/whisper.json`). Anlatıcı metni bire bir okumuş.
  - Kelimeler metinle sırayla eşleştirildi: "2023" ve "37" okunan kelimelerine dağıtıldı, birkaç kelime parça sınırına sabitlendi.
- **Çıktılar:** `voice/satir/L01–L16.wav` ve `voice/satirlar.json` (her satırın başlangıcı, süresi ve kelime zamanları).
- **Zaman çizgisi:** parçalar arasına görüntünün ihtiyacı kadar küçük boşluk kondu (yıl kartı, yığılma, gökyüzü). Konuşma 55,5 saniye, film 59,6 saniye.
- **Yeniden üretmek için:** `python voice/kes.py` (hikâye klasöründen).

## Metin ve zamanlar (112 kelime)

| # | Satır | Başlangıç |
|---|---|---|
| L01 | Düşün ki yerin bin metre altındasın… | 0,50 |
| L02 | ve midende kanama başladı. | 3,76 |
| L03 | Yıl iki bin yirmi üç. Mersin, Anamur. | 6,39 |
| L04 | Türkiye'nin en derin mağaralarından biri: Morca. | 9,68 |
| L05 | Amerikalı mağaracı Mark Dickey, mağarayı haritalamak için orada. | 13,28 |
| L06 | Ama bir anda yere yığılıyor. | 17,18 |
| L07 | Yukarı tırmanacak gücü yok. | 19,37 |
| L08 | Yukarıda alarm çalıyor. | 21,24 |
| L09 | Türkiye'den ve Avrupa'nın dört bir yanından kurtarıcılar Anamur'a koşuyor. Doktorlar mağaraya iniyor. Yerin yüzlerce metre altında ona kan veriyorlar. | 23,06 |
| L10 | Kurtarıcılar dar geçitleri genişletiyor, iplerle makara sistemleri kuruyor. Sedyeyi metre metre yukarı çekiyorlar. | 32,40 |
| L11 | Dokuz gün sonra, gece yarısını otuz yedi geçe… Mark yeniden gökyüzünü görüyor. | 39,83 |
| L12 | Çıkınca ilk sözü şu oluyor: | 45,74 |
| L13 | "Tekrar yerin üstünde olmak harika." | 48,00 |
| L14 | Peki bu kadar şeyden sonra ilk planı ne? | 50,80 |
| L15 | Mağaracılığa devam etmek. | 53,98 |
| L16 | Hatta Morca'ya geri dönmek. | 55,81 |

**Tempo:** 112 kelime 59,6 saniyede, saniyede 1,9 kelime (referans hook'larında 1,8–2,4). Sözsüz süre az (yaklaşık 4 saniye), çünkü kayıt araları kısa tutularak okunmuş; görüntü bu yüzden hızlı akıyor (kesme sıklığı aşağıda).

## Mekânlar (3 set, render hızlı olsun diye)

1. **Mağara içi (A):**
   - Karanlık kaya katmanları (soğuk mor-gri), dar bir geçit, dikey bir kuyu (baca), bir düzlük.
   - Tek ışık kaynakları kafa lambaları: sıcak, krem-turuncu ışık konileri. Stilin "soğuk set, sıcak ışık" kuralına birebir uyuyor.
   - Bu tek setten kamera açısıyla farklı planlar çıkıyor: geçit, kuyunun dibi, kuyu boyunca yukarı, düzlükteki kamp.
2. **Mağara ağzı / dış (B):**
   - Toros dağları silüetleri ve kayalıkta mağara ağzı.
   - Önde kurtarma çadırları ve projektörler.
   - Gökyüzü iki hâlde: alacakaranlık (yıl kartı, alarm) ve yıldızlı gece (çıkış, final).
3. **Bilgi kartı (C):** koyu lacivert zemin. Morca'nın kesit çizimi: yüzeyden aşağı kıvrılan mağara yolu ve −1000 m'de parlayan bir nokta. Başlık "MORCA".

## Ekran yazıları

- **Derinlik göstergesi (mağara planlarında, sol kenarda):**
  - Dikey bir ölçek: üstte 0, altta −1000 m; yanında büyük turuncu sayı ("−1000 m").
  - Kurtarma başlayınca (32,4 sn) sayı −1000'den azalmaya başlıyor, çıkışta (43,0 sn) 0 oluyor.
- **Yer ve yıl kartı:** "ANAMUR · 2023", altında küçük "MERSİN". Dış planda, dağların ve mağara ağzının üstünde.
- **Saat göstergesi:** çıkışta "9. GÜN · 00:37". "otuz yedi geçe" sözünde beliriyor.
- **Temsilî çizim notu:** Mark'ın ilk göründüğü planda küçük bir not: "Mark Dickey · temsilî çizim".
- **Altyazı:** orta boy (önceki videodan küçük, 56 px), ekranın yaklaşık %72 yüksekliğinde. Kelime kelime ilerliyor, söylenen kelime turuncu yanıyor. Alıntı tırnak içinde.
- **Font:** Inter Display ve Inter (sistemde kurulu, Türkçe harfleri var).

## Sinema bandı

| Saniye | Nerede | Neden |
|---|---|---|
| 17,15–19,25 | yığılma | Lamba titriyor, ekran kararıyor, mağaracı yere çöküyor |
| 36,9–39,7 | sedye kuyuda yukarı çekiliyor | Kurtarmanın en zor anı: iplerin gerildiği, metre metre çekiş |

Toplam 4,9 saniye, sürenin %8'i (referansta %0–22).

## Planlar (21 plan)

| Saniye | Set | Plan | Ne oluyor |
|---|---|---|---|
| 0–3,6 | A | derinlik | Zifiri karanlık. Tek bir kafa lambası ışığı dar geçitte yaklaşıyor. Derinlik göstergesi "−1000 m" beliriyor |
| 3,6–6,3 | A | kanama | Mağaracı duruyor, elini midesine götürüp öne eğiliyor. Lamba hafifçe titriyor |
| 6,3–9,6 | B | yıl | Alacakaranlıkta Toros dağları, kayalıkta mağara ağzı. "ANAMUR · 2023" kartı |
| 9,6–13,2 | C | kesit | Bilgi kartı: Morca'nın kesiti, yol aşağı iniyor, −1000 m'de nokta parlıyor. "MORCA" |
| 13,2–17,15 | A | harita | Mağaracı geniş bir düzlükte, defter ve pusulayla ölçüm yapıyor. "Mark Dickey · temsilî çizim" |
| 17,15–19,3 | A | yığılma | Bant kapanıyor. Dizlerinin üstüne çöküyor, sonra yana yığılıyor. Lamba titriyor, görüntü kararıyor |
| 19,3–21,2 | A | kuyu | Kuyunun dibinden yukarı bakış: karanlığa uzanan ip, çok yukarıda belli belirsiz bir ışık |
| 21,2–23,0 | B | alarm | Gece mağara ağzı: turuncu döner lamba yanıp sönüyor, çadırdan biri telsizle koşuyor |
| 23,0–27,0 | B | ekipler | Çadırların önünde kırmızı, sarı, mavi, beyaz ve yeşil kasklı ekipler toplanıyor, ip ve çanta taşıyor |
| 27,0–29,0 | A | iniş | Bir doktor kuyu boyunca iple aşağı iniyor; kafa lambası karanlığı yarıyor |
| 29,0–32,4 | A | nakil | Düzlükteki kamp: mağaracı bir matta uzanıyor. Doktor yanında diz çökmüş, kayaya asılı sade bir serum torbası, ince bir hortum |
| 32,4–34,7 | A | geçit | Bir kurtarıcı dar geçidi el aletiyle genişletiyor; küçük toz bulutları. Derinlik sayacı azalmaya başlıyor |
| 34,7–36,9 | A | makara | Yakın plan: makara tekerlekleri dönüyor, ip akıyor |
| 36,9–39,7 | A | sedye | Bant kapanıyor. Turuncu sedye kuyuda metre metre yukarı çekiliyor, kurtarıcılar ipleri tutuyor. Sayaç hızla azalıyor |
| 39,7–43,0 | B | dokuzuncu gün | Yıldızlı gece, mağara ağzı, bekleyen ekipler ve projektörler. "9. GÜN · 00:37" |
| 43,0–45,7 | B | gökyüzü | Sedye mağara ağzından çıkıyor. Kamera yukarı, yıldızlara dönüyor. Sayaç 0 |
| 45,7–48,0 | B | çıkış | Ekipler sedyeyi çadırlara doğru taşıyor, el sallayanlar |
| 48,0–50,7 | B | söz | Mağaracı sedyenin üstünde bacakları uzanmış oturuyor, gülümsüyor; yanında bir kurtarıcı: "Tekrar yerin üstünde olmak harika." |
| 50,7–53,9 | B | plan | Gece, sessiz mağara ağzı; çadır ışıkları sönüyor |
| 53,9–55,8 | B | devam | Mağaracı silüeti ayakta, mağara ağzının önünde, kafa lambası yanıyor (temsilî: "ilk planı") |
| 55,8–59,6 | B | final | Omzunun üstünden mağara ağzına geri bakıyor, kafa lambası karanlığı aydınlatıyor. Kamera yavaşça çekiliyor, kararma |

**Kesme sıklığı:** 60 saniyede 20 kesme, 10 saniyede 3,4 (referansta 2,4–4,8).

## Müzik ve efektler

- **Müzik:** re minör.
  - **Başlangıç:** gerilimli, alçak drone, damla sesleri, yavaş bir nabız.
  - **Alarm ve ekipler:** ritim hızlanıyor.
  - **Kurtarma:** ısrarlı bir ostinato.
  - **Çıkış:** "gökyüzünü görüyor" sözünde büyük bir açılış ve fa majöre geçiş.
  - **Final:** umutlu, sıcak piyano ve pad.
- **Efektler (standart seviyede, sesin altında):** su damlaları, ayak sesleri, nefes, lamba titremesi, yığılma, alarm, telsiz cızırtısı, adımlar, iplerin gerilmesi, makara tıkırtısı, toz ve taş, çıkışta gece böcekleri ve rüzgâr.
- **Bant kapanınca:** alçak bir kabarma.
- **Ses düzeyi:** -15 LUFS, tepe -1,5 dBFS. Müzik konuşma sırasında kısılıyor.

## Olgular (yayından önce kaynaklarıyla doğrulanmalı)

| İddia | Bildiğim | Not |
|---|---|---|
| Morca, Türkiye'nin en derin mağaralarından | Anamur'da, yaklaşık 1.270 m derinlikte; Türkiye'nin en derinlerinden | Metin "en derinlerinden biri" diyor, doğru ifade |
| Bin metre altında mide kanaması | 2 Eylül 2023 civarında, yaklaşık 1.000 m derinlikte mide kanaması geçirdi | "bin metre" yuvarlak sayı |
| Türkiye ve Avrupa'dan kurtarıcılar | Türkiye ve birçok Avrupa ülkesinden 150–200 civarı kurtarıcı katıldı | Sayı metinde yok |
| Mağarada kan nakli | Mağaranın içinde kan nakli yapıldı | — |
| Dokuz gün sonra, 00:37'de çıkış | 12 Eylül 2023, yerel saatle 00:37 civarı | "Dokuz gün" kurtarma operasyonunun süresine yakın; hastalanmasından bu yana yaklaşık 10 gün geçmişti |
| "Tekrar yerin üstünde olmak harika" | Çıkıştan sonraki açıklamasında bu anlamda bir söz geçiyor | Çeviri; tırnak içinde kalabilir |
| Mağaracılığa devam ve Morca'ya geri dönme isteği | Mağaracılığa devam edeceğini söyledi; Morca'ya dönme isteği basında geçiyor | Özellikle bu iddia doğrulanmalı |

Tablodaki bilgiler eğitim verilerime dayanıyor; bu oturumda kaynak taraması yapmadım. Gerçek bir kişi hakkında olduğu için, istersen yayından önce kaynaklarına bakabilirim.
