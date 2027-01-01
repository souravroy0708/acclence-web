"""Original opening films for Acclence. Every frame is calculated here: no stock footage, no outside pictures.
python3 render.py still NAME t [t ...]   |   python3 render.py film NAME"""
import sys, math, subprocess, os
import numpy as np, cv2
from numba import njit, prange
W, H, FPS = 1600, 760, 25
BG = np.array([.0165, .0235, .0420], np.float32)          # slate navy, as on acclence.com
BLUE, CYAN, VIO, ORG, WHITE = [np.array(c, np.float32) for c in ((.34, .43, .66), (.80, .86, 1.), (1., .56, .24), (1., .29, .06), (1., .97, .93))]
TAU = 2 * math.pi
sm = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, k: a + (b - a) * k


@njit(cache=True, fastmath=True)
def splat(buf, xs, ys, rs, cs):
    """Soft points of light. rs: radius in pixels, cs: color times energy for each point."""
    h, w, _ = buf.shape
    for i in range(xs.size):
        x, y, r = xs[i], ys[i], max(rs[i], .7)
        R = int(r * 2.2) + 1
        if x < -R or y < -R or x >= w + R or y >= h + R or (cs[i, 0] + cs[i, 1] + cs[i, 2]) < 1e-5: continue
        k = 1. / (r * r); ix, iy = int(x), int(y)
        for b in range(max(0, iy - R), min(h, iy + R + 1)):
            dy = b - y
            for a in range(max(0, ix - R), min(w, ix + R + 1)):
                d = ((a - x) ** 2 + dy * dy) * k
                if d < 4.8:
                    e = math.exp(-d * 1.1) * k
                    buf[b, a, 0] += cs[i, 0] * e; buf[b, a, 1] += cs[i, 1] * e; buf[b, a, 2] += cs[i, 2] * e


def dots(buf, x, y, r, c):
    splat(buf, np.ravel(x).astype(np.float32), np.ravel(y).astype(np.float32), np.broadcast_to(np.asarray(r, np.float32), np.shape(x)).ravel().astype(np.float32), c.reshape(-1, 3).astype(np.float32))


def canvas(): return np.tile(BG, (H, W, 1)).astype(np.float32)


YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = 1 - .34 * np.clip(((XX / W - .55) ** 2 * 1.7 + (YY / H - .5) ** 2 * 1.5), 0, 1)
RNG = np.random.default_rng(5)
GRAIN = [RNG.normal(0, 1, (H, W, 1)).astype(np.float32) for _ in range(6)]


def glow(cx, cy, r, c, k=.42):
    d = ((XX / W - cx) * W / H) ** 2 + (YY / H - cy) ** 2
    return (np.exp(-d / (r * r)) * k)[..., None] * c


def finish(b, n=0, bloom=1.):
    add = np.zeros_like(b); s = b
    for i, k in enumerate((.30, .26, .24, .22)):
        s = cv2.resize(s, (max(1, W >> (i + 1)), max(1, H >> (i + 1))), interpolation=cv2.INTER_AREA)
        s = cv2.GaussianBlur(s, (0, 0), 2.6)
        add += k * cv2.resize(s, (W, H), interpolation=cv2.INTER_LINEAR)
    x = np.maximum((b + bloom * .9 * (add - BG * 1.02)) * VIG[..., None], 0) * 1.9
    l = x.max(-1, keepdims=True); k = (1 - np.exp(-l)) / (l + 1e-6)          # keeps the color while bright parts glow
    over = np.clip(l - 1.3, 0, 6) / 6
    x = x * k; x = x + (1 - x) * over * .75
    x = np.clip(x, 0, 1) ** (1 / 1.95)
    g = x @ np.array([.3, .5, .2], np.float32); x = g[..., None] + (x - g[..., None]) * 1.22      # richer color
    x = np.clip(x, 0, 1); x = mix(x, x * x * (3 - 2 * x), .55) * 1.03 - .012 + GRAIN[n % 6] * .006
    return (np.clip(x, 0, 1) * 255 + .5).astype(np.uint8)[..., ::-1]


def zoom(b, k, cx=.5, cy=.5, n=9):
    """Flying through: a few enlarged copies on top of each other."""
    if k < .01: return b
    o = np.zeros_like(b)
    for i in range(n):
        z = 1 + k * (i + .5) / n
        M = np.float32([[z, 0, cx * W * (1 - z)], [0, z, cy * H * (1 - z)]])
        o += cv2.warpAffine(b, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return o / n


def soft(b, mask, s):
    return b + (cv2.GaussianBlur(b, (0, 0), s) - b) * mask[..., None]


# ---- 1. A ring of light: systems around one center, rushing past -----------------------------------
rA = np.random.default_rng(11); NA = 74
A = dict(th=np.arange(NA) / NA * TAU + rA.normal(0, .012, NA), l=rA.uniform(.6, 1.25, NA), e=rA.uniform(.5, 1.5, NA), c=rA.random(NA), z=rA.uniform(-.12, .12, NA))


def ring(t, sub=3, T=2.9):
    acc = np.zeros((H, W, 3), np.float32)
    for q in range(sub):
        tt = t + q / sub / FPS * .7
        b = canvas(); grow = sm(0, 1.9, tt); rush = max(0, tt - (T - .62)) / .62
        scale = .40 + .035 * tt + 1.9 * rush ** 2.2
        for layer, (rad, en, dz) in enumerate(((1., 1., 0.), (1.34, .30, .5), (.78, .16, -.4))):
            th = A['th'] + layer * .05 + tt * (.16 + .05 * layer) + .5 * rush
            L = (.03 + .36 * grow) * A['l'] * (1 + .6 * rush)
            s = np.linspace(0, 1, 46)[None]
            R = rad * (1 + .18 * s * grow + A['z'][:, None]); a = th[:, None] + (.62 * L)[:, None] * s
            R = R + L[:, None] * s * .55
            x = .60 * W + np.cos(a) * R * scale * H * 1.08; y = .5 * H + np.sin(a) * R * scale * H
            up = (.5 - .5 * np.sin(a))                              # the far side is out of focus
            r = 2.1 + 1.7 * s + 13 * (up ** 2.6) * (.35 + .65 * grow) + 16 * rush + layer * 5
            pos = np.cos(th - .5)
            col = np.where((A['c'] < .5)[:, None], BLUE, CYAN); col = np.where(((pos > .55) & (A['c'] > .42))[:, None], ORG, col); col = np.where(((pos > .2) & (A['c'] < .2))[:, None], VIO, col)
            fade = np.sin(np.clip(s, 0, 1) * math.pi) ** .5
            en_ = en * A['e'][:, None] * fade * (.10 + 1.15 * grow) * (1 - .5 * rush) * np.clip(r, 2, 99) ** 1.02 * 1.15 * (L[:, None] / .3) ** .4
            dots(b, x, y, r, en_[..., None] * col[:, None, :])
        b += glow(.60, .5, .62, BLUE * .10 * grow) + glow(.24, .62, .3, CYAN * .05 * grow) + glow(.95, .3, .3, ORG * .05 * grow)
        acc += zoom(b, .5 * rush, .6, .5, 5)
    return acc / sub * (1 - sm(T - .18, T, t)) * sm(0, .5, t) + BG * (1 - sm(0, .5, t))


# ---- 2. Streams: many sources run together, then fan out again -------------------------------------
rB = np.random.default_rng(3); NB = 520; SB = 1100
B = {k: rB.random(NB) for k in 'abcdefg'}
def bez(p0, p1, p2, p3, s):
    u = 1 - s
    return u ** 3 * p0 + 3 * u * u * s * p1 + 3 * u * s * s * p2 + s ** 3 * p3
s_ = np.linspace(0, 1, SB)[None]
top = B['a'] < .56; n01 = B['b']
gx = lambda v: v[:, None]
X0 = np.where(top, .02 + .30 * n01, -.06); Y0 = np.where(top, -.08, .58 + .5 * n01)
X1 = np.where(top, .10 + .22 * n01, .26 + .05 * n01); Y1 = np.where(top, .50 + .16 * n01, .44 + .62 * n01)
X2 = np.where(top, .50 + .16 * n01, .40 + .2 * n01); Y2 = np.where(top, 1.16 - .30 * n01, .98 - .22 * n01)
out = B['c'] ** .8
X3 = np.full(NB, 1.08); Y3 = np.where(top, -.06 + 1.0 * out, .10 + 1.12 * out)
BX = bez(gx(X0), gx(X1), gx(X2), gx(X3), s_); BY = bez(gx(Y0), gx(Y1), gx(Y2), gx(Y3), s_)
BD = .5 + .5 * np.sin(B['d'] * 9)[:, None] * np.ones_like(s_)
bcol = np.where((B['e'] < .55)[:, None], BLUE, CYAN); bcol = np.where((B['e'] > .74)[:, None], ORG, bcol); bcol = np.where(((B['e'] > .66) & (B['e'] < .74))[:, None], VIO, bcol)


def streams(t, T=5.9):
    b = canvas(); rush = max(0, t - (T - .55)) / .55
    head = np.clip((t * .36 - B['f'] * .42), 0, 1.3)[:, None] * 1.25
    on = (s_ < head) * (.25 + .75 * np.exp(-((head - s_) * 5) ** 2) + .0)
    sway = .012 * np.sin(s_ * 7 + B['g'][:, None] * 5 + t * .9) * s_
    z = 1.0 + .05 * t; cx, cy = .55, .6
    x = ((BX - cx) * z + cx) * W; y = ((BY + sway - cy) * z + cy) * H
    pulse = np.exp(-(((s_ * 1.5 - t * (.34 + .2 * B['g'][:, None]) + B['d'][:, None]) % 1 - .5) * 9) ** 2)
    waist = np.exp(-((s_ - .5) / .28) ** 2)
    dim = np.clip(B['e'] * 1.7 % 1, .15, 1)[:, None]
    en = (on * (.05 + .16 * waist + 1.0 * pulse) + (s_ < head) * .03) * (.35 + .9 * dim) * (.35 + .65 * np.clip(x / W * 1.6, 0, 1))
    r = .85 + 1.1 * pulse * dim + 2.6 * np.clip((y / H - .86) * 4, 0, 1) * BD
    dots(b, x, y, r, (en * r ** 1.35 * .78)[..., None] * bcol[:, None, :])
    hx = np.take_along_axis(x, np.minimum((head * SB).astype(int), SB - 1), 1); hy = np.take_along_axis(y, np.minimum((head * SB).astype(int), SB - 1), 1)
    dots(b, hx, hy, 2.4, ((head < 1) * (head > .01) * (4. * B['g'][:, None]))[..., None] * mix(bcol, WHITE, .5)[:, None, :])
    b += glow(.55, .80, .5, BLUE * .10 * sm(0, 3, t))
    return zoom(b, 2.6 * rush ** 1.6, .56, .55, 12) * sm(0, .5, t) * (1 - .9 * sm(T - .15, T, t)) + BG * (1 - sm(0, .5, t))


# ---- 3. The bridge: blocks of every color cross and leave in one color ------------------------------
S2 = 2
def path(s):
    s = np.asarray(s, np.float64)
    x = -4.9 + 15.2 * s; z = 2.5 + 8.2 * s + .9 * np.sin(s * 2.4)
    y = -1.5 + 2.25 * sm(.02, .66, s) - 1.5 * np.clip(s - .70, 0, 9) ** 1.6 * 2
    return np.stack([x, y, z], -1)
CAM = np.array([-.3, 1.05, -2.2])
def proj(p):
    d = p - CAM; c, s = math.cos(-.10), math.sin(-.10); pit = .10
    x = d[..., 0] * c - d[..., 2] * s; z = d[..., 0] * s + d[..., 2] * c; y = d[..., 1]
    y, z = y * math.cos(pit) + z * math.sin(pit), z * math.cos(pit) - y * math.sin(pit)
    f = 1.28 * H
    return np.stack([.47 * W + x / z * f, .47 * H - y / z * f], -1), z
WID = np.array([-.42, .0, 1.0]) * 1.35
def poly(im, p, c): cv2.fillConvexPoly(im, np.round(p * S2 * 16).astype(np.int32), [float(v) for v in c], cv2.LINE_8, 4)


def bridge(t, T=5.6):
    im = np.tile(BG * np.array([1., 1., 1.], np.float32), (H * S2, W * S2, 1)).astype(np.float32)
    rush = max(0, t - (T - .5)) / .5
    sp = .135; cub = [((t * sp + k * .185 - .32), k) for k in range(8)]
    cub = [(s, k) for s, k in cub if -.06 < s < 1.02]
    first = [BLUE * .9, CYAN * .95, np.array([.50, .60, .82], np.float32), np.array([1., .95, .88], np.float32)]
    def ccol(s, k): return mix(first[k % 4], ORG * 1.15 + .06, float(sm(.455, .53, s)))
    N = 190; e_ = np.linspace(-.12, 1.02, N + 1); a = path(e_); far = a + WID
    lit = np.zeros((N, 3), np.float32); mid = (e_[1:] + e_[:-1]) / 2
    for s, k in cub: lit += np.exp(-((mid - s) / .042) ** 2)[:, None] * ccol(s, k) * .85
    crest = np.exp(-((mid - .74) / .22) ** 2)
    base = (.022 + .34 * crest)[:, None] * np.array([.66, .78, 1.], np.float32)
    # underside glow and polished edge
    P1, _ = proj(a); P2, _ = proj(far)
    prof = lambda v: 2.6 * math.exp(-(v / .035) ** 2) + 1.5 * math.exp(-((v - .24) / .075) ** 2) + .25 * math.exp(-((v - .50) / .05) ** 2) + .035
    yb = np.linspace(0, .95, 20); bands = [(yb[q], yb[q + 1] + .004, prof((yb[q] + yb[q + 1]) / 2)) for q in range(19)]
    for i in range(N - 1, -1, -1):
        for y0, y1, k in bands:
            q, _ = proj(np.stack([a[i] - [0, y0, 0], a[i + 1] - [0, y0, 0], a[i + 1] - [0, y1, 0], a[i] - [0, y1, 0]]))
            poly(im, q, BG + (base[i] * 1.55 + lit[i] * .55) * k)
        g = .30; m0, m1 = a[i], a[i] + (a[i + 1] - a[i]) * (1 - g)
        q, _ = proj(np.stack([a[i], a[i + 1], far[i + 1], far[i]])); poly(im, q, BG * .5 + lit[i] * .10)
        q, _ = proj(np.stack([m0, m1, m1 + WID, m0 + WID])); poly(im, q, BG + base[i] * .55 + lit[i] * .95)
    q = np.round(P2 * S2 * 16).astype(np.int32)
    for i in range(N): cv2.line(im, q[i].tolist(), q[i + 1].tolist(), [float(v) for v in BG + base[i] * 1.6 + lit[i] * .8], 3, cv2.LINE_8, 4)
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)
    # the gate in the middle of the bridge
    g = path(.49) + WID * .5; th = np.linspace(-.12 * math.pi, 1.12 * math.pi, 420); w_ = WID / np.linalg.norm(WID)
    gp = g + np.cos(th)[:, None] * w_ * .98 + np.sin(th)[:, None] * np.array([0, 1.18, 0]); gq, _ = proj(gp)
    beat = 1 + .5 * sum(math.exp(-((s - .49) / .02) ** 2) for s, _ in cub)
    def gate(part):
        sel = part; dots(im, gq[sel, 0], gq[sel, 1], 1.7, np.tile(mix(ORG, WHITE, .35) * 2.3 * beat, (sel.sum(), 1)))
    gate(np.cos(th) > 0)
    for s, k in sorted(cub, key=lambda v: -v[0]):
        c = path(s) + WID * .5; tan = path(s + .004) - path(s - .004); tan /= np.linalg.norm(tan); w = WID / np.linalg.norm(WID); up = np.cross(tan, w); up *= np.sign(up[1]) or 1
        h = .29; c = c + up * (h + .03); col = ccol(s, k); app = float(sm(-.05, .02, s) * (1 - sm(.97, 1.02, s)))
        pc, zc = proj(c[None]); R = 1.28 * H * h / zc[0]
        dots(im, pc[:, 0], pc[:, 1], R * 2.1, (col * .55 * R * R * app)[None])
        over = np.zeros((H * S2, W * S2), np.uint8); layer = None
        faces = [(tan, w, up), (-tan, w, up), (w, tan, up), (-w, tan, up), (up, tan, w)]
        big = cv2.resize(im, None, fx=1, fy=1)
        for nrm, u, v in faces:
            f = c + nrm * h; view = CAM - f
            if np.dot(nrm, view) <= 0: continue
            quad = np.stack([f + u * h + v * h, f - u * h + v * h, f - u * h - v * h, f + u * h - v * h]); p, _ = proj(quad)
            sh = 1.55 if abs(nrm[1]) > .7 else (.95 if abs(np.dot(nrm, w)) > .7 else .62)
            x0, y0 = np.floor(p.min(0)).astype(int) - 3; x1, y1 = np.ceil(p.max(0)).astype(int) + 3
            x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, W), min(y1, H)
            if x1 <= x0 or y1 <= y0: continue
            m = np.zeros(((y1 - y0) * 4, (x1 - x0) * 4), np.uint8); loc = ((p - [x0, y0]) * 4 * 16).round().astype(np.int32)
            cv2.fillConvexPoly(m, loc, 255, cv2.LINE_8, 4); inner = np.zeros_like(m); mid_ = loc.mean(0); cv2.fillConvexPoly(inner, (mid_ + (loc - mid_) * .88).round().astype(np.int32), 255, cv2.LINE_8, 4)
            m = cv2.resize(m, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255 * app; inner = cv2.GaussianBlur(cv2.resize(inner, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA).astype(np.float32), (0, 0), max(.6, R * .05))[..., None] / 255
            face = mix(col, WHITE, .10) * sh * (.50 * inner + 1.5 * (1 - inner)) + .02
            im[y0:y1, x0:x1] = im[y0:y1, x0:x1] * (1 - m * .93) + face * m
    gate(np.cos(th) <= 0)
    im += glow(.62, .42, .55, BLUE * .045) + glow(.72, .36, .2, CYAN * .035)
    near = np.clip(1 - (XX / W) / .27, 0, 1) * np.clip((YY / H - .35) * 3, 0, 1)
    im = soft(im, near, 7)
    return zoom(im, .8 * rush ** 1.8, .7, .4, 8) * sm(0, .55, t) * (1 - sm(T - .18, T, t)) + BG * (1 - sm(0, .55, t) * (1 - sm(T - .18, T, t)))


# ---- 4. A burst of beams: every record in its place ------------------------------------------------
rD = np.random.default_rng(21); ND = 46; CELLS = 30
D = dict(e=rD.random((ND, CELLS)) ** 1.6, l=rD.uniform(.25, .95, (ND, CELLS)), w=rD.random(ND))


def burst(t, T=4.1, calm_=False):
    b = np.tile(BG * np.array([1., 1., 1.], np.float32), (H, W, 1)).astype(np.float32)
    gr = ((np.abs((XX + 20) % 76 - 38) < .6) | (np.abs((YY + 9) % 76 - 38) < .6)).astype(np.float32); b += gr[..., None] * BLUE * .010
    ox, oy = .46 * W, .90 * H; k = sm(.3, 1.9, t)
    for i in range(ND):
        u = i / (ND - 1); ang = mix(-2.05, .10, u) + .07 * math.sin(t * .5) + .22 * (1 - sm(0, 2.6, t)) * (u - .5)
        q = np.linspace(0, 1, CELLS * 9); c = np.minimum((q * CELLS).astype(int), CELLS - 1); inside = (q * CELLS % 1) < D['l'][i, c]
        flow = .5 + .5 * np.sin((q * 3.1 - t * (.9 + .5 * D['w'][i]) + D['w'][i] * 7) * TAU)
        L = (.98 + .07 * math.sin(u * 9 + 1)) * H * (1.02 if u < .5 else .96); r0 = .07
        rr = (r0 + (1 - r0) * q) * L * mix(.55, 1, k); twist = .16 * q * (1 - u) * math.cos(t * .35)
        x = ox + np.cos(ang - twist) * rr * 1.14; y = oy + np.sin(ang - twist) * rr
        rev = np.clip(k * 1.9 - q * .8 - abs(u - .5) * .25, 0, 1)
        heat = np.exp(-((u - .50) / .24) ** 2)
        col = mix(np.array([1., .74, .34], np.float32), np.array([1., .24, .05], np.float32), heat); col = mix(col, CYAN, float(sm(.80, 1, u) * .8 + sm(.20, 0, u) * .7))
        off = abs(u - .55) * 2
        rad = 1.5 + 2.3 * q + 7. * np.clip(off - .45, 0, 1) * q
        en = inside * (D['e'][i, c] * 1.25 + .12) * (.25 + 1.2 * flow) * rev * rad ** 1.55 * .9
        dots(b, x, y, rad, en[:, None] * col)
    a = np.linspace(-2.1, .15, 900); rr = 1.03 * H * mix(.55, 1, k) * (1 + .012 * np.sin(a * 9 + 1)); al = k * np.clip(.15 + .85 * np.sin((a + t * .8) * 1.3) ** 4, 0, 1)
    dots(b, ox + np.cos(a) * rr * 1.14, oy + np.sin(a) * rr, 1.5, (al * 1.5)[:, None] * mix(BLUE, CYAN, .6))
    dots(b, np.array([ox + 8]), np.array([oy - 18]), 26., (mix(ORG, WHITE, .3) * 620 * k)[None] * (1 + .15 * math.sin(t * 5)))
    b += glow(.62, .58, .5, ORG * .05 * k) + glow(.9, .4, .5, BLUE * .05)
    return b * sm(0, .5, t) + BG * (1 - sm(0, .5, t))


# ---- Loops for the other tabs. Each ends exactly where it began -------------------------------------
LOOP = 8.
@njit(parallel=True, cache=True, fastmath=True)
def disc_px(W, H, ph, out):
    """Turning rings around a light that never goes off."""
    for j in prange(H * 2):
        for i in range(W * 2):
            x = (i * .5 / W - .735) * W / H; y = (j * .5 / H - .50)
            y2 = y * 1.04 + x * .05; x2 = x * 1.0
            r = math.sqrt(x2 * x2 + y2 * y2) / .60; th = math.atan2(y2, x2)
            c0 = c1 = c2 = 0.; a = 1.
            if r < 1.03:
                tier = 0 if r < .46 else (1 if r < .74 else 2)
                R0_, R1_ = (.215, .46, .74)[tier], (.46, .74, 1.0)[tier]; N = (7, 13, 22)[tier]; d = (1, -1, 1)[tier]; turns = (2, 2, 2)[tier]
                q = (r - R0_) / (R1_ - R0_)
                v = (th / 6.2831853 * N + d * (1.25 - .25 * tier) * q - d * ph / 6.2831853 * turns); f = v - math.floor(v); idn = math.floor(v)
                dirn = .5 + .5 * math.cos(th + 2.1); dir2 = .5 + .5 * math.cos(th - 1.2)
                face = (1 - f) ** 2.2; bev = math.exp(-(f / .05) ** 2); gap = 1. if f < .93 else max(0., (1 - f) / .07)
                lum = (.014 + face * (.05 + .42 * dirn ** 3 + .16 * dir2 ** 4)) * (.45 + .55 * math.sin(min(1., max(0., q)) * 3.14159)) * gap
                hi = bev * (.10 + 1.1 * dirn ** 2 + .35 * dir2 ** 3)
                c0 = .006 + lum * .46 + hi * .80; c1 = .009 + lum * .60 + hi * .90; c2 = .018 + lum * .98 + hi * 1.05
                m = math.sin(th * 3 * d + 5 * q - ph * d + tier * 2.); tr = max(0., m) ** 12 * math.exp(-((f - .96) / .05) ** 2)
                c0 += tr * 1.3; c1 += tr * .46; c2 += tr * .12
                warm = .020 / (r * r + .02) * (.06 + face * .8 + bev)
                c0 += warm; c1 += warm * .36; c2 += warm * .09
                for Rk in (.46, .74):
                    w = math.exp(-((r - Rk) / .007) ** 2); w2 = math.exp(-((r - Rk - .012) / .012) ** 2); c0 = c0 * (1 - w2 * .8) + w * (.12 + .8 * dirn ** 2); c1 = c1 * (1 - w2 * .8) + w * (.15 + .86 * dirn ** 2); c2 = c2 * (1 - w2 * .8) + w * (.2 + .95 * dirn ** 2)
                if r < .215:
                    k = min(1., (.215 - r) * 60); g = math.exp(-(r / .15) ** 2); sp = .5 + .5 * math.sin(th * 6 + r * 30 - ph * 3); z = math.sin(r / .215 * 3.14159)
                    c0 = c0 * (1 - k) + k * (.30 + 2.6 * g + .22 * sp * z); c1 = c1 * (1 - k) + k * (.085 + 1.25 * g + .08 * sp * z); c2 = c2 * (1 - k) + k * (.02 + .45 * g)
                for R0 in (.235, 1.0):
                    w = math.exp(-((r - R0) / .008) ** 2); dd = .5 + .5 * math.cos(th + 2.1); c0 += w * (.14 + .8 * dd); c1 += w * (.17 + .86 * dd); c2 += w * (.22 + .95 * dd)
                a = min(1., max(0., (1.03 - r) * 60))
                dark = 1.
                c0 *= dark; c1 *= dark; c2 *= dark
            else: a = 0.
            out[j, i, 0] = c0; out[j, i, 1] = c1; out[j, i, 2] = c2; out[j, i, 3] = a


def disc(t):
    o = np.zeros((H * 2, W * 2, 4), np.float32); disc_px(W, H, t / LOOP * TAU, o); o = cv2.resize(o, (W, H), interpolation=cv2.INTER_AREA)
    b = canvas() + glow(.735, .5, .7, BLUE * .10) + glow(.2, .1, .8, BLUE * .03)
    b = b * (1 - o[..., 3:]) + o[..., :3] * o[..., 3:] * .9
    th = np.linspace(0, TAU, 1500, endpoint=False)
    for R, n, d in ((.655, 5, 1), (.72, 3, -1)):
        al = np.maximum(0, np.sin(th * n + d * t / LOOP * TAU)) ** 14
        dots(b, .735 * W + np.cos(th) * R * H, .5 * H + np.sin(th) * R * H * .96, 1.3, (al * .9 + .035)[:, None] * mix(CYAN, ORG, (d < 0) * .8))
    return b


@njit(parallel=True, cache=True, fastmath=True)
def city_px(W, H, t, hs, em, out):
    """Blocks of a city, seen from above, with light running to the middle."""
    n = hs.shape[0]; o = n // 2; A = 2
    sx, sy = math.sin(.80), math.cos(.80); el = .62
    fw = (-sy * math.cos(el), -math.sin(el), -sx * math.cos(el)); rt = (-sx, 0., sy); up = (-sy * math.sin(el), math.cos(el), -sx * math.sin(el))
    for j in prange(H * A):
        for i in range(W * A):
            u = (i / A / W - .70) * W / H * 15.; v = -(j / A / H - .54) * 15.
            px = rt[0] * u + up[0] * v - fw[0] * 40; py = up[1] * v - fw[1] * 40 + 1.2; pz = rt[2] * u + up[2] * v - fw[2] * 40
            tt = (5.2 - py) / fw[1]; px += fw[0] * tt; py += fw[1] * tt; pz += fw[2] * tt
            ci, cj = int(math.floor(px + .5)), int(math.floor(pz + .5)); best = 1e9; c0 = c1 = c2 = 0.; hit = 0
            stx = 1 if fw[0] > 0 else -1; stz = 1 if fw[2] > 0 else -1
            for _ in range(26):
                if abs(ci) < o and abs(cj) < o:
                    h = np.float64(hs[ci + o, cj + o]); hw = .44 if h < 3 else .42
                    lo = -1e9; hi = 1e9; ax = 0
                    for k in range(3):
                        p = (px, py, pz)[k]; d = fw[k]; a_ = (ci - hw, -1., cj - hw)[k]; b_ = (ci + hw, float(h), cj + hw)[k]
                        t0 = (a_ - p) / d; t1 = (b_ - p) / d
                        if t0 > t1: t0, t1 = t1, t0
                        if t0 > lo: lo = t0; ax = k
                        if t1 < hi: hi = t1
                    if lo < hi and hi > 0:
                        x = px + fw[0] * lo; y = py + fw[1] * lo; z = pz + fw[2] * lo; hit = 1
                        ex = em[ci + o, cj + o]; r = math.sqrt(x * x + z * z) + .3; ly = 4.6 - y; dl = math.sqrt(r * r + ly * ly)
                        ndl = (ly / dl) if ax == 1 else (abs(x) / dl if ax == 0 else abs(z) / dl)
                        tow = (ax == 1) or (ax == 0 and x * -stx < 0) or (ax == 2 and z * -stz < 0)
                        warm = (4.2 / (dl * dl + 1.5)) * ndl * (1. if tow else .12)
                        amb = .060 if ax == 1 else (.026 if ax == 0 else .010)
                        ao = 1. if ax == 1 else min(1., .25 + .75 * max(0., y) / max(h, .5))
                        fx, fz = abs(x - ci) / hw, abs(z - cj) / hw; fy = y / h
                        e = 0.
                        if ax == 1: e = max(0., max(fx, fz) - .90) * 10
                        else: e = max(0., (fz if ax == 0 else fx) - .93) * 14 + max(0., 1 - (h - y) * 14)
                        e = min(e, 1.) * .22
                        g = (.5 + .5 * math.sin(6.28318 * (t + ex * 7.))) * (1. if ex > .82 else 0.)
                        face = (1. if ax == 1 else .45 * fy + .1)
                        c0 = (amb * .52 + e * .46) * ao + warm * .62 * ao + g * face * .62
                        c1 = (amb * .68 + e * .60) * ao + warm * .19 * ao + g * face * .70
                        c2 = (amb * 1.16 + e * .92) * ao + warm * .05 * ao + g * face * .88
                        if h > 3: k = fy; st = .35 + .65 * (1. if (y * 5) % 1. > .35 or ax == 1 else 0.); c0 += (.10 + 1.1 * k ** 3) * st; c1 += (.04 + .40 * k ** 3) * st; c2 += (.03 + .10 * k ** 3) * st
                        break
                # next cell
                tx = (ci + .5 * stx - px) / fw[0]; tz = (cj + .5 * stz - pz) / fw[2]
                if tx < tz: ci += stx
                else: cj += stz
                tm = min(tx, tz)
                if py + fw[1] * tm < -1.: break
            # ground between blocks, with pulses running to the middle
            tg = -py / fw[1]; x = px + fw[0] * tg; z = pz + fw[2] * tg
            if not hit: c2 = .05; c1 = .02
            ds = abs(x) + abs(z); gx = abs(x - math.floor(x) - .5); gz = abs(z - math.floor(z) - .5)
            if not hit:
                row = math.floor(x) * 12.9898 if gx < gz else math.floor(z) * 78.233
                w = math.exp(-(min(gx, gz) / .035) ** 2); p = (ds * .16 + t * 2 + abs(math.sin(row)) * 5) % 1.; pl = math.exp(-((p - .5) * 7) ** 2)
                c0 += w * (pl * .9 + .08); c1 += w * (pl * .32 + .11); c2 += w * (pl * .10 + .18)
            rr = math.sqrt((u * .82) ** 2 + (v * 1.05 + .2) ** 2); f = 1. - min(1., max(0., (rr - 2.6) / 6.4)); f = f * f * (3 - 2 * f)
            out[j, i, 0] = c0; out[j, i, 1] = c1; out[j, i, 2] = c2; out[j, i, 3] = f


rF = np.random.default_rng(8); n_ = 27
HS = (.35 + 1.9 * rF.random((n_, n_)) ** 1.7).astype(np.float32); EM = rF.random((n_, n_)).astype(np.float32)
c_ = n_ // 2; HS[c_ - 1:c_ + 2, c_ - 1:c_ + 2] = .5; HS[c_, c_] = 3.3
PH = rF.random((n_, n_))


def city(t):
    k = t / LOOP; hs = HS + .16 * np.sin(TAU * (k + PH)).astype(np.float32); hs[c_, c_] = 3.3
    o = np.zeros((H * 2, W * 2, 4), np.float32); city_px(W, H, k, hs, EM, o); o = cv2.resize(o, (W, H), interpolation=cv2.INTER_AREA)
    b = canvas() + glow(.7, .5, .6, BLUE * .07); b = b * (1 - o[..., 3:]) + o[..., :3] * o[..., 3:] * 1.15
    beat = 1 + .12 * math.sin(TAU * k * 4); yc = .54 - (4.4 + .55 - 1.2 + 0) * math.cos(.62) / 15.
    dots(b, np.array([.70 * W]), np.array([yc * H]), 15., (mix(ORG, WHITE, .35) * 1500 * beat)[None])
    b += glow(.70, yc, .16, ORG * .16 * beat)
    return b


rG = np.random.default_rng(14)
RINGS = []
for i in range(9):
    K = 6; m = 26 + 5 * i; a = np.sort(rG.random(m)) / K * TAU; a = (a[None] + np.arange(K)[:, None] / K * TAU).ravel(); RINGS.append((a, np.tile(rG.random(m), K), np.tile(rG.random(m), K), np.tile(rG.random(m), K), K))


def rings(t):
    """Nine rings for nine platforms."""
    k = t / LOOP; b = canvas() + glow(.70, .52, .6, BLUE * .11) + glow(.70, .52, .16, ORG * .12)
    for i, (a, e1, e2, e3, K) in enumerate(RINGS):
        R = .17 + .083 * i; d = 1 if i % 2 else -1; th = a + d * k * TAU / K * (1 if i > 3 else 2)
        L = .05 + .22 * e2 ** 3; s = np.linspace(0, 1, 26)[None]; an = th[:, None] + d * -L[:, None] * s
        rr = R + (e3[:, None] - .5) * .034; x = np.cos(an) * rr; y = np.sin(an) * rr * .46; q = -.24
        X = .70 * W + (x * math.cos(q) - y * math.sin(q)) * H * 1.12; Y = .52 * H + (x * math.sin(q) + y * math.cos(q)) * H * 1.12
        near = np.sin(an) * .5 + .5; rad = .9 + 2.1 * near * e1[:, None] ** 2 + 2.2 * np.clip(near - .75, 0, 1) * 4 * (i / 8) * e1[:, None]
        col = np.where((e1 > .74)[:, None], ORG, np.where((e1 > .5)[:, None], CYAN, BLUE))
        en = (1 - s) ** 1.6 * (.25 + .95 * near) * (.3 + e1[:, None]) * rad ** 1.5 * .62
        dots(b, X, Y, rad, en[..., None] * col[:, None, :])
        th = np.linspace(0, TAU, 900, endpoint=False); x = np.cos(th) * R; y = np.sin(th) * R * .46
        dots(b, .70 * W + (x * math.cos(q) - y * math.sin(q)) * H * 1.12, .52 * H + (x * math.sin(q) + y * math.cos(q)) * H * 1.12, .8, np.tile(BLUE * .16, (900, 1)))
    return b


# swirling field of lines around one sphere
rH = np.random.default_rng(31); NH = 1500; SH = 210
OX, OY, OR = .715, .44, .155
def field(x, y):
    dx, dy = x - OX * W / H, (y - OY) * 1.25; r = np.sqrt(dx * dx + dy * dy) + 1e-3
    sw = np.exp(-(r / .42) ** 2) * 1.9 + .25 / (r + .3)
    vx = -dy / r * sw - dx / r * .34 * np.exp(-(r / .5) ** 2) + .55 + .5 * np.sin(y * 5 + x * 1.1); vy = dx / r * sw - dy / r * .34 * np.exp(-(r / .5) ** 2) + .55 * np.cos(x * 2.3 + y * 1.6)
    n = np.sqrt(vx * vx + vy * vy) + 1e-3
    return vx / n, vy / n
_x = rH.uniform(-.15, W / H + .15, NH); _y = rH.uniform(-.15, 1.15, NH); HX = np.zeros((NH, SH)); HY = np.zeros((NH, SH))
for i in range(SH):
    HX[:, i], HY[:, i] = _x, _y; vx, vy = field(_x, _y); _x = _x + vx * .0042; _y = _y + vy * .0042
HC = rH.random(NH); HPH = rH.random(NH); hs_ = np.linspace(0, 1, SH)[None]


@njit(parallel=True, cache=True, fastmath=True)
def orb(b, cx, cy, R, ph):
    h, w, _ = b.shape
    for j in prange(max(0, int(cy - R - 3)), min(h, int(cy + R + 3))):
        for i in range(max(0, int(cx - R - 3)), min(w, int(cx + R + 3))):
            x = (i - cx) / R; y = (j - cy) / R; r2 = x * x + y * y; a = min(1., max(0., (1 - math.sqrt(r2)) * R * .7))
            if a <= 0: continue
            z = math.sqrt(max(0., 1 - r2)); lon = math.atan2(x, z); lat = math.asin(max(-1., min(1., y)))
            f = lat * 7.5 + .9 * math.sin(lon * 2 + ph) + .7 * math.sin(lat * 3.2 + lon * 1. - ph) + .35 * math.sin(lon * 5 + lat * 6 + 2 * ph)
            s = .5 + .5 * math.sin(f * 2.2); line = s ** 5; rim = (1 - z) ** 2.6; li = max(0., (-.45 * x - .6 * y + .65 * z))
            ol = (.5 + .5 * math.sin(f * 2.2 + 1.1)) ** 9
            c0 = .012 + .10 * li + line * .62 * (.2 + li) + rim * .62 + ol * 1.05 * (.12 + li); c1 = .017 + .14 * li + line * .72 * (.2 + li) + rim * .74 + ol * .36 * (.12 + li); c2 = .032 + .25 * li + line * .92 * (.2 + li) + rim * 1.0 + ol * .07 * (.12 + li)
            b[j, i, 0] = b[j, i, 0] * (1 - a) + c0 * a; b[j, i, 1] = b[j, i, 1] * (1 - a) + c1 * a; b[j, i, 2] = b[j, i, 2] * (1 - a) + c2 * a


def swirl(t):
    k = t / LOOP; b = canvas() + glow(OX, OY, .5, BLUE * .20) + glow(OX, OY + .12, .28, CYAN * .07)
    d = np.sqrt((HX - OX * W / H) ** 2 + (HY - OY) ** 2)
    n = np.where(HC < .5, 1, 2)[:, None]; p = (hs_ - n * k + HPH[:, None]) % 1; pulse = np.exp(-((p - .5) * 5.5) ** 2); env = np.sin(hs_ * math.pi) ** .6
    col = np.where((HC > .80)[:, None], ORG, np.where((HC > .5)[:, None], CYAN, BLUE))
    en = env * (.055 + .42 * pulse) * (.28 + 1.5 * np.exp(-(d / .42) ** 2)) * (.3 + .7 * np.clip(HX / (W / H) * 1.7, 0, 1)); r = .85 + .9 * pulse * (HC[:, None] > .4) + 2.2 * np.clip((HY - .8) * 4, 0, 1)
    dots(b, HX * H, HY * H, r, (en * r ** 1.4 * .95)[..., None] * col[:, None, :])
    sh = np.exp(-(((XX / W - OX) * W / H - .03) ** 2 + (YY / H - OY - .05) ** 2) / (OR * 1.25) ** 2)[..., None]; b *= 1 - .78 * sh
    orb(b, OX * W, OY * H, OR * H, TAU * k)
    return b


SHOTS = [(ring, 2.9), (streams, 5.9), (bridge, 5.6), (burst, 4.1)]
def opening(t):
    for f, d in SHOTS:
        if t < d or f is burst: return f(t)
        t -= d
LEN = dict(opening=sum(d for _, d in SHOTS), disc=LOOP, city=LOOP, rings=LOOP, swirl=LOOP)
GET = dict(opening=opening, disc=disc, city=city, rings=rings, swirl=swirl, ring=ring, streams=streams, bridge=bridge, burst=burst)

if __name__ == '__main__':
    mode, name = sys.argv[1:3]
    if mode == 'still':
        for t in sys.argv[3:]:
            import time; a = time.time(); im = finish(GET[name](float(t)), 0); cv2.imwrite(f'st_{name}_{t}.png', im); print(name, t, round(time.time() - a, 2), 's')
    else:
        a, b = (int(v) for v in sys.argv[3:5]); os.makedirs(f'fr_{name}', exist_ok=True)
        for n in range(a, b):
            p = f'fr_{name}/{n:04d}.png'
            if not os.path.exists(p): cv2.imwrite(p, finish(GET[name](n / FPS), n), [cv2.IMWRITE_PNG_COMPRESSION, 1])
