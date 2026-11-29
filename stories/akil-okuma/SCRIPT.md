# Akıl Okuma: "Bir sabah uyandın ve herkesin aklından geçeni duyabiliyorsun."

51,7 saniye, **9:16 dikey (1080×1920)**, 24 kare/sn. YouTube Shorts / Reels için, silüet "What If" stilinde. Metin kullanıcının verdiği metin: sözcükleri, anlamı ve sırası değişmedi.

## Hook formülüne nasıl oturuyor

| Adım | Bu hikâyede | Saniye |
|---|---|---|
| 1. Güç iş başında | İlk karede gözler açılıyor, başın etrafında onlarca düşünce balonu patlıyor: "herkesin aklından geçeni duyabiliyorsun" | 0–4,2 |
| Dönüş | "Kulağa harika geliyor, değil mi? Bekle." Görüntü donuyor, güç bir yüke dönüşüyor | 4,2–7,2 |
| Gündelik anlar ve bedel | Metro, patron, arkadaş, sürpriz parti, gece: gücün her yerde bir bedeli var | 7,2–35,9 |
| 2. Tanık | Patron ve arkadaş: yüzleri bir şey, balonları başka bir şey söylüyor | 15,9–26,3 |
| Son ve ders | "Kimse seni, senin sandığın kadar düşünmüyormuş. Herkes… sadece kendini düşünüyormuş." Kalabalıkta herkesin balonunda kendi yüzü var | 35,9–51,7 |

Metinde sayı karşılaştırması yok. Sayı yerine ekranda "100 KİŞİ" (metro) ve "1 HAFTA ÖNCE / 1 HAFTA SONRA" etiketleri var.

## Ses (ElevenLabs, tek anlatıcı)

- **Ham kayıt:** `voice/ham/Akil-Anlatici.mp3`, 49,1 saniye, metnin tamamı tek parça. Kök klasörden buraya taşındı; kökteki diğer mp3'lere (`Sili-Anlatici.mp3`, `Sili-Kahraman.mp3`) dokunulmadı.
- **Kesme:** SKILL.md'deki ElevenLabs akışı uygulandı.
  - Kayıt sessizliklerden (≥0,25 sn, -40 dB) 19 parçaya bölündü: 18 satır ve "Herkes… | sadece kendini düşünüyormuş" arasındaki bilinçli duraklama.
  - Kelime zamanları konuşma tanımayla çıkarıldı (faster-whisper, `voice/whisper.json`); anlatıcı metni bire bir okumuş.
  - Kelimeler metinle sırayla eşleştirildi. "sadece" kelimesi konuşma tanımada duraklamadan önceye düşmüştü; parça sınırına sabitlendi.
- **Çıktılar:** `voice/satir/L01–L19.wav` ve `voice/satirlar.json` (her satırın başlangıcı, süresi ve kelime zamanları).
- **Zaman çizgisi:** parçalar arasına küçük boşluklar kondu: metroya kesme, patron, gece, "Ama asıl şok…" dönüşü, son kelimeden önceki duraklama. Konuşma 49,1 saniye, film 51,7 saniye.
- **Yeniden üretmek için:** `python voice/kes.py` (hikâye klasöründen).

## Metin ve zamanlar (92 kelime)

| # | Satır | Başlangıç |
|---|---|---|
| L01 | Bir sabah uyandın ve herkesin aklından geçeni duyabiliyorsun. | 0,35 |
| L02 | Kulağa harika geliyor, değil mi? | 4,51 |
| L03 | Bekle. | 6,42 |
| L04 | Metroya biniyorsun. | 7,38 |
| L05 | Yüz kişinin düşüncesi aynı anda kafanın içinde bağırıyor. | 8,78 |
| L06 | Kapatamıyorsun. | 12,39 |
| L07 | Kulaklık takıyorsun, işe yaramıyor. | 13,61 |
| L08 | İşte patronun sana gülümsüyor… ama aklından seni kovmayı geçiriyor. | 16,12 |
| L09 | En yakın arkadaşın "harika görünüyorsun" diyor. | 21,03 |
| L10 | Düşüncesi bambaşka bir şey söylüyor. | 24,05 |
| L11 | Doğum günün yaklaşıyor. | 26,50 |
| L12 | Sürpriz partiyi bir hafta önceden duyuyorsun. | 28,01 |
| L13 | Gece bile kurtuluş yok. | 30,99 |
| L14 | Komşunun düşünceleri duvarın arkasından sızıyor. | 32,69 |
| L15 | Ama asıl şok bir hafta sonra geliyor. | 36,22 |
| L16 | Herkesin aklını dinledikten sonra bir şey fark ediyorsun: | 38,90 |
| L17 | Kimse seni, senin sandığın kadar düşünmüyormuş. | 42,61 |
| L18 | Herkes… | 45,97 |
| L19 | sadece kendini düşünüyormuş. | 47,17 |

**Tempo:** 92 kelime 51,7 saniyede, saniyede 1,8 kelime (referans hook'larında 1,8–2,4).

## Düşünce balonları (her yerde aynı dil)

- **Biçim:** her kişinin başının üstünde yarı saydam (%70) krem-beyaz bir bulut balon, başa doğru üç küçük daire.
- **İçerik:** kısa büyük harfli bir yazı ya da tek bir ikon.
- **Hareket:** balonlar "pop" diye büyüyerek beliriyor, hafifçe sallanıyor.
- **Önemli düşünceler:** turuncu bir kenar çizgisiyle öne çıkıyor ("KOVULACAK" gibi).
- **Sahneye göre ton:** dar bant kapalıyken balonlar da soğuk renge dönüyor. Gece duvardan sızan balonlar bulanık ve soluk.

## Mekânlar (4 set, az tutuldu)

1. **Yatak odası:** `stories/uykuyla-savas/oda.js` yeniden kullanılıyor (duvar, perdeli pencere, kapı, zemin). Masanın yerine bir yatak, yastık ve komodin eklendi. Sabah ışığı ve gece versiyonu aynı setin renk tonuyla.
2. **Metro vagonu:** koltuklar, tutunma direkleri ve askılar, kapı, pencerelerde akan tünel ışıkları. Kalabalık sabit durduğu için bir kez çiziliyor (render hızlı kalıyor).
3. **Ofis:** tek bir oda. Masalar, duvarda takvim. Patron, arkadaş ve fısıldaşan iş arkadaşları aynı sette, farklı açılardan.
4. **Meydan:** akşam ışığında bir şehir meydanı, kalabalık. Final yukarıdan çekiliyor.

## Planlar (18 plan)

| Saniye | Set | Plan | Ne oluyor |
|---|---|---|---|
| 0–4,2 | oda | uyanış | İlk karede hareket: yatakta yatan karakter gözlerini açıyor, 0,4. saniyede başının etrafında onlarca küçük balon patlayarak beliriyor. Kamera yavaşça geri çekiliyor |
| 4,2–6,25 | oda | harika | Yatakta doğruluyor, gülümsüyor. Balonlarda hoş şeyler: ☀, ♪, ☕, kalp |
| 6,25–7,2 | oda | bekle | "Bekle.": sert kesme, yüze yakın plan. Balonlar ve görüntü bir an donuyor, gülümseme siliniyor |
| 7,2–8,65 | metro | metro | Kalabalık vagon, kapılar kapanıyor, pencerelerde tünel ışıkları akıyor |
| 8,65–12,25 | metro | kalabalık | Bant kapanıyor. Herkesin balonu aynı anda büyüyor, üst üste biniyor ("GEÇ KALDIM", "KİRA", "ACIKTIM", "OF", "TOPLANTI"…). Ekranda "100 KİŞİ" |
| 12,25–13,5 | metro | kulak | Karakter elleriyle kulaklarını kapatıp gözlerini sıkıyor |
| 13,5–15,9 | metro | kulaklık | Kulaklığı takıyor, müzik notası balonu çıkıyor ama düşünce balonları hiç azalmıyor |
| 15,9–20,75 | ofis | patron | Patron gülümseyerek yaklaşıyor. "aklından" sözünde bant kapanıyor; üstünde turuncu kenarlı "KOVULACAK" balonu büyüyor |
| 20,75–23,95 | ofis | arkadaş | En yakın arkadaş başparmağını kaldırıp gülümsüyor; "diyor" sözünde balonunda göz deviren bir ikon beliriyor |
| 23,95–26,3 | ofis | arkadaş 2 | Göz deviren balona yakın plan; karakterin yüzü düşüyor |
| 26,3–27,85 | ofis | takvim | Duvar takviminde bir gün daire içinde: "DOĞUM GÜNÜ". Etiket: "1 HAFTA ÖNCE" |
| 27,85–30,7 | ofis | parti | İki iş arkadaşı fısıldaşıyor; balonlarında pasta ve balon ikonları. Karakter "biliyorum zaten" yüzüyle bakıyor |
| 30,7–32,6 | oda | gece | Gece yatak odası. Karakter yastığı kafasına bastırıyor |
| 32,6–35,85 | oda | duvar | Duvardan soluk, bulanık balonlar sızıyor: "HORLAMA", "YARIN SINAV", "zzz", "KİM BU SAATTE?" |
| 35,85–38,75 | meydan | şok | Etiket: "1 HAFTA SONRA". Karakter akşamüstü meydana yürüyor; etrafta kalabalık ve balonlar |
| 38,75–42,4 | meydan | fark | Kalabalığın ortasında duruyor, etrafına bakıyor. Kamera yükselmeye başlıyor |
| 42,4–45,85 | meydan | kimse | Yüksek açı: kalabalıktaki her balonda yalnızca o kişinin kendi yüzü var |
| 45,85–51,7 | meydan | herkes | Kamera daha da yükseliyor. Herkesin balonunda kendi yüzü, karakterin balonu boş kalıyor. Kararma |

**Kesme sıklığı:** 52 saniyede 17 kesme, 10 saniyede 3,3 (referansta 2,4–4,8).

## Sinema bandı

| Saniye | Nerede | Neden |
|---|---|---|
| 8,65–12,25 | metroda balonların üst üste bindiği an (kesmeyle) | Güç tam güçte çalışıyor ve dayanılmaz oluyor |
| 18,55–20,75 | patronun "KOVULACAK" balonu ("aklından" sözünde) | Gücün açığa çıkardığı ilk sır |

Toplam 5,8 saniye, sürenin %11'i (referansta %0–22).

## Ekran yazıları

- **Altyazı:** orta boy (56 px), ekranın yaklaşık %73 yüksekliğinde, kelime kelime; söylenen kelime turuncu yanıyor. Uzun satırlarda iki satırlık pencere kayıyor.
- **Etiketler:** "100 KİŞİ" (metro), "1 HAFTA ÖNCE" (takvim), "1 HAFTA SONRA" (meydan). Hepsi kısa, sağ üstte.
- **Font:** Inter Display ve Inter (sistemde kurulu, Türkçe harfleri var).

## Müzik ve efektler

- **Müzik:** mi minör, merak uyandıran ve hafif gizemli.
  - **Uyanış:** celesta ve pizzicato bir motif.
  - **Metro:** motif gerginleşiyor.
  - **Ofis:** hafif, sinsice ilerleyen bir bas.
  - **Gece:** sessizleşiyor.
  - **"Ama asıl şok":** motif yeniden başlıyor.
  - **Final:** düşünceli bir akorla açılıp sakin kapanıyor.
- **Efektler (standart seviyede, sesin altında):** balon "pop"ları, "Bekle"de plak cızırtısı ve donma, metro kapısı ve uğultusu, üst üste binen fısıltı uğultusu (anlaşılmayan, sözsüz), kulaklık tıkı, ofis klavye sesleri, gece cırcır böcekleri, duvardan sızan boğuk uğultu, meydanda şehir sesi.
- **Bant kapanınca:** alçak bir kabarma.
- **Ses düzeyi:** -15 LUFS, tepe -1,5 dBFS. Müzik konuşma sırasında kısılıyor.

## Not

Bu bir kurgu, "What If" hikâyesi; gerçek bir kişi ya da olay yok. Son cümle bilimsel bir iddia değil, hikâyenin dersi. Sosyal psikolojide "spot ışığı etkisi" diye bilinen bulguyla örtüşüyor: insanlar başkalarının kendilerini ne kadar fark ettiğini abartır.
