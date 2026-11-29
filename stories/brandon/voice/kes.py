# kes.py : cuts the ElevenLabs take (one narrator, the whole text in one piece) into lines and lays them out on the timeline.
#   python voice/kes.py            (from stories/brandon/)
# In:  voice/ham/Brandon.mp3, voice/whisper.json (word times from faster-whisper small, Turkish: [start, end, word])
# Out: voice/satir/L01.wav .. L17.wav, voice/satirlar.json (id, who, text, start on the timeline, length, word times)
#
# The take was split at its silences (ffmpeg silencedetect, -40 dB, >= 0.25 s): 17 pieces. The transcript is matched to the
# script word by word, in order: "1993" and "28" are spread over their spoken words, the recogniser's split words
# ("kuru sıkı", "Sahne de") are joined, and each word time is clamped into its piece. The narrator reads
# "Tetik çekiliyor… ve | fişek…": the pause falls after "ve", so "ve" belongs to L12.
import json, subprocess, pathlib
import numpy as np

SR = 48000
V = pathlib.Path(__file__).parent
TAKE = V / 'ham' / 'Brandon.mp3'

PIECES = [
 (0.00, 3.32, 'Bir film setinde, kurusıkı olması gereken bir silah…'),
 (3.72, 5.63, 'gerçek bir mermi gibi ateş etti.'),
 (6.49, 8.08, 'Yıl bin dokuz yüz doksan üç.'),
 (8.43, 9.94, 'Amerika, Kuzey Karolina.'),
 (10.37, 14.35, 'Yirmi sekiz yaşındaki Brandon Lee, kariyerinin en büyük filmini çekiyor.'),
 (14.67, 17.18, 'Babası, efsane dövüş ustası Bruce Lee.'),
 (17.51, 21.11, 'Filmin neredeyse tamamı çekilmiş. Birkaç hafta sonra da evlenecek.'),
 (21.47, 23.85, 'Sahnede bir oyuncu ona silah doğrultuyor.'),
 (24.10, 26.08, 'İçinde sadece kurusıkı fişek var.'),
 (26.38, 28.24, 'Ama kimsenin bilmediği bir şey var.'),
 (28.58, 32.75, 'Önceki bir çekimden, sahte bir merminin ucu namluda sıkışıp kalmış.'),
 (33.05, 34.03, 'Tetik çekiliyor… ve'),
 (34.35, 37.55, 'fişek, o parçayı gerçek bir mermi gibi fırlatıyor.'),
 (37.95, 39.19, 'Brandon kurtarılamıyor.'),
 (39.49, 42.91, 'Film onsuz tamamlanıyor ve ölümünden sonra vizyona giriyor.'),
 (43.21, 46.28, 'Tıpkı yirmi yıl önce babasının en ünlü filmi gibi.'),
 (46.59, 49.71, "Bugün baba ve oğul, Seattle'da yan yana yatıyor."),
]
NUM = {'1993': 5, '28': 2}
JOIN = {('kuru', 'sıkı'), ('Sahne', 'de')}                     # words the recogniser split in two
# silence before each line on the film's timeline (s): a slow, heavy pace; a long beat for the flash and the dark before
# "Brandon kurtarılamıyor.", and a long quiet tail
GAP = [.45, .3, .6, .3, .35, .4, .35, .45, .3, .35, .35, .4, .25, 1.2, .6, .4, .6]
TAIL = 3.2

def load(a, b):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(TAKE), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32)
    i, j = int(max(0, a - .03) * SR), int(min(len(x) / SR, b + .06) * SR)
    y = x[i:j].copy(); f = int(.012 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y, a - max(0, a - .03)

def save(p, x):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', str(p)], input=x.astype(np.float32).tobytes(), check=True)

tok = json.load(open(V / 'whisper.json', encoding='utf-8'))
merged = []
for s, e, w in tok:
    if merged and (w.startswith("'") or (merged[-1][2].strip('.,?!…'), w.strip('.,?!…')) in JOIN): merged[-1][1] = e; merged[-1][2] += w; continue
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
    ws = [min(max(w, a), b - .15) for w in ws]
    ws = sorted(round(start + lead + (w - a), 3) for w in ws)
    out.append({'id': lid, 'kim': 'anlatici', 'text': text, 'start': start, 'dur': round(len(x) / SR, 3), 'words': ws})
    t = start + len(x) / SR
DUR = round(t + TAIL, 2)
with open(V / 'satirlar.json', 'w', encoding='utf-8') as fp:
    fp.write('[\n' + ',\n'.join(' ' + json.dumps(L, ensure_ascii=False) for L in out) + '\n]\n')
for L in out: print(L['id'], ' '.join(f'{w}:{x:.2f}' for w, x in zip(L['text'].split(), L['words'])), '| son', round(L['start'] + L['dur'], 2))
print('DUR', DUR)
