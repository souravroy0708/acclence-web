"""Opening film of version 3. It uses the shots of render.py and improves the cut:
shots pass into each other through light (no empty black), parcels of data travel along the streams,
the camera never stops, and the first picture already shows the ring.
python3 render_v3.py still T [T ...]   |   python3 render_v3.py film FIRST LAST"""
import sys, os, math
import numpy as np, cv2
import render as r
from render import W, H, FPS, sm, BG, ORG, CYAN, WHITE

CUTS = (2.62, 8.76, 14.38)
LENGTH = 19.2                      # the page moves on at 18.5, so the picture still moves while it fades
rng = np.random.default_rng(8)
NP = 84; LINE = rng.choice(r.NB, NP, replace=False); SPEED = rng.uniform(.26, .5, NP); START = rng.random(NP); HOT = rng.random(NP)


def push(b, k, cx, cy, turn=0.):
    """Slow camera move."""
    M = cv2.getRotationMatrix2D((cx * W, cy * H), turn, k)
    return cv2.warpAffine(b, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def parcels(b, t):
    """Bright parcels with a tail on some of the streams."""
    al = float(sm(1.5, 2.9, t) * (1 - sm(5.3, 5.6, t)))
    if al <= 0: return b
    b = b.copy(); z = 1 + .05 * t; tail = np.linspace(0, 1, 60)[None]
    s = ((t * SPEED + START) % 1.18)[:, None] - tail * .085; ok = (s > 0) & (s < 1)
    i = np.clip((s * (r.SB - 1)).astype(int), 0, r.SB - 1); L = LINE[:, None]; q = i / (r.SB - 1)
    sway = .012 * np.sin(q * 7 + r.B['g'][LINE][:, None] * 5 + t * .9) * q
    x = ((r.BX[L, i] - .55) * z + .55) * W; y = ((r.BY[L, i] + sway - .6) * z + .6) * H
    col = np.where((HOT < .5)[:, None, None], r.mix(ORG, WHITE, .22), r.mix(CYAN, WHITE, .5)[None, None])
    e = ok * (1 - tail) ** 2.2 * 2.3 * al
    r.dots(b, x, y, 1.1 + 2.1 * (1 - tail), e[..., None] * col)
    head = ok[:, :1]; r.dots(b, x[:, :1], y[:, :1], 7., (head * .55 * 7 * al)[..., None] * col)
    return b


def ring(t): return r.ring(min(.55 + t * (2.17 / 2.62), 2.71))
def streams(t):
    q = min(.85 + t * (4.89 / 6.14), 5.74)
    b = parcels(r.streams(q), q)
    return push(b, 1.02 + .016 * t, .6, .55, -1.5 + .5 * t)
def bridge(t):
    q = min(t * (5.0 / 5.6) + .56, 5.41)
    return push(r.bridge(q), 1.015 + .012 * t, .66, .45, .8 - .25 * t)
def burst(t): return push(r.burst(t + .75), 1.0 + .011 * t, .46, .9, -1.2 + .5 * t)
SHOTS = (ring, streams, bridge, burst)
FLARE = ((.66, .5, r.CYAN * .22), (.6, .62, ORG), (.72, .42, ORG))


def frame(t):
    n = sum(t >= c for c in CUTS); begin = (0, *CUTS)[n]
    b = SHOTS[n](t - begin)
    if n:
        k = 1 - (t - begin) / .42                                     # pull back out of the new shot
        if k > 0: b = r.zoom(b, 1.0 * k ** 2.4, .6, .5, 6 + int(40 * k))
    for i, c in enumerate(CUTS):
        d = t - c
        if -.20 < d < .30:                                          # both shots at once, joined by light
            k = float(sm(-.20, .26, d))
            if d < 0: a, z = b, r.zoom(SHOTS[i + 1](0.), 1.0, .6, .5, 46)
            else: a, z = SHOTS[i](c - (0, *CUTS)[i]), b
            b = a * (1 - k) ** 1.3 + z * k ** 1.3
            x, y, col = FLARE[i]; peak = math.exp(-(d / .11) ** 2)
            b = b + r.glow(x, y, .30, (col * .75 + WHITE * .25 * min(1, col.max())) * .11 * peak) + r.glow(x, y, .11, (col * .4 + WHITE * .6 * (col.max() > .5)) * .22 * peak)
    return b


def grade(x):
    """The deeper blacks of version 3, in the film itself, so the page needs no filter."""
    v = x.astype(np.float32) / 255; v = (v - .5) * 1.3 + .5
    g = v @ np.array([.0722, .7152, .2126], np.float32); v = (g[..., None] + (v - g[..., None]) * 1.12) * .95
    return (np.clip(v, 0, 1) * 255 + .5).astype(np.uint8)


if __name__ == '__main__':
    if sys.argv[1] == 'still':
        import time
        for t in sys.argv[2:]:
            a = time.time(); cv2.imwrite(f'sv_{float(t):05.2f}.png', grade(r.finish(frame(float(t)), 0))); print(t, round(time.time() - a, 1), 's')
    else:
        os.makedirs('fr_v3-opening', exist_ok=True)
        for n in range(int(sys.argv[2]), int(sys.argv[3])):
            p = f'fr_v3-opening/{n:04d}.png'
            if not os.path.exists(p): cv2.imwrite(p, grade(r.finish(frame(n / FPS), n)), [cv2.IMWRITE_PNG_COMPRESSION, 1])
