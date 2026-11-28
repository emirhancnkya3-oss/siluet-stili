# muzik.py : the score, the ambience and this story's own sound effects for "Uykuyla Savaş".
# engine/audio/mix.py runs this file with its own names (put, pad, piano, bell, pluck, boom, whoosh, click, blip, pop, thud,
# band, env, noise, reverb, hz, rng, SR, N, DUR, cfg, mus, amb). Everything is synthesized; no samples.
# A minor, 92 bpm. The music gets lower and thinner hour by hour, dips during the micro sleep, stops when the screen goes
# dark, and ends on a soft, warm chord over the sleeper.
B = 60 / 92
def chord(t, names, dur, amp=.06, bright=1200): put(mus, t, pad([hz(n) for n in names], dur, amp, bright))

# 0 - 5.8: intro over the dark room; a music box motif; the title lands on the boom (4.72)
chord(0, ['A2', 'E3', 'A3', 'C4'], 5.9, .06, 800)
for i, n in enumerate(['E5', 'C5', 'A4', 'B4', 'C5', 'E5', 'D5']): put(mus, .3 + i * B * .9, bell(hz(n), 2.0, .6))
# 0 h (5.8 - 9.8): the game, full of energy: a quick arpeggio over a bass pulse
prog = [(['A3', 'C4', 'E4', 'A4'], 'A1'), (['F3', 'A3', 'C4', 'F4'], 'F1'), (['C3', 'E3', 'G3', 'C4'], 'C2'), (['G3', 'B3', 'D4', 'G4'], 'G1')]
def arp(t0, t1, step, vel, bright, octave=2.0):
    t, k = t0, 0
    while t < t1:
        notes, bass = prog[k % 4]; dur = 2 * B
        chord(t, notes, dur + .3, .04, bright); put(mus, t, piano(hz(bass), dur + .4, .7 * vel))
        for j in range(int(dur / step)):
            if t + j * step < t1: put(mus, t + j * step, piano(hz(notes[j % 4]) * octave, .5, .42 * vel))
        t += dur; k += 1
arp(5.8, 9.8, B / 4, 1.0, 1500)
# 8 h (9.8 - 16.05): the same tune, slower and softer
arp(9.8, 16.05, B / 2, .75, 1100)
# 20 h (16.05 - 22.95): low pad, a heartbeat bass under the energy drink
chord(16.05, ['A2', 'E3', 'G3', 'C4'], 7.0, .055, 900)
for i in range(int(4.6 / B)): put(mus, 18.4 + i * B, piano(hz('A1'), .4, .6))
# 30 h (22.95 - 30.5): the screen blurs, then the bathroom: a colder, unsettled pad
chord(22.95, ['A2', 'Eb3', 'G3', 'Bb3'], 7.8, .05, 1000)
for i, n in enumerate(['G4', 'Eb4', 'D4', 'Bb3']): put(mus, 23.0 + i * B * 2, bell(hz(n), 2.2, .45))
# 40 h (30.5 - 37.9): a drone; it dips under the micro sleep (mus_gain)
chord(30.5, ['A1', 'E2', 'A2'], 7.6, .07, 500)
for i in range(int(7.0 / (B * 2))): put(mus, 30.6 + i * B * 2, piano(hz('E4'), 1.0, .3))
# 50 h (37.9 - 49.25): sparse, tense; a low cluster for the shadow; a riser into the falling cup
chord(37.9, ['A1', 'Bb2', 'E3'], 11.4, .06, 600)
for i, n in enumerate(['A4', 'Bb4', 'A4', 'E4']): put(mus, 38.0 + i * B * 3, bell(hz(n), 2.6, .4))
chord(41.35, ['D2', 'Eb2', 'A2'], 2.4, .08, 400)
rs = int(1.7 * SR); put(mus, 46.45, band(noise(rs), 800, 6000) * np.linspace(0, 1, rs) ** 2 * .06)
# the end (50.4 - 58): soft piano over warm chords; the fight is over
for t, notes in [(50.4, ['F2', 'C3', 'A3', 'C4']), (52.9, ['C3', 'G3', 'E4']), (55.0, ['A2', 'E3', 'C4', 'E4'])]: chord(t, notes, 3.0, .06, 1300)
for i, n in enumerate(['C5', 'A4', 'E4', 'G4', 'E4', 'C4', 'D4', 'E4', 'A3']): put(mus, 50.6 + i * B * 1.15, piano(hz(n), 2.2, .5))
mus = reverb(mus, 2.6, .32)

# the music dips under the micro sleep (the world goes muffled) and stops dead when the screen goes dark
tt = np.arange(N) / SR
def dip(a, b, depth, fade=.25):
    k = np.clip(np.minimum((tt - a) / fade, (b - tt) / fade), 0, 1); return 1 - depth * k
mus_gain = dip(32.9, 36.25, .8) * dip(49.25, 50.45, .95, .08)

# ambience: room tone and the PC fan all along, a cold buzz in the bathroom
seg_n = lambda a, b: (int(a * SR), int(b * SR))
room = band(noise(N), 50, 380) * .03; i, j = seg_n(24.75, 30.5); room[i:j] *= .2
fan = band(noise(N), 300, 1200) * .008; i, j = seg_n(49.25, DUR); fan[i:j] = 0
buzz = np.sin(2 * np.pi * 100 * tt) * .006 + band(noise(N), 2000, 6000) * .003; m = np.zeros(N); i, j = seg_n(24.75, 30.5); m[i:j] = 1
amb[:] = room + fan + buzz * m

# ------------------------------------------------------------------ the story's sounds
def tone(f, dur, amp, a=.002, d=.1):
    n = int(dur * SR); x = np.arange(n) / SR; return np.sin(2 * np.pi * f * x) * env(n, a, d) * amp
def sfx_extra(c):
    t0, s = c['t'], c['s']
    if s == 'tus': put(sfx, t0, click(.12))
    elif s == 'oyun': put(sfx, t0, blip(660 + 220 * rng.integers(0, 3), .08, .05))
    elif s == 'sayac':                                    # the counter rolls: fast ticks and a glitch
        for k in range(8): put(sfx, t0 + k * .045, blip(1800 + k * 120, .03, .08))
        put(sfx, t0 + .38, band(noise(int(.12 * SR)), 1200, 8000) * env(int(.12 * SR), .001, .04) * .15)
    elif s == 'fincan_al': put(sfx, t0, tone(2400, .25, .06, .001, .05) + tone(3700, .25, .03, .001, .03))
    elif s == 'fincan': put(sfx, t0, thud(.15)); put(sfx, t0, tone(2100, .3, .06, .001, .06))
    elif s == 'yudum':
        n = int(.45 * SR); put(sfx, t0, band(noise(n), 300, 1800) * env(n, .08, .15) * .06)
    elif s == 'kutu_al': put(sfx, t0, tone(1500, .2, .03, .001, .04))
    elif s == 'kutu':                                     # the tab cracks, the drink fizzes
        put(sfx, t0, band(noise(int(.03 * SR)), 1500, 9000) * env(int(.03 * SR), .0005, .008) * .5)
        n = int(.8 * SR); put(sfx, t0 + .02, band(noise(n), 3000, 11000) * env(n, .01, .3) * .12)
    elif s == 'yutkun': put(sfx, t0, tone(180, .18, .25, .01, .05)); put(sfx, t0 + .35, tone(160, .16, .2, .01, .05))
    elif s == 'kutu_koy': put(sfx, t0, tone(1300, .2, .05, .001, .04)); put(sfx, t0, thud(.12))
    elif s == 'kalp': put(sfx, t0, tone(52, .25, .55, .004, .07)); put(sfx, t0 + .14, tone(48, .25, .4, .004, .07))
    elif s == 'adim': put(sfx, t0, thud(.22))
    elif s == 'musluk':
        n = int(1.4 * SR); put(sfx, t0, band(noise(n), 700, 6000) * np.minimum(1, np.arange(n) / (.1 * SR)) * np.minimum(1, (n - np.arange(n)) / (.3 * SR)) * .05)
    elif s == 'su':
        n = int(.5 * SR); put(sfx, t0, band(noise(n), 400, 7000) * env(n, .005, .12) * .3)
        for k in range(10): put(sfx, t0 + .1 + rng.uniform(0, .5), tone(rng.uniform(1500, 3000), .06, .03, .001, .015))
    elif s == 'tokat':
        n = int(.08 * SR); put(sfx, t0, band(noise(n), 800, 9000) * env(n, .0005, .02) * .7); put(sfx, t0, thud(.3))
    elif s == 'irkil': put(sfx, t0 - .1, whoosh(.35, 400, 3000, .25)); put(sfx, t0, pop(.2))
    elif s == 'zonk': put(sfx, t0, tone(46, .5, .7, .02, .14)); put(sfx, t0, band(noise(int(.3 * SR)), 40, 160) * env(int(.3 * SR), .02, .1) * .3)
    elif s == 'golge':
        n = int(2.0 * SR); put(sfx, t0, band(noise(n), 100, 700) * np.sin(np.pi * np.arange(n) / n) ** 2 * .12)
    elif s == 'kirilma':                                  # the mug breaks: a thump and ceramic pieces skittering
        put(sfx, t0, thud(.6)); put(sfx, t0, band(noise(int(.15 * SR)), 2000, 10000) * env(int(.15 * SR), .0005, .04) * .5)
        for k in range(14): put(sfx, t0 + .02 + rng.uniform(0, .5), tone(rng.uniform(2500, 5500), .05, .06 * rng.uniform(.4, 1), .0005, .012))
    elif s == 'kapan':                                    # the screen powers off: a falling zap and a click
        n = int(.35 * SR); x = np.arange(n) / SR; f = 2400 * np.exp(-x * 9) + 60
        put(sfx, t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, .12) * .12); put(sfx, t0 + .3, click(.2))
    elif s == 'yigil': put(sfx, t0, thud(.35)); put(sfx, t0 + .12, band(noise(int(.3 * SR)), 150, 1200) * env(int(.3 * SR), .01, .08) * .08)
    elif s == 'nefes':                                    # slow breathing in his sleep
        n = int(1.6 * SR); x = np.arange(n) / n; put(sfx, t0, band(noise(n), 300, 2200) * np.sin(np.pi * x) ** 2 * .035)
    else: return False
    return True
