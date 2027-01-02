"""Paints site/tex/fern.webp: two leaflets of a fern frond and, for ferns further away, a whole frond made of them.
   Needs Pillow. The frond repeats the layout of fern() in site/growers.js (frond()): change both together.
   python3 tools/fern.py"""
import math, random
from PIL import Image, ImageDraw, ImageFilter
N, Q = 512, 3
clamp = lambda x, a=0, b=1: max(a, min(b, x))

def leaflet(seed, w=2.6):
    """One leaflet, stem at the bottom. It is w times as long as wide, and is stretched to fill its square"""
    R = random.Random(seed); S = N * Q; im = Image.new('RGBA', (S, S), (150, 190, 110, 0)); d = ImageDraw.Draw(im)
    X = lambda x: S / 2 + x * S * w; Y = lambda y: S * (.985 - y * .965)
    n = 15
    for i in range(n):
        t = i / n; y = .03 + t * .93; l = .172 * clamp(.62 + t * 2.4) * (1 - t ** 2.1) + .012
        for s in (-1, 1):
            y0 = y + (.03 if s > 0 else 0); a = math.radians(64 - 22 * t + R.uniform(-4, 4)); L = l * R.uniform(.94, 1.05) / math.sin(a) ; W = .032 * (1 - .45 * t)
            ax, ay = math.sin(a) * s, math.cos(a); nx, ny = ay, -ax; P, k = [], 14
            for j in range(k + 1):
                u = j / k; P.append((u, W * (1 - u ** 3.2) ** .5 * (.82 + .3 * math.sin(u * 3.1)) * (1 + .09 * math.sin(u * 38))))
            for j in range(k, -1, -1):
                u = j / k; P.append((u, -W * (1 - u ** 3.2) ** .5 * (.82 + .3 * math.sin(u * 3.1)) * (1 + .09 * math.sin(u * 38 + 1))))
            bow = lambda u: u * u * .03
            pt = lambda u, v: (X(ax * u * L + nx * v), Y(y0 + ay * u * L + ny * v + bow(u)))
            g = R.uniform(.86, 1.04); up = [pt(u, v) for u, v in P]
            d.polygon(up, fill=tuple(int(c * g) for c in (176, 214, 128)) + (255,))
            # one half a little darker, so that the blade looks folded along its vein
            d.polygon([pt(u, v) for u, v in P if v <= 0] + [pt(0, 0)], fill=tuple(int(c * g * .84) for c in (160, 204, 122)) + (255,))
            for j in range(1, 7):
                u = j / 7.5
                for q in (-1, 1): d.line([pt(u, 0), pt(min(1, u + .1), q * W * .6)], fill=(122, 160, 84, 255), width=int(Q * 1.3))
            d.line([pt(u / 8, 0) for u in range(9)], fill=(226, 240, 170, 255), width=int(Q * 2.2))
    d.line([(X(0), Y(-.02)), (X(0), Y(.97))], fill=(214, 222, 150, 255), width=Q * 7)
    return im.resize((N, N), Image.LANCZOS)

def bleed(im):
    """Carry the color outwards past the edges, so that no dark rim shows from far away"""
    a = im.getchannel('A'); c = im
    for r in (2, 5, 12, 30, 80):
        b = im.filter(ImageFilter.GaussianBlur(r)); p = b.load(); base = Image.new('RGBA', im.size)
        q = c.load()
        for y in range(im.height):
            for x in range(im.width):
                if q[x, y][3] < 128 and p[x, y][3] > 6: q[x, y] = (p[x, y][0], p[x, y][1], p[x, y][2], 255)
    c.putalpha(a); return c

PAIRS = 15
def frond(t): return clamp(.5 + t * 2.1) * (1 - clamp((t - .2) / .8) ** 1.35) + .05
def whole(A, B):
    S = N * 2; im = Image.new('RGBA', (S, S), (150, 190, 110, 0)); w, wide = S * .96, .36   # wide: the card is this much as wide as long
    for i in range(PAIRS - 1, -1, -1):
        for s in (-1, 1):
            t = .1 + .88 * (i + (.5 if s > 0 else 0)) / PAIRS; a = math.radians(80 - 36 * t); L = frond(t) * .5 / math.sin(a)   # of the card's width
            l = int(L * w * .97); h = max(3, int(l / 2.7)); leaf = (A if (i + (s > 0)) % 2 else B).resize((h, l), Image.LANCZOS)
            # in the card both directions are stretched differently: turn first in the true shape, then stretch
            big = Image.new('RGBA', (2 * l, 2 * l), (150, 190, 110, 0)); big.paste(leaf, (l - h // 2, 0)); big = big.rotate(-math.degrees(a) * s, Image.BICUBIC)
            big = big.resize((2 * l, max(2, int(2 * l * wide))), Image.LANCZOS)
            x, y = S // 2 - l, int(S * (.985 - t * .965)) - big.height // 2; tmp = Image.new('RGBA', im.size, (0, 0, 0, 0)); tmp.paste(big, (x, y)); im = Image.alpha_composite(im, tmp)
    ImageDraw.Draw(im).line([(S / 2, S), (S / 2, S * .03)], fill=(206, 212, 140, 255), width=9)
    return im.resize((N, N), Image.LANCZOS)

A, B = leaflet(3), leaflet(8); F = whole(A, B)
at = Image.new('RGBA', (2 * N, 2 * N), (150, 190, 110, 0))
for im, xy in ((A, (0, 0)), (B, (N, 0)), (F, (0, N))): at.paste(bleed(im), xy)
at.save(__file__.rsplit('/', 2)[0] + '/site/tex/fern.webp', quality=86, method=6)
at2 = Image.new('RGBA', at.size, (50, 60, 90, 255)); at2.alpha_composite(at)
import sys
if len(sys.argv) > 1: at2.convert('RGB').save(sys.argv[1])
