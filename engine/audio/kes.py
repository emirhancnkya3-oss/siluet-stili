# kes.py : cuts long voice recordings into one wav per sentence and writes word timings (speech recognition).
#   python kes.py <story_dir> <file.mp3>:<kim> [<file.mp3>:<kim> ...]
# For every recording (paths relative to the story folder):
#   1. faster-whisper (large-v3, Turkish, word timestamps) -> voice/asr/<file>.json (cached; delete it to transcribe again)
#   2. words are grouped into sentences (. ? ! end a sentence; "..." does not), segments that hold no sound are dropped
#      (Whisper invents "İzlediğiniz için teşekkür ederim." at the end of silent tails)
#   3. every sentence is cut at the quietest point of the pause around it, 0.08 s of lead and up to 0.25 s of tail
#      -> voice/satir/L01.wav, L02.wav ... (numbered in the order of the arguments, then in time)
# Writes voice/satirlar.json: [{id, kim, text, kaynak, src:[start, end], dur, words:[{w, s, e}]}] with word times relative
# to the start of the clip. voice/duzelt.json (optional) fixes the caption text: {"kelime": {"ateme": "ATM", ...},
# "ifade": {"bir virgül altı": "1,6", ...}}; the sound is not touched.
import sys, json, subprocess, pathlib, re
import numpy as np

SR = 48000
story = pathlib.Path(sys.argv[1]); VO = story / 'voice'
(VO / 'satir').mkdir(parents=True, exist_ok=True); (VO / 'asr').mkdir(parents=True, exist_ok=True)
fix = json.load(open(VO / 'duzelt.json', encoding='utf-8')) if (VO / 'duzelt.json').exists() else {}

def load(p, sr=SR):
    cmd = ['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).copy()
def save(p, x):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', str(p)], input=x.astype(np.float32).tobytes(), check=True)
def db(x): return 20 * np.log10(max(1e-9, float(np.sqrt(np.mean(x ** 2))) if len(x) else 1e-9))

_model = None
def asr(path):
    cache = VO / 'asr' / (path.stem + '.json')
    if cache.exists(): return json.load(open(cache, encoding='utf-8'))
    global _model
    from faster_whisper import WhisperModel
    if _model is None: _model = WhisperModel('large-v3', device='cpu', compute_type='int8')
    segs, _ = _model.transcribe(load(path, 16000), language='tr', word_timestamps=True, beam_size=5)
    out = [{'start': s.start, 'end': s.end, 'text': s.text.strip(), 'no_speech': s.no_speech_prob,
            'words': [{'w': w.word.strip(), 's': w.start, 'e': w.end, 'p': w.probability} for w in s.words]} for s in segs]
    json.dump(out, open(cache, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return out

# frame energy (10 ms) to find the quietest point of a pause
def energy(x):
    h = SR // 100; n = len(x) // h
    return np.sqrt(np.mean(x[:n * h].reshape(n, h) ** 2, 1) + 1e-12)
def quietest(E, a, b):
    i, j = int(a * 100), max(int(a * 100) + 1, int(b * 100))
    return (i + int(np.argmin(E[i:j]))) / 100 if j <= len(E) and j > i else (a + b) / 2

def fix_words(words):
    for k, v in fix.get('ifade', {}).items():          # phrases first: several words become one
        ks = k.split(); i = 0
        while i + len(ks) <= len(words):
            if [re.sub(r'[^\wçğıöşüâîû\']', '', w['w'].lower()) for w in words[i:i + len(ks)]] == ks:
                tail = re.sub(r'^[\w\']+', '', words[i + len(ks) - 1]['w'])
                words[i:i + len(ks)] = [{'w': v + tail, 's': words[i]['s'], 'e': words[i + len(ks) - 1]['e']}]
            i += 1
    for w in words:
        m = re.match(r"^([\w']+)(.*)$", w['w'])
        if m and m[1].lower() in fix.get('kelime', {}): w['w'] = fix['kelime'][m[1].lower()] + m[2]
    return words

lines = []
for arg in sys.argv[2:]:
    fname, kim = arg.rsplit(':', 1); path = story / fname
    x = load(path); E = energy(x); dur = len(x) / SR
    segs = [s for s in asr(path) if db(x[int(s['start'] * SR):int(s['end'] * SR)]) > -40 and s['end'] - s['start'] > .2]   # drop invented segments
    words = []
    for w in (w for s in segs for w in s['words']):
        w = dict(w)
        # Whisper splits "ATM'ye" -> "ATM" + "'ye" and "4,5" -> "4" + ",5": glue the pieces back
        if words and (w['w'].startswith("'") or re.match(r'^,\d', w['w'])): words[-1]['w'] += w['w']; words[-1]['e'] = w['e']
        else: words.append(w)
    sents, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r'[.?!]$', w['w']) and not w['w'].endswith('...'): sents.append(cur); cur = []
    if cur: sents.append(cur)
    for k, sw in enumerate(sents):
        t0, t1 = sw[0]['s'], sw[-1]['e']
        prev_end = sents[k - 1][-1]['e'] if k else 0.0
        next_start = sents[k + 1][0]['s'] if k + 1 < len(sents) else dur
        # the true onset / end: Whisper's word edges are rough, so look for the sound itself inside the pause
        cut_a = quietest(E, prev_end, t0) if k else 0.0
        cut_b = quietest(E, t1, next_start) if k + 1 < len(sents) else dur
        thr = max(E[int(t0 * 100):int(t1 * 100)].max() * .03, 1e-4)
        ia, ib = int(cut_a * 100), int(cut_b * 100)
        loud = np.nonzero(E[ia:ib] > thr)[0]
        on, off = (ia + loud[0]) / 100, (ia + loud[-1] + 1) / 100
        a, b = max(cut_a, on - .08), min(cut_b, off + .25)
        clip = x[int(a * SR):int(b * SR)].copy()
        f = int(.006 * SR); clip[:f] *= np.linspace(0, 1, f); clip[-f:] *= np.linspace(1, 0, f)
        lines.append({'kim': kim, 'kaynak': fname, 'src': [round(a, 3), round(b, 3)], 'clip': clip,
                      'words': fix_words([{'w': w['w'], 's': round(max(0, w['s'] - a), 3), 'e': round(w['e'] - a, 3)} for w in sw])})

meta = []
for i, L in enumerate(lines):
    lid = f'L{i + 1:02d}'
    save(VO / 'satir' / f'{lid}.wav', L.pop('clip'))
    L['text'] = ' '.join(w['w'] for w in L['words']); L['dur'] = round(L['src'][1] - L['src'][0], 3)
    meta.append({'id': lid, **L})
    print(f"{lid} {L['kim']:9s} {L['dur']:5.2f}s  {L['text']}")
json.dump(meta, open(VO / 'satirlar.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(meta), 'lines ->', VO / 'satirlar.json')
