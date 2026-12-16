"""Síntese de sinais de teste que simulam um microfone: cordas (Karplus-Strong e aditiva),
voz, fala, palmas, clique de metrônomo, assobio, batida, ruído de sala e microfone de notebook."""
import sys, json
import numpy as np
from scipy.signal import lfilter, butter

SR = 48000
rng = np.random.default_rng(7)


def reseed(seed):
    """Cada cenário usa sua própria semente: o áudio gerado é sempre o mesmo."""
    global rng
    rng = np.random.default_rng(seed)
BASE = [40, 45, 50, 55, 59, 64]
m2f = lambda m: 440 * 2 ** ((m - 69) / 12)


def ks(freq, dur=1.6, amp=0.5, bright=0.5):
    """Karplus-Strong estendido com posição de palhetada e corpo simples."""
    n = int(dur * SR)
    N = int(round(SR / freq))
    buf = rng.uniform(-1, 1, N)
    buf = lfilter([1 - bright], [1, -bright], buf)  # palhetada mais "redonda"
    pick = int(N * 0.13)
    buf = buf - np.roll(buf, pick)  # posição da palheta
    out = np.zeros(n)
    frac = SR / freq - N
    d = 0.9965 if freq < 200 else 0.993
    line = list(buf)
    idx = 0
    prev = 0.0
    for i in range(n):
        v = line[idx]
        nxt = line[(idx + 1) % N]
        new = d * (0.5 * (v + nxt))
        out[i] = v
        line[idx] = new
        idx = (idx + 1) % N
    env = np.ones(n)
    a = int(0.003 * SR)
    env[:a] = np.linspace(0, 1, a)
    out = out * env
    # ressonância de corpo (~100 Hz e ~220 Hz)
    b, a2 = butter(2, [90 / (SR / 2), 260 / (SR / 2)], 'band')
    out = out + 0.35 * lfilter(b, a2, out)
    return amp * out / (np.max(np.abs(out)) + 1e-9)


def strum(frets, gap=0.018, dur=2.2, amp=0.55):
    n = int(dur * SR)
    out = np.zeros(n)
    k = 0
    for s, f in enumerate(frets):
        if f < 0:
            continue
        x = ks(m2f(BASE[s] + f), dur - k * gap, amp=0.5, bright=0.45)
        o = int(k * gap * SR)
        out[o:o + len(x)] += x
        k += 1
    return amp * out / np.max(np.abs(out))


def voice(f0, dur, attack=0.08, vib_cents=0, glide_to=None, amp=0.35, vowel='a'):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = np.full(n, f0, dtype=float)
    if glide_to:
        f = f0 * (glide_to / f0) ** (t / dur)
    f = f * 2 ** (vib_cents / 1200 * np.sin(2 * np.pi * 5.5 * t))
    f = f * (1 + 0.004 * lfilter([1], [1, -0.995], rng.normal(0, 0.05, n)))  # jitter
    ph = np.cumsum(f / SR)
    src = 2 * (ph % 1) - 1  # serra
    src = lfilter([1], [1, -0.9], src)
    forms = {'a': [(700, 110), (1220, 120), (2600, 160)], 'o': [(450, 80), (800, 90), (2830, 120)]}[vowel]
    y = np.zeros(n)
    for fc, bw in forms:
        lo, hi = (fc - bw) / (SR / 2), (fc + bw) / (SR / 2)
        b, a = butter(2, [lo, hi], 'band')
        y += lfilter(b, a, src)
    env = np.ones(n)
    na = max(1, int(attack * SR))
    env[:na] = np.linspace(0, 1, na)
    nr = int(0.08 * SR)
    env[-nr:] = np.linspace(1, 0, nr)
    y *= env
    return amp * y / np.max(np.abs(y))


def clap(amp=0.6):
    n = int(0.15 * SR)
    t = np.arange(n) / SR
    y = rng.normal(0, 1, n) * np.exp(-t / 0.012)
    b, a = butter(2, [800 / (SR / 2), 3000 / (SR / 2)], 'band')
    y = lfilter(b, a, y)
    return amp * y / np.max(np.abs(y))


def click(amp=0.4, f=1320):
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    y = np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t / 0.012)
    return amp * y


def knock(amp=0.6):
    n = int(0.2 * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 110 * t) * np.exp(-t / 0.03) + 0.3 * rng.normal(0, 1, n) * np.exp(-t / 0.005)
    return amp * y / np.max(np.abs(y))


def whistle(dur=0.8, amp=0.3):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 1500 * t * (1 + 0.003 * np.sin(2 * np.pi * 5 * t)))
    env = np.minimum(1, t / 0.1) * np.minimum(1, (dur - t) / 0.1)
    return amp * y * env


def background(n, hum=True):
    y = lfilter([1], [1, -0.98], rng.normal(0, 0.0004, n))  # ruído "marrom" de sala
    t = np.arange(n) / SR
    if hum:
        y += 0.004 * (np.sin(2 * np.pi * 60 * t) + 0.5 * np.sin(2 * np.pi * 120 * t) + 0.25 * np.sin(2 * np.pi * 180 * t))
    return y


def render(events, total, laptop=False):
    n = int(total * SR)
    y = background(n)
    for t0, sig in events:
        o = int(t0 * SR)
        e = min(n, o + len(sig))
        y[o:e] += sig[:e - o]
    if laptop:  # microfone de notebook: corta graves
        b, a = butter(2, 160 / (SR / 2), 'high')
        y = lfilter(b, a, y)
    y = np.clip(y, -1, 1)
    return y


def write(path, y):
    from scipy.io import wavfile
    wavfile.write(path, SR, (y * 32767).astype(np.int16))


# ---------------- ataques e técnicas ----------------
def cut(x, keep, fade=0.015):
    """A nota seguinte na mesma corda (ou o dedo levantado) abafa a anterior."""
    k = int(keep * SR); f = int(fade * SR)
    x = x.copy(); x[k:k + f] *= np.linspace(1, 0, len(x[k:k + f])); x[k + f:] = 0
    return x


def soft(freq, amp=0.06):
    """Dedilhado com a polpa do dedo: ataque mais lento (~6 ms) e timbre escuro."""
    x = ks(freq, amp=1.0, bright=0.85)
    a = int(0.006 * SR)
    x[:a] *= np.linspace(0, 1, a)
    return amp * x / np.max(np.abs(x))


def legato_line(midis, step, amp=0.5):
    """1ª nota palhetada, as seguintes por hammer-on/pull-off (sem novo ataque de palheta)."""
    n = int((len(midis) * step + 1.2) * SR)
    t = np.arange(n) / SR
    f = np.zeros(n)
    for i, m in enumerate(midis):
        f[int(i * step * SR):] = m2f(m)
    ph = np.cumsum(f / SR)
    y = np.zeros(n)
    for h in range(1, 9):
        y += (0.8 ** h) * np.sin(2 * np.pi * h * ph) / h
    env = np.exp(-t / 0.9)
    env[:int(0.002 * SR)] = np.linspace(0, 1, int(0.002 * SR))
    for i in range(1, len(midis)):
        o = int(i * step * SR)
        env[o:o + int(0.03 * SR)] *= 1.15
    y *= env
    return amp * y / np.max(np.abs(y))


def click_burst(amp):
    """Clique da palheta/dedo encostando na corda antes de soltá-la."""
    n = int(0.004 * SR)
    return amp * rng.normal(0, 1, n) * np.linspace(1, 0, n)


def bloom(x, ms):
    """Corpo do violão: o volume da corda grave cresce nos primeiros milissegundos."""
    k = int(ms / 1000 * SR); y = x.copy(); y[:k] *= np.linspace(0.05, 1, k) ** 1.5
    return y


def thumb(freq):
    """Polegar: ataque de ~15 ms e timbre escuro."""
    x = ks(freq, amp=1.0, bright=0.9); k = int(0.015 * SR); x[:k] *= np.linspace(0, 1, k)
    return 0.25 * x / np.max(np.abs(x))


def string_glide(f_end, cents_start, dur=1.15, amp=0.4):
    """Corda (síntese aditiva) cuja altura começa cents_start acima e cai para f_end (tensão do ataque)."""
    n = int(dur * SR); t = np.arange(n) / SR
    f = f_end * 2 ** ((cents_start * np.exp(-t / 0.05)) / 1200)
    ph = np.cumsum(f / SR); y = np.zeros(n)
    for h in range(1, 12):
        y += np.exp(-t * (0.8 + 0.5 * h)) * np.sin(2 * np.pi * h * ph + rng.uniform(0, 6.28)) / h ** 0.9
    y[:int(0.002 * SR)] *= np.linspace(0, 1, int(0.002 * SR))
    k = int((dur - 0.02) * SR); y[k:] *= np.linspace(1, 0, n - k)
    return amp * y / np.max(np.abs(y))


def tv_and_fan(n, total):
    """TV ligada (fala contínua) + ventilador."""
    tv = np.zeros(n)
    pos = 0.3
    while pos < total - 1:
        seg = voice(rng.uniform(110, 220), rng.uniform(0.15, 0.4), attack=0.01, glide_to=rng.uniform(90, 250), amp=0.08, vowel=rng.choice(['a', 'o']))
        o = int(pos * SR); e = min(n, o + len(seg)); tv[o:e] += seg[:e - o]
        pos += rng.uniform(0.25, 0.6)
    return tv + lfilter([1], [1, -0.7], rng.normal(0, 0.01, n))


# ---------------- sala e corda real ----------------
def room(x, rt60=1.1, mix=0.35, seed=5):
    """Reverberação de sala: reflexões iniciais (8–45 ms) + cauda difusa (RT60)."""
    r = np.random.default_rng(seed)
    n = int(rt60 * SR)
    t = np.arange(n) / SR
    ir = r.normal(0, 1, n) * np.exp(-6.91 * t / rt60)
    ir[:int(0.008 * SR)] = 0
    for d, g in ((0.011, 0.5), (0.019, -0.35), (0.031, 0.3), (0.043, -0.22)):
        ir[int(d * SR)] += g * 40
    b, a = butter(1, 3500 / (SR / 2), 'low')  # paredes absorvem agudos
    ir = lfilter(b, a, ir)
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    wet = np.convolve(x, ir)[:len(x) + n]
    y = np.zeros(len(wet)); y[:len(x)] = x
    return (1 - mix) * y + mix * wet * (np.max(np.abs(x)) / (np.max(np.abs(wet)) + 1e-9))


def beating(x, f_beat=2.5, depth=0.55):
    """Batimento: as duas polarizações da corda trocam energia e o volume ondula alguns Hz."""
    t = np.arange(len(x)) / SR
    return x * (1 - depth * 0.5 * (1 - np.cos(2 * np.pi * f_beat * t)))
