# kes.py : cuts the ElevenLabs recordings into lines and lays them out on the film's timeline.
#   python voice/kes.py            (from stories/uykuyla-savas/)
# In:  voice/ham/Anlatici.mp3 (the narrator's 24 lines in one take), Oyuncu1.mp3, Oyuncu2.mp3 (the player's two lines)
# Out: voice/satir/L01.wav .. L26.wav, voice/satirlar.json (id, who, text, start on the timeline, length, word times)
#
# The narrator take was split at its silences (ffmpeg silencedetect, -40 dB, >= 0.25 s): 26 pieces = 24 lines plus two
# pauses inside a line ("Uyku kaçtı… | şimdilik." and "Uykuyla savaşırsın, | ama o her zaman kazanır."), checked against a
# speech-to-text transcript (faster-whisper small, Turkish). Word times below come from that transcript; they drive the
# word-by-word captions.
import json, subprocess, pathlib
import numpy as np

SR = 48000
V = pathlib.Path(__file__).parent

# narrator pieces in the take: [start, end] in seconds (the silences around them; see the header)
NAR = {
 'L01': (0.0, 4.2675), 'L02': (4.8195, 5.5298), 'L04': (5.8810, 6.9298), 'L05': (7.2255, 8.6626), 'L06': (9.0023, 10.2621),
 'L07': (10.6157, 12.2842), 'L08': (12.6269, 14.4847), 'L09': (14.7866, 16.1619), 'L10': (16.4562, 18.5843), 'L11': (18.8689, 20.1388),
 'L12': (20.4013, 22.6175), 'L13': (22.8709, 24.0214), 'L15': (24.3072, 26.2448), 'L16': (26.5008, 28.4840), 'L17': (28.8613, 29.5867),
 'L18': (29.9164, 30.8827), 'L19': (31.1659, 33.2300), 'L20': (33.5240, 35.5458), 'L21': (35.8527, 36.8273), 'L22': (37.1612, 38.6192),
 'L23': (38.9147, 40.4145), 'L24': (40.7101, 41.6595), 'L25': (41.9720, 44.2097), 'L26': (44.5654, 47.7000)}
PLAY = {'L03': ('Oyuncu1.mp3', 0.0, 1.25), 'L14': ('Oyuncu2.mp3', 0.02, 1.16)}   # the quiet breath after each line is left out

# word times in the narrator take (faster-whisper); the captions show the script's spelling, one entry per word
WORDS = {
 'L01': [0.00, .26, .66, 1.10, 1.92, 2.40, 3.02, 3.52, 3.86], 'L02': [4.82, 5.08], 'L04': [5.90, 6.40], 'L05': [7.23, 7.36, 7.90],
 'L06': [9.00, 9.24, 9.40, 9.70], 'L07': [10.62, 10.86, 11.73], 'L08': [12.63, 13.64, 13.96], 'L09': [14.80, 14.88, 15.16, 15.66],
 'L10': [16.46, 16.74, 17.28, 17.64, 18.10], 'L11': [18.87, 19.18], 'L12': [20.42, 20.82, 21.22, 21.56, 21.88, 22.00], 'L13': [22.88, 23.22, 23.56],
 'L15': [24.34, 24.62, 25.00, 25.76], 'L16': [26.50, 26.66, 27.14, 27.98], 'L17': [28.86, 29.18], 'L18': [29.92, 30.36, 30.52],
 'L19': [31.17, 31.54, 32.30, 32.58], 'L20': [33.52, 33.84, 34.38, 34.54, 34.90], 'L21': [35.85, 35.98, 36.18, 36.46],
 'L22': [37.16, 37.34, 37.52, 37.96, 38.40], 'L23': [38.98, 39.38, 39.86], 'L24': [40.72, 41.02], 'L25': [41.98, 42.58, 42.74, 43.44, 43.82],
 'L26': [44.57, 44.98, 45.66, 46.20, 46.40, 46.62, 46.92], 'L03': [0.0, .18, .52], 'L14': [0.02, .52]}

# the narrator says "uzanıyor ve… fincan elinden düşüyor": the pause falls after "ve", so "ve" belongs to L22's audio
TEXT = {
 'L01': 'Eğer hiç uyumadan saatlerce bilgisayar oynarsan başına neler gelir?', 'L02': 'Gece yarısı.', 'L03': '"Bir maç daha."',
 'L04': 'Enerjisi tavan.', 'L05': 'Göz kapakları ağırlaşıyor.', 'L06': 'Hemen bir fincan kahve.', 'L07': 'Uyku kaçtı… şimdilik.',
 'L08': 'Esniyor, kafası düşüyor.', 'L09': 'Bu sefer enerji içeceği.', 'L10': 'Kalbi hızlanıyor ama oynamaya devam.',
 'L11': 'Ekran bulanıklaşıyor.', 'L12': 'Lavaboya koşup yüzüne soğuk su çarpıyor.', 'L13': 'Kendine tokat atıyor.', 'L14': '"Uyumak yok!"',
 'L15': 'Mouse elinde, gözleri açık…', 'L16': 'ama beyni saniyelerce uyuyor.', 'L17': 'Mikro uyku.', 'L18': 'Farkında bile değil.',
 'L19': 'Elleri titriyor, başı zonkluyor.', 'L20': 'Odanın köşesinde bir gölge kıpırdıyor.', 'L21': 'Ama orada kimse yok.',
 'L22': 'Son bir kahveye uzanıyor… ve', 'L23': 'fincan elinden düşüyor.', 'L24': 'Ekran kararıyor.', 'L25': 'Vücudu, onun vermediği kararı verdi.',
 'L26': 'Uykuyla savaşırsın, ama o her zaman kazanır.'}

# silence before each line on the film's timeline (s): room for the picture's beats (title card, a sip, the crash, the fall)
GAP = {'L01': .3, 'L02': 1.2, 'L03': .3, 'L04': .25, 'L05': .45, 'L06': .25, 'L07': 1.1, 'L08': .45, 'L09': .25, 'L10': .6,
       'L11': .45, 'L12': .3, 'L13': .35, 'L14': .4, 'L15': .45, 'L16': .2, 'L17': .35, 'L18': .55, 'L19': .45, 'L20': .3,
       'L21': .45, 'L22': .45, 'L23': .25, 'L24': 1.05, 'L25': .6, 'L26': .55}
TAIL = 1.5

def load(p, a, b):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                     capture_output=True, check=True).stdout, np.float32)
    i, j = int(max(0, a - .03) * SR), int(min(len(x) / SR, b + .06) * SR)
    y = x[i:j].copy(); f = int(.012 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    return y, a - max(0, a - .03)

def save(p, x):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', str(p)], input=x.astype(np.float32).tobytes(), check=True)

(V / 'satir').mkdir(exist_ok=True)
out, t = [], 0.0
for n in range(1, 27):
    lid = f'L{n:02d}'
    if lid in PLAY: f, a, b = PLAY[lid]; x, lead = load(V / 'ham' / f, a, b); who = 'oyuncu'
    else: a, b = NAR[lid]; x, lead = load(V / 'ham' / 'Anlatici.mp3', a, b); who = 'anlatici'
    t += GAP[lid]
    start = round(t - lead, 3)                                    # the file starts `lead` before the first word
    save(V / 'satir' / f'{lid}.wav', x)
    words = [round(start + lead + (w - a), 3) for w in WORDS[lid]]
    out.append({'id': lid, 'kim': who, 'text': TEXT[lid], 'start': start, 'dur': round(len(x) / SR, 3), 'words': words})
    t = start + len(x) / SR
DUR = round(t + TAIL, 2)
with open(V / 'satirlar.json', 'w', encoding='utf-8') as fp:
    fp.write('[\n' + ',\n'.join(' ' + json.dumps(L, ensure_ascii=False) for L in out) + '\n]\n')
for L in out: print(f"{L['id']} {L['kim']:9s} {L['start']:6.2f} -> {L['start'] + L['dur']:6.2f}  {L['text']}")
print('DUR', DUR)
