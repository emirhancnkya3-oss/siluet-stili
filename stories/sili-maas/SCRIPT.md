# Şili maaşı: "Bir tuşluk hata, 27,5 yıllık maaş"

Gerçek bir olay, silüet stilinde anlatılıyor. **9:16 dikey** (1080×1920, YouTube Shorts / Reels), 24 kare/sn, **68,5 saniye**.

Hook, referansın dört adımına oturuyor (`analiz/script.md`):
1. **Olay sahnede:** sabah, telefonda 165 milyon peso.
2. **Sayı karşılaştırması:** maaşın 330 katı, ekranda "330x" ve para kulesi.
3. **"Bu bir hayal değil":** yıl kartı "Şili · 2022". Başlık sorusunun yerini bu kart alıyor.
4. **Konuşan karakter:** kahramanın tek repliği, "Tamam, yarın ilk iş bankaya giderim." Sonra hikâye dönüyor.

Gövde üç perde: kayboluş (telefon susuyor, istifa, ufuk), mahkeme (dava, beraat, itiraz) ve final (hamak, "27,5 yıl").

## Ses

- **Kaynak:** ElevenLabs. `voice/Sili-Anlatici.mp3` anlatıcının bütün satırları tek parça (63,9 sn), `voice/Sili-Kahraman.mp3` kahramanın repliği (2,9 sn).
- **Bölme:** SKILL.md'de bir ElevenLabs akışı yok, bu yüzden anlatıcı dosyası kendi duraklarından bölündü (`voice/bol.py`).
  - Kesmeler durakların ortasından geçiyor (ffmpeg silencedetect, -40 dB).
  - Kelime zamanları konuşma tanımayla çıkarıldı (faster-whisper "medium", Türkçe): `voice/asr_*.json`.
  - Satırlar `voice/satir/N01…N21.wav` ve `K01.wav`; liste `voice/satirlar.json`, altyazı zamanları `voice/altyazi.json`.
- **Kahramanın yeri:** replik, "…iade etmesini istiyor." cümlesinden 0,4 sn sonra giriyor. Anlatıcının ondan sonraki bütün satırları 3,0 sn kayıyor.
- **Hız:** anlatıcı saniyede 2,7 kelime konuşuyor; referans 2'ye yakın. ElevenLabs okuması olduğu gibi kullanıldı, satırlar arasındaki duraklar korundu.

## Metin

| # | Kim | Satır | Film zamanı |
|---|---|---|---|
| N01 | anlatıcı | Bir sabah uyandığını düşün. | 0,0 sn |
| N02 | anlatıcı | Hesabında tam yüz altmış beş milyon peso var. | 1,76 sn |
| N03 | anlatıcı | Normal maaşın beş yüz bin peso. | 5,26 sn |
| N04 | anlatıcı | Yani tam üç yüz otuz katı. | 7,46 sn |
| N05 | anlatıcı | Bu bir hayal değil. Yıl iki bin yirmi iki, Şili. | 9,91 sn |
| N06 | anlatıcı | Bir gıda şirketinde çalışan sevkiyat asistanının başına gerçekten geldi. | 13,65 sn |
| N07 | anlatıcı | İnsan kaynaklarının bir hatası, ona yirmi yedi buçuk yıllık maaşını tek seferde yatırmıştı. | 18,3 sn |
| N08 | anlatıcı | Adam önce dürüst davranıp müdürüne haber veriyor. | 24,2 sn |
| N09 | anlatıcı | Şirket, yarın bankaya gidip parayı iade etmesini istiyor. | 27,42 sn |
| K01 | kahraman | Tamam, yarın ilk iş bankaya giderim. | 31,25 sn |
| N10 | anlatıcı | Ertesi gün… | 34,2 sn |
| N11 | anlatıcı | telefonlar susuyor. Üç gün boyunca aramalar, mesajlar… | 35,52 sn |
| N12 | anlatıcı | cevap yok. | 39,98 sn |
| N13 | anlatıcı | Sonra avukatından bir mektup geliyor: | 40,98 sn |
| N14 | anlatıcı | istifa ediyorum. | 43,49 sn |
| N15 | anlatıcı | Ve ortadan kayboluyor. | 44,78 sn |
| N16 | anlatıcı | Şirket dava açıyor. Dava tam üç yıl sürüyor. | 46,45 sn |
| N17 | anlatıcı | İki bin yirmi beşte karar çıkıyor: | 50,36 sn |
| N18 | anlatıcı | beraat. Mahkemeye göre suç yoktu. Parayı şirket kendi hatasıyla yatırmıştı. | 52,57 sn |
| N19 | anlatıcı | Şirket itiraz ediyor… | 58,03 sn |
| N20 | anlatıcı | ve yine kaybediyor. | 59,75 sn |
| N21 | anlatıcı | Bir tuşluk hata… bir çalışanı yirmi yedi buçuk yıl erken emekli etti. | 61,54 sn |

Son kelime 66,7 sn'de bitiyor. Ardından 1,8 sn müzik, hamak ve kararma geliyor.

## Planlar (25 plan)

Kesme sıklığı 10 saniyede 3,5 (referans 2,4–4,8). Kamera planların çoğunda yavaşça itiyor; bazı planlarda sabit duruyor, bazılarında geri çekiliyor.

| Saniye | Plan | Ne oluyor | Ekran yazısı |
|---|---|---|---|
| 0–1,9 | yatak | Yatak odası, sabah. Perdeden sıcak güneş giriyor. Kahraman yorganın altında, komodindeki telefon titreşiyor; doğrulup telefona uzanıyor | – |
| 1,9–5,4 | telefon | Omzun üstünden telefonun yakın planı. Banka uygulamasında bakiye sıfırdan sayarak yükseliyor ve parlıyor | **$165.398.851** |
| 5,4–7,5 | maaş | Koyu lacivert bilgi kartı. Yanında küçük bir figür olan kısa bir maaş çubuğu | "MAAŞ · 500.000 $" |
| 7,5–10,1 | kule | Çubuğun yanında banknotlardan dev bir kule yükseliyor. Kamera kuleyle birlikte yukarı kalkıyor | büyük **330x** |
| 10,1–11,6 | yüz | Yakın plan: telefonun ışığı yüzünde, gözler yuvarlak, ağız "O" | – |
| 11,6–13,9 | şehir | Sabah, arkada And Dağları olan bir şehir | yıl kartı **Şili · 2022** |
| 13,9–16,6 | şirket | Şirketin binası. Temsilî "GIDA ŞİRKETİ" tabelası, yükleme rampası, kamyon | – |
| 16,6–18,4 | depo | Kahraman elinde koliyle kamyonun yanında (sevkiyat asistanı) | – |
| 18,4–20,6 | İK | İnsan kaynakları ofisi: bilgisayar başında bir çalışan, duvarda "İNSAN KAYNAKLARI" yazısı | – |
| 20,6–22,3 | tuş | Klavyenin yakın planı: parmak yanlış tuşa basıyor, tuş parlıyor. **Bant kapanıyor** | – |
| 22,3–24,5 | ekran | Bordro ekranı: "500.000" rakamı çoğalıp "165.398.851" oluyor. Kırmızı hata işareti yanıp sönüyor | ⚠ HATA |
| 24,5–27,5 | müdür | Müdür odası: kahraman içeri giriyor, telefonu gösteriyor; müdür masasında | – |
| 27,5–31,1 | banka | Müdür ayağa kalkıp pencereden karşıdaki bankayı işaret ediyor | tabelada "BANKA" |
| 31,1–34,3 | kahraman | Kahramanın yakın planı. Başını sallayıp gülümsüyor: "Tamam, yarın ilk iş bankaya giderim." | – |
| 34,3–37,2 | ertesi gün | Müdür telefonu kulağında, kahramanın masası boş | – |
| 37,2–41,0 | sessiz telefon | Müdürün telefon ekranı: sayaç işliyor, cevapsız aramalar ve mesajlar birikiyor ("Neredesin?", "Banka?"), hepsi tek gri tik | **3 GÜN** |
| 41,0–44,6 | zarf | Masada avukatlık bürosundan gelen bir zarf. Mektup dışarı kayıyor | "İSTİFA EDİYORUM" |
| 44,6–46,7 | ufuk | Gün batımında uzun bir yol. Kahramanın silüeti ufka yürüyüp kayboluyor. **Bant kapanıyor** | – |
| 46,7–50,4 | dava | Sütunlu adliye binası. Ekrana "DAVA" damgası basılıyor, yıl 2022'den 2025'e akıyor | 2022 → 2025 |
| 50,4–52,7 | mahkeme | Mahkeme salonu, kürsüde hâkim | yıl kartı **2025** |
| 52,7–55,5 | tokmak | Tokmağın yakın planı: vuruşta kamera sarsılıyor | büyük **BERAAT** |
| 55,5–58,1 | delil | Salondaki ekranda İK'daki hata işareti görünüyor, şirketin avukatı omuzlarını düşürüyor | ⚠ |
| 58,1–59,7 | itiraz | Şirketin avukatı ayağa kalkıp elini kaldırıyor | "İTİRAZ!" |
| 59,7–61,6 | tokmak 2 | İkinci tokmak vuruluyor, ekrana damga basılıyor | "RED" |
| 61,6–68,5 | final | Gün batımında sahil: iki palmiye arasında hamakta sallanan kahraman. Kamera yavaşça geri çekiliyor, kararma | büyük **27,5 YIL** |

## Sinema bandı

Bant her karede 62 piksel. Kahramanın "gücü" olmadığı için bant hikâyenin iki dönüm anında kapanıyor:

| Saniye | Plan | Neden |
|---|---|---|
| 20,6–22,3 | tuş | Her şeyi başlatan tek tuş. Ağır çekim hissi, soğuk renk |
| 44,7–46,6 | ufuk | "Ve ortadan kayboluyor." |

Toplam 3,6 sn, filmin %5'i (referans hook'larında %0–22). Referanstaki gibi sayı ve başlık planlarında (165 milyon, 330x, BERAAT, 27,5 yıl) bant açık kalıyor.

## Altyazı

- **Font:** Inter. Türkçe harflerin hepsi var ve sistemde kurulu. Altyazıda SemiBold, büyük yazılarda Black kullanılıyor.
- **Boyut:** 56 px (1080 piksellik genişlikte). Telefonda rahat okunuyor ama görüntünün önüne geçmiyor.
- **Görünüm:** krem beyazı yazı, ince koyu kontur ve hafif gölge. Kutu yok.
- **Yer:** ekranın %71'i hizasında. Shorts arayüzünün alt kısmının üstünde, büyük yazıların altında kalıyor.
- **Bölme:** 2–4 kelimelik parçalar. Söylenen kelime hafif turuncuya dönüyor; parçalar kelime zamanlarıyla değişiyor.
- **Kahramanın repliği:** turuncu, tırnak içinde.
- **Sayılar:** rakamla yazılıyor (165 milyon, 330, 2022, 27,5).

## Ses ve müzik

- **Müzik:** sakin piyano ve pad. Kayboluşta minör renge, beraatta majöre dönüyor, finalde sıcak bir açılış var. Konuşmanın altında kısılıyor.
- **Efektler:** standart seviyede, sesin önüne geçmiyor.
  - telefon titreşimi
  - para sayılırken tıkırtı ve parıltı
  - "330x" vuruşu
  - tuş klik sesi
  - bildirim sesleri
  - kâğıt hışırtısı
  - rüzgâr
  - iki tokmak vuruşu
  - dalga ve martı
  - bant kapanırken alçak kabarma
- **Ses düzeyi:** -15 LUFS, tepe -1,5 dBTP.

## Kurallar

- **Şirket adı yok:** şirketin gerçek adı ve logosu kullanılmıyor. Ekranda yalnızca temsilî "GIDA ŞİRKETİ" tabelası var.
- **Gerçek kişi yok:** kişilerin adı ve yüzü gösterilmiyor. Bütün karakterler stilin silüet figürleri.
- **Yeniden kullanılan kod:** yatak odasında `stories/uykusuz/room.js`'in duvarı ve lambası, İK ve müdür odasında sandalyesi kullanılıyor. Yatak, yorgan, komodin ve öteki setler `sets.js` içinde yeni çizildi.
- **Müzik ve efektler:** `ses.py` içinde. `engine/audio/mix.py` bu dosyayı çalıştırıyor.
- **Motor değişikliği:** motor şimdiye kadar yalnızca 16:9 çiziyordu. Hikâye artık kendi boyutunu verebiliyor (`export const SIZE = [1080, 1920]`). Uykusuz eskisi gibi 16:9 çıkıyor.

## Olgular

Metin kullanıcıdan geldi; aşağıdaki sayılar metinden alındı ve birbiriyle tutarlı.

| İddia | Kontrol |
|---|---|
| 165.398.851 peso / 500.000 peso ≈ 330 kat | 165.398.851 / 500.000 = 330,8 |
| 330 aylık maaş ≈ 27,5 yıl | 330 / 12 = 27,5 |
| Olay 2022, karar 2025 | Metinde "dava üç yıl sürüyor" deniyor |

Haberlerde geçen ayrıntılar (şirketin adı, mahkemenin adı, itirazın sonucu) videoda yok. Yayından önce bir haber kaynağıyla doğrulanmalı.
