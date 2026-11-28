# ses.py (sili-maas) : the score, the sound effects and the ambience. engine/audio/mix.py runs this file with exec()
# after it has placed the voice lines, so its helpers (piano, bell, pad, pluck, boom, whoosh, click, blip, pop, thud, put,
# band, env, noise, reverb, hz) and cfg / N / SR / DUR / rng are in scope. Leaves mus, sfx and amb (N samples each).
# Effects stay at a standard level: under the voice, never in front of it.
B = 60 / 90
mus = np.zeros(N)
def chord(t, names, dur, amp=.06, bright=1200): put(mus, t, pad([hz(n) for n in names], dur, amp, bright))

# ------------------------------------------------------------------ score
# 0 - 10.1  the morning and the number: a music box over a soft pad (A minor -> F -> C -> G)
for i, (c, t0) in enumerate([(['A2', 'E3', 'C4'], 0), (['F2', 'C3', 'A3'], 2.7), (['C3', 'G3', 'E4'], 5.4), (['G2', 'D3', 'B3'], 7.6)]): chord(t0, c, 2.9, .05, 900)
for i, n in enumerate(['E5', 'A5', 'C6', 'B5', 'A5', 'E5', 'F5', 'A5', 'C6', 'E6', 'D6', 'C6', 'G5', 'B5', 'D6']): put(mus, .2 + i * B, bell(hz(n), 1.8, .5))
# 10.1 - 20.6  the place and the people: plucks, a light pulse
for k, (c, bass) in enumerate([(['A3', 'C4', 'E4'], 'A2'), (['F3', 'A3', 'C4'], 'F2'), (['C3', 'E3', 'G3'], 'C2'), (['G3', 'B3', 'D4'], 'G2')] * 2):
    t0 = 10.1 + k * 2 * B * 2
    if t0 > 20.4: break
    chord(t0, c, 2.9, .04, 1000); put(mus, t0, piano(hz(bass), 2.5, .6))
    for j in range(8):
        if t0 + j * B / 2 < 20.5: put(mus, t0 + j * B / 2, pluck(hz(c[j % 3]) * 2, .5, .5), .35)
# 20.6 - 24.5  the wrong key: everything drops to a low drone, then the error
chord(20.6, ['A1', 'E2', 'A2'], 4.0, .07, 400)
# 24.5 - 34.3  the honest man: warm piano chords
for i, (c, t0) in enumerate([(['C3', 'E3', 'G3', 'C4'], 24.5), (['G2', 'D3', 'G3', 'B3'], 27.0), (['A2', 'E3', 'A3', 'C4'], 29.5), (['F2', 'C3', 'A3', 'F4'], 31.6)]):
    chord(t0, c, 2.8, .045, 1300)
    for j, n in enumerate(c): put(mus, t0 + j * .12, piano(hz(n) * 2, 2.0, .35))
# 34.3 - 44.6  silence on the line: a low D minor drone and a slow clock-like pulse that gets closer
chord(34.3, ['D2', 'A2', 'D3', 'F3'], 10.5, .055, 500)
for i in range(int(10.0 / B)): put(mus, 34.6 + i * B, piano(hz('D2'), .6, .35 + .025 * i))
for i, n in enumerate(['A4', 'F4', 'E4', 'D4']): put(mus, 41.0 + i * .7, bell(hz(n), 2.0, .4))
# 44.6 - 46.7  gone: almost nothing (wind is in the sfx)
chord(44.6, ['D3', 'A3'], 2.4, .03, 600)
# 46.7 - 52.7  the case: low strings, three years
chord(46.7, ['D2', 'A2', 'F3'], 3.7, .06, 600); chord(50.4, ['Bb1', 'F2', 'D3'], 2.5, .06, 600)
for i in range(6): put(mus, 46.9 + i * 2 * B, piano(hz('D2'), .9, .5))
# 52.8  acquitted: lift to F major
chord(52.8, ['F2', 'C3', 'A3', 'F4'], 3.0, .07, 1600); chord(55.5, ['C3', 'G3', 'E4'], 2.7, .055, 1400)
for i, n in enumerate(['A4', 'C5', 'F5', 'E5', 'C5', 'A4']): put(mus, 52.9 + i * B * .75, piano(hz(n), 1.5, .45))
# 58.1 - 61.6  the appeal: a short tense chord, then the second gavel
chord(58.1, ['D2', 'Ab2', 'D3'], 2.0, .06, 600); chord(60.3, ['F2', 'C3', 'A3'], 1.6, .06, 1200)
# 61.6 - 68.5  the hammock: warm major, a slow melody
chord(61.6, ['F2', 'C3', 'A3', 'F4'], 3.6, .06, 1500); chord(65.0, ['C3', 'G3', 'E4', 'G4'], 3.5, .055, 1400)
for i, n in enumerate(['C5', 'A4', 'F4', 'G4', 'A4', 'C5', 'D5', 'C5', 'A4', 'G4', 'F4']): put(mus, 61.8 + i * B * .9, piano(hz(n), 1.8, .4))
mus = reverb(mus, 2.2, .3) * .9

# ------------------------------------------------------------------ sound effects
sfx = np.zeros(N)
def buzz(dur=.45, amp=.2):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * 150 * t) * (np.sin(2 * np.pi * 30 * t) > 0) * np.minimum(1, (dur - t) / .03)
    return band(x, 90, 900) * amp
def wood(amp=.5):                 # the gavel: a hard wooden knock with a low body
    n = int(.4 * SR); t = np.arange(n) / SR
    return (band(noise(n), 400, 4000) * env(n, .0005, .02) * .9 + np.sin(2 * np.pi * (180 * np.exp(-t * 8) + 90) * t) * env(n, .001, .09)) * amp
for c in cfg['cues']:
    t0, s, g = c['t'], c['s'], c.get('g', 1.0)
    if s == 'buzz': put(sfx, t0, buzz(), g)
    elif s == 'cut': put(sfx, t0 - .1, whoosh(.3, 800, 3000, .1))
    elif s == 'whoosh': put(sfx, t0 - .35, whoosh(.8, 250, 3500, .28))
    elif s == 'whoosh2': put(sfx, t0 - .3, whoosh(.7, 3000, 300, .24, rev=True))
    elif s == 'count':                                         # digits rolling: ticks that speed up
        tt = t0; d = c.get('d', 1.5)
        while tt < t0 + d: put(sfx, tt, blip(2400, .03, .08)); tt += max(.03, .12 - (tt - t0) * .07)
    elif s == 'cash':
        for j, n in enumerate(['E6', 'G6', 'C7', 'E7']): put(sfx, t0 + j * .06, bell(hz(n), 1.2, .3))
    elif s == 'rise': rs = int(.8 * SR); put(sfx, t0, band(noise(rs), 1500, 8000) * np.linspace(0, 1, rs) ** 2 * .12)
    elif s == 'hit': put(sfx, t0, boom(1.6, 70, 35, .5)); put(sfx, t0, band(noise(int(.3 * SR)), 800, 8000) * env(int(.3 * SR), .001, .06) * .2)
    elif s == 'boom': put(sfx, t0, boom(2.4, 60, 30, .45))
    elif s == 'typing':
        tt = t0
        while tt < 20.5: put(sfx, tt, click(.12), .8); tt += .09 + rng.uniform(0, .08)
    elif s == 'key': put(sfx, t0, click(.35)); put(sfx, t0, thud(.15))
    elif s == 'error': put(sfx, t0, blip(440, .18, .14)); put(sfx, t0 + .02, blip(415, .18, .1))
    elif s == 'door':
        n = int(.5 * SR); tt = np.arange(n) / SR; f = 180 + 90 * np.sin(tt * 9) + 60 * tt
        put(sfx, t0, band(((np.cumsum(f) / SR) % 1 * 2 - 1) * (1 + .5 * noise(n)), 300, 2500) * env(n, .05, .25) * .05); put(sfx, t0 + .45, click(.15))
    elif s == 'ring':                                          # the line rings out, nobody picks up
        for j in range(2):
            n = int(.45 * SR); tt = np.arange(n) / SR
            put(sfx, t0 + j * .6, (np.sin(2 * np.pi * 440 * tt) + np.sin(2 * np.pi * 480 * tt)) * np.minimum(1, np.minimum(tt / .02, (.45 - tt) / .02)) * .05)
    elif s == 'ding': put(sfx, t0, blip(1320, .14, .14 * g)); put(sfx, t0 + .06, blip(1760, .12, .09 * g))
    elif s == 'paper': n = int(.7 * SR); put(sfx, t0, band(noise(n), 1500, 9000) * env(n, .08, .25) * (1 + .6 * np.sin(np.arange(n) / SR * 60)) * .09)
    elif s == 'sting': put(sfx, t0, piano(hz('D3'), 1.4, .7) + piano(hz('Ab3'), 1.4, .5) + piano(hz('D4'), 1.4, .45))
    elif s == 'wind':
        n = int(2.4 * SR); tt = np.arange(n) / SR
        put(sfx, t0, band(noise(n), 200, 1400) * (np.sin(np.pi * tt / 2.4) ** 2) * (1 + .4 * np.sin(tt * 3)) * .16)
    elif s == 'stamp': put(sfx, t0, thud(.45)); put(sfx, t0, band(noise(int(.1 * SR)), 600, 4000) * env(int(.1 * SR), .001, .02) * .25)
    elif s == 'flip': n = int(.18 * SR); put(sfx, t0, band(noise(n), 2000, 8000) * env(n, .005, .05) * .12)
    elif s == 'gavel': put(sfx, t0, wood(.55)); put(sfx, t0 + .03, boom(1.2, 60, 35, .25))
    elif s == 'chair': n = int(.35 * SR); put(sfx, t0, band(noise(n), 150, 900) * env(n, .02, .1) * .1)
    elif s == 'shimmer':
        for j, n in enumerate(['A5', 'C6', 'E6', 'A6', 'C7']): put(sfx, t0 + j * .09, bell(hz(n), 1.5, .28))
    elif s == 'dar':                                          # the bars close: a low swell
        n = int(1.6 * SR); tt = np.arange(n) / SR; f = 44 + 28 * np.exp(-tt * 2.5); ph = 2 * np.pi * np.cumsum(f) / SR
        e = np.minimum(1, tt / .14) * np.exp(-tt / .55)
        put(sfx, t0 - .08, (np.sin(ph) * .5 + np.sin(2 * ph) * .17 + band(noise(n), 60, 320) * .22) * e)
        put(sfx, t0 - .3, whoosh(.55, 900, 140, .14, rev=True))
    elif s == 'ac': put(sfx, t0, whoosh(.4, 500, 2600, .06))

# ------------------------------------------------------------------ ambience: room tone, office, street, sea and gulls
amb = np.zeros(N)
def seg(a, b, x, g):
    n = int((b - a) * SR); r = np.arange(n); put(amb, a, x[:n] * np.minimum(1, np.minimum(r / (.3 * SR), (n - r) / (.3 * SR))), g)
room = band(noise(N), 60, 400); city = band(noise(N), 80, 900)
seg(0, 5.4, room, .02); seg(10.1, 11.6, room, .02); seg(11.6, 18.4, city, .035); seg(18.4, 37.2, room, .022); seg(46.7, 61.6, room, .02)
for j in range(5): tt = .3 + j * .5; n = int(.1 * SR); x = np.arange(n) / SR; put(amb, tt, np.sin(2 * np.pi * np.cumsum(3000 + 1200 * np.sin(x * 80)) / SR) * env(n, .005, .03) * .03)
sea = band(noise(N), 100, 2500); tt = np.arange(N) / SR; sw = .5 + .5 * np.sin(2 * np.pi * (tt - 61.6) / 4.5)
seg(61.6, DUR, sea * sw, .06)
for j in range(4):
    t0 = 62.5 + j * 1.4 + rng.uniform(0, .5); n = int(.35 * SR); x = np.arange(n) / SR
    put(amb, t0, np.sin(2 * np.pi * np.cumsum(1400 + 700 * np.exp(-x * 9)) / SR) * env(n, .01, .12) * .03)

# standard level: the effects sit about 6 dB under the voice (integrated), the music under both
sfx *= .6
