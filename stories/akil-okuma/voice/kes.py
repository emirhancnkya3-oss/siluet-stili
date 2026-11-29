# kes.py : cuts the ElevenLabs take (one narrator, the whole text in one piece) into lines and lays them out on the timeline.
#   python voice/kes.py            (from stories/akil-okuma/)
# In:  voice/ham/Akil-Anlatici.mp3, voice/whisper.json (word times from faster-whisper small, Turkish: [start, end, word])
# Out: voice/satir/L01.wav .. L19.wav, voice/satirlar.json (id, who, text, start on the timeline, length, word times)
#
# The take was split at its silences (ffmpeg silencedetect, -40 dB, >= 0.25 s): 19 pieces, i.e. 18 lines and the narrator's
# pause in "Herkes… | sadece kendini düşünüyormuş." The transcript is matched to the script word by word, in order: a suffix
# token ("'ya") joins its word, and each word time is clamped into its piece (whisper put "sadece" before the pause).
import json, subprocess, pathlib
import numpy as np

SR = 48000
V = pathlib.Path(__file__).parent
TAKE = V / 'ham' / 'Akil-Anlatici.mp3'

PIECES = [
 (0.00, 3.78, 'Bir sabah uyandın ve herkesin aklından geçeni duyabiliyorsun.'),
 (4.27, 5.72, 'Kulağa harika geliyor, değil mi?'),
 (6.24, 6.64, 'Bekle.'),
 (7.33, 8.37, 'Metroya biniyorsun.'),
 (8.76, 12.01, 'Yüz kişinin düşüncesi aynı anda kafanın içinde bağırıyor.'),
 (12.35, 13.21, 'Kapatamıyorsun.'),
 (13.71, 15.71, 'Kulaklık takıyorsun, işe yaramıyor.'),
 (16.23, 20.63, 'İşte patronun sana gülümsüyor… ama aklından seni kovmayı geçiriyor.'),
 (21.25, 23.91, 'En yakın arkadaşın "harika görünüyorsun" diyor.'),
 (24.34, 26.28, 'Düşüncesi bambaşka bir şey söylüyor.'),
 (26.96, 28.11, 'Doğum günün yaklaşıyor.'),
 (28.44, 30.81, 'Sürpriz partiyi bir hafta önceden duyuyorsun.'),
 (31.09, 32.43, 'Gece bile kurtuluş yok.'),
 (32.76, 35.53, 'Komşunun düşünceleri duvarın arkasından sızıyor.'),
 (36.16, 38.43, 'Ama asıl şok bir hafta sonra geliyor.'),
 (38.72, 41.97, 'Herkesin aklını dinledikten sonra bir şey fark ediyorsun:'),
 (42.47, 45.47, 'Kimse seni, senin sandığın kadar düşünmüyormuş.'),
 (45.98, 46.52, 'Herkes…'),
 (46.93, 49.08, 'sadece kendini düşünüyormuş.'),
]
NUM = {}
# silence before each line on the film's timeline (s): the beats of the picture (the cut into the metro, the boss, the night,
# the turn "Ama asıl şok…", the pause before the last word)
GAP = [.35, .35, .4, .5, .3, .3, .3, .45, .45, .3, .45, .3, .55, .3, .7, .35, .4, .3, .6]
TAIL = 2.4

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
    ws = [min(max(w, a), b - .15) for w in ws]
    ws = sorted(round(start + lead + (w - a), 3) for w in ws)
    out.append({'id': lid, 'kim': 'anlatici', 'text': text, 'start': start, 'dur': round(len(x) / SR, 3), 'words': ws})
    t = start + len(x) / SR
DUR = round(t + TAIL, 2)
with open(V / 'satirlar.json', 'w', encoding='utf-8') as fp:
    fp.write('[\n' + ',\n'.join(' ' + json.dumps(L, ensure_ascii=False) for L in out) + '\n]\n')
for L in out: print(L['id'], ' '.join(f'{w}:{x:.2f}' for w, x in zip(L['text'].split(), L['words'])), '| son', round(L['start'] + L['dur'], 2))
print('DUR', DUR)
