# muzik.py : score, ambience and sound effects for "Akıl Okuma" (run by engine/audio/mix.py with its names).
# E minor, 96 bpm: curious and a little mysterious. A celesta / pizzicato motif wakes with him; it tightens in the metro,
# sneaks along in the office, goes quiet at night, comes back for "Ama asıl şok…" and ends on a thoughtful open chord.
# Effects stay under the voice.
B = 60 / 96
def chord(t, names, dur, amp=.06, bright=1200): put(mus, t, pad([hz(n) for n in names], dur, amp, bright))
def motif(t0, notes, step, vel=.5, kind='bell'):
    for i, n in enumerate(notes):
        if n: put(mus, t0 + i * step, bell(hz(n), 1.4, vel) if kind == 'bell' else pluck(hz(n), .5, .5) * vel * 1.6)

M1 = ['E5', 'G5', 'B5', 'A5', None, 'F#5', 'G5', 'E5']
# 0 - 7.2: waking up: celesta motif over a soft pad; the freeze on "Bekle." cuts it
chord(0, ['E3', 'B3', 'G4'], 6.4, .05, 1400)
motif(.3, M1 + M1, B / 2, .45)
for i in range(int(6.0 / B)): put(mus, .3 + i * B, pluck(hz(['E3', 'B2', 'G3', 'B2'][i % 4]), .4, .5) * .8)
# 7.2 - 15.9: the metro: the motif low and tight, a pulse that speeds up, a dense cluster in the crush
chord(7.2, ['E2', 'B2', 'E3'], 8.8, .065, 700)
t = 7.3; k = 0
while t < 15.8:
    put(mus, t, pluck(hz(['E2', 'G2', 'E2', 'F#2'][k % 4]), .35, .4) * .9); t += B / 2 if t < 8.6 else B / 3; k += 1
chord(8.7, ['E3', 'F3', 'Bb3', 'B3'], 3.6, .04, 1800)
# 15.9 - 30.7: the office: a sneaking pizzicato bass line and the motif in fragments
chord(15.9, ['E3', 'G3', 'B3'], 14.8, .04, 1000)
walkb = ['E2', 'G2', 'A2', 'B2', 'C3', 'B2', 'A2', 'G2']
for i in range(int(14.6 / (B / 2))): put(mus, 16.0 + i * B / 2, pluck(hz(walkb[i % 8]), .3, .4) * (.9 if i % 2 == 0 else .55))
motif(18.6, ['B5', None, 'A#5', 'B5'], B / 2, .4)                       # the boss's thought
motif(23.2, ['G5', 'F#5', 'E5'], B / 2, .35)                            # the eye-roll
motif(28.3, ['E5', 'G5', 'B5', 'E6'], B / 3, .35)                       # the party, a week early
# 30.7 - 35.85: night: almost nothing; a low drone and a few muffled notes through the wall
chord(30.7, ['E2', 'B2'], 5.3, .05, 450)
for i, n in enumerate(['B3', 'G3', 'F#3', 'E3']): put(mus, 32.8 + i * .7, band(piano(hz(n), 1.0, .4), 100, 700))
# 35.85 - 51.7: "Ama asıl şok…": the motif returns; it opens and comes to rest on a thoughtful open chord
chord(35.85, ['E3', 'B3', 'G4'], 6.8, .05, 1300)
motif(36.0, M1 + M1, B / 2, .45)
chord(42.4, ['C3', 'G3', 'E4'], 3.6, .06, 1500)
chord(45.9, ['A2', 'E3', 'B3', 'E4'], 6.0, .06, 1400)
for i, n in enumerate(['E5', 'D5', 'B4', 'A4', 'G4', 'A4', 'B4', None, 'E5']):
    if n: put(mus, 42.5 + i * B * .9, piano(hz(n), 2.0, .45))
mus = reverb(mus, 2.4, .3)
mus *= .56                                                         # -5 dB: the music sat too high under the voice (v1)
# the freeze on "Bekle.": the music stops dead for a moment
tt = np.arange(N) / SR
def dip(a, b, depth, fade=.05):
    k = np.clip(np.minimum((tt - a) / fade, (b - tt) / fade), 0, 1); return 1 - depth * k
mus_gain = dip(6.27, 7.15, .95)

# ambience: birds in the morning, the metro's rumble, the office hum, crickets at night, the city in the square
def win(a, b, f=.3): return np.clip(np.minimum((tt - a) / f, (b - tt) / f), 0, 1)
amb[:] = band(noise(N), 40, 260) * .05 * win(7.2, 15.9) + band(noise(N), 100, 800) * .012 * win(15.9, 30.7) + band(noise(N), 150, 1500) * .02 * win(35.85, DUR)
for k in range(10): x = np.arange(int(.12 * SR)) / SR; put(amb, rng.uniform(.5, 6.0), np.sin(2 * np.pi * np.cumsum(3000 + 1200 * np.sin(x * 80)) / SR) * env(len(x), .005, .04) * .03)
for k in range(60):
    t0 = rng.uniform(30.8, 35.8); n = int(.05 * SR); x = np.arange(n) / SR; put(amb, t0, np.sin(2 * np.pi * 4400 * x) * env(n, .003, .012) * .01)
# the murmur of a hundred thoughts in the metro: wordless, filtered voices piling up (formant-like bands of noise)
mur = np.zeros(N)
for f0 in (350, 600, 950, 1400):
    mur += band(noise(N), f0 * .8, f0 * 1.25) * (1 + .6 * np.sin(2 * np.pi * (2.3 + f0 / 900) * tt))
amb[:] += mur * .02 * win(8.65, 12.25, .6) * np.clip((tt - 8.65) / 2.5, 0, 1) + mur * .008 * win(12.25, 15.9)

FX = .7
def tone(f, dur, amp, a=.002, d=.1):
    n = int(dur * SR); x = np.arange(n) / SR; return np.sin(2 * np.pi * f * x) * env(n, a, d) * amp
def sfx_extra(c):
    t0, s, g = c['t'], c['s'], c.get('g', 1.0) * FX
    if s == 'cizir':                                              # "Bekle.": a record scratch
        n = int(.35 * SR); x = np.arange(n) / SR; f = 900 * np.exp(-x * 6) + 120
        put(sfx, t0 - .05, band(noise(n), 400, 5000) * np.abs(np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(n, .002, .12) * .5, g)
    elif s == 'kapi':                                             # the metro doors: a chime and a slide
        put(sfx, t0, tone(988, .5, .08, .005, .25), g); put(sfx, t0 + .25, tone(784, .6, .08, .005, .3), g); put(sfx, t0 + .2, whoosh(.6, 600, 1800, .12), g)
    elif s == 'ugultu': put(sfx, t0, boom(2.0, 70, 40, .25), g)
    elif s == 'boguk': put(sfx, t0, whoosh(.5, 2000, 300, .15, rev=True), g)
    elif s == 'ping': put(sfx, t0, tone(1760, .6, .1, .002, .2), g); put(sfx, t0 + .08, tone(2349, .5, .06, .002, .18), g)
    elif s == 'kalem': n = int(.6 * SR); put(sfx, t0, band(noise(n), 2000, 7000) * env(n, .05, .2) * .06, g)
    elif s == 'sizinti': n = int(3.0 * SR); put(sfx, t0, band(noise(n), 120, 600) * np.sin(np.pi * np.arange(n) / n) ** 2 * .08, g)
    elif s == 'bos': put(sfx, t0, tone(1319, 1.6, .06, .01, .7), g); put(sfx, t0, tone(659, 1.6, .05, .01, .7), g)
    else: return False
    return True
