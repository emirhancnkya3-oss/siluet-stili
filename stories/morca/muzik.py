# muzik.py : score, ambience and sound effects for "Morca" (run by engine/audio/mix.py with its names).
# D minor, 76 bpm. Tense and low in the cave (a drone, a slow pulse, drops of water); an insistent ostinato for the
# rescue; it opens into F major when he sees the sky (44.4 s) and ends warm and hopeful. Effects stay under the voice.
B = 60 / 76
def chord(t, names, dur, amp=.06, bright=1200): put(mus, t, pad([hz(n) for n in names], dur, amp, bright))

# 0 - 6.3: the dark, 1000 m down: a low drone and a slow heartbeat-like pulse
chord(0, ['D2', 'A2', 'D3'], 6.6, .07, 500)
for i in range(int(6.2 / B)): put(mus, .2 + i * B, piano(hz('D2'), .5, .45))
# 6.3 - 13.2: the place, the cave in section: a high, cold bell motif over the pad
chord(6.3, ['D2', 'A2', 'F3', 'A3'], 7.2, .055, 900)
for i, n in enumerate(['A4', 'D5', 'E5', 'F5', 'E5', 'D5', 'A4', 'C5']): put(mus, 6.5 + i * B * .85, bell(hz(n), 2.2, .5))
# 13.2 - 21.2: mapping, then the fall: the pulse returns, a dark cluster when he goes down
chord(13.2, ['D3', 'F3', 'A3'], 4.2, .05, 1000)
for i in range(int(4.0 / (B / 2))): put(mus, 13.3 + i * B / 2, piano(hz('A4'), .3, .25))
chord(17.2, ['D2', 'Eb2', 'A2', 'C3'], 4.2, .075, 450)
# 21.2 - 32.4: the alarm, the teams, the doctors: driving eighths, rising harmony
prog = [(['D3', 'F3', 'A3'], 'D2'), (['Bb2', 'D3', 'F3'], 'Bb1'), (['C3', 'E3', 'G3'], 'C2'), (['A2', 'C#3', 'E3'], 'A1')]
def drive(t0, t1, vel, bright):
    t, k = t0, 0
    while t < t1:
        notes, bass = prog[k % 4]; dur = 2 * B
        chord(t, notes, dur + .3, .045, bright); put(mus, t, piano(hz(bass), dur + .3, .7 * vel))
        for j in range(8):
            if t + j * B / 4 < t1: put(mus, t + j * B / 4, piano(hz(notes[j % 3]) * 2, .35, .3 * vel))
        t += dur; k += 1
drive(21.2, 32.4, .9, 1200)
# 32.4 - 43.0: the haul: the same pattern, lower and more insistent; a swell into the tight bars
drive(32.4, 43.0, 1.0, 1000)
rs = int(2.5 * SR); put(mus, 41.9, band(noise(rs), 1200, 8000) * np.linspace(0, 1, rs) ** 2 * .05)
# 43.0 - 59.6: the sky: F major, open and warm; hopeful piano to the end
for t, notes in [(44.4, ['F2', 'C3', 'A3', 'C4']), (47.4, ['Bb2', 'F3', 'D4']), (50.4, ['C3', 'G3', 'E4']), (53.4, ['D3', 'A3', 'F4']), (56.4, ['Bb2', 'F3', 'D4', 'F4'])]:
    chord(t, notes, 3.4, .065, 1600)
put(mus, 44.4, boom(2.6, 55, 30, .35))
for i, n in enumerate(['C5', 'A4', 'F4', 'A4', 'C5', 'D5', 'C5', 'A4', 'G4', 'A4', 'Bb4', 'A4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5']):
    put(mus, 44.6 + i * B * .9, piano(hz(n), 2.0, .5))
mus = reverb(mus, 2.8, .34)

# ambience: the cave (a low hum and air), the night outside (wind and crickets)
tt = np.arange(N) / SR
def win(a, b, f=.3): return np.clip(np.minimum((tt - a) / f, (b - tt) / f), 0, 1)
CAVE = [(0, 6.3), (13.2, 21.2), (27.0, 39.7)]
cave = sum(win(a, b) for a, b in CAVE)
out = win(6.3, 9.6) + win(21.2, 27.0) + win(39.7, DUR)
amb[:] = band(noise(N), 40, 300) * .03 * cave + band(noise(N), 200, 1500) * .012 * out
for k in range(160):                                             # crickets in the night outside
    t0 = rng.uniform(21.2, DUR)
    if win(39.7, DUR)[int(t0 * SR)] + win(21.2, 27.0)[int(t0 * SR)] < .5: continue
    n = int(.05 * SR); x = np.arange(n) / SR; put(amb, t0, np.sin(2 * np.pi * 4400 * x) * env(n, .003, .012) * .012)

FX = .7                                                           # the effects stay under the voice
def tone(f, dur, amp, a=.002, d=.1):
    n = int(dur * SR); x = np.arange(n) / SR; return np.sin(2 * np.pi * f * x) * env(n, a, d) * amp
def sfx_extra(c):
    t0, s, g = c['t'], c['s'], c.get('g', 1.0) * FX
    if s == 'adim': put(sfx, t0, band(noise(int(.1 * SR)), 200, 2500) * env(int(.1 * SR), .002, .03) * .25, g)
    elif s == 'damla':                                            # a drop of water in a cave pool
        n = int(.3 * SR); x = np.arange(n) / SR; f = 1400 + 900 * np.exp(-x * 30)
        put(sfx, t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, .05) * .12, g)
    elif s == 'nefes': n = int(1.2 * SR); x = np.arange(n) / n; put(sfx, t0, band(noise(n), 300, 2200) * np.sin(np.pi * x) ** 2 * .05, g)
    elif s == 'kesit': put(sfx, t0, whoosh(1.6, 2500, 300, .12, rev=True), g)
    elif s == 'sayfa': put(sfx, t0, band(noise(int(.15 * SR)), 1500, 7000) * env(int(.15 * SR), .02, .05) * .1, g)
    elif s == 'titrek':                                           # the lamp flickers
        for k in range(6): put(sfx, t0 + k * .08 + rng.uniform(0, .04), click(.06), g)
    elif s == 'yigil': put(sfx, t0, thud(.45), g); put(sfx, t0 + .15, band(noise(int(.25 * SR)), 150, 1200) * env(int(.25 * SR), .01, .08) * .1, g)
    elif s == 'alarm':                                            # a two-tone alarm, three times
        for k in range(3): put(sfx, t0 + k * .55, tone(880, .25, .08, .01, .2) + tone(660, .25, .0, .01, .2), g); put(sfx, t0 + k * .55 + .27, tone(660, .25, .08, .01, .2), g)
    elif s == 'telsiz': n = int(.5 * SR); put(sfx, t0, band(noise(n), 1500, 4000) * env(n, .005, .15) * .1, g); put(sfx, t0 + .5, click(.15), g)
    elif s == 'ip':                                               # a rope under load: a creak and a zip
        n = int(.5 * SR); x = np.arange(n) / SR; f = 180 + 60 * np.sin(x * 40)
        put(sfx, t0, band(((np.cumsum(f) / SR) % 1 * 2 - 1), 300, 2500) * env(n, .03, .2) * .05, g)
        put(sfx, t0 + .2, whoosh(.3, 2000, 4000, .08), g)
    elif s == 'cekic':                                            # a hammer on rock and a little falling grit
        put(sfx, t0, tone(2600, .12, .12, .0005, .02), g); put(sfx, t0, band(noise(int(.06 * SR)), 1500, 8000) * env(int(.06 * SR), .0005, .01) * .3, g)
        for k in range(5): put(sfx, t0 + .05 + rng.uniform(0, .3), tone(rng.uniform(3000, 6000), .03, .03, .0005, .008), g)
    elif s == 'makara': put(sfx, t0, click(.1), g); put(sfx, t0, tone(1900, .05, .03, .0005, .01), g)
    elif s == 'tik': put(sfx, t0, blip(1800, .08, .12), g)
    elif s == 'acilis':                                           # the sky opens: a soft shimmer
        for k, n in enumerate(['F5', 'A5', 'C6', 'F6']): put(sfx, t0 + k * .1, bell(hz(n), 1.8, .3), g)
    else: return False
    return True
