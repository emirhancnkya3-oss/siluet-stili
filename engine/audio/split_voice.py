# split_voice.py : one long narration file (e.g. ElevenLabs, the whole text in one take) -> voice lines + word times.
#   python audio/split_voice.py <story_dir> <voice file> <text file> [--model=medium]
# 1. faster-whisper (Turkish, word timestamps, the text as a prompt) gives the time of every word.
# 2. The text is cut into lines at . : ? ! (one line per sentence; a "Bir:" style label stays with its sentence).
#    Every recognised word is matched to the text in order, so the captions keep YOUR spelling and punctuation.
# 3. Each cut between two lines goes to the quietest 10 ms in the pause between them (RMS envelope), so no word is clipped.
# 4. Writes <story>/voice/satir/L01.wav ... (48 kHz mono, cut exactly there: placed at `start` they rebuild the take)
#    and <story>/voice/satirlar.json: [{id, kim, text, start, end, words: [{w, s, e}]}], times in seconds of the take.
import sys, json, re, subprocess, pathlib
import numpy as np

SR = 48000
story, src, txt = pathlib.Path(sys.argv[1]), sys.argv[2], pathlib.Path(sys.argv[3]).read_text(encoding='utf-8').strip()
opt = dict(a[2:].split('=', 1) for a in sys.argv[4:] if a.startswith('--'))

def load(p, sr):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'],
                                        capture_output=True, check=True).stdout, np.float32).copy()

# ---- 1. recognise
from faster_whisper import WhisperModel
m = WhisperModel(opt.get('model', 'medium'), device='cpu', compute_type='int8')
segs, _ = m.transcribe(load(src, 16000), language='tr', word_timestamps=True, beam_size=5, initial_prompt=txt)
rec = [{'w': w.word.strip(), 's': w.start, 'e': w.end} for s in segs for w in s.words]
# whisper splits "Ahmet'in" into "Ahmet" + "'in": glue pieces that start with an apostrophe
for i in range(len(rec) - 1, 0, -1):
    if rec[i]['w'][:1] in "'’": rec[i - 1]['w'] += rec[i]['w']; rec[i - 1]['e'] = rec[i]['e']; del rec[i]

# ---- 2. the text's words, in sentences
norm = lambda w: re.sub(r"[^\wçğıöşüâîû]", '', w.lower().replace('i̇', 'i').replace('I', 'ı'))
words = txt.split()
sent, cur = [], []
for w in words:
    cur.append(w)
    if re.search(r'[.?!]["”]?$', w) or (w.endswith(':') and len(cur) > 1): sent.append(cur); cur = []
if cur: sent.append(cur)
flat = [w for s in sent for w in s]
# align text words to recognised words (edit-distance alignment on normalised words; joins / splits tolerated)
a, b = [norm(w) for w in flat], [norm(r['w']) for r in rec]
n, k = len(a), len(b)
D = np.zeros((n + 1, k + 1)); D[:, 0] = np.arange(n + 1); D[0, :] = np.arange(k + 1)
for i in range(1, n + 1):
    for j in range(1, k + 1):
        D[i, j] = min(D[i - 1, j] + 1, D[i, j - 1] + 1, D[i - 1, j - 1] + (0 if a[i - 1] == b[j - 1] else .6 if a[i - 1][:3] == b[j - 1][:3] else 1.2))
i, j, match = n, k, {}
while i and j:
    c = 0 if a[i - 1] == b[j - 1] else .6 if a[i - 1][:3] == b[j - 1][:3] else 1.2
    if D[i, j] == D[i - 1, j - 1] + c: match.setdefault(i - 1, []).append(j - 1); i -= 1; j -= 1
    elif D[i, j] == D[i, j - 1] + 1: match.setdefault(i - 1, []).append(j - 1); j -= 1     # extra recognised piece -> same text word
    else: i -= 1
tw = []
for i, w in enumerate(flat):
    js = match.get(i)
    if js: tw.append({'w': w, 's': min(rec[j]['s'] for j in js), 'e': max(rec[j]['e'] for j in js)})
    else: tw.append({'w': w, 's': None, 'e': None})
for i, x in enumerate(tw):                       # a text word with no match: between its neighbours
    if x['s'] is None:
        p = next((tw[q]['e'] for q in range(i - 1, -1, -1) if tw[q]['e'] is not None), 0)
        nx = next((tw[q]['s'] for q in range(i + 1, len(tw)) if tw[q]['s'] is not None), p + .3)
        x['s'], x['e'] = p, nx

# ---- 3. cut in the quietest point of every pause
x = load(src, SR); hop = SR // 100
rms = np.sqrt(np.convolve(x ** 2, np.ones(hop * 2) / (hop * 2), 'same')[::hop] + 1e-12)
db = 20 * np.log10(rms)
lines, pos = [], 0
for s in sent: lines.append(tw[pos:pos + len(s)]); pos += len(s)
cuts = [0.0]
for L0, L1 in zip(lines, lines[1:]):
    a0, b0 = L0[-1]['e'] - .15, L1[0]['s'] + .1
    i0, i1 = int(a0 * 100), max(int(a0 * 100) + 1, int(b0 * 100))
    seg = db[i0:i1]; q = np.where(seg <= seg.min() + 3)[0]           # the quiet stretch: the middle of it
    cuts.append((i0 + (q[0] + q[-1]) / 2) / 100)
cuts.append(len(x) / SR)
# speech onset / offset inside each line from the envelope (whisper word edges can be off by a tenth)
floor = np.percentile(db, 8) + 12
out_dir = story / 'voice' / 'satir'; out_dir.mkdir(parents=True, exist_ok=True)
meta = []
for li, (L, c0, c1) in enumerate(zip(lines, cuts, cuts[1:])):
    seg = db[int(c0 * 100):int(c1 * 100)]; on = np.where(seg > floor)[0]
    s0 = c0 + (on[0] / 100 if len(on) else 0); s1 = c0 + (on[-1] / 100 if len(on) else c1 - c0)
    L[0]['s'] = max(L[0]['s'], s0) if abs(L[0]['s'] - s0) < .4 else s0
    lid = f'L{li + 1:02d}'
    y = x[int(c0 * SR):int(c1 * SR)].copy(); f = int(.004 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', str(out_dir / f'{lid}.wav')], input=y.astype(np.float32).tobytes(), check=True)
    meta.append({'id': lid, 'kim': 'anlatici', 'text': ' '.join(w['w'] for w in L), 'start': round(c0, 3), 'end': round(c1, 3),
                 'speech': [round(s0, 3), round(s1, 3)], 'words': [{'w': w['w'], 's': round(w['s'], 3), 'e': round(w['e'], 3)} for w in L]})
json.dump(meta, open(story / 'voice' / 'satirlar.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for L in meta: print(f"{L['id']} {L['start']:6.2f}-{L['end']:6.2f}  speech {L['speech'][0]:6.2f}-{L['speech'][1]:6.2f}  {L['text']}")
