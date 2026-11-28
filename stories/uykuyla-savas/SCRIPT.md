# Uykuyla Savaş: "Eğer hiç uyumadan saatlerce bilgisayar oynarsan başına neler gelir?"

Yaklaşık 56 saniye, 16:9, 24 kare/sn, silüet "What If" stili. Metin kullanıcının verdiği metin: sözcükleri, anlamı ve sırası değişmedi, yalnızca satırlara bölündü.

## Hook formülüne nasıl oturuyor

Metin saat saat ilerleyen bir hikâye. Sıra korunduğu için formülün dört adımı metnin kendi akışına yerleştirildi (bkz. `analiz/script.md`):

| Adım | Bu hikâyede | Saniye |
|---|---|---|
| 4. Başlık sorusu | İlk cümle zaten başlık sorusu. Ardından başlık kartı geliyor; r02'de 0:17'de, r03'te 0:11'de olduğu gibi erken. | 0–6,3 |
| 1. Güç iş başında | "Güç" burada uykuya karşı savaş: kahve, enerji içeceği, soğuk su, tokat | 6,3–30 |
| 2. Tanık | Sözsüz iki tanık var: lavabodaki aynada yorgun yansıması ve 50. saatte köşedeki gölge (aslında kapı askısındaki mont) | 25–43 |
| 3. Sayı | Sağ üstte büyük saat sayacı (0 → 50), altında fincan ve kutu sayacı (☕ 1, 2, 3…; ⚡ 1, 2…). Masadaki fincanlar ve kutular da çoğalıyor | her bölüm |
| Son | Ders cümlesi: "Uykuyla savaşırsın, ama o her zaman kazanır." | 52,6–55 |

**Konuşan karakter:** referansta anlatıcı hiç yalnız kalmıyor. Burada oyuncu iki kez konuşuyor ("Bir maç daha.", "Uyumak yok!").

## Metin (99 kelime, 26 satır)

| # | Kim | Satır | Başlangıç | Süre sınırı |
|---|---|---|---|---|
| L01 | anlatıcı | Eğer hiç uyumadan saatlerce bilgisayar oynarsan başına neler gelir? | 0,5 sn | 3,8 sn |
| L02 | anlatıcı | Gece yarısı. | 6,3 sn | 1,1 sn |
| L03 | oyuncu | Bir maç daha. | 7,5 sn | 1,1 sn |
| L04 | anlatıcı | Enerjisi tavan. | 8,7 sn | 1,1 sn |
| L05 | anlatıcı | Göz kapakları ağırlaşıyor. | 10,2 sn | 1,7 sn |
| L06 | anlatıcı | Hemen bir fincan kahve. | 12,0 sn | 1,4 sn |
| L07 | anlatıcı | Uyku kaçtı… şimdilik. | 15,0 sn | 1,7 sn |
| L08 | anlatıcı | Esniyor, kafası düşüyor. | 17,2 sn | 1,7 sn |
| L09 | anlatıcı | Bu sefer enerji içeceği. | 19,0 sn | 1,5 sn |
| L10 | anlatıcı | Kalbi hızlanıyor ama oynamaya devam. | 21,0 sn | 2,1 sn |
| L11 | anlatıcı | Ekran bulanıklaşıyor. | 23,6 sn | 1,3 sn |
| L12 | anlatıcı | Lavaboya koşup yüzüne soğuk su çarpıyor. | 25,0 sn | 2,5 sn |
| L13 | anlatıcı | Kendine tokat atıyor. | 27,6 sn | 1,2 sn |
| L14 | oyuncu | Uyumak yok! | 29,2 sn | 0,9 sn |
| L15 | anlatıcı | Mouse elinde, gözleri açık… | 30,6 sn | 1,9 sn |
| L16 | anlatıcı | ama beyni saniyelerce uyuyor. | 32,6 sn | 1,9 sn |
| L17 | anlatıcı | Mikro uyku. | 34,6 sn | 1,0 sn |
| L18 | anlatıcı | Farkında bile değil. | 35,8 sn | 1,2 sn |
| L19 | anlatıcı | Elleri titriyor, başı zonkluyor. | 37,5 sn | 2,0 sn |
| L20 | anlatıcı | Odanın köşesinde bir gölge kıpırdıyor. | 39,6 sn | 2,4 sn |
| L21 | anlatıcı | Ama orada kimse yok. | 42,2 sn | 1,4 sn |
| L22 | anlatıcı | Son bir kahveye uzanıyor… | 43,8 sn | 1,5 sn |
| L23 | anlatıcı | ve fincan elinden düşüyor. | 45,4 sn | 1,6 sn |
| L24 | anlatıcı | Ekran kararıyor. | 48,6 sn | 1,2 sn |
| L25 | anlatıcı | Vücudu, onun vermediği kararı verdi. | 50,0 sn | 2,4 sn |
| L26 | anlatıcı | Uykuyla savaşırsın, ama o her zaman kazanır. | 52,6 sn | 2,8 sn |

Satırlar `voice/satirlar.json` dosyasında. Ses gelince bu zamanlar gerçek sürelere göre kaydırılacak.

**Tempo:** 99 kelime 56 saniyede, saniyede 1,8 kelime. Konuşma yaklaşık 41 saniye sürüyor, 15 saniye sözsüz (%27). Referans aralığında: r03'ün hook'u saniyede 2,4 kelime ve 9 saniye sözsüz. Bu metin 50 saniyeye ancak anlatıcı saniyede 2,8 kelimeyle hızlanırsa sığıyor; o hızda sakin anlatıcı stili bozuluyor. Bu yüzden 56 saniye seçildi.

## Set ve ışık

- **Oda:**
  - Karanlık bir oyuncu odası. Tek ışık kaynağı monitör.
  - Oyun ekranı turuncu-kehribar tonda, böylece karakterin kenar ışığı sıcak kalıyor; duvarlar ise soğuk mor-gri.
  - Masada klavye, mouse, kulaklık. Sandalye oyuncuya bağlı (`CHAIR.hip`).
  - Arkada pencere (gece gökyüzü, ay), duvar saati, poster, köşede kapı ve kapı askısında bir mont.
- **Banyo (yalnızca 30. saat):** lavabo, ayna, tavanda tek ve soğuk bir ampul.
- **HUD:** sağ üstte büyük, parlayan turuncu sayaç: "0. SAAT", "8. SAAT", "20. SAAT"… Altında ☕ ve ⚡ sayacı. Dar bantta sayaç bantla birlikte aşağı kayıyor ve soğuyor.
- **Masada biriken şeyler:**

  | Saat | Boş fincan | Enerji içeceği kutusu |
  |---|---|---|
  | 0 | 0 | 0 |
  | 8 | 1 | 0 |
  | 20 | 3 | 1 |
  | 30 | 4 | 3 |
  | 40 | 6 | 4 |
  | 50 | 8 | 6 |

- **Bölüm geçişi:** sayaç rakamları hızla dönüyor, kısa bir glitch geliyor ve saat ilerliyor. Pencerede gece, gündüz ve tekrar gece geçiyor: 50 saat iki geceye denk geliyor.

## Sinema bandı

Bant 62 pikselde duruyor ve üç yerde 128 piksele kapanıyor: vücudun uykuya karşı kaybettiği anlarda. Kapalıyken görüntü soğuyor, kapanırken alçak bir kabarma duyuluyor.

| Saniye | Nerede | Neden |
|---|---|---|
| 32,6–35,6 | "ama beyni saniyelerce uyuyor" (40. saat) | Mikro uyku. Görüntü donuyor, oyun sesi kısılıyor, gözler açık. Karakter irkilince bant açılıyor |
| 40,4–42,0 | köşedeki gölge | Gölge kıpırdıyor. "Ama orada kimse yok" sözünde kesme geliyor ve bant açılıyor: köşede sadece askıdaki mont var |
| 45,4–48,4 | düşen fincan | Ağır çekim: fincan elden kayıp yere iniyor ve 47,9'da kırılıyor |

Toplam 7,6 saniye, sürenin %14'ü (referans hook'larında %0–22).

## Planlar (22 plan)

| Saniye | Plan | Ne oluyor |
|---|---|---|
| 0–3,6 | oda geniş | Karanlık oda, monitörün ışığı ve arkadan oyuncu silüeti. Kamera yavaşça itiyor. Sayaç: 0. SAAT |
| 3,6–6,3 | başlık | Pencere önünde başlık kartı: üstte küçük krem "50 SAAT UYKUSUZ", altta büyük turuncu "UYKUYLA SAVAŞ". "Boom" sesi geliyor |
| 6,3–7,4 | duvar saati | Saat 00:00. Dışarıda ay var |
| 7,4–8,6 | oyuncu yakın | Kulaklıkla, sırıtarak: "Bir maç daha." |
| 8,6–9,8 | eller | Klavye ve mouse'ta hızlı tıklama, ekranda turuncu patlamalar. Yüzü "grin" |
| 9,8–10,2 | geçiş | Sayaç 0 → 8 |
| 10,2–12,0 | göz yakın | Göz kapakları yarıya iniyor, yüz "tired" |
| 12,0–15,0 | kahve | Fincanı alıyor. Yudum: yarım saniyede yukarı, yarım saniye dudakta (gözler kapalı), yarım saniyede aşağı |
| 15,0–16,8 | masa | Boş fincan masaya konuyor. "şimdilik" sözünde gözler yeniden yarıya iniyor |
| 16,8–17,2 | geçiş | Sayaç 8 → 20. Pencerede gün ağarıyor ve kararıyor |
| 17,2–19,0 | esneme | Yüz "yawn", kafası öne düşüp irkiliyor |
| 19,0–21,0 | kutu | Yakın plan: kutunun kapağı "tsss" diye açılıyor, bir dikişte içiliyor |
| 21,0–23,2 | kalp | Göğsünde nabızla atan sıcak bir halka, ses efekti kalp atışı. Masada 3 fincan ve 1 kutu. Oynamaya devam ediyor |
| 23,2–25,0 | ekran bakışı | Sayaç 20 → 30. Oyuncunun gözünden monitör: görüntü bulanıklaşıp kayıyor |
| 25,0–27,4 | banyo | Lavaboya koşuyor, iki avuç suyla yüzüne su çarpıyor; damlalar sıçrıyor |
| 27,4–29,0 | ayna | Aynada yansıması (sözsüz tanık). Kendine hafif bir tokat atıyor; kamerada kısa bir sarsıntı (`kick`) |
| 29,0–30,2 | ayna yakın | Yumruklarını sıkıp "Uyumak yok!" diyor, yüz "smug" |
| 30,2–32,6 | masa | Sayaç 30 → 40. Elinde mouse, gözleri açık. Masada 6 fincan ve 4 kutu |
| 32,6–35,6 | mikro uyku | Bant kapanıyor. Gözler açık ve donuk, ekrandaki karakter ölüyor; ses boğuklaşıyor. "Mikro uyku." sözünde ekranda kısa bir "z" beliriyor. Sonra irkiliyor |
| 35,6–37,1 | irkilme | Bant açılıyor. "Farkında bile değil": hiçbir şey olmamış gibi tıklamaya devam ediyor |
| 37,1–39,6 | eller yakın | Sayaç 40 → 50. Mouse'taki el titriyor, şakaklarında nabız halkaları |
| 39,6–42,2 | köşe | Omzunun üstünden karanlık köşeye bakış. Bant kapanıyor, uzun bir gölge yavaşça kıpırdıyor (korkutucu değil, belirsiz) |
| 42,2–43,8 | köşe aydınlık | Kesme, bant açılıyor. Köşede sadece kapı askısında asılı bir mont var |
| 43,8–45,4 | uzanış | Masada 8 fincan ve 6 kutu. Titreyen eli son fincana uzanıyor |
| 45,4–48,4 | fincan düşüyor | Bant kapanıyor, ağır çekim. Fincan parmaklardan kayıyor ve yere düşüp kırılıyor (47,9); kırılma sesi geliyor |
| 48,4–50,0 | ekran | Monitör sönüyor, oda kararıyor. Yalnızca monitörün bekleme ışığı ve pencereden ay ışığı kalıyor |
| 50,0–52,6 | yığılma | Ay ışığında karakter sandalyeden yavaşça kayıp yere yığılıyor. Yüz huzurlu, gözler kapalı |
| 52,6–56,5 | son | Kamera yavaşça çekiliyor. Yerde uyuyor, nefes alıp veriyor, başının üstünde tek bir "z" süzülüyor. Kararma |

Final dramatik ama korkunç değil: kan yok, yaralanma yok. Gölge ve mont sahnesi bir yanılsama olarak çözülüyor. Son karede karakterin yalnızca uyuduğu açık.

**Kesme sıklığı:** 56 saniyede 21 kesme ve 5 geçiş, 10 saniyede yaklaşık 4,6 (referansta 2,4–4,8).

## Ses

- **Müzik:** yumuşak, sinematik. Başlıkta bir "boom". Her bölümde biraz daha alçak ve boğuk bir müzik.
- **Efektler:** kahve yudumu, kutu açılışı, su, tokat, kalp atışı, fincanın kırılması, monitörün kapanma "tık"ı, son karede nefes.
- **Bant kapanınca:** alçak bir kabarma.
- **Mikro uykuda:** oyunun sesi yarım saniye boyunca boğuklaşıp kesiliyor.

## Olgular

| İddia | Dayanak | Not |
|---|---|---|
| Mikro uyku: gözler açıkken bile beyin saniyelerce "uyuyabilir" | Uyku yoksunluğu araştırmalarında tanımlı. Birkaç saniye sürüyor ve kişi çoğu zaman fark etmiyor | Metinde "saniyelerce" denildi |
| Kafein ve enerji içeceği kalp atışını hızlandırabilir | Bilinen yan etki | Abartılmadı: "Kalbi hızlanıyor" |
| Uzun uykusuzlukta algı bozuklukları ve görsel yanılsamalar | Uyku yoksunluğu çalışmalarında bildiriliyor | Gölge yanılsama olarak gösteriliyor. Kesin saat iddiası yok |
| Vücut sonunda uykuyu zorla alır | Uyku baskısı (adenozin) birikiyor; mikro uykular sıklaşıyor | Final: düşüp bayılma değil, uykuya yenilme |

Bunlar yayından önce kaynaklarıyla doğrulanmalı. Video, uykusuzluğu özendirmiyor; sonundaki ders tersini söylüyor.
