# ses.py : the score, sound effects and ambience of Kamp. engine/audio/mix.py runs this file with its own names
# (SR, N, DUR, cfg, put, band, env, noise, piano, bell, pad, pluck, boom, whoosh, click, blip, pop, thud, reverb, hz, rng)
# and reads back mus, sfx and amb. All synthesized with numpy, no samples.
# Music: tense at the start (D minor drone + a heartbeat), a dissonant swell for the panic, a single piano for the
# thinking, a steady pulse under the rules, hope with the helicopter, F major at the end.
# Effects stay at a standard level, under the voice: thunder, rain, fire, car, phone, the whistle, the helicopter.
import numpy as np

mus = np.zeros(N); sfx = np.zeros(N); amb = np.zeros(N)
def chord(t, names, dur, amp=.06, bright=1200): put(mus, t, pad([hz(n) for n in names], dur, amp, bright))
def fade(n, a=.3, b=.3):
    i = np.arange(n); return np.minimum(1, np.minimum(i / max(1, a * SR), (n - i) / max(1, b * SR))).clip(0, 1)
def seg(buf, a, b, x, g, fa=.3, fb=.3):
    n = int((b - a) * SR); put(buf, a, x[:n] * fade(n, fa, fb), g)

# ------------------------------------------------------------------ music
# 0 - 18: tension. A low drone, a heartbeat from the storm on, sparse high bells
chord(0, ['D2', 'A2', 'D3'], 18.4, .075, 450)
chord(9.9, ['Bb1', 'F2', 'D3', 'F3'], 8.4, .05, 700)
def heart(t, g=1.0):
    put(mus, t, piano(hz('D1'), .5, .9 * g)); put(mus, t, band(noise(int(.12 * SR)), 30, 160) * env(int(.12 * SR), .002, .03) * .5 * g)
    put(mus, t + .22, piano(hz('D1'), .4, .6 * g))
tt = 4.3
while tt < 18.0: heart(tt, .6 + .4 * (tt - 4.3) / 14); tt += .95 - .25 * (tt - 4.3) / 14
for t0, n in [(1.2, 'A5'), (6.3, 'F5'), (9.95, 'E5'), (13.0, 'D5'), (15.7, 'C#5')]: put(mus, t0, bell(hz(n), 2.6, .45))
# 18 - 21.9: panic. A dissonant cluster that swells, a fast pulse, then silence on the red X
n = int(3.8 * SR); x = pad([hz('D3'), hz('Eb3'), hz('Ab3'), hz('D4')], 3.8, .09, 1600) * np.linspace(.3, 1.4, n) ** 2
put(mus, 18.15, x[:int(3.75 * SR)] * fade(int(3.75 * SR), .2, .05))
tt = 18.2
while tt < 21.85: put(mus, tt, piano(hz('D2'), .3, .7)); tt += .42 - .18 * (tt - 18.2) / 3.7
# 22.8 - 26.9: thinking. A held low note and three single piano notes
chord(22.8, ['D2', 'A2'], 4.4, .04, 380)
for t0, n in [(23.05, 'D4'), (24.55, 'A4'), (25.6, 'F4'), (25.62, 'A4'), (25.64, 'D5')]: put(mus, t0, piano(hz(n), 2.4, .55))
# 26.9 - 50.3: the rules. 100 bpm, Dm - Bb - F - C, a steady 8th pulse and a light pluck arpeggio
Bt = 60 / 100
prog = [(['D3', 'F3', 'A3'], 'D2'), (['Bb2', 'D3', 'F3'], 'Bb1'), (['F3', 'A3', 'C4'], 'F2'), (['C3', 'E3', 'G3'], 'C2')]
tt = 26.9; k = 0
while tt < 50.2:
    notes, bass = prog[k % 4]; dur = 4 * Bt
    chord(tt, notes, dur + .4, .045, 1000)
    for j in range(8): put(mus, tt + j * Bt / 2, piano(hz(bass), .45, .5 if j % 2 == 0 else .3))
    if tt > 30:
        for j, nn in enumerate((notes + [notes[1]]) * 2): put(mus, tt + j * Bt / 2, pluck(hz(nn) * 2, .7, .5), .28)
    tt += dur; k += 1
# 50.3 - 57: hope. A rising F major swell under the helicopter
chord(50.3, ['F2', 'C3', 'A3'], 3.8, .055, 900)
chord(53.9, ['Bb2', 'F3', 'D4', 'F4'], 3.3, .07, 1500)
for i, nn in enumerate(['C5', 'D5', 'F5', 'A5']): put(mus, 54.0 + i * .45, bell(hz(nn), 2.0, .4))
# 57 - 60.6: the flashback. A music box, F major, warm
chord(57.0, ['F3', 'A3', 'C4'], 3.8, .04, 1100)
for i, nn in enumerate(['A5', 'C6', 'F5', 'A5', 'G5', 'E5', 'F5']): put(mus, 57.15 + i * .5, bell(hz(nn), 2.0, .35))
# 60.6 - 65: the end. F major, a warm piano line, let ring
chord(60.6, ['F2', 'C3', 'A3', 'F4'], 4.4, .05, 1500)
for i, nn in enumerate(['C5', 'F5', 'A5', 'G5', 'F5', 'C6']): put(mus, 60.75 + i * .55, piano(hz(nn), 2.2, .38))
put(mus, 63.6, (piano(hz('F3'), 2.0, .6) + piano(hz('A3'), 2.0, .5) + piano(hz('C4'), 2.0, .5) + piano(hz('F4'), 2.0, .45)) * .5)
mus = reverb(mus, 2.6, .32) * .5                       # the music sits about 8-10 dB under the voice
end = int(64.2 * SR); mus[end:] *= np.linspace(1, 0, N - end) ** 1.5

# ------------------------------------------------------------------ effects
def thunder(g=1.0):
    n = int(3.2 * SR); t = np.arange(n) / SR
    crack = band(noise(n), 900, 7000) * env(n, .001, .05) * .9
    rum = band(noise(n), 25, 220) * (np.minimum(1, t / .08) * np.exp(-t / 1.1)) * (1 + .5 * np.sin(t * 13) * np.exp(-t))
    return (crack + rum * 2.2 + boom(3.2, 50, 28, .5)[:n]) * g
def whistle(dur=.36):
    n = int(dur * SR); t = np.arange(n) / SR; f = 2900 + 60 * np.sin(2 * np.pi * 28 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 + .35 * np.sin(2 * np.pi * 55 * t)) + band(noise(n), 2000, 6000) * .25
    return x * fade(n, .02, .05) * .15
def tone(f, dur, amp=.2):
    n = int(dur * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * f * t) * env(n, .004, dur * .5) * amp
for c in cfg['cues']:
    t0, s, g = c['t'], c['s'], c.get('g', 1.0)
    if s == 'thunder': put(sfx, max(0, t0 - .02), thunder(g * (.75 if t0 < .5 else .4)))
    elif s == 'flashcut': put(sfx, t0 - .25, whoosh(.45, 3000, 400, .25, rev=True))
    elif s == 'cut': put(sfx, t0 - .1, whoosh(.3, 800, 3000, .1))
    elif s == 'blip': put(sfx, t0, blip(1250, .1, .16)); put(sfx, t0 + .09, blip(1650, .1, .12))
    elif s == 'error': put(sfx, t0, tone(620, .16, .14)); put(sfx, t0 + .17, tone(440, .26, .14))
    elif s == 'door': put(sfx, t0, thud(.45)); put(sfx, t0 + .04, click(.25))
    elif s == 'engine':
        n = int(5.2 * SR); t = np.arange(n) / SR; f = 38 + 10 * np.minimum(1, t / .6)
        x = band(((np.cumsum(f) / SR) % 1 * 2 - 1) + noise(n) * .3, 30, 500) * (1 + .2 * np.sin(t * 50))
        seg(sfx, t0, t0 + 5.2, x, .09, .2, .4)
    elif s == 'brake': n = int(.4 * SR); put(sfx, t0, band(noise(n), 2200, 4200) * env(n, .03, .12) * .06)
    elif s == 'stamp': put(sfx, t0, boom(1.4, 80, 38, .6)); put(sfx, t0, thud(.7)); put(sfx, t0, band(noise(int(.3 * SR)), 600, 7000) * env(int(.3 * SR), .001, .05) * .35)
    elif s == 'card': put(sfx, t0 - .25, whoosh(.4, 600, 3200, .14)); put(sfx, t0 + .05, blip(980, .08, .12)); put(sfx, t0 + .3, piano(hz('A5'), .8, .25))
    elif s == 'off': put(sfx, t0, tone(880, .12, .12)); put(sfx, t0 + .1, tone(660, .2, .1))
    elif s == 'sent': put(sfx, t0 - .12, whoosh(.25, 1200, 5000, .09)); put(sfx, t0 + .05, bell(hz('E6'), .8, .35)); put(sfx, t0 + .14, bell(hz('A6'), .8, .25))
    elif s == 'whistle': put(sfx, t0, whistle())
    elif s == 'key': put(sfx, t0, click(.12))
    elif s == 'dar':
        n = int(1.6 * SR); tt2 = np.arange(n) / SR; f = 44 + 28 * np.exp(-tt2 * 2.5); ph = 2 * np.pi * np.cumsum(f) / SR
        e = np.minimum(1, tt2 / .14) * np.exp(-tt2 / .55)
        put(sfx, t0 - .08, (np.sin(ph) * .52 + np.sin(2 * ph) * .18 + band(noise(n), 60, 320) * .25) * e)
        put(sfx, t0 - .3, whoosh(.55, 900, 140, .16, rev=True))
    elif s == 'ac': put(sfx, t0, whoosh(.4, 500, 2600, .07))

# ------------------------------------------------------------------ ambience
rain = band(noise(N), 400, 7000) + band(noise(N), 90, 500) * 1.2 * (1 + .5 * np.sin(np.arange(N) / SR * 1.7))
seg(amb, 0, .72, rain, .09, .01, .05); seg(amb, 4.3, 6.12, rain, .09, .02, .2)
wind = band(noise(N), 80, 700) * (1 + .6 * np.sin(np.arange(N) / SR * .7))
for a, b in [(6.1, 8.0), (9.9, 11.1), (11.1, 15.6), (15.6, 18.2), (22.8, 26.9), (34.0, 36.5), (43.6, 50.3)]: seg(amb, a, b, wind, .035)
seg(amb, 18.2, 22.8, band(noise(N), 50, 400), .06)
R = np.random.default_rng(5)
def crackle(a, b, g):
    tt = a
    while tt < b: n = int(.006 * SR); put(amb, tt, band(noise(n), 1500, 7000) * env(n, .0003, .002) * R.uniform(.2, 1) * g); tt += R.exponential(.07)
    seg(amb, a, b, band(noise(N), 100, 900), g * .15)
crackle(.7, 4.3, .5); crackle(29.0, 31.2, .5)
for a, b in [(.7, 4.3)]:                                                               # crickets at dusk
    tt = a
    while tt < b - .2:
        for j in range(3): n = int(.018 * SR); put(amb, tt + j * .045, np.sin(2 * np.pi * 4700 * np.arange(n) / SR) * env(n, .002, .006) * .03)
        tt += R.uniform(.35, .7)
for a, b in [(6.1, 8.0), (43.6, 50.3), (50.3, 57.0)]:                               # a few birds in the morning
    for j in range(int((b - a) * 1.2)):
        tt = a + R.uniform(0, b - a - .2); n = int(.1 * SR); x = np.arange(n) / SR
        put(amb, tt, np.sin(2 * np.pi * np.cumsum(3000 + 1300 * np.sin(x * 80)) / SR) * env(n, .005, .035) * .035)
# the helicopter: blades at 11 Hz over a low turbine, far at first, close when the light finds them; gone in the flashback
n = int(6.75 * SR); t = np.arange(n) / SR
rotor = band(noise(n), 60, 900) * (.35 + .65 * np.abs(np.sin(np.pi * 11.5 * t)) ** 6) + np.sin(2 * np.pi * np.cumsum(np.full(n, 31.0)) / SR) * .25
level = np.interp(t, [0, 2.5, 3.7, 5.5, 6.5, 6.75], [.0, .25, .55, 1.0, 1.0, 0])
put(amb, 50.3, rotor * level * .17)
