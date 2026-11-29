# kes.py : cuts the ElevenLabs take (one narrator, the whole text in one piece) into lines and lays them out on the timeline.
#   python voice/kes.py            (from stories/morca/)
# In:  voice/ham/Morca.mp3, voice/whisper.json (word times from faster-whisper small, Turkish: [start, end, word])
# Out: voice/satir/L01.wav .. L16.wav, voice/satirlar.json (id, who, text, start on the timeline, length, word times)
#
# The take was split at its silences (ffmpeg silencedetect, -40 dB, >= 0.25 s): 16 pieces. The transcript is matched to the
# script word by word, in order: "2023" and "37" are spread over their spoken words, a suffix token ("'nin") joins its word,
# and each word time is clamped into its piece (whisper put "ama" and "Mağaracılığa" a few tenths early, before the pause).
import json, subprocess, pathlib
import numpy as np

SR = 48000
V = pathlib.Path(__file__).parent

# pieces of the take: [start, end] (the silences around them) and the script's text
PIECES = [
 (0.00, 2.78, 'Düşün ki yerin bin metre altındasın…'),
 (3.22, 5.09, 've midende kanama başladı.'),
 (5.96, 8.84, 'Yıl iki bin yirmi üç. Mersin, Anamur.'),
 (9.21, 12.40, "Türkiye'nin en derin mağaralarından biri: Morca."),
 (12.76, 16.15, 'Amerikalı mağaracı Mark Dickey, mağarayı haritalamak için orada.'),
 (16.44, 18.02, 'Ama bir anda yere yığılıyor.'),
 (18.32, 19.78, 'Yukarı tırmanacak gücü yok.'),
 (20.08, 21.39, 'Yukarıda alarm çalıyor.'),
 (21.67, 30.60, "Türkiye'den ve Avrupa'nın dört bir yanından kurtarıcılar Anamur'a koşuyor. Doktorlar mağaraya iniyor. Yerin yüzlerce metre altında ona kan veriyorlar."),
 (30.88, 37.90, 'Kurtarıcılar dar geçitleri genişletiyor, iplerle makara sistemleri kuruyor. Sedyeyi metre metre yukarı çekiyorlar.'),
 (38.16, 43.56, 'Dokuz gün sonra, gece yarısını otuz yedi geçe… Mark yeniden gökyüzünü görüyor.'),
 (43.88, 45.63, 'Çıkınca ilk sözü şu oluyor:'),
 (45.93, 48.12, '"Tekrar yerin üstünde olmak harika."'),
 (48.58, 51.35, 'Peki bu kadar şeyden sonra ilk planı ne?'),
 (51.72, 53.14, 'Mağaracılığa devam etmek.'),
 (53.42, 55.48, "Hatta Morca'ya geri dönmek."),
]
NUM = {'2023': 4, '37': 2}                                     # spoken as "iki bin yirmi üç", "otuz yedi"

# silence before each line on the film's timeline (s): the beats of the picture (the year card, the fall, the sky, the quote)
GAP = [.5, .45, .7, .35, .35, .45, .55, .35, .45, .35, .35, .45, .45, .55, .35, .35]
TAIL = 1.7

def load(a, b):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(V / 'ham' / 'Morca.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32)
    i, j = int(max(0, a - .03) * SR), int(min(len(x) / SR, b + .06) * SR)
    y = x[i:j].copy(); f = int(.012 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y, a - max(0, a - .03)

def save(p, x):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', str(p)], input=x.astype(np.float32).tobytes(), check=True)

# the transcript as a list of word start times, one per spoken script word
tok = json.load(open(V / 'whisper.json', encoding='utf-8'))
merged = []
for s, e, w in tok:
    if w.startswith("'") and merged: merged[-1][1] = e; continue
    merged.append([s, e, w])
times = []
for k, (s, e, w) in enumerate(merged):
    n = NUM.get(w.strip('.,?!'), 1)
    nxt = merged[k + 1][0] if k + 1 < len(merged) else e
    times += [s + (nxt - s) * i / n * .9 for i in range(n)]
nwords = sum(len(t.split()) for _, _, t in PIECES)
assert len(times) == nwords, (len(times), nwords)

(V / 'satir').mkdir(exist_ok=True)
out, t, wi = [], 0.0, 0
for n, ((a, b, text), gap) in enumerate(zip(PIECES, GAP), 1):
    lid = f'L{n:02d}'
    x, lead = load(a, b)
    t += gap; start = round(t - lead, 3)
    save(V / 'satir' / f'{lid}.wav', x)
    k = len(text.split()); ws = times[wi:wi + k]; wi += k
    ws = [min(max(w, a), b - .15) for w in ws]                       # clamp into the piece
    ws = [round(start + lead + (w - a), 3) for w in ws]
    out.append({'id': lid, 'kim': 'anlatici', 'text': text, 'start': start, 'dur': round(len(x) / SR, 3), 'words': ws})
    t = start + len(x) / SR
DUR = round(t + TAIL, 2)
with open(V / 'satirlar.json', 'w', encoding='utf-8') as fp:
    fp.write('[\n' + ',\n'.join(' ' + json.dumps(L, ensure_ascii=False) for L in out) + '\n]\n')
for L in out: print(f"{L['id']} {L['start']:6.2f} -> {L['start'] + L['dur']:6.2f}  {L['text']}")
print('DUR', DUR)
