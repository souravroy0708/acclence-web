#!/usr/bin/env python3
"""Design version 3: version 2 with a film opening and faster, more cinematic motion.

    python3 src/build_v3.py

Builds the current pages, version 1 and version 2 first (their builders are not changed), then docs/v3_home/, docs/v3_about-us/ ...
Each v3_ page is made from the same v2_ page, so the text is always the same.
Styles: docs/assets/css/v3.css (on top of v2.css). Script: docs/assets/js/v3.js. Films: docs/assets/video/, shared with version 2.
"""
import re
import shutil
import build_v2 as v2

b = v2.b
OUT = b.OUT

# Words in the opening film. Each line: text, second it arrives, second it leaves, how it arrives (up, or right = fast from the right).
# The camera rushes forward at 2.1, 8.2 and 13.9 seconds, so words leave just then.
WORDS = [
    [("Cloud", .3, 2.08, "up"), ("Integration", .42, 2.12, "up")],
    [("Big Data", 3.0, 8.15, "up")],
    [("Process", 9.4, 13.82, "right"), ("Automation", 9.1, 13.86, "up")],
    [("Business", 14.8, 99, "right"), ("Intelligence", 14.95, 99, "right")],
]

# sideways streak, like a fast camera move. v3.js sets its strength
WHIP = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="whip" x="-150%" y="-20%" width="400%" height="140%"><feGaussianBlur stdDeviation="0 0"/></filter></svg>'


# the film at the top of a page whose version 2 has a picture of its subject
TOP_FILM = {"chart": "burst", "shield": "burst", "layers": "stream", "cloud": "swirl", "people": "bridge", "flow": "bridge", "clock": "disc"}


def one(text, old, new, what):
    assert text.count(old) == 1, f"version 2 has changed: {what} ({text.count(old)})"
    return text.replace(old, new)


def home(html):
    """The opening: a film with the headline alone. Its text and buttons move to the section directly below."""
    html, n = re.subn(r'<div class="live-glow">.*?</p></div>', "</div>", html, count=1, flags=re.S)
    assert n == 1
    html = one(html, "video/mark.webp", "video/v3-opening.webp", "first picture")
    words = '<div class="fly" aria-hidden="true">' + "".join("<p>" + "".join(f'<b data-in="{a}" data-out="{z}" data-way="{way}">{t}</b>' for t, a, z, way in w) + "</p>" for w in WORDS) + "</div>" + WHIP
    html, n = re.subn(r'<p class="words".*?</p>', words, html, count=1, flags=re.S)
    assert n == 1
    m = re.search(r'(<div class="titles".*?</p></div>)(<p>.*?</p>)(<p class="actions">.*?</p>)', html, re.S)
    html = html.replace(m[0], m[1], 1)
    end = html.index("</div></section>", html.index('<section class="state">'))
    return html[:end] + f'<div class="state-more">{m[2]}{m[3]}</div>' + html[end:]


for old in OUT.glob("v3_*"):
    shutil.rmtree(old)
made = 0
for page in sorted(OUT.glob("v2_*/index.html")):
    slug = page.parent.name[3:]
    html = page.read_text(encoding="utf-8")
    # version 2 is drawn with points of light, version 3 with films
    html = html.replace('<script src="../assets/js/v2-points.js" defer></script>\n', "")
    html = re.sub(r'<div class="live-glow"></div><canvas class="top-points".*?</canvas>', "", html)
    html = re.sub(r'<img class="art band-art" src="../assets/img/v2/(\w+)\.webp"[^>]*>', lambda m: '<div class="top-film" aria-hidden="true">' + re.sub(r'(src|poster)="assets', r'\1="../assets', v2.film(TOP_FILM[m[1]])) + "</div>", html)
    if slug == "home":
        html = home(html)
    html = one(html, 'Design version 2. See this page in <a href="../v1_', f'Design version 3. See this page in <a href="../v2@{slug}/">version 2</a>, <a href="../v1_', "footer note")
    html = html.replace("../v2_", "../v3_").replace("../v2@", "../v2_")
    html = one(html, 'class="v2"', 'class="v2 v3"', "html class")
    html = one(html, '<link rel="stylesheet" href="../assets/css/v2.css">', '<link rel="stylesheet" href="../assets/css/v2.css">\n<link rel="stylesheet" href="../assets/css/v3.css">', "styles")
    html = one(html, "assets/js/v2.js", "assets/js/v3.js", "script")
    html = one(html, "assets/js/v2-assistant.js", "assets/js/v3-assistant.js", "assistant")
    folder = OUT / f"v3_{slug}"
    folder.mkdir()
    (folder / "index.html").write_text(html, encoding="utf-8")
    made += 1

js = (OUT / "assets/js/v2-assistant.js").read_text(encoding="utf-8")
js = js.replace("src/build_v2.py", "src/build_v3.py").replace("v2_", "v3_")
js = one(js, ".xhero.is-live", ".xhero", "chat waits for the opening")
(OUT / "assets/js/v3-assistant.js").write_text(js, encoding="utf-8")
print(f"Built {made} version 3 pages: v3_home, v3_about-us ... in {OUT}")
