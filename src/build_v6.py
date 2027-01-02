#!/usr/bin/env python3
"""Design version 6: "Show me my systems". This is the script that builds everything.

    python3 src/build_v6.py

Builds the current pages and versions 1 to 5 first (their builders are not changed), then docs/v6_home/, docs/v6_about-us/ ...
Homepage: the visitor's own systems as islands in the sea (src/v6/bay.js), then a marble run that is fixed to the page (src/v6/run.js, lay.js).
The other pages are calm on purpose: people go there to read. They have the text and tools of the v2_ pages.
Styles: docs/assets/css/v6.css (on top of v2.css). Script: docs/assets/js/v6.js. 3D code: src/v6/*.js, joined with src/v6/build.sh.
"""
import html as H
import json
import re
import shutil
import build_v5 as v5

v2, b, OUT, one = v5.v2, v5.b, v5.OUT, v5.one
IMG = "../assets/img/v6/"


def icon(name):
    return v2.ICON_SHAPES.get(name) or b.ICONS[name]


def attr(value):
    return H.escape(value if isinstance(value, str) else json.dumps(value, ensure_ascii=False), quote=True)


def cut(html, start, end="</section>"):
    i = html.index(start)
    return html[i:html.index(end, i) + len(end)]


# ---- Show me my systems: the systems a visitor can pick, and what Acclence says about them ----
# how: which sentence of HOW belongs to it. kind: the model in src/v6/models.js
SYSTEMS = [
    ("sap", "SAP", "erp", "api"), ("salesforce", "Salesforce", "crm", "api"), ("excel", "Excel", "excel", "sheet"), ("as400", "AS/400 mainframe", "mainframe", "rpa"),
    ("shopify", "Shopify", "store", "api"), ("netsuite", "NetSuite", "netsuite", "api"), ("oracle", "Oracle", "database", "api"), ("erp", "In-house ERP", "inhouse", "layer"),
    ("warehouse", "Data warehouse", "lake", "data"), ("suppliers", "Supplier systems", "suppliers", "b2b"), ("customs", "Customs portal", "customs", "rpa"), ("marketo", "Marketo", "marketing", "api"),
]
# {names} is replaced by the systems of the visitor
HOW = {
    "api": "{names}: joined through their APIs, one for each application.",
    "rpa": "{names}: often has no API, so a software robot (RPA) enters the data.",
    "layer": "{names}: stays in place. We open up its data with an API layer.",
    "sheet": "{names}: filled from the systems, so nobody copies data into it.",
    "data": "{names}: the one place that every report starts from.",
    "b2b": "{names}: orders and documents travel directly between the companies.",
    "other": "{names}: we look first at how its data can be reached.",
}
# the first rules that fit are shown, three at most. The reasons come from the platform finder on the solutions page
PLATFORMS = [
    (["as400", "customs", "erp"], "mulesoft", "MuleSoft", "Reaches older systems that have no API"),
    (["netsuite"], "celigo", "Celigo", "Connects other applications to NetSuite"),
    (["oracle"], "oracle-integration-cloud", "Oracle Integration Cloud", "Extends the Oracle applications you already run"),
    (["suppliers"], "dell-boomi", "Boomi", "Exchanges data with suppliers and partners"),
    (["warehouse"], "informatica-cloud", "Informatica Cloud", "Manages data quality along with integration"),
    (["shopify", "salesforce", "marketo", "sap"], "mulesoft", "MuleSoft", "Used in our retail project with these systems"),
    (["excel"], "workato", "Workato", "Lets business teams build automations themselves"),
    (["*"], "jitterbit", "Jitterbit", "Starts from templates, in the cloud or on-premise"),
]
PROJECTS = [
    ("logistics", ["as400", "customs", "salesforce"], "Shipping documents that enter themselves", "75% less document processing time"),
    ("retail", ["shopify", "marketo", "sap", "salesforce"], "One view of every customer", "40% faster order processing"),
    ("manufacturing", ["erp", "suppliers"], "New apps on top of legacy systems", "60% faster development of new applications"),
]
EXAMPLES = [("Retail", "shopify,salesforce,marketo,sap"), ("Logistics", "salesforce,as400,customs"), ("Manufacturing", "erp,suppliers,warehouse")]
OPENING = [("Cloud apps", "netsuite"), ("Database", "database"), ("Spreadsheets", "excel"), ("Mobile app", "phone"), ("Warehouse", "suppliers"), ("Mainframe", "mainframe")]


def bay():
    data = dict(systems=[dict(id=i, name=n, kind=k, how=h) for i, n, k, h in SYSTEMS], how=HOW,
                platforms=[dict(when=w, page=f"../v6_{p}/", name=n, why=y) for w, p, n, y in PLATFORMS],
                projects=[dict(id=i, has=h, title=t, result=r) for i, h, t, r in PROJECTS], opening=[dict(id="o" + k, name=n, kind=k) for n, k in OPENING])
    assert all((OUT / f"v2_{p[1]}").exists() for p in PLATFORMS)
    chips = "".join(f'<li><button type="button" data-id="{i}" aria-pressed="false">{H.escape(n)}</button></li>' for i, n, _, _ in SYSTEMS)
    tries = "".join(f'<button type="button" data-set="{s}">{n}</button>' for n, s in EXAMPLES)
    return f"""<section class="bay" id="my-systems" aria-label="Introduction" data-bay="{attr(data)}"><script>(function(s){{var d=document.documentElement;if(d.dataset.theme==="dark"||!matchMedia("(prefers-reduced-motion:reduce)").matches&&window.WebGL2RenderingContext)s.classList.add("night")}})(document.currentScript.parentNode)</script>
<div class="bay-stage" aria-hidden="true"><img class="bay-still is-day" src="{IMG}bay-day.webp" alt="" width="1600" height="840"><img class="bay-still is-night" src="{IMG}bay-night.webp" alt="" width="1600" height="840"><canvas></canvas><div class="bay-map"></div><p class="bay-tags"></p></div>
<div class="wrap"><div class="bay-intro"><h1>Your systems, working as one business</h1><p>Unlock your business’s full potential. Our data and application integration services connect what your company runs on, so people stop retyping information and start trusting it.</p><p class="actions"><button type="button" class="btn bay-open js-only">Show me my systems</button><a class="btn btn-clear" href="#talk">Discuss your project</a></p></div>
<div class="bay-pick" hidden><h2 role="heading" aria-level="1" tabindex="-1">Which systems does your company use?</h2><p class="bay-say" role="status">Choose two or more. Each one rises from the sea as an island.</p><ul class="bay-chips">{chips}</ul><form class="bay-other"><label for="bay-other">Another system</label><input id="bay-other" maxlength="24" autocomplete="off" placeholder="Type its name"><button type="submit">Add</button></form><p class="bay-tries"><span>Or start from an example:</span> {tries}</p><p class="actions"><button type="button" class="btn bay-join" disabled>Connect them</button><button type="button" class="bay-back">Back to the start</button></p></div>
<div class="bay-result" hidden><h2 role="heading" aria-level="1" tabindex="-1">Your systems, joined</h2><h3 role="heading" aria-level="2">How we would connect them</h3><ul class="bay-how"></ul><h3 role="heading" aria-level="2">Platforms that could fit</h3><ul class="bay-fit"></ul><h3 role="heading" aria-level="2">Closest project</h3><p class="bay-near"></p><p class="actions"><button type="button" class="btn bay-send">Discuss this setup</button><button type="button" class="bay-change">Change the systems</button><button type="button" class="bay-save">Save the picture</button></p><p class="bay-note">A first pointer, not a final recommendation. We compare the options with you before you commit.</p></div></div></section>"""


def home(html):
    i, j = html.index('<main id="main">') + len('<main id="main">'), html.index("</main>")
    old = html[i:j]
    text = re.search(r'<p class="light-up">(.*?)</p>', old, re.S)[1]
    figures = [("18", "years of experience", "one ball for every year"), ("175+", "integrations", "one ball for every integration"), ("35+", "projects", "one ball for every project"), ("10+", "happy clients", "one ball for every client")]
    for n, label, _ in figures:
        assert f">{n}</span>" in old and f"<dt>{label}</dt>" in old, "figures of version 2 have changed"
    tally = f"""<section class="tally" data-wall="light"><div class="wrap"><div class="tally-head"><h2>One team for both sides of integration</h2><p>{text}</p></div><p class="tally-note">One ball for each year, integration, project and client. The striped ball is an order: scroll, and it rolls through the page without being typed again.</p>
<dl>{"".join(f'<div><div class="tray" data-n="{re.sub("[^0-9]", "", n)}" aria-hidden="true"></div><dt>{l}</dt><dd>{n}</dd></div>' for n, l, _ in figures)}</dl></div></section>"""
    panel = cut(old, 'id="xp0"', "</ul>")
    rows = ""
    names = {"bi-data-warehousing": "chart", "cloud-integration": "cloud", "big-data": "layers", "technology-staffing": "people"}
    found = re.findall(r'<li><a href="\.\./v2_([\w-]+)/">.*?<h3>(.*?)</h3><p><strong>(.*?)</strong>(.*?)</p><span class="go">(.*?)</span>', panel, re.S)
    assert [f[0] for f in found] == list(names)
    for slug, title, ask, answer, go in found:
        rows += f'<li data-icon="{attr(icon(names[slug]))}"><div class="disc" aria-hidden="true"><svg class="icon" viewBox="0 0 24 24">{icon(names[slug])}</svg></div><div class="serp-text"><h3>{title}</h3><p class="asks">{ask}</p><p>{answer.strip()}</p><a class="more" href="../v2_{slug}/">{go}</a></div></li>'
    services = f'<section class="services6" data-wall="light"><div class="wrap"><h2>Which of these problems sounds familiar?</h2><ol class="serp">{rows}</ol><p class="after"><a class="more" href="../v2_services/">View all services</a></p></div></section>'
    desk = """<section class="desk" data-wall="warm"><div class="wrap"><div class="desk-text"><h2>Shipping documents that enter themselves</h2><p>A logistics company typed data from scanned shipping documents into three systems. Two of them, an AS/400 mainframe and a customs portal, had no API.</p><p class="desk-do js-only">Try it: drag the document into the reader, or press the button.</p><p class="actions"><button type="button" class="btn desk-go js-only">Feed in the document</button><a class="btn btn-clear" href="../v2_case-studies/#logistics">Read the case study</a></p><dl class="desk-nums"><div><dd>75%</dd><dt>less document processing time</dt></div><div><dd>90%</dd><dt>fewer data-entry errors</dt></div></dl></div>
<div class="desk-play"><div class="desk-top"><div class="doc" aria-hidden="true"><b>Shipping document</b><span>Harbor Lane Foods</span><span>Dallas, TX 75201</span><span>120 cases</span></div><div class="mouth" aria-hidden="true"></div></div><ul class="desk-systems">""" + "".join(f'<li><h3>{n}</h3><dl><div><dt>Customer</dt><dd>Harbor Lane Foods</dd></div><div><dt>Ship to</dt><dd>Dallas, TX 75201</dd></div><div><dt>Quantity</dt><dd>120 cases</dd></div></dl></li>' for n in ("Salesforce", "AS/400 mainframe", "Customs portal")) + """</ul><p class="desk-say" role="status"></p><p class="desk-note">An invented document, to show the idea. The results are from the real project.</p></div></div></section>"""
    fields = re.findall(r'<li><a href="\.\./v2_industries/#([\w-]+)">.*?<h3>(.*?)</h3><p>(.*?)</p>', cut(old, 'id="xp1"', "</ul>"), re.S)
    assert len(fields) == 8
    industries = '<section class="fields6"><div class="wrap"><h2>What integration can do in your industry</h2><ul>' + "".join(f'<li><a href="../v2_industries/#{a}"><h3>{t}</h3><p>{p}</p></a></li>' for a, t, p in fields) + '</ul><p class="after"><a class="more" href="../v2_industries/">See what we do by industry</a></p></div></section>'
    tiles = re.search(r'<ul class="logo-tiles">.*?</ul>', old, re.S)[0]
    nine = f'<section class="nine6" data-wall="dark"><div class="wrap"><div class="nine-head"><h2>Nine integration platforms, and help choosing one</h2><p>The right platform depends on the systems you run and the people who will use it. We compare the options with you before you commit.</p><p class="actions"><a class="btn" href="../v2_solutions/#compare">Compare the platforms</a><a class="btn btn-clear" href="../v2_partner/">Our partnerships</a></p></div>{tiles}</div></section>'
    assure = cut(old, '<section class="assure">')
    cases = cut(old, '<section class="cases" id="projects">').replace('<section class="cases"', '<section data-wall="dark" class="cases"')
    steps = cut(old, '<section class="steps1">')
    steps = one(steps, '<section class="steps1">', '<section class="stairs" data-wall="light">', "steps")
    steps = re.sub(r'<span class="num">\d</span>', "", steps)
    talk = one(cut(old, '<section class="talk" id="talk">'), '<section class="talk"', '<section data-wall="dark" class="talk"', "contact")
    talk = re.sub(r'<canvas class="net".*?</canvas>', "", talk)
    talk = one(talk, '</ol></div><div class="talk-form">', '</ol><div class="cup" aria-hidden="true"></div></div><div class="talk-form">', "bowl")
    talk = one(talk, '<button class="btn" type="submit">', '<div class="my-setup" hidden></div><button class="btn" type="submit">', "setup in the form")
    clients = one(cut(old, '<section class="clients">'), '<section class="clients"', '<section data-wall="light" class="clients"', "clients")
    body = bay() + '<div class="flow6"><div class="run" aria-hidden="true"><canvas></canvas></div>' + tally + services + desk + cases + industries + nine + clients + cut(old, '<section class="why1">') + cut(old, '<section class="quotes">') + steps + cut(old, '<section class="cardrow">') + assure + talk + "</div>"
    return html[:i] + body + html[j:]


def top(html):
    """A calm page top: a warm sky, a still sea and, where the page has one, its photo or logo."""
    i = re.search(r'<div class="top[ "]', html).start()
    j = html.index('<div class="beam"', i)
    part = html[i:j]
    for old in (r'<div class="top-film".*?</video></div>', r'<div class="live-glow"></div>', r'<canvas class="top-points".*?</canvas>', r'<img class="art band-art"[^>]*>', r'<ul class="orbit".*?</ul>'):
        part = re.sub(old, "", part, flags=re.S)
    if "has-photo" not in part:
        part = part.replace('<div class="top', '<div class="top calm6', 1)
    return html[:i] + part + html[j:]


for old in OUT.glob("v6_*"):
    shutil.rmtree(old)
made = 0
for page in sorted(OUT.glob("v2_*/index.html")):
    slug = page.parent.name[3:]
    html = page.read_text(encoding="utf-8")
    html = re.sub(r'<script src="\.\./assets/js/v2-(?:points|solid)\.js" defer></script>\n', "", html)
    html = home(html) if slug == "home" else top(html)
    html = re.sub(r'<canvas class="net" aria-hidden="true"></canvas>', "", html)
    html = one(html, 'Design version 2. See this page in <a href="../v1_', f'Design version 6. See this page in <a href="../v5@{slug}/">version 5</a>, <a href="../v4@{slug}/">version 4</a>, <a href="../v3@{slug}/">version 3</a>, <a href="../v2@{slug}/">version 2</a>, <a href="../v1_', "footer note")
    html = html.replace("../v2_", "../v6_")
    for n in "2345":
        html = html.replace(f"../v{n}@", f"../v{n}_")
    html = one(html, 'class="v2"', 'class="v2 v6"', "html class")
    html = one(html, '<link rel="stylesheet" href="../assets/css/v2-warm.css">', '<link rel="stylesheet" href="../assets/css/v6.css">' + ('\n<link rel="modulepreload" href="../assets/js/v6-world.js">' if slug == "home" else ""), "styles")
    html = one(html, "assets/js/v2.js", "assets/js/v6.js", "script")
    html = one(html, "assets/js/v2-assistant.js", "assets/js/v6-assistant.js", "assistant")
    folder = OUT / f"v6_{slug}"
    folder.mkdir()
    (folder / "index.html").write_text(html, encoding="utf-8")
    made += 1

js = (OUT / "assets/js/v2-assistant.js").read_text(encoding="utf-8")
js = js.replace("src/build_v2.py", "src/build_v6.py").replace("v2_", "v6_")
# the chat opens by itself below the opening, so it never covers the islands
js, n = re.subn(r"const auto = \(\) => setTimeout\((\(\) => \{.*?\}), document\.querySelector\('\.xhero\.is-live'\) && !calm\.matches \? 17600 : 1500\);",
                lambda m: "const open = " + m[1] + ";\n    const auto = () => { const sea = document.querySelector('.bay'); if (!sea) return setTimeout(open, 1500); const eye = new IntersectionObserver(([en]) => { if (!en.isIntersecting && en.boundingClientRect.top < 0) { eye.disconnect(); setTimeout(open, 700); } }); eye.observe(sea); };", js, count=1, flags=re.S)
assert n == 1, "version 2 has changed: when the chat opens"
(OUT / "assets/js/v6-assistant.js").write_text(js, encoding="utf-8")
print(f"Built {made} version 6 pages: v6_home, v6_about-us ... in {OUT}")
