# ses.py (uykusuz) : the score, the sound effects and the ambience of this story. engine/audio/mix.py runs this file with
# exec() after it has placed the voice lines, so every helper of mix.py (piano, bell, pad, pluck, boom, whoosh, click, put,
# band, env, reverb, ...) and cfg / N / SR / DUR / rng are in scope. It must leave three buffers of N samples:
# mus (score, ducked under the voice by mix.py), sfx and amb.
# ------------------------------------------------------------------ score: D minor, 84 bpm, lifts to F major for the title
B = 60 / 84
mus = np.zeros(N)
def chord(t, names, dur, amp=.06, bright=1200): put(mus, t, pad([hz(n) for n in names], dur, amp, bright))
# night (0 - 7.4): pad + music box
chord(0, ['D2', 'A2', 'D3', 'F3'], 7.6, .07, 700)
for i, n in enumerate(['A4', 'F4', 'D5', 'C5', 'A4', 'F4', 'E4', 'D4']): put(mus, .4 + i * B * 1.2, bell(hz(n), 2.2, .7))
# the night of work (7.4 - 15.8): arpeggio that speeds up
prog = [(['D3', 'F3', 'A3', 'D4'], 'D2'), (['Bb2', 'D3', 'F3', 'Bb3'], 'Bb1'), (['F3', 'A3', 'C4', 'F4'], 'F2'), (['C3', 'E3', 'G3', 'C4'], 'C2')]
t = 7.4; k = 0
while t < 15.7:
    notes, bass = prog[k % 4]; dur = 2 * B if t < 11.8 else B
    chord(t, notes, dur + .3, .05, 900); put(mus, t, piano(hz(bass), dur + .5, .8))
    step = B / 2 if t < 11.8 else B / 4
    for j in range(int(dur / step)): put(mus, t + j * step, piano(hz(notes[j % 4].replace('3', '5').replace('2', '4').replace('4', '5') if False else notes[j % 4]) * 2, .6, .45))
    t += dur; k += 1
rs = int(1.6 * SR); put(mus, 14.2, band(noise(rs), 2000, 9000) * np.linspace(0, 1, rs) ** 2 * .12)          # riser into dawn
# dawn (15.8 - 22.4): lighter plucks; the music stops for the crash (19.0 - 19.8)
for i, (n, tt) in enumerate([('F4', 15.85), ('A4', 16.3), ('C5', 16.75), ('A4', 17.2), ('G4', 17.65), ('E4', 18.1), ('F4', 18.55)]): put(mus, tt, pluck(hz(n), 1.0, .6), .55)
chord(15.8, ['F3', 'A3', 'C4'], 3.3, .045, 1400)
chord(19.85, ['Bb2', 'D3', 'F3', 'A3'], 2.6, .05, 1200)
for i, n in enumerate(['D5', 'C5', 'A4', 'F4']): put(mus, 19.9 + i * B, bell(hz(n), 1.6, .6))
# the number card (22.4 - 30.4): low drone + a pulse, then silence before the hit
chord(22.4, ['D2', 'A2', 'D3'], 5.6, .07, 500)
for i in range(int(5.0 / B)): put(mus, 22.6 + i * B, piano(hz('D2'), .5, .5))
chord(27.6, ['D2', 'Ab2', 'D3'], 1.8, .07, 600)
# the title (30.4 - 40): warm swell
chord(30.4, ['Bb2', 'F3', 'D4', 'F4'], 3.0, .075, 1600)
chord(33.2, ['F2', 'C3', 'A3', 'F4'], 2.8, .07, 1600)
chord(35.8, ['C3', 'G3', 'E4', 'G4'], 2.4, .065, 1500)
chord(38.0, ['D3', 'A3', 'F4'], 2.2, .06, 1300)
for i, n in enumerate(['F5', 'E5', 'D5', 'C5', 'A4', 'C5', 'D5', 'E5', 'F5', 'A5', 'G5', 'F5']): put(mus, 31.2 + i * B * .9, piano(hz(n), 1.6, .55))
mus = reverb(mus, 2.4, .3)

# ------------------------------------------------------------------ sfx
sfx = np.zeros(N)
for c in cfg['cues']:
    t0, s, g = c['t'], c['s'], c.get('g', 1.0)
    if s == 'klik': put(sfx, t0, click(.25), g)
    elif s == 'whoosh': put(sfx, t0 - .35, whoosh(.8, 250, 3500, .35))
    elif s == 'whoosh2': put(sfx, t0 - .3, whoosh(.7, 3000, 300, .3, rev=True))
    elif s == 'cut': put(sfx, t0 - .1, whoosh(.3, 800, 3000, .12))
    elif s == 'pop': put(sfx, t0, pop(.35)); put(sfx, t0 + .02, thud(.25))
    elif s == 'strum':
        for j, n in enumerate(['D3', 'A3', 'D4', 'F4']): put(sfx, t0 + j * .014, pluck(hz(n), 1.1, .7), .45)
    elif s == 'ticks':
        tt = t0
        while tt < 13.0: put(sfx, tt, band(noise(int(.012 * SR)), 2500, 9000) * env(int(.012 * SR), .0005, .003) * .5); tt += max(.035, .16 - (tt - t0) * .11)
    elif s == 'kana': put(sfx, t0, blip(1320, .14, .18)); put(sfx, t0 + .05, blip(1760, .1, .1))
    elif s == 'shimmer':
        for j, n in enumerate(['A5', 'C6', 'E6', 'A6', 'C7']): put(sfx, t0 + j * .09, bell(hz(n), 1.5, .35))
    elif s == 'door':
        n = int(.6 * SR); tt = np.arange(n) / SR; f = 180 + 90 * np.sin(tt * 9) + 60 * tt
        put(sfx, t0, band(((np.cumsum(f) / SR) % 1 * 2 - 1) * (1 + .5 * noise(n)), 300, 2500) * env(n, .05, .3) * .07); put(sfx, t0 + .55, click(.2))
    elif s == 'yawn': pass
    elif s == 'sting': put(sfx, t0, piano(hz('D3'), 1.4, .9) + piano(hz('Ab3'), 1.4, .7) + piano(hz('D4'), 1.4, .6)); put(sfx, t0, band(noise(int(.4 * SR)), 300, 6000) * env(int(.4 * SR), .002, .08) * .15)
    elif s == 'crash':
        for j in range(22): put(sfx, t0 + .02 + j * .035 + rng.uniform(0, .02), thud(.4 * rng.uniform(.5, 1)))
        put(sfx, t0 + .7, thud(.6))
    elif s == 'tick': put(sfx, t0, blip(2200, .05, .15))
    elif s == 'hit': put(sfx, t0, boom(1.6, 70, 35, .55)); put(sfx, t0, band(noise(int(.3 * SR)), 800, 8000) * env(int(.3 * SR), .001, .06) * .3)
    elif s == 'boom':
        rs = int(1.4 * SR); put(sfx, t0 - 1.4, band(noise(rs), 1500, 9000) * np.linspace(0, 1, rs) ** 3 * .25)
        put(sfx, t0, boom(3.0, 60, 30, .8))
    elif s == 'room': pass
    # the bars close: a low swell that rises under the cut (the reference gets 5-7 dB louder and its low band peaks there)
    elif s == 'dar':
        n = int(1.6 * SR); tt = np.arange(n) / SR; f = 44 + 28 * np.exp(-tt * 2.5); ph = 2 * np.pi * np.cumsum(f) / SR
        e = np.minimum(1, tt / .14) * np.exp(-tt / .55)
        put(sfx, t0 - .08, (np.sin(ph) * .52 + np.sin(2 * ph) * .18 + band(noise(n), 60, 320) * .25) * e)
        put(sfx, t0 - .3, whoosh(.55, 900, 140, .16, rev=True))
    # the bars open: a short breath of air
    elif s == 'ac': put(sfx, t0, whoosh(.4, 500, 2600, .07))
# ambience: city night outside, room tone inside, birds at dawn
amb = np.zeros(N)
def seg(a, b, x, g): put(amb, a, x[:int((b - a) * SR)] * np.minimum(1, np.minimum(np.arange(int((b - a) * SR)) / (.3 * SR), (int((b - a) * SR) - np.arange(int((b - a) * SR))) / (.3 * SR))), g)
city = band(noise(N), 80, 900); seg(0, 7.4, city, .05); seg(30.4, DUR, city, .04)
room = band(noise(N), 60, 400); seg(7.4, 22.4, room, .025)
for j in range(14):
    tt = 30.6 + rng.uniform(0, 9); n = int(.12 * SR); x = np.arange(n) / SR
    put(amb, tt, np.sin(2 * np.pi * np.cumsum(3200 + 1400 * np.sin(x * 90)) / SR) * env(n, .005, .04) * .05)

