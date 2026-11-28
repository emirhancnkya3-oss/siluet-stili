# bol.py : splits the ElevenLabs takes into lines and writes the word / caption timings.
#   python bol.py            (from stories/sili-maas/voice/)
# In:  Sili-Anlatici.mp3 (every narrator line in one take), Sili-Kahraman.mp3 (the hero's line),
#      asr_anlatici.json / asr_kahraman.json (faster-whisper "medium", word timestamps: [start, end, word]).
# Out: satir/<id>.wav, satirlar.json (id, who, text, where it starts in the take and in the film), altyazi.json (captions).
# The narrator take is cut at its own pauses (silencedetect, -40 dB). The hero's line goes in right after
# "...iade etmesini istiyor." (take 30.88 s); everything after it moves HERO_GAP seconds later.
import json, subprocess, pathlib
H = pathlib.Path(__file__).parent
HERO_AT, HERO_GAP, CUT = 31.25, 3.0, 31.2          # hero file starts at 31.25 s in the film; narrator after 31.2 s (take) +3.0 s
# [id, take start, take end, text]  (cuts sit in the middle of the pauses)
N = [('N01', 0.00, 1.76, 'Bir sabah uyandığını düşün.'),
     ('N02', 1.76, 5.26, 'Hesabında tam yüz altmış beş milyon peso var.'),
     ('N03', 5.26, 7.46, 'Normal maaşın beş yüz bin peso.'),
     ('N04', 7.46, 9.91, 'Yani tam üç yüz otuz katı.'),
     ('N05', 9.91, 13.65, 'Bu bir hayal değil. Yıl iki bin yirmi iki, Şili.'),
     ('N06', 13.65, 18.30, 'Bir gıda şirketinde çalışan sevkiyat asistanının başına gerçekten geldi.'),
     ('N07', 18.30, 24.20, 'İnsan kaynaklarının bir hatası, ona yirmi yedi buçuk yıllık maaşını tek seferde yatırmıştı.'),
     ('N08', 24.20, 27.42, 'Adam önce dürüst davranıp müdürüne haber veriyor.'),
     ('N09', 27.42, 31.20, 'Şirket, yarın bankaya gidip parayı iade etmesini istiyor.'),
     ('N10', 31.20, 32.52, 'Ertesi gün…'),
     ('N11', 32.52, 36.98, 'telefonlar susuyor. Üç gün boyunca aramalar, mesajlar…'),
     ('N12', 36.98, 37.98, 'cevap yok.'),
     ('N13', 37.98, 40.49, 'Sonra avukatından bir mektup geliyor:'),
     ('N14', 40.49, 41.78, 'istifa ediyorum.'),
     ('N15', 41.78, 43.45, 'Ve ortadan kayboluyor.'),
     ('N16', 43.45, 47.36, 'Şirket dava açıyor. Dava tam üç yıl sürüyor.'),
     ('N17', 47.36, 49.57, 'İki bin yirmi beşte karar çıkıyor:'),
     ('N18', 49.57, 55.03, 'beraat. Mahkemeye göre suç yoktu. Parayı şirket kendi hatasıyla yatırmıştı.'),
     ('N19', 55.03, 56.75, 'Şirket itiraz ediyor…'),
     ('N20', 56.75, 58.54, 've yine kaybediyor.'),
     ('N21', 58.54, 63.87, 'Bir tuşluk hata… bir çalışanı yirmi yedi buçuk yıl erken emekli etti.')]
film = lambda s: s + (HERO_GAP if s >= CUT - 1e-6 else 0)
def cut(src, a, b, out):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{a:.3f}', '-to', f'{b:.3f}', '-i', str(src), '-ac', '1', '-ar', '48000', str(out)], check=True)
lines = []
for i, a, b, txt in N:
    cut(H / 'Sili-Anlatici.mp3', a, b, H / 'satir' / f'{i}.wav')
    lines.append({'id': i, 'kim': 'anlatici', 'text': txt, 'kayit': [a, b], 'film': round(film(a), 3)})
cut(H / 'Sili-Kahraman.mp3', 0, 2.93, H / 'satir' / 'K01.wav')
lines.insert(9, {'id': 'K01', 'kim': 'kahraman', 'text': 'Tamam, yarın ilk iş bankaya giderim.', 'kayit': [0, 2.93], 'film': HERO_AT})
json.dump(lines, open(H / 'satirlar.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# captions: [shown text, how many ASR words it covers]; numbers are shown as digits, the way the viewer reads them
WA = [[film(a), b + film(a) - a, w] for a, b, w in json.load(open(H / 'asr_anlatici.json', encoding='utf-8'))]
WK = [[a + HERO_AT, b + HERO_AT, w] for a, b, w in json.load(open(H / 'asr_kahraman.json', encoding='utf-8'))]
# whisper heard "hata… bir" as one word (59.70-60.74 in the take); the pause after "hata…" is 60.00-60.38 (silencedetect)
k = next(j for j, w in enumerate(WA) if w[2] == 'Bir' and w[0] > 60)
WA[k:k + 1] = [[film(59.70), film(60.00), 'hata'], [film(60.38), film(60.74), 'bir']]
# whisper stretches the last word before a pause into the pause: end every word at the pause (silencedetect starts)
PAUSE = [film(x) for x in (1.536, 5.033, 7.37, 9.617, 13.46, 18.088, 23.953, 27.34, 30.88, 32.247, 36.777, 37.752, 40.242, 41.54, 43.228, 47.124, 49.364, 54.796, 56.508, 58.179, 60.0)]
for w in WA:
    p = [x for x in PAUSE if w[0] < x < w[1]]
    if p: w[1] = p[0]
CAP = [('Bir sabah', 2), ('uyandığını düşün.', 2), ('Hesabında tam', 2), ('165 milyon peso var.', 4), ('Normal maaşın', 2), ('500 bin peso.', 3),
       ('Yani tam', 2), ('330 katı.', 2), ('Bu bir hayal değil.', 4), ('Yıl 2022, Şili.', 3), ('Bir gıda şirketinde', 3),
       ('çalışan sevkiyat asistanının', 3), ('başına gerçekten geldi.', 3), ('İnsan kaynaklarının', 2), ('bir hatası,', 2),
       ('ona 27,5 yıllık', 4), ('maaşını tek seferde', 3), ('yatırmıştı.', 1), ('Adam önce dürüst davranıp', 4), ('müdürüne haber veriyor.', 3),
       ('Şirket, yarın bankaya', 3), ('gidip parayı', 2), ('iade etmesini istiyor.', 3),
       ('K', 'Tamam,', 1), ('K', 'yarın ilk iş bankaya giderim.', 5),
       ('Ertesi gün…', 2), ('telefonlar susuyor.', 2), ('Üç gün boyunca', 3), ('aramalar, mesajlar…', 2), ('cevap yok.', 2),
       ('Sonra avukatından', 2), ('bir mektup geliyor:', 3), ('“İstifa ediyorum.”', 2), ('Ve ortadan kayboluyor.', 3),
       ('Şirket dava açıyor.', 3), ('Dava tam üç yıl sürüyor.', 5), ("2025'te", 2), ('karar çıkıyor:', 2), ('Beraat.', 1),
       ('Mahkemeye göre suç yoktu.', 4), ('Parayı şirket', 2), ('kendi hatasıyla yatırmıştı.', 3), ('Şirket itiraz ediyor…', 3),
       ('ve yine kaybediyor.', 3), ('Bir tuşluk hata…', 3), ('bir çalışanı', 2), ('27,5 yıl erken', 4), ('emekli etti.', 2)]
out, ia, ik = [], 0, 0
for c in CAP:
    hero = c[0] == 'K'; txt, n = (c[1], c[2]) if hero else c
    src = WK if hero else WA; i0 = ik if hero else ia
    ws = src[i0:i0 + n]; assert len(ws) == n, txt
    out.append({'t0': round(ws[0][0], 3), 't1': round(ws[-1][1], 3), 'text': txt, 'kim': 'kahraman' if hero else 'anlatici',
                'words': [[round(w[0], 3), round(w[1], 3)] for w in ws]})
    if hero: ik += n
    else: ia += n
assert ia == len(WA) and ik == len(WK), (ia, len(WA), ik, len(WK))
out.sort(key=lambda c: c['t0'])
json.dump(out, open(H / 'altyazi.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(lines), 'lines,', len(out), 'captions, last word ends', out[-1]['t1'])
