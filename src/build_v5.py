#!/usr/bin/env python3
"""Design version 5: a real-time 3D world. This is the script that builds everything.

    python3 src/build_v5.py

Builds the current pages and versions 1, 2, 3 and 4 first (their builders are not changed), then docs/v5_home/, docs/v5_about-us/ ...
Each v5_ page is made from the same v2_ page, so the text is always the same.
Styles: docs/assets/css/v5.css (on top of v2.css). Script: docs/assets/js/v5.js.
3D code: src/v5/*.js, joined into docs/assets/js/v5-world.js with src/v5/build.sh. Pictures in docs/assets/img/v5/ are photos of the same models.
"""
import html as H
import json
import re
import shutil
import build_v4 as v4

v3 = v4.v3

v2, b, OUT, one = v3.v2, v3.b, v3.OUT, v3.one
IMG = "../assets/img/v5/"

# what stands at the top of every page: an island, an icon as a model, or a place in the big world
TOP = {
    "about-us": "world", "services": "world", "solutions": "nine", "partner": "nine", "insights": "book", "case-studies": "warehouse", "career": "team", "technology-staffing": "team", "contact-us": "mail",
    "bi-data-warehousing": "chart", "cloud-integration": "cloud", "big-data": "database", "why-reports-disagree": "office", "batch-or-real-time": "clock", "systems-without-api": "datacentre", "prepare-integration-project": "shield",
    "industries": "factory cup bell truck bolt heart code play",
}
OWN_MODEL = {"chart", "team", "cloud", "database", "office", "datacentre", "warehouse", "store", "hub", "world", "nine", "logo", "book"}


def shapes(names):
    return {n: v2.ICON_SHAPES.get(n) or b.ICONS[n] for n in names if n not in OWN_MODEL}


def still(name, first=True):
    """The photo of a scene, by day and by night. It shows until the 3D scene is ready, and stays when the browser cannot draw it."""
    h = 675 if name.startswith("stop") else 465
    lazy = "" if first else ' loading="lazy"'
    return f'<img class="still on-light" src="{IMG}{name}-day.webp" alt="" width="1200" height="{h}"{lazy}><img class="still on-dark" src="{IMG}{name}-night.webp" alt="" width="1200" height="{h}" loading="lazy">'


def logos(html):
    """The platform logos of a page, as data for the 3D cards."""
    out = []
    for chip in re.findall(r'<span class="chip[^>]*>(.*?)</span>', html, re.S):
        src = re.search(r'src="([^"]+)"', chip)
        out.append({"src": src[1]} if src else {"text": re.sub("<[^>]+>", "", chip).strip()})
    return out


def attr(value):
    return H.escape(json.dumps(value, ensure_ascii=False), quote=True)


# the light version opens at night, before the page script is there
NIGHT = '<script>(function(v){if(document.documentElement.dataset.theme!=="dark"&&!matchMedia("(prefers-reduced-motion:reduce)").matches&&window.WebGL2RenderingContext&&innerHeight>=520)v.classList.add("dusk")})(document.currentScript.parentNode)</script>'


def home(html):
    orbit = re.search(r'<ul class="orbit".*?</ul>', html, re.S)
    nine = logos(orbit[0])
    assert len(nine) == 9
    html = html.replace(orbit[0], "", 1)
    names = re.search(r'<p class="live-names".*?</p>', html, re.S)[0]
    results = re.search(r'data-results="([^"]+)"', names)[1].split("|")
    # same order as PLACES in src/v5/world.js
    order = ["Cloud apps", "Database", "Spreadsheets", "Mobile app", "Warehouse", "Mainframe"]
    assert all(f"<b>{n}</b>" in names for n in order)
    # a click on an island or a platform card goes to its page (a number: to that stop of the tour). The menus have the same links
    cards = ["informatica-cloud", "mulesoft", "dell-boomi", "oracle-integration-cloud", "snaplogic", "jitterbit", "workato", "celigo", "websphere"]
    links = {"islands": ["../v2_cloud-integration/", "../v2_bi-data-warehousing/", "../v2_why-reports-disagree/", "../v2_case-studies/#retail", 2, 1], "cards": [f"../v2_{c}/" for c in cards]}
    assert all((OUT / f"v2_{c}").exists() for c in cards)
    tags = '<p class="tags" aria-hidden="true">' + "".join(f"<b>{n}</b>" for n in order + results) + "</p>"
    stage = f'<div class="stage" aria-hidden="true" data-logos="{attr(nine)}" data-links="{attr(links)}">{still("stop-0")}<canvas></canvas>{tags}</div>'
    html, n = re.subn(r'<div class="reel" aria-hidden="true">.*?</p></div><canvas class="dust" aria-hidden="true"></canvas>', lambda m: f'<div class="tour-view">{NIGHT}{stage}', html, count=1, flags=re.S)
    assert n == 1
    html, n = re.subn(r'<p class="words".*?</p>', "", html, count=1, flags=re.S)
    assert n == 1
    html = one(html, 'class="hero xhero"', 'class="hero xhero tour"', "opening")
    html = one(html, '<button type="button" class="slide-pause">Pause</button>', '<span class="tour-keys"><button type="button" class="tour-play">Play the tour</button><button type="button" class="slide-pause">Pause</button></span>', "pause button")
    # close the view before the end of the section
    i = html.index('</section><div class="beam"', html.index('class="hero xhero tour"'))
    return html[:i] + '<p class="tour-hint js-only" aria-hidden="true">Scroll to fly through</p></div>' + html[i:]


def top(html, slug):
    kind = TOP.get(slug, "logo")
    i = re.search(r'<div class="top[ "]', html).start()
    j = html.index('<div class="beam"', i)
    part = html[i:j]
    mine = logos(part) if kind in ("nine", "logo") else []
    for old in (r'<div class="top-film".*?</video></div>', r'<div class="live-glow"></div>', r'<canvas class="top-points".*?</canvas>', r'<img class="art band-art"[^>]*>', r'<div class="band-photo.*?</div>', r'<img class="band-photo"[^>]*>', r'<ul class="orbit".*?</ul>'):
        part = re.sub(old, "", part, flags=re.S)
    part = part.replace('class="centre"', 'class="centre" aria-hidden="true"', 1)
    picture = "top-world" if kind == "logo" else "top-" + kind.split()[0]
    stage = f'<div class="stage" aria-hidden="true" data-scene="{kind}" data-icons="{attr(shapes(kind.split()))}" data-logos="{attr(mine)}">{still(picture)}<canvas></canvas></div>'
    k = part.index(">") + 1
    return html[:i] + part[:k] + stage + part[k:] + html[j:]


CARD_ART = set()


def art(m):
    CARD_ART.add(m[2])
    return f'{m[1]}{IMG}{m[2]}.webp"'


for old in OUT.glob("v5_*"):
    shutil.rmtree(old)
made = 0
for page in sorted(OUT.glob("v2_*/index.html")):
    slug = page.parent.name[3:]
    html = page.read_text(encoding="utf-8")
    html = html.replace('<script src="../assets/js/v2-points.js" defer></script>\n', "")
    html = home(html) if slug == "home" else top(html, slug)
    html = re.sub(r'<canvas class="net" aria-hidden="true"></canvas>', "", html)
    html = re.sub(r'(<img class="art[^"]*" src=")\.\./assets/img/v2/(\w+?)(?:-s)?\.webp"', art, html)
    html = one(html, 'Design version 2. See this page in <a href="../v1_', f'Design version 5. See this page in <a href="../v4@{slug}/">version 4</a>, <a href="../v3@{slug}/">version 3</a>, <a href="../v2@{slug}/">version 2</a>, <a href="../v1_', "footer note")
    html = html.replace("../v2_", "../v5_").replace("../v4@", "../v4_").replace("../v3@", "../v3_").replace("../v2@", "../v2_")
    html = one(html, 'class="v2"', 'class="v2 v5"', "html class")
    html = one(html, '<link rel="stylesheet" href="../assets/css/v2.css">', '<link rel="stylesheet" href="../assets/css/v2.css">\n<link rel="stylesheet" href="../assets/css/v5.css">', "styles")
    html = one(html, "assets/js/v2.js", "assets/js/v5.js", "script")
    # the 3D file starts to load at once, so the opening begins sooner
    html = one(html, '<link rel="stylesheet" href="../assets/css/v5.css">', '<link rel="stylesheet" href="../assets/css/v5.css">\n<link rel="modulepreload" href="../assets/js/v5-world.js">', "preload")
    html = one(html, "assets/js/v2-assistant.js", "assets/js/v5-assistant.js", "assistant")
    folder = OUT / f"v5_{slug}"
    folder.mkdir()
    (folder / "index.html").write_text(html, encoding="utf-8")
    made += 1

# the strokes of the icons, for the small models in cards
js = (OUT / "assets/js/v2-assistant.js").read_text(encoding="utf-8")
js = js.replace("src/build_v2.py", "src/build_v5.py").replace("v2_", "v5_")
# the chat opens by itself after the tour, so it never covers the 3D scene
js, n = re.subn(r"const auto = \(\) => setTimeout\((\(\) => \{.*?\}), document\.querySelector\('\.xhero\.is-live'\) && !calm\.matches \? 17600 : 1500\);",
                lambda m: "const open = " + m[1] + ";\n    const auto = () => { const tour = document.querySelector('.tour.flying'); if (!tour) return setTimeout(open, 1500); const eye = new IntersectionObserver(([en]) => { if (!en.isIntersecting && en.boundingClientRect.top < 0) { eye.disconnect(); setTimeout(open, 700); } }); eye.observe(tour); };", js, count=1, flags=re.S)
assert n == 1, "version 2 has changed: when the chat opens"
(OUT / "assets/js/v5-assistant.js").write_text(js, encoding="utf-8")
(OUT / "assets/js/v5-icons.json").write_text(json.dumps(shapes(sorted(CARD_ART)), ensure_ascii=False), encoding="utf-8")
missing = sorted(n for n in CARD_ART if not (OUT / f"assets/img/v5/{n}.webp").exists())
print(f"Built {made} version 5 pages: v5_home, v5_about-us ... in {OUT}" + (f". Pictures missing: {missing}" if missing else ""))

import warm_v2  # noqa: E402,F401  the warm look of version 2, last because the versions above are made from its pages
