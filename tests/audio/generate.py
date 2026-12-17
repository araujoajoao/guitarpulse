"""Gera todos os áudios de teste (WAV 48 kHz) + gabaritos (JSON) usados por tests/run-all.mjs.

Uso: python3 tests/audio/generate.py <pasta-de-saída>
Cada cenário tem semente própria: o resultado é sempre o mesmo.
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import synth as S  # noqa: E402

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '.audio')
os.makedirs(OUT, exist_ok=True)


def save(name, ev, total, laptop=False):
    S.write(os.path.join(OUT, name), S.render(ev, total, laptop=laptop))


def dump(name, data):
    with open(os.path.join(OUT, name), 'w') as f:
        json.dump(data, f, indent=1)


def notes_and_chords():
    """Notas isoladas + sons que DEVEM ser ignorados; acordes abertos + voz/palma/fala/batida."""
    S.reseed(7)
    truth, ev = [], []

    def note(t, midi):
        ev.append((t, S.ks(S.m2f(midi))))
        truth.append({'t': t, 'kind': 'note', 'midi': midi})

    def junk(t, sig, label):
        ev.append((t, sig))
        truth.append({'t': t, 'kind': 'junk', 'label': label})

    for i, m in enumerate([40, 45, 50, 55, 59, 64]):
        note(1.0 + i, m)
    note(7.0, 60)
    note(8.0, 64)
    note(8.5, 64)
    note(9.0, 62)
    junk(10.0, S.voice(220, 1.0, attack=0.08, vib_cents=45), 'canto com vibrato')
    junk(11.5, S.voice(196, 0.8, attack=0.015, vib_cents=0, vowel='o'), 'canto reto, ataque rápido')
    junk(12.8, S.voice(200, 0.4, attack=0.01, glide_to=130), 'fala')
    junk(13.6, S.clap(), 'palma')
    junk(14.0, S.clap(), 'palma')
    junk(14.6, S.click(), 'clique de metrônomo')
    junk(15.2, S.whistle(), 'assobio')
    junk(16.4, S.knock(), 'batida na mesa')
    junk(17.0, S.voice(165, 0.6, attack=0.04, vib_cents=15, vowel='a'), 'canto, ataque médio')
    ev.append((18.0, S.click()))
    note(18.02, 55)  # nota tocada junto com o clique do metrônomo
    save('notes.wav', ev, 19.5)
    save('notes_laptop.wav', ev, 19.5, laptop=True)
    dump('notes_truth.json', truth)

    S.reseed(11)
    shapes = {
        'e_min': [0, 2, 2, 0, 0, 0], 'a_min': [-1, 0, 2, 2, 1, 0], 'e_maj': [0, 2, 2, 1, 0, 0],
        'g_maj': [3, 2, 0, 0, 3, 3], 'c_maj': [-1, 3, 2, 0, 1, 0], 'd_maj': [-1, -1, 0, 2, 3, 2], 'd_min': [-1, -1, 0, 2, 3, 1]
    }
    cev, ctruth, t = [], [], 1.0
    for cid, frets in shapes.items():
        cev.append((t, S.strum(frets)))
        ctruth.append({'t': t, 'kind': 'chord', 'id': cid})
        t += 2.5
    for sig, lab in [(S.voice(165, 1.0, attack=0.02, vowel='a'), 'canto'), (S.clap(), 'palma'),
                     (S.voice(200, 0.4, attack=0.01, glide_to=130), 'fala'), (S.knock(), 'batida')]:
        cev.append((t, sig))
        ctruth.append({'t': t, 'kind': 'junk', 'label': lab})
        t += 1.5
    save('chords.wav', cev, t + 1)
    save('chords_laptop.wav', cev, t + 1, laptop=True)
    dump('chords_truth.json', ctruth)


def hard_cases():
    """Dedilhado suave, palhetada rápida, nota repetida, ligados, arpejo com cordas soando (+ versão com TV)."""
    S.reseed(21)
    truth, ev = [], []

    def add(t, sig, midi, label):
        ev.append((t, sig))
        truth.append({'t': round(t, 3), 'kind': 'note', 'midi': midi, 'label': label})

    t = 1.0
    for m in [40, 55, 59, 64, 52, 57]:
        add(t, S.soft(S.m2f(m)), m, 'suave'); t += 0.9
    t += 0.5
    for m in [52, 55, 57, 59, 57, 55, 52, 50, 52, 55, 57, 59]:
        add(t, S.cut(S.ks(S.m2f(m), dur=1.2, amp=0.45), 0.125), m, 'rapido'); t += 0.125
    t += 0.8
    for _ in range(6):
        add(t, S.cut(S.ks(S.m2f(45), dur=1.0, amp=0.45), 0.2), 45, 'repetida'); t += 0.2
    t += 0.8
    line = [57, 59, 57, 60]
    ev.append((t, S.legato_line(line, 0.25)))
    for i, m in enumerate(line):
        truth.append({'t': round(t + i * 0.25, 3), 'kind': 'legato' if i else 'note', 'midi': m, 'label': 'legato'})
    t += 2.2
    for m in [40, 47, 52, 55, 59, 66, 59, 55, 48, 52, 55, 60, 64, 60]:
        add(t, S.ks(S.m2f(m), dur=1.6, amp=0.4), m, 'arpejo'); t += 0.22
    total = t + 1.5
    y = S.render(ev, total)
    S.write(os.path.join(OUT, 'hard.wav'), y)
    S.write(os.path.join(OUT, 'hard_noisy.wav'), np.clip(y + S.tv_and_fan(len(y), total), -1, 1))
    dump('hard_truth.json', truth)


def real_attacks():
    """Clique de contato antes da corda soar, corpo do violão 'abrindo', polegar."""
    S.reseed(31)
    truth, ev, t = [], [], 1.5

    def string(m, amp=0.3):  # tocar de novo a mesma corda interrompe a vibração anterior
        return S.cut(S.ks(S.m2f(m), amp=amp), 1.15, fade=0.02)

    for m in [40, 45, 50]:
        for gap in (0.012, 0.025, 0.045):
            ev.append((t, S.click_burst(0.06)))
            ev.append((t + gap, string(m)))
            truth.append({'t': round(t + gap, 3), 'kind': 'note', 'midi': m, 'label': 'clique+corda'}); t += 1.2
        for ms in (20, 40):
            ev.append((t, S.bloom(string(m), ms)))
            truth.append({'t': t, 'kind': 'note', 'midi': m, 'label': 'crescimento'}); t += 1.2
        ev.append((t, S.cut(S.thumb(S.m2f(m)), 1.15, fade=0.02)))
        truth.append({'t': t, 'kind': 'note', 'midi': m, 'label': 'polegar'}); t += 1.2
    save('real.wav', ev, t + 1.5)
    dump('real_truth.json', truth)


def six_strings():
    """6 cordas soltas: afinada, -30¢, +30¢, +55¢ com 'glide' no ataque, e a casa 1 (que deve ser recusada)."""
    S.reseed(41)
    truth, ev, t = [], [], 1.5
    variants = [(0, 0, 0, 'afinada'), (0, -30, 0, '-30c'), (0, 30, 0, '+30c'), (35, 55, 0, '+55c glide'), (0, 0, 1, 'casa 1 (erro)')]
    for s, base in enumerate([40, 45, 50, 55, 59, 64]):
        for glide, det, fret, label in variants:
            f = S.m2f(base + fret) * 2 ** (det / 1200)
            ev.append((t, S.string_glide(f, glide, amp=0.35)))
            truth.append({'t': t, 'kind': 'note', 'midi': base, 'played': base + fret, 'label': f'{"EADGBe"[s]} {label}'}); t += 1.25
    save('strings.wav', ev, t + 1)
    save('strings_laptop.wav', ev, t + 1, laptop=True)
    dump('strings_truth.json', truth)


def lessons():
    """Lição 'Cordas graves' e tablatura de Seven Nation Army tocadas com voz/palma no meio; Mi grave afinada em Fá."""
    S.reseed(51)
    ev, t = [], 6.0
    for i, m in enumerate([40, 40, 45, 45, 50, 50, 45, 45, 40, 50]):
        ev.append((t, S.ks(S.m2f(m))))
        if i in (2, 6):
            ev.append((t + 0.6, S.voice(180, 0.5, attack=0.02, vowel='a', vib_cents=10)))
        if i == 4:
            ev.append((t + 0.7, S.clap()))
        t += 1.4
    save('lesson_u1l1.wav', ev, t + 2)

    S.reseed(52)
    ev, t = [], 6.0
    for i, m in enumerate([52, 52, 55, 52, 50, 48, 47]):
        ev.append((t, S.ks(S.m2f(m))))
        if i == 3:
            ev.append((t + 0.6, S.voice(200, 0.5, attack=0.02, vowel='o')))
        t += 1.4
    save('sna.wav', ev, t + 2)

    S.reseed(53)
    ev, t = [], 2.0
    for _ in range(8):
        ev.append((t, S.string_glide(S.m2f(41) * 2 ** (-3 / 1200), 20, dur=1.6, amp=0.35))); t += 1.8
    save('ftuned_laptop.wav', ev, t + 1, laptop=True)


def reverb_single():
    """Cada corda tocada UMA vez, com batimento e reverberação de sala: deve virar exatamente 1 nota."""
    S.reseed(61)
    ev, truth, t = [], [], 1.5
    for i, m in enumerate([40, 45, 50, 55, 59, 64, 40, 45]):
        x = S.ks(S.m2f(m), dur=2.4, amp=0.5)
        x = S.beating(x, f_beat=[2.2, 3.1, 2.7, 3.6, 2.4, 3.3, 1.8, 2.9][i], depth=0.6)
        ev.append((t, S.room(x, rt60=1.2, mix=0.4, seed=70 + i)))
        truth.append({'t': t, 'midi': m})
        t += 3.0
    save('reverb_single.wav', ev, t + 1)
    # lição 'Cordas graves' (Mi, Mi, Lá…): UM toque no Mi e silêncio — a lição deve marcar só 1 acerto
    for name, wet, laptop in (('lesson_one_pluck.wav', True, False), ('lesson_one_pluck_laptop.wav', True, True), ('lesson_one_pluck_dry.wav', False, False)):
        S.reseed(62)
        x = S.ks(S.m2f(40), dur=3.0, amp=0.5)
        if wet:
            x = S.room(S.beating(x, f_beat=2.4, depth=0.6), rt60=1.3, mix=0.45, seed=81)
        save(name, [(6.0, x)], 13.0, laptop=laptop)
    # o que o diagnóstico real mostrou: depois do toque, a mesma corda é reexcitada de leve (quique do dedo/palheta,
    # corda raspando no traste) ~0,1–0,3 s depois — volume ~1,5x e quase sem agudos novos. Continua sendo UM toque.
    S.reseed(63)
    x = S.ks(S.m2f(40), dur=3.0, amp=0.5)
    bounce = S.ks(S.m2f(40), dur=2.8, amp=0.5 * 0.42, bright=0.9)
    o = int(0.18 * S.SR)
    x[o:o + len(bounce)] += bounce[:len(x) - o]
    save('lesson_bounce.wav', [(6.0, x)], 13.0)
    save('reverb_single_laptop.wav', ev, t + 1, laptop=True)
    dump('reverb_single_truth.json', truth)


def soft_over_ring():
    """Cordas graves fortes soando longamente e notas suaves nas agudas por cima (como no afinador/dedilhado):
    o ruído de fundo estimado não pode subir com o som das cordas e passar a barrar as notas suaves."""
    S.reseed(64)
    ev, truth, t = [], [], 1.5
    for k in range(4):
        low = [40, 45, 40, 45][k]
        ev.append((t, S.ks(S.m2f(low), dur=6.0, amp=0.6)))
        truth.append({'t': t, 'midi': low, 'kind': 'forte'})
        for j, m in enumerate([64, 59, 64]):
            ts = t + 1.4 + j * 1.3
            ev.append((ts, S.ks(S.m2f(m), dur=1.6, amp=0.15)))
            truth.append({'t': ts, 'midi': m, 'kind': 'suave'})
        t += 5.5
    save('soft_over_ring.wav', ev, t + 1)
    dump('soft_over_ring_truth.json', truth)


def lab_strings():
    """Laboratório 'corda a corda': 5 acordes dedilhados uma corda por vez (deixando soar),
    um Dó com a corda Si errada (solta em vez da casa 1), palma e voz no meio."""
    S.reseed(61)
    shapes = [('e_min', [0, 2, 2, 0, 0, 0]), ('a_min', [-1, 0, 2, 2, 1, 0]), ('c_maj', [-1, 3, 2, 0, 1, 0]),
              ('g_maj', [3, 2, 0, 0, 3, 3]), ('d_maj', [-1, -1, 0, 2, 3, 2]), ('c_maj', [-1, 3, 2, 0, 0, 0])]
    ev, truth, segs, t = [], [], [], 2.0
    for k, (cid, frets) in enumerate(shapes):
        wrong = k == len(shapes) - 1
        start = t
        for s, f in enumerate(frets):
            if f < 0:
                continue
            m = S.BASE[s] + f
            ev.append((t, S.ks(S.m2f(m), dur=3.2, amp=0.42, bright=0.45)))
            truth.append({'t': round(t, 3), 'kind': 'note', 'midi': m, 'string': s, 'chord': cid, 'seg': k,
                          'label': 'errada' if (wrong and s == 4) else 'corda'})
            if k == 1 and s == 2:
                ev.append((t + 0.4, S.clap(0.5)))
                truth.append({'t': round(t + 0.4, 3), 'kind': 'junk', 'label': 'palma', 'seg': k})
            if k == 3 and s == 3:
                ev.append((t + 0.35, S.voice(190, 0.5, attack=0.03, vowel='a', vib_cents=12)))
                truth.append({'t': round(t + 0.35, 3), 'kind': 'junk', 'label': 'voz', 'seg': k})
            t += 0.8
        segs.append({'seg': k, 'chord': cid, 'start': round(start, 3), 'end': round(t, 3), 'wrong': wrong})
        t += 2.2
    save('lab_strings.wav', ev, t + 1)
    save('lab_strings_laptop.wav', ev, t + 1, laptop=True)
    dump('lab_strings_truth.json', {'notes': truth, 'segments': segs})


if __name__ == '__main__':
    for fn in (notes_and_chords, hard_cases, real_attacks, six_strings, lessons, reverb_single, soft_over_ring, lab_strings):
        fn()
        print('ok', fn.__name__)
