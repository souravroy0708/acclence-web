"""Last step for version 2: its warm look.

Runs at the end of src/build_v5.py. Versions 3, 4 and 5 are made from the pages of version 2 and use v2.css,
so everything that is only for version 2 is added here, after the others are ready:
docs/assets/css/v2-warm.css, docs/assets/js/v2-solid.js and the card pictures in docs/assets/img/v2-warm/.
"""
import re
import build_v3 as v3

v2, b, OUT, one = v3.v2, v3.b, v3.OUT, v3.one
FOLDER = OUT / "assets/img/v2-warm"
SKY = [("#fff3e6", "#ffcfa6"), ("#fff0e0", "#ffc08c"), ("#ffe9da", "#ffb9a0")]


# the picture "hub": the Acclence sign, joined to six systems
NODES = [(140, 96), (420, 96), (96, 196), (464, 196), (150, 300), (410, 300)]
HUB = '<g stroke="#263045" stroke-width="5" stroke-opacity=".75">' + "".join(f'<path d="M280 190 {x} {y}"/>' for x, y in NODES) + '</g><circle cx="280" cy="190" r="88" fill="#fff"/>' + "".join(f'<circle cx="{x}" cy="{y}" r="23" fill="{"#e9692c" if i % 2 else "#263045"}"/><circle cx="{x}" cy="{y}" r="8" fill="#fff"/>' for i, (x, y) in enumerate(NODES)) + '<g transform="translate(217 109) scale(.218)"><path fill="#e9692c" d="M267 68 365 265 308 290 272 247 187 402C270 335 380 285 495 245 330 335 150 470 32 633Z"/><path fill="#263045" d="M397 335 540 633 373 390C260 455 160 535 72 645 150 505 270 410 397 335Z"/></g>'


def picture(name, n):
    """A card picture: the icon in ink and orange on a warm sky."""
    a, c = SKY[n % len(SKY)]
    icon = "" if name == "hub" else v2.ICON_SHAPES.get(name) or b.ICONS[name]
    inside = HUB if name == "hub" else f"""<circle cx="280" cy="190" r="128" fill="#fff" fill-opacity=".62"/><circle cx="280" cy="190" r="164" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(188 102) scale(8)" stroke="#e9692c" stroke-opacity=".22" stroke-width="2">{icon}</g><g transform="translate(184 94) scale(8)" stroke="url(#i)" stroke-width="1.75">{icon}</g></g>"""
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 380" width="560" height="380"><defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop stop-color="{a}"/><stop offset="1" stop-color="{c}"/></linearGradient><linearGradient id="i" gradientUnits="userSpaceOnUse" x1="3" y1="21" x2="21" y2="3"><stop offset=".16" stop-color="#263045"/><stop offset=".52" stop-color="#8c3f27"/><stop offset=".8" stop-color="#e9692c"/></linearGradient></defs><path fill="url(#s)" d="M0 0h560v380H0z"/>{inside}</svg>"""


FOLDER.mkdir(exist_ok=True)
used = set()
for page in sorted(OUT.glob("v2_*/index.html")):
    html = page.read_text(encoding="utf-8")
    html = one(html, '<link rel="stylesheet" href="../assets/css/v2.css">', '<link rel="stylesheet" href="../assets/css/v2.css">\n<link rel="stylesheet" href="../assets/css/v2-warm.css">', "styles")
    html = html.replace('<script src="../assets/js/v2-points.js" defer></script>', '<script src="../assets/js/v2-solid.js" defer></script>\n<script src="../assets/js/v2-points.js" defer></script>')

    def swap(m):
        used.add(m[2])
        return f'{m[1]}../assets/img/v2-warm/{m[2]}.svg"'
    # the large picture at the top (band-art) stays: it belongs to the dark look without points
    html = re.sub(r'(<img class="art ?" src=")\.\./assets/img/v2/(\w+?)(?:-s)?\.webp"', swap, html)
    page.write_text(html, encoding="utf-8")
for n, name in enumerate(sorted(used)):
    (FOLDER / f"{name}.svg").write_text(picture(name, n), encoding="utf-8")
print(f"Version 2 has its warm look: {len(used)} card pictures in {FOLDER}")
