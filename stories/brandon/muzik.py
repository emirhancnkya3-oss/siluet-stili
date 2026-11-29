# muzik.py : score, ambience and the few sound effects of "Brandon" (run by engine/audio/mix.py with its names).
# D minor, 60 bpm, slow and grave: a soft piano over a string-like pad. It stops at the flash (no gunshot, only a dull low
# swell), a single piano note for the empty chair, and it fades to nothing over the cemetery, where only the rain is left.
# The music sits about 12 dB under the voice (the last short's music was felt too loud); effects are minimal.
B = 1.0
def chord(t, names, dur, amp=.05, bright=900): put(mus, t, pad([hz(n) for n in names], dur, amp, bright))

prog = [(0, ['D3', 'A3', 'F4']), (4.0, ['Bb2', 'F3', 'D4']), (8.0, ['F2', 'C3', 'A3']), (12.0, ['C3', 'G3', 'E4']),
        (16.0, ['D3', 'A3', 'F4']), (20.0, ['Bb2', 'F3', 'D4']), (24.0, ['G2', 'D3', 'Bb3']), (28.0, ['A2', 'E3', 'C#4'])]
for t0, notes in prog: chord(t0, notes, 4.4, .05, 900)
mel = ['A4', None, 'F4', 'E4', 'D4', None, 'F4', None, 'C5', None, 'A4', 'G4', 'F4', None, 'E4', None,
       'A4', None, 'F4', 'E4', 'D4', None, 'Bb4', 'A4', 'G4', None, 'F4', None, 'E4', None, None, None]
for i, n in enumerate(mel):
    if n: put(mus, .3 + i * B, piano(hz(n), 2.6, .42))
# the barrel (29.1 - 37.85): the harmony holds and darkens, a slow heartbeat-like low note
chord(32.0, ['A2', 'D3', 'F3', 'Bb3'], 5.9, .055, 700)
for i in range(6): put(mus, 32.2 + i * .95, piano(hz('D2'), 1.0, .35))
# the flash: the music stops; darkness: a very low drone only
chord(38.0, ['D2', 'A2'], 1.7, .035, 300)
# the empty chair, the screen, the twenty years: one piano line, sparse
chord(39.6, ['D3', 'F3', 'A3'], 5.0, .04, 800)
for i, n in enumerate(['D5', None, 'C5', 'A4', None, 'F4', 'G4', 'A4', None]):
    if n: put(mus, 39.8 + i * 1.0, piano(hz(n), 2.8, .38))
chord(44.6, ['Bb2', 'F3', 'D4'], 4.6, .045, 900)
# the cemetery: a last chord that fades into the rain; then silence
chord(48.9, ['D3', 'A3', 'F4'], 4.2, .04, 800)
put(mus, 49.1, piano(hz('D4'), 3.5, .3)); put(mus, 50.6, piano(hz('A3'), 3.5, .25))
mus = reverb(mus, 3.2, .38)
tt = np.arange(N) / SR
fade = np.clip((53.6 - tt) / 2.2, 0, 1)                                   # the music fades out over the cemetery
cut = 1 - np.clip(np.minimum((tt - 37.85) / .03, (39.55 - tt) / .3), 0, 1) * .85   # it stops at the flash
mus *= .62 * fade * cut                                                     # ~12 dB under the voice while he speaks

# ambience: a faint hum on the stage, the rain in the cemetery
def win(a, b, f=.4): return np.clip(np.minimum((tt - a) / f, (b - tt) / f), 0, 1)
stage = win(0, 6.3) + win(10.3, 14.65) + win(17.7, 19.9) + win(21.65, 24.5) + win(39.6, 43.4)
amb[:] = band(noise(N), 60, 400) * .012 * stage + band(noise(N), 1200, 9000) * .035 * win(48.9, DUR, 1.0)

FX = .6
def sfx_extra(c):
    t0, s, g = c['t'], c['s'], c.get('g', 1.0) * FX
    if s == 'klaket':                                                     # the clapperboard: a soft wooden clack
        put(sfx, t0, band(noise(int(.05 * SR)), 800, 5000) * env(int(.05 * SR), .0005, .012) * .45, g); put(sfx, t0, thud(.15), g)
    elif s == 'flas':                                                     # no gunshot: only a dull, low swell under the white flash
        n = int(1.4 * SR); x = np.arange(n) / SR; put(sfx, t0, np.sin(2 * np.pi * (40 + 20 * np.exp(-x * 3)) * x) * env(n, .02, .5) * .35, g)
    elif s == 'yagmur': pass                                              # the rain is in the ambience
    else: return False
    return True
