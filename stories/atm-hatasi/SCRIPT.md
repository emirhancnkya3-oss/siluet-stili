# ATM Hatası: "Sen olsan dur muydun, devam mı ederdin?"

71,5 saniyelik dikey film, **9:16, 1080×1920, 24 kare/sn**. Silüet stili: ince ve zarif silüetler, sıcak kenar ışığı, düz boyalı setler, alan derinliği, ince sinema bandı.
Yazı kartıyla açılmıyor: ilk kare doğrudan sahne (gece, ATM önündeki silüet). Son kare ilk kareyle aynı kadraj, video döngüye giriyor.

## Ses

İki kayıt var: `Atm-Anlatici.mp3` (60,5 sn) ve `Atm-Kahraman.mp3` (7,5 sn). İkisi de bu klasörde.

- `engine/audio/kes.py` kayıtları konuşma tanımayla (faster-whisper large-v3, Türkçe, kelime zamanları) okuyor ve cümlelere bölüyor: `voice/satir/L01.wav … L32.wav`.
- Kelime zamanları ve metin `voice/satirlar.json` içinde. Altyazı bu kelime zamanlarıyla kelime kelime ilerliyor.
- Whisper'ın kaydın sonundaki sessizliğe uydurduğu "İzlediğiniz için teşekkür ederim." atıldı.
- Anlatıcı satırları kayıttaki kendi duraklarıyla diziliyor. Kahramanın üç satırı araya giriyor, bu yüzden film 60,5 değil 71,5 saniye.

**Altyazı düzeltmeleri** (`voice/duzelt.json`, ses değişmiyor): ateme → ATM, atemeye → ATM'ye, atemenin → ATM'nin. Rakamlar rakamla yazılıyor: 3 dolar, 20 dolar, 2011, 4,5 ay, 1,6 milyon dolar, 1 yıl. Ayrıca göremediğim → göremediğin, "Ben teslim" → "Ben... teslim".

## Metin ve zamanlar (32 satır)

| # | Kim | Satır (altyazıdaki hâli) | Başlangıç |
|---|---|---|---|
| L01 | anlatıcı | Gece yarısı. | 0,35 sn |
| L02 | anlatıcı | Hesabında sadece 3 dolar var. | 1,53 |
| L03 | anlatıcı | ATM'ye gidiyorsun, kartı takıyorsun ve 20 dolar istiyorsun. | 3,84 |
| L04 | anlatıcı | Ekranda işlem reddedildi yazıyor. | 8,08 |
| L05 | anlatıcı | Ama makine yine de para veriyor. | 10,65 |
| L29 | **kahraman** | Bu... Bu nasıl oldu? | 12,72 |
| L06 | anlatıcı | Ertesi gece aynı saatte tekrar deniyorsun. | 14,94 |
| L07 | anlatıcı | Yine para geliyor. | 17,23 |
| L08 | anlatıcı | Hesabından tek kuruş düşmüyor. | 18,75 |
| L09 | anlatıcı | Bu gerçekten yaşandı. | 20,54 |
| L10 | anlatıcı | 2011, Avustralya. | 22,46 |
| L11 | anlatıcı | Dan Saunders adında sıradan bir barman. | 24,18 |
| L12 | anlatıcı | 4,5 ay boyunca her gece aynı ATM'ye gidiyor. | 26,60 |
| L13 | anlatıcı | Özel jetler kiralıyor, villalarda havuz partileri veriyor, arkadaşlarının okul borçlarını ödüyor. | 29,43 |
| L30 | **kahraman** | Bitmiyor! | 35,74 |
| L31 | **kahraman** | Bu para hiç bitmiyor! | 37,29 |
| L14 | anlatıcı | Toplamda 1,6 milyon dolar. | 39,43 |
| L15 | anlatıcı | Ama göremediğin bir şey var. | 43,07 |
| L16 | anlatıcı | O para bitmiyor. | 45,02 |
| L17 | anlatıcı | Ama vicdanı da susmuyor. | 46,01 |
| L18 | anlatıcı | Geceleri uyuyamıyor, psikoloğa gitmeye başlıyor. | 47,92 |
| L19 | anlatıcı | Ve bir gün kimse onu yakalamadan kendi ayağıyla polise gidiyor. | 50,85 |
| L32 | **kahraman** | Ben... teslim olmaya geldim. | 54,84 |
| L20 | anlatıcı | 1 yıl hapis yatıyor. | 57,85 |
| L21 | anlatıcı | Çıktığında yine barman. | 59,55 |
| L22 | anlatıcı | Yine gece yarısı. | 61,02 |
| L23 | anlatıcı | Yine bir ATM'nin önünde. | 62,47 |
| L24 | anlatıcı | Sen olsan ne yapardın? | 64,30 |
| L25 | anlatıcı | Durur muydun? | 65,54 |
| L26 | anlatıcı | Devam mı ederdin? | 66,47 |
| L27 | anlatıcı | Yorumlara tek kelime yaz. | 67,70 |
| L28 | anlatıcı | Dur ya da devam. | 68,86 |

Satır bitişi 70,57 sn; son 0,9 saniyede seçenekler söner ve kamera ilk planın kadrajına oturur.

**L15:** Seste "göremediğim" deniyor (Whisper iki ayrı denemede de böyle duydu). Altyazıda sese en yakın düzgün hâli kullanıldı: **"Ama göremediğin bir şey var."** (`voice/duzelt.json`).

## Altyazı

- Dikey Shorts düzeni: ekranın alt üçte birinde (y ≈ 1420 px), 1–3 kelimelik gruplar, Inter Black, krem yazı ve koyu kontur.
- O an söylenen kelime turuncu ve hafif büyük. Kahraman satırlarında vurgu açık mavi.
- Büyük ekran yazıları (2011 · AVUSTRALYA, gece sayacı, BAKİYE, 1 YIL HAPİS, DUR / DEVAM) üst yarıda duruyor; "1,6 MİLYON DOLAR" planında altyazı aşağı kayıyor, üst üste binmiyor.

## Sinema bandı

Dikey kadrajda bant ince kalıyor: üstte ve altta 62 piksel, dar anlarda 128 piksel (1080 piksellik kısa kenara göre, stilin ölçüsü). Kapalıyken görüntü soğuk renge dönüyor, alçak bir ses kabarması duyuluyor.

| Saniye | Nerede | Neden |
|---|---|---|
| 10,6–12,7 | haznenin yakın planı, "Ama makine yine de para veriyor." | Hatanın ilk çalıştığı an |
| 17,2–20,5 | ikinci gece, para yine çıkıyor | Hata tekrar ediyor |
| 35,7–39,2 | etrafında uçuşan banknotlar, "Bitmiyor!" | Hatanın doruğu |

Toplam 8,9 saniye, filmin %12,5'i (referansta %0–22). Tanık, sayı ve itiraf planlarında bant açık.

## Planlar (12 sahne, 24 plan)

| Saniye | Sahne · Plan | Ne oluyor |
|---|---|---|
| 0–3,8 | **1 · ATM geniş** | Gece, ıssız sokak. Kapalı dükkânların arasında tek bir ATM, ekranının mavi-beyaz ışığı kaldırıma düşüyor. Sokak lambası, uzakta bina siluetleri, ay. Kapüşonlu ince silüet ATM'nin önünde duruyor. Kamera yavaşça itiyor |
| 3,8–6,0 | 1 · kart | Yakın plan: el kartı yuvaya sokuyor, yuvanın yeşil ışığı yanıp sönüyor |
| 6,0–8,0 | 1 · tuş takımı | Ekranın yakın planı: bakiye "3,00 $", parmak "20 $" tuşuna basıyor |
| 8,0–10,6 | **2 · ekran** | Ekranda kırmızı "İŞLEM REDDEDİLDİ". Kahraman omzunu düşürüp dönmeye başlıyor |
| 10,6–12,7 | 2 · hazne | Bant kapanıyor. Hazne açılıyor, banknotlar dışarı kayıyor; ekranda hâlâ kırmızı yazı |
| 12,7–14,9 | 2 · kahraman yakın | Bant açık. Yuvarlak gözler, "O" ağız: "Bu... Bu nasıl oldu?" Elinde banknot destesi |
| 14,9–17,2 | **3 · saat** | Ertesi gece: aynı ATM, köşedeki dijital saat 23:59 → **00:00** oluyor |
| 17,2–20,5 | 3 · para yine | Bant kapanıyor. Kahraman kartı takıyor, hazneden yine para çıkıyor; "tek kuruş düşmüyor" sözünde etiket: "BAKİYE: 3,00 $" |
| 20,5–24,2 | **4 · bar** | Beyaz flaş. "Bu gerçekten yaşandı." Loş bar, sıcak lambalar, raflarda şişeler. "2011, Avustralya" sözünde ekranda **"2011 · AVUSTRALYA"** etiketi |
| 24,2–26,6 | 4 · barmen | Tezgâh arkasında barmen silüeti bardak siliyor (aynı kapüşonlu silüet, önlüklü) |
| 26,6–29,4 | 4 · her gece | Dört hızlı kesme: aynı ATM, dört ayrı açı, hazneden para; köşede "1. GECE", "34. GECE", "89. GECE", "135. GECE", ay her gece başka evrede |
| 29,4–31,4 | **5 · jet** | Özel jet pistte, merdivende kahraman el sallıyor |
| 31,4–33,4 | 5 · havuz partisi | Villa, mor gece, havuz ışığı, dans eden silüetler |
| 33,4–35,7 | 5 · arkadaşlar | Arkadaşlarına banknot destesi uzatıyor, arkadaşlar sevinçle kollarını kaldırıyor |
| 35,7–39,2 | **6 · banknot yağmuru** | Bant kapanıyor. Kahraman ortada, kollar açık, etrafında uçuşan banknotlar: "Bitmiyor... bu para hiç bitmiyor!" |
| 39,2–42,8 | **7 · sayı** | Koyu lacivert kart, hız çizgileri, para desteleri yükseliyor, sayaç tırmanıyor ve "1,6" sözünde (40,05 sn) vuruşla duruyor: büyük **"1,6 MİLYON DOLAR"** |
| 42,8–49,1 | **8 · karanlık oda** | Gece, karanlık oda. Kahraman yatakta, tavana bakıyor, bir yana dönüyor; komodinde para destesi, saatte 03:00 |
| 49,1–50,8 | 8 · psikolog | Psikolog koltuğu: kahraman uzanmış, karşısında not alan silüet |
| 50,8–54,8 | **9 · karakol** | Gece, karakol önü, mavi lamba. Kahraman merdivenden çıkıp kapıya yürüyor |
| 54,8–57,6 | 9 · itiraf | İçeride tezgâh, polis silüeti başını kaldırıyor. Kahraman: "Ben... teslim olmaya geldim." |
| 57,6–59,5 | **10 · parmaklık** | Hücre parmaklıkları önde bulanık, arkada oturan silüet. **"1 YIL HAPİS"** etiketi |
| 59,5–61,0 | 11 · bar yine | "Çıktığında yine barman": 4. sahnenin barı, kısa plan |
| 61,0–64,2 | **11 · final** | Yine gece, yine aynı ATM: **1. planın kadrajı.** Silüet ATM'nin önünde duruyor, ekran ışığı yüzünde |
| 64,2–70,6 | **12 · seçim** | Aynı kadraj. Ekranda iki büyük seçenek: **DUR** (kırmızı) ve **DEVAM** (yeşil). "Durur muydun?" sözünde DUR, "Devam mı ederdin?" sözünde DEVAM parlıyor; "Dur ya da devam" sözünde ikisi birlikte |
| 70,6–71,5 | döngü | Seçenekler sönüyor, kamera 1. planın başlangıç konumuna oturuyor. Son kare = ilk kare |

**Döngü:** İlk ve son kare aynı kamera, aynı poz, aynı ışık. Son kare ile ilk kare arasında kesme hissi olmasın diye ilk planın itişi son 0,9 saniyede tersine dönüyor; ses de ilk satırdan önceki 0,35 saniyelik ortam sesiyle birleşiyor.

## Ses efektleri ve müzik (`mix.py`)

- Gece sokak ortamı, ATM uğultusu, kart yuvası, tuş bipleri, hata sesi (İŞLEM REDDEDİLDİ), para sayma makinesi sesi (hazne).
- Saat 00:00'da tik, barda kalabalık uğultusu, jet sesi, havuz partisinde boğuk bas, banknot hışırtısı.
- "1,6 MİLYON DOLAR"da vuruş ("boom"), karanlık odada müzik inceliyor, parmaklıkta metal kapanma sesi.
- Müzik: gizemli re minör altyapı, montajda hızlanan arpej, vicdan kısmında yalnız piyano; final yine ilk sahnenin altyapısı (döngü için).

## Olgular

| İddia (seste) | Dayanak | Not |
|---|---|---|
| 2011, Avustralya, barmen Dan Saunders | Haberler ve Wikipedia ("Dan Saunders ATM glitch") | Doğru |
| 4,5 ay boyunca her gece | Haberler "yaklaşık 4–5 ay" diyor | Doğru |
| Özel jet, partiler, arkadaşlara para | Saunders'ın kendi anlatımı (VICE, Business Insider) | Doğru |
| 1,6 milyon dolar | En çok anılan rakam (Avustralya doları) | Sonraki haberlere göre bankanın kayıtlarında nakit çekim ~354.000 $; Saunders kendisi ~0,5 milyon diyor. Videoda "en çok anılan rakam" olarak kalabilir |
| Psikoloğa gidiyor, kendi ayağıyla teslim oluyor | Kendi anlatımı ve haberler | Doğru |
| 1 yıl hapis | Haberler: 1 yıl hapis + 18 ay toplum hizmeti | Doğru |
| Saat 00:00 | Haberlere göre hata gece 01:00–03:00 arasında, bankanın bağlantısı kesilince oluyordu | Senin isteğin 00:00 ve seste "gece yarısı" deniyor; 00:00 olarak bıraktım |

Kaynaklar: [Wikipedia](https://en.wikipedia.org/wiki/Dan_Saunders_ATM_glitch), [SBS Insight](https://www.sbs.com.au/news/insight/article/dan-saunders-atm-glitch-i-spent-years-expecting-a-knock-on-the-door/24czcdngs), [VICE](https://www.vice.com/en/article/this-australian-bartender-dan-saunders-found-an-atm-bank-glitch-hack-and-blew-16-million-dollars/), [Business Insider](https://www.businessinsider.in/tech/news/australian-bartender-tells-the-story-of-how-he-once-spent-1-6-million-in-5-months-after-discovering-an-atm-glitch/articleshow/75439356.cms).

## Dosyalar

- `story.js`: planlar, kamera, oyunculuk, altyazı ve ekran yazıları. `sets.js`: setlerin çizimleri (ATM sokağı, bar, jet, villa, yatak odası, psikolog, karakol, hücre). `paint.js`: Uykusuz'dan gök, ay, parıltı, siluet çizicileri.
- `score.py`: bu hikâyenin müziği ve ortam sesi (`mix.py` içinde çalışır).
- `voice/`: `satir/L01–L32.wav`, `satirlar.json` (metin + kelime zamanları), `duzelt.json` (altyazı düzeltmeleri), `asr/` (Whisper çıktısı, önbellek).

## Motorda yapılan değişiklikler

- `engine/audio/kes.py` (yeni): kayıtları cümlelere böler, kelime zamanlarını çıkarır, altyazı düzeltmelerini uygular. `python audio/kes.py ../stories/atm-hatasi Atm-Anlatici.mp3:anlatici Atm-Kahraman.mp3:kahraman`
- `engine/src/main.js`, `post.js`, `render.mjs`: hikâye `SIZE = [1080, 1920]` verince dikey render. Bant, bulanıklık ve vinyet kısa kenara göre ölçekleniyor; Uykusuz (16:9) eskisi gibi çıkıyor. Linux'ta Chrome SwiftShader ile ve root olarak `--no-sandbox` ile açılıyor.
- `engine/src/stick.js`: `thin` seçeneği (0–1): %35 ince uzuvlar, %20 dar gövde, %30 ince kollar, biraz küçük kafa ve el. Bu hikâyede bütün silüetler `thin: 1`.
- `engine/audio/mix.py`: hikâye klasöründe `score.py` varsa müziği ve ortam sesini ondan alır (yoksa Uykusuz müziği çalar). ATM Hatası için yeni efektler: kart, bip, hata, para sayma, saat tiki, flaş, etiket, gece, jet, hışırtı, banknot yağmuru, adım, kapı, parmaklık, seçim, dur, devam.

## Üretim

```bash
cd engine
node render.mjs atm-hatasi --stills=0,7,13.5,19,22.8,30,37,40.8,45,56,58.5,66 --scale=0.5
node render.mjs atm-hatasi --cues=1
python audio/mix.py ../stories/atm-hatasi        # -15 LUFS, -1,5 dBTP
node render.mjs atm-hatasi --name=atm-hatasi_v1  # 1080x1920, 24 kare/sn, 71,5 sn
```
