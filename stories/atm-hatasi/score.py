# score.py : the music and ambience of "ATM Hatası", run inside engine/audio/mix.py (its names are in scope).
# D minor. A quiet night (music box over a dark pad) -> a ticking second night -> a warm "true story" turn ->
# the party montage at 124 bpm -> the hit on 1,6 milyon -> solo piano for the conscience -> a heartbeat to the police ->
# the night pad again, ending as it began so the loop closes.
B = 60 / 84
mus = np.zeros(N)
def ch(t, names, dur, amp=.06, bright=1200): put(mus, t, pad([hz(n) for n in names], dur, amp, bright))
motif = ['A4', 'F4', 'D5', 'C5', 'A4', 'F4', 'E4', 'D4']

# 0 - 14.9 : the first night
ch(0, ['D2', 'A2', 'D3', 'F3'], 8.2, .07, 700)
ch(8.0, ['Bb1', 'F2', 'D3', 'F3'], 4.8, .07, 650)
for i, n in enumerate(motif): put(mus, .5 + i * B * 1.25, bell(hz(n), 2.2, .55))
for i in range(int(4.6 / B)): put(mus, 10.6 + i * B / 2, piano(hz('D2'), .4, .35))          # pulse under the payout
ch(12.6, ['A1', 'E2', 'C#3', 'G3'], 2.6, .07, 800)                                          # "Bu nasıl oldu?" hangs on A7
# 14.9 - 20.5 : the second night, a clock-like pulse
ch(14.9, ['D2', 'A2', 'F3'], 5.8, .065, 650)
for i in range(int(5.5 / (B / 2))): put(mus, 14.95 + i * B / 2, pluck(hz('A4' if i % 2 else 'D5'), .5, .3), .35)
rs = int(1.4 * SR); put(mus, 19.1, band(noise(rs), 2000, 9000) * np.linspace(0, 1, rs) ** 2 * .1)
# 20.5 - 29.4 : "Bu gerçekten yaşandı" - warm piano chords
for k, (nm, bs) in enumerate([(['D3', 'F3', 'A3'], 'D2'), (['Bb2', 'D3', 'F3'], 'Bb1'), (['F3', 'A3', 'C4'], 'F2'), (['C3', 'E3', 'G3'], 'C2')]):
    tt = 20.55 + k * 2 * B * 1.05
    ch(tt, nm, 2 * B + .4, .05, 1100); put(mus, tt, piano(hz(bs), 2.0, .7))
    for j, n in enumerate(nm + nm[1:2]): put(mus, tt + j * B / 2, piano(hz(n) * 2, 1.0, .35))
ch(26.6, ['D2', 'A2', 'D3'], 2.9, .06, 800)
for i in range(4): put(mus, 26.6 + i * .7, piano(hz('D2'), .6, .7)); put(mus, 26.6 + i * .7, piano(hz('A3'), .6, .3))
# 29.4 - 39.2 : the party at 124 bpm, the rain of notes on top
Bp = 60 / 124
for i in range(int(9.8 / Bp)):
    tt = 29.4 + i * Bp
    put(mus, tt, boom(.35, 90, 45, .45))                                                    # kick
    if i % 2: put(mus, tt, band(noise(int(.12 * SR)), 1500, 7000) * env(int(.12 * SR), .001, .04) * .25)   # clap
    put(mus, tt + Bp / 2, band(noise(int(.05 * SR)), 6000, 12000) * env(int(.05 * SR), .001, .015) * .2)  # hat
prog = [['D3', 'F3', 'A3'], ['Bb2', 'D3', 'F3'], ['F3', 'A3', 'C4'], ['C3', 'E3', 'G3']]
for i in range(int(9.8 / (Bp / 2))):
    tt = 29.4 + i * Bp / 2; nm = prog[(i // 8) % 4]
    put(mus, tt, pluck(hz(nm[i % 3]) * 2, .45, .7), .45)
    if i % 8 == 0: ch(tt, nm, Bp * 4 + .3, .05, 1600); put(mus, tt, piano(hz(nm[0]) / 2, 1.8, .6))
rs = int(1.2 * SR); put(mus, 38.0, band(noise(rs), 1500, 9000) * np.linspace(0, 1, rs) ** 3 * .18)
# 39.2 - 42.8 : the number - a drone, then the hit (the 'boom' cue at 40.05 is in the sfx)
ch(39.2, ['D2', 'A2', 'D3'], 1.4, .07, 500)
ch(40.05, ['Bb1', 'F2', 'D3', 'F3', 'A3'], 2.6, .08, 1400)
# 42.8 - 50.8 : the conscience - solo piano, slow
for k, (n, tt) in enumerate([('D4', 43.0), ('F4', 43.8), ('A4', 44.6), ('G4', 45.6), ('F4', 46.4), ('E4', 47.2), ('D4', 48.2), ('C#4', 49.2), ('D4', 50.1)]):
    put(mus, tt, piano(hz(n), 2.4, .55))
for tt, bs in [(42.9, 'D2'), (45.5, 'Bb1'), (48.1, 'A1')]: put(mus, tt, piano(hz(bs), 3.0, .5))
ch(42.8, ['D2', 'A2'], 8.0, .04, 500)
# 50.8 - 59.5 : the walk to the police: a heartbeat and a low pad, the confession on a held chord
for i in range(int(8.6 / .85)): tt = 50.9 + i * .85; put(mus, tt, boom(.3, 60, 40, .35)); put(mus, tt + .2, boom(.25, 55, 38, .22))
ch(50.8, ['D2', 'A2', 'F3'], 4.1, .06, 600); ch(54.8, ['Bb1', 'F2', 'D3'], 2.9, .065, 700)
ch(57.6, ['G1', 'D2', 'Bb2'], 2.0, .07, 500)
# 59.5 - 71.5 : back to the first night: the same pad and the music box (the loop closes on it)
ch(59.5, ['F2', 'C3', 'A3'], 1.8, .05, 900)
ch(61.0, ['D2', 'A2', 'D3', 'F3'], 10.6, .07, 700)
for i, n in enumerate(motif + ['A4', 'D5']): put(mus, 61.3 + i * B * 1.25, bell(hz(n), 2.2, .5))
put(mus, 64.3, bell(hz('D5'), 2.0, .4)); put(mus, 68.86, bell(hz('A5'), 2.0, .35))
mus = reverb(mus, 2.4, .3)
# the loop: the last 0.6 s fade to what the first 0.6 s fade in from (silence of the pad's attack)
f = int(.6 * SR); mus[-f:] *= np.linspace(1, .25, f)

# ambience: night street on the ATM shots, a murmur in the bar, the party, room tone, the police street
amb = np.zeros(N)
def seg(a, b, x, g):
    n = int((b - a) * SR); r = np.arange(n); fade = np.minimum(1, np.minimum(r / (.15 * SR), (n - r) / (.15 * SR)))
    put(amb, a, x[:n] * fade, g)
city = band(noise(N), 80, 900); hum = np.sin(2 * np.pi * 100 * np.arange(N) / SR) * .3 + band(noise(N), 90, 220) * .5
for a, b in [(0, 20.5), (26.6, 29.4), (61.0, DUR)]: seg(a, b, city, .05); seg(a, b, hum, .02)
crowd = band(noise(N), 250, 1800); seg(20.5, 26.6, crowd, .05); seg(59.5, 61.0, crowd, .05)
seg(29.4, 31.4, band(noise(N), 200, 3000), .04)
seg(31.4, 35.7, band(noise(N), 200, 2000), .06)
room = band(noise(N), 60, 400); seg(42.8, 50.8, room, .03); seg(54.8, 59.5, room, .03)
seg(50.8, 54.8, city, .045)
mus *= .6                                                    # under the voice: about 6 dB below the narrator
