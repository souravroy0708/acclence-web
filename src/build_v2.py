#!/usr/bin/env python3
"""Version 2 of the new design: version 1 with films in the opening. Standard library only.

  python3 src/build_v2.py

Builds the current pages and version 1 first (build.py and build_v1.py, unchanged), then docs/v2_home/, docs/v2_about-us/ ...
Text stays in content.py, insights.py, diagrams.py and originals.py, so all designs always say the same.
Styles: docs/assets/css/v2.css (on top of style.css). Script: docs/assets/js/v2.js (after main.js). Films: docs/assets/video/.
"""
import json
import re
import sys
from datetime import date

if "--live" in sys.argv:
    sys.exit("Version 2 is for review only. Use src/build.py --live for acclence.com.")

import build_v1  # noqa: E402,F401  (builds the current pages and version 1 first)
import build as b  # noqa: E402
from build import e, icon, img, original, explained, flow_list, rise, size, whatsapp  # noqa: E402
from content import (AUTOMATION, CASES, CLIENTS, HEADS, INDUSTRIES, IPAAS, LEADERSHIP, MENU_NOTES, PLATFORM_COMPARE, PLATFORM_MORE,  # noqa: E402
                     PLATFORMS, PRINCIPLES, PROCESS, SEO, SERVICES, SITE, SLIDES, STATS, FAQ)
from insights import GUIDES, UPDATED  # noqa: E402

IMG = b.IMG
ART = IMG + "v2/"
CASE_ART = {"logistics": "truck", "retail": "cart", "manufacturing": "factory"}
ALL_SERVICES = SERVICES + [AUTOMATION]
M = SITE["email"]
made = []


# ---------- small parts ----------
def art(name, cls="", small=True, lazy=True):
    w, h = (560, 380) if small else (1120, 760)
    return f'<img class="art {cls}" src="{ART}{name}{"-s" if small else ""}.webp" alt="" width="{w}" height="{h}"{" loading=lazy" if lazy else ""}>'


def logo(p, cls="chip"):
    if p["logo"]:
        return f'<span class="{cls}"><img src="{IMG}p-{p["logo"]}.webp" alt="" {size("p-" + p["logo"])} loading="lazy"></span>'
    return f'<span class="{cls} word" aria-hidden="true">{e(p["name"].replace(" Integration Cloud", ""))}</span>'


# Icons for the cards on service and platform pages: the first word that matches the card title decides
b.ICONS.update({
    "db": '<ellipse cx="12" cy="5.500" rx="7.500" ry="3"/><path d="M4.500 5.500v13c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3v-13M4.500 12c0 1.700 3.400 3 7.500 3s7.500-1.300 7.500-3"/>',
    "plug": '<path d="M9 2.500v5M15 2.500v5M6 7.500h12v4a6 6 0 0 1-12 0v-4ZM12 17.500v4"/>',
    "gauge": '<path d="M4 18.500a9 9 0 1 1 16 0M12 14l4-5"/><circle cx="12" cy="14.500" r="1.500"/>',
    "check": '<circle cx="12" cy="12" r="9"/><path d="m8 12.300 2.800 2.800L16 9.500"/>',
    "spark": '<path d="M12 3c.6 4.800 3.400 7.600 8.500 8.500-5.100.9-7.900 3.700-8.500 8.500-.6-4.800-3.400-7.600-8.500-8.500C8.600 10.600 11.400 7.800 12 3Z"/>',
    "blocks": '<rect x="3.500" y="3.500" width="7" height="7"/><rect x="13.500" y="3.500" width="7" height="7"/><rect x="3.500" y="13.500" width="7" height="7"/><path d="M17 13.500v7M13.500 17h7"/>',
    "robot": '<rect x="4.500" y="8" width="15" height="11.500" rx="2"/><path d="M12 8V4.500M9 12.500v1.500M15 12.500v1.500M9.500 16.500h5M2.500 12.500v3M21.500 12.500v3"/>',
    "screen": '<rect x="3" y="4" width="18" height="12.500"/><path d="M8.500 20.500h7M12 16.500v4"/>',
})
CARD_ICONS = [("rpa", "robot"), ("ai|accuracy|iris", "spark"), ("consolidation|storage|master", "db"), ("report|visibility|monitor|tuning|manage$", "gauge"), ("analytics|functional", "chart"),
              ("security|quality|governance", "shield"), ("test|cleansing|improved", "check"), ("migration|process|workflow|hyper|synchron|provision|efficiency", "flow"), ("batch|maintenance", "clock"),
              ("connector|connectivity|native|b2b|capture", "plug"), ("api|code|development|coding|sdk", "code"), ("cloud|deploy", "cloud"), ("template|snap|custom|mash", "blocks"), ("design|mobile|experience|inside", "screen"),
              ("people|departments|saas", "people"), (".", "layers")]


def card_icon(title):
    return icon(next(i for words, i in CARD_ICONS if re.search(words, title.lower())))


def figure(c, n=0):
    a, t = c["results"][n]
    return a, t[0].upper() + t[1:]


def clean(html):
    """name.html becomes ../v2_name/, so a visitor stays in this version."""
    html = re.sub(r'href="index\.html([#?][^"]*)?"', lambda m: f'href="../v2_home/{m[1] or ""}"', html)
    html = re.sub(r'href="([a-z-]+)\.html([#?][^"]*)?"', lambda m: f'href="../v2_{m[1]}/{m[2] or ""}"', html)
    return re.sub(r'(href|src|srcset|poster)="assets/', r'\1="../assets/', html)


# ---------- header and footer ----------
def mega(title, text, link, to, items, cols, picture):
    li = "".join(f'<li><a href="{u}"{" aria-current=page" if u == here else ""}>{pic}<span>{e(n)}<small>{e(t)}</small></span></a></li>' for n, t, u, pic, here in items)
    return (f'<div class="sub mega"><div class="mega-lead">{art(picture)}<p class="mega-title">{e(title)}</p><p>{e(text)}</p><a class="more" href="{to}">{e(link)}</a></div>'
            f'<ul class="c{cols}">{li}</ul></div>')


def nav(cur, section):
    here = cur + ".html"
    menus = [
        ("services", "Services", mega("Services", HEADS["services"][1], "View all services", "services.html",
                                      [(s["name"], s["problem"], s["slug"] + ".html", icon(s["icon"]), here) for s in ALL_SERVICES], 2, "hub")),
        ("solutions", "Platforms", mega("iPaaS solutions", "The right platform depends on the systems you run and the people who will use it.", "Compare all nine", "solutions.html",
                                        [(p["name"], MENU_NOTES[p["slug"]], p["slug"] + ".html", "", here) for p in PLATFORMS], 3, "layers")),
        ("industries", "Industries", mega("Industries", HEADS["industries"][1], "See every industry", "industries.html",
                                          [(n, x, f"industries.html#{b.anchor(n)}", icon(i), here) for n, i, _, x in INDUSTRIES], 2, "factory")),
        ("case-studies", "Our work", mega("Our work", HEADS["case-studies"][1], "See all three projects", "case-studies.html",
                                          [(c["tab"], c["title"], f'case-studies.html#{c["id"]}', f'<strong>{e(c["results"][0][0])}</strong>', here) for c in CASES], 1, "truck")),
        ("insights", "Insights", mega("Insights", HEADS["insights"][1], "Take the two-minute check", "insights.html#check",
                                      [(SEO[g["slug"]][2], g["title"], g["slug"] + ".html", icon(g["icon"]), here) for g in GUIDES], 2, "clock")),
        ("about-us", "About", mega("About Acclence", HEADS["about-us"][0] + ".", "Contact us", "contact-us.html",
                                   [(s["name"], MENU_NOTES[s["slug"]], s["slug"] + ".html", icon(i), here) for s, i in zip(b.ABOUT, ("globe", "flow", "people"))], 1, "people")),
    ]
    out = ""
    for slug, label, sub in menus:
        on = slug in (cur, section) or (slug == "about-us" and cur in ("partner", "career"))
        out += (f'<li class="has-sub"><a href="{slug}.html"{" class=on" if on else ""}{" aria-current=page" if slug == cur else ""}>{label}</a>'
                f'<button type="button" class="sub-btn" aria-expanded="false" aria-label="Show {label} menu">{icon("caret")}</button>{sub}</li>')
    return out


def links(items):
    return "<ul>" + "".join(f'<li><a href="{u}">{e(n)}</a></li>' for n, u in items) + "</ul>"


def page(slug, body, section=None):
    title, desc = SEO[slug][:2]
    wa = whatsapp(slug)
    tel = f'<span class="top-tel">{icon("phone")}{b.phone()}</span>' if b.SHOW_PHONE else ""
    name = "v2_home" if slug == "index" else "v2_" + slug
    dots = POINTS if 'class="live"' in body or 'class="top-points"' in body else ""
    foot = (f'<div><h2>Services</h2>{links([(s["name"], s["slug"] + ".html") for s in SERVICES] + [("Workflow automation", "workato.html")])}</div>'
            f'<div><h2>iPaaS solutions</h2>{links([(p["name"], p["slug"] + ".html") for p in PLATFORMS])}</div>'
            f'<div><h2>Industries</h2>{links([(n, f"industries.html#{b.anchor(n)}") for n, *_ in INDUSTRIES])}</div>'
            f'<div><h2>Insights</h2>{links([(SEO[g["slug"]][2], g["slug"] + ".html") for g in GUIDES] + [("Two-minute check", "insights.html#check")])}</div>'
            f'<div><h2>Company</h2>{links([("Home", "index.html"), ("About us", "about-us.html"), ("Our work", "case-studies.html"), ("Partner", "partner.html"), ("Careers", "career.html"), ("Contact us", "contact-us.html")])}</div>')
    html = f"""<!DOCTYPE html>
<html lang="en" class="v2">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="noindex">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Acclence">
<meta property="og:image" content="{SITE["url"]}{IMG}share.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#263045">
<script>{b.THEME}</script>
<link rel="icon" type="image/png" sizes="48x48" href="{IMG}favicon-48.png">
<link rel="apple-touch-icon" href="{IMG}favicon-192.png">
<link rel="preload" href="assets/fonts/red-hat-display-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/red-hat-text-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/style.css">
<link rel="stylesheet" href="assets/css/v2.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="topbar" role="region" aria-label="Contact details"><div class="wrap">
<a href="mailto:{M}">{icon("mail")}{M}</a>
{tel}<span class="top-hq">{icon("pin")}Headquarters: {SITE["hq_short"]}</span>
<span class="social">{b.social()}</span>
</div></div>
<header class="site-head"><div class="wrap">
<a class="brand" href="index.html">{img("logo", "Acclence home", 433, 136, "on-light", lazy=False)}{img("logo-dark", "Acclence home", 433, 136, "on-dark")}</a>
<button type="button" class="theme" aria-pressed="false" aria-label="Dark version" title="Switch to dark version"><span class="to-dark">{icon("moon")}</span><span class="to-light">{icon("sun")}</span></button>
<button type="button" class="menu-btn" aria-expanded="false" aria-controls="nav">{icon("menu")}<span>Menu</span></button>
<nav id="nav" aria-label="Main"><ul>{nav(slug, section)}</ul><div class="nav-foot"><a class="btn" href="contact-us.html">Contact us</a><a href="mailto:{M}">{M}</a>{b.phone() if b.SHOW_PHONE else ""}</div></nav>
<a class="btn head-cta" href="contact-us.html">Contact us</a>
</div></header>
<main id="main">
{body}
</main>
<footer><div class="beam" aria-hidden="true"></div><div class="wrap foot5">{foot}</div>
<div class="wrap foot-base"><div><img src="{IMG}logo-dark.webp" alt="Acclence" width="433" height="136" loading="lazy"><p>Acclence helps clients connect their data and applications. We know where application integration ends and data integration begins, and how to join the two.</p></div>
<div><h2>Headquarters</h2><p>{SITE["hq"]}</p><h2>Offshore development</h2><p>{SITE["offshore"]}</p></div>
<div><h2>Talk to our support</h2><p><a class="big-mail" href="mailto:{M}">{M}</a></p>{f"<p>{b.phone(True)}</p>" if b.SHOW_PHONE else ""}<p>For careers, write to <a href="mailto:{SITE["hr_email"]}">{SITE["hr_email"]}</a></p></div></div>
<div class="legal"><div class="wrap"><span>Copyright © <span data-year>2026</span> Acclence</span><p class="social">{b.social()}</p><span class="compare-link">Design version 2. See this page in <a href="../{name.replace("v2_", "v1_")}/">version 1</a> or the <a href="{"../" if slug == "index" else f"../{slug}/"}">current design</a></span></div></div></footer>
{f'<aside aria-label="WhatsApp"><a class="wa-open" href="{e(wa)}"{b.NEW}>{icon("whatsapp")}<span class="sr">Chat with us on WhatsApp</span></a></aside>' if wa else ""}
<a class="to-top" href="#top" hidden>{icon("up")}<span class="sr">Back to top</span></a>
<script src="assets/js/main.js" defer></script>
{dots}<script src="assets/js/v2.js" defer></script>
<script src="assets/js/v2-assistant.js" defer></script>
</body>
</html>
"""
    folder = b.OUT / name
    folder.mkdir(exist_ok=True)
    (folder / "index.html").write_text(clean(html), encoding="utf-8")
    made.append(name)


# The points of light: one picture for every tab and for the top of the other pages (docs/assets/js/v2-points.js).
# The films and pictures below them are the spare for browsers without WebGL
POINTS = '<script src="assets/js/v2-points.js" defer></script>\n'
RESULT_SYSTEMS = ["Scanned document", "Salesforce", "AS/400 mainframe", "Customs portal"]
ICON_SHAPES = {
    "cart": '<path d="M2.5 4h3l2.6 11.500h10.400L21 7.500H6.400"/><circle cx="9.500" cy="19" r="1.600"/><circle cx="17" cy="19" r="1.600"/>',
}


def points(scene):
    """Canvas for the top of a page. scene: hub, platforms, or icon:name icon:name ... (a picture from the strokes of an icon)."""
    names = [x[5:] for x in scene.split() if x.startswith("icon:")]
    shapes = json.dumps({n: ICON_SHAPES.get(n) or b.ICONS[n] for n in names}, ensure_ascii=False)
    return f'<div class="live-glow"></div><canvas class="top-points" aria-hidden="true" data-scene="{scene}" data-icons="{e(shapes)}"></canvas>'


SYSTEMS = ["Cloud apps", "Database", "Spreadsheets", "Mobile app", "Warehouse", "Mainframe"]     # same order as `shapes` in v2-points.js


# ---------- films ----------
VID = "assets/video/"
SCENE_FILM = {"rings": "rings", "wave": "swirl", "city": "city"}


def film(name, cls="", first=False):
    """Silent film. Small file on phones. Until it plays, and when a visitor asked for less motion, the still picture shows."""
    return (f'<video class="{cls}" data-film="{name}" muted playsinline disablepictureinpicture preload="{"auto" if first else "none"}" poster="{VID}{name}.webp" width="1600" height="760" tabindex="-1">'
            f'<source src="{VID}{name}-s.mp4" type="video/mp4" media="(max-width:700px)"><source src="{VID}{name}.mp4" type="video/mp4"></video>')


# ---------- tops of pages ----------
def band(name, trail=(), slug=None, lead="", h1=None, scene="", photo="", picture="", side="", button=None):
    """Dark top of an inner page. One of: moving data lines (scene), a photo or a picture, with something on the right (side)."""
    text, label, to = lead, "Discuss your project", "#talk"
    if slug in HEADS:
        h1, text, label, to = HEADS[slug]
        to = b.CV if to == "mail-cv" else "#talk" if to == "contact-us.html" else to
    if button is not None:
        label, to = button
    crumbs = '<li><a href="index.html">Home</a></li>' + "".join(f'<li><a href="{s}.html">{e(n)}</a></li>' for s, n in trail)
    back = f'<div class="top-film" aria-hidden="true">{film(SCENE_FILM[scene])}</div>' if scene else ""
    if photo:
        back = f'<img class="band-photo" src="{IMG}{photo}.webp" alt="" {size(photo)} fetchpriority="high">'
    if picture:
        back = art(picture, "band-art", small=False, lazy=False) + points(f"icon:{picture}")
    elif scene:
        back += points("hub" if 'class="centre"' in side else "platforms" if side else {"city": " ".join(f"icon:{i}" for _, i, *_ in INDUSTRIES)}.get(scene, "book"))
    return (f'<div class="top{" with-side" if side else ""}{" has-photo" if photo else ""}">{back}<div class="wrap"><div><nav aria-label="Breadcrumb"><ol>{crumbs}<li aria-current="page">{e(name)}</li></ol></nav>'
            f'<h1>{e(h1 or name)}</h1><p class="top-text">{e(text)}</p>{f"""<p class="actions"><a class="btn" href="{to}">{e(label)}</a></p>""" if label else ""}</div>{side}</div></div><div class="beam" aria-hidden="true"></div>')


def orbit(items):
    """Platform logos or service names placed around the rings."""
    return '<ul class="orbit" aria-hidden="true">' + "".join(f'<li style="--a:{i / len(items):.4f}">{x}</li>' for i, x in enumerate(items)) + "</ul>"


SLIDE_LABELS = ["Integration", "Monitoring"]
SECOND_TITLE = "Your data and applications, joined"     # the title changes halfway through the opening film
# The service named in each part of the opening film: first and last second on screen, place (left, top)
WORDS = [("Cloud Integration", .4, 2.1, 61, 47), ("Big Data", 3.0, 8.1, 82, 38), ("Automation", 9.2, 13.8, 76, 21), ("Business Intelligence", 14.9, 99, 80, 47)]
TITLE_AT = 9.3
FILMS = [("v3-opening", 18.5), ("disc", 10), ("city", 10), ("rings", 10), ("swirl", 10)]


def hero():
    c = CASES[0]
    slides = [(label, x["title"], x["text"], x["buttons"], "") for label, x in zip(SLIDE_LABELS, SLIDES)]
    nums = "".join(f"<li><strong>{e(a)}</strong>{e(t[0].upper() + t[1:])}</li>" for a, t in c["results"])
    slides.append(("Results", c["title"], c["problem"], [("Read the case study", f'case-studies.html#{c["id"]}'), ("All three projects", "case-studies.html")], f'<ul class="hero-nums">{nums}</ul>'))
    slides.append(("Platforms", HEADS["solutions"][0], HEADS["solutions"][1], [("Compare the platforms", "solutions.html#compare"), ("Find your match", "solutions.html")], orbit([logo(p) for p in PLATFORMS])))
    slides.append(("Insights", HEADS["insights"][0], HEADS["insights"][1], [("Take the two-minute check", "insights.html#check"), ("Read the guides", "insights.html")], ""))
    words = '<p class="words" aria-hidden="true">' + "".join(f'<b data-from="{a}" data-to="{z}" style="--x:{x}%;--y:{y}%">{"<br>".join(e(w).split(" "))}</b>' for w, a, z, x, y in WORDS) + "</p>"
    out = dots = reel = ""
    for i, (label, title, text, buttons, side) in enumerate(slides):
        (t1, u1), (t2, u2) = buttons
        u1 = "#talk" if u1 == "contact-us.html" else u1
        head = f'<h2 class="big">{rise(title)}</h2>'
        if i == 0:
            head = f'<div class="titles" data-second="{TITLE_AT}"><h1 class="big">{rise(title)}</h1><p class="big" aria-hidden="true">{rise(SECOND_TITLE)}</p></div>'
        name, seconds = FILMS[i]
        out += (f'<div class="{"hero-slide on" if i == 0 else "later"}"{"" if i == 0 else " hidden"} data-seconds="{seconds}" role="group" aria-roledescription="slide" aria-label="{i + 1} of {len(slides)}: {label}"><div class="wrap"><div class="hero-text">'
                f'{head}<p>{e(text)}</p><p class="actions"><a class="btn" href="{u1}">{e(t1)}</a><a class="btn btn-clear" href="{u2}">{e(t2)}</a></p></div>{side}</div>{words if i == 0 else ""}</div>')
        dots += f'<button type="button" class="dot"{" aria-current=true" if i == 0 else ""}>{label}<span></span></button>'
        reel += film(name, "on" if i == 0 else "")
    reel = reel.replace(f'poster="{VID}v3-opening.webp"', f'poster="{VID}mark.webp"', 1)
    live = '<div class="live-glow"></div><canvas class="live"></canvas><p class="live-names" data-results="' + "|".join(RESULT_SYSTEMS) + '">' + "".join(f"<b>{x}</b>" for x in SYSTEMS) + "</p>"
    return (f'<section class="hero xhero" aria-roledescription="carousel" aria-label="Introduction"><div class="reel" aria-hidden="true">{reel}{live}</div><canvas class="dust" aria-hidden="true"></canvas>'
            f'<div class="slides">{out}</div><div class="slide-nav js-only"><div class="wrap"><div>{dots}<button type="button" class="slide-pause">Pause</button></div></div></div></section><div class="beam" aria-hidden="true"></div>')


# ---------- sections ----------
def arcs():
    ring = '<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" pathLength="100"/></svg>'
    return '<dl>' + "".join(f"<div>{ring}<dd>{rise(a)}</dd><dt>{t}</dt></div>" for a, t in STATS) + "</dl>"


def service_cards(items, cls=""):
    return f'<ul class="tiles {cls}">' + "".join(
        f'<li><a href="{s["slug"]}.html">{art(s["icon"])}<div><h3>{e(s["name"])}</h3><p><strong>{e(s["problem"])}</strong> {e(s["short"])}</p>'
        f'<span class="go">Explore {e(s["name"] if s["name"] != "Automation" else "automation with Workato")}</span></div></a></li>' for s in items) + "</ul>"


def explorer():
    ind = '<ul class="tiles small">' + "".join(f'<li><a href="industries.html#{b.anchor(n)}">{art(i)}<div><h3>{e(n)}</h3><p>{e(d)}</p></div></a></li>' for n, i, d, _ in INDUSTRIES) + "</ul>"
    plat = '<ul class="logo-tiles">' + "".join(f'<li><a href="{p["slug"]}.html">{logo(p)}<h3>{e(p["name"])}</h3><p>{e(MENU_NOTES[p["slug"]])}</p></a></li>' for p in PLATFORMS) + "</ul>"
    work = '<ul class="tiles">' + "".join(f'<li><a href="case-studies.html#{c["id"]}">{art(CASE_ART[c["id"]])}<div><h3>{e(c["title"])}</h3><p><strong>{e(c["results"][0][0])} {e(c["results"][0][1])}</strong></p><span class="go">{c["tab"]} case study</span></div></a></li>' for c in CASES) + "</ul>"
    tabs = [("Services we offer", "Which of these problems sounds familiar?", service_cards(SERVICES), ("View all services", "services.html")),
            ("Industries we serve", "What integration can do in your industry", ind, ("See what we do by industry", "industries.html")),
            ("Platforms we work with", "One platform for all your integrations", plat, ("Compare all nine", "solutions.html")),
            ("Projects we delivered", "Three integration projects, and what changed", work, ("See our work", "case-studies.html"))]
    bar = "".join(f'<button type="button" role="tab" id="x{i}" aria-controls="xp{i}" aria-selected="{"true" if i == 0 else "false"}"{"" if i == 0 else " tabindex=-1"}>{t}</button>' for i, (t, *_) in enumerate(tabs))
    panels = "".join(f'<div role="tabpanel" id="xp{i}" aria-labelledby="x{i}"><h2>{h}</h2>{body}<p class="after"><a class="more" href="{to}">{t}</a></p></div>' for i, (_, h, body, (t, to)) in enumerate(tabs))
    return f'<section class="explore"><canvas class="net" aria-hidden="true"></canvas><div class="wrap"><div class="side-tabs" role="tablist" aria-label="Explore Acclence" aria-orientation="vertical">{bar}</div><div>{panels}</div></div></section>'


def why_cards(title="How we protect the systems you depend on"):
    li = "".join(f'<li>{icon(i)}<h3>{e(a)}</h3><p>{e(t)}</p></li>' for i, a, t in PRINCIPLES)
    return f'<section class="why1"><div class="wrap"><div class="why1-photo">{img("why-team", "Colleagues working together around a table", 1040, 720)}</div><div><h2>{title}</h2><ul>{li}</ul></div></div></section>'


def why_row():
    li = "".join(f"<li>{icon(i)}<h3>{e(a)}</h3><p>{e(t)}</p></li>" for i, a, t in PRINCIPLES)
    return f'<section class="whyrow"><div class="wrap"><h2>How we protect the systems you depend on</h2><ul>{li}</ul></div></section>'


def steps_row():
    li = "".join(f'<li style="--i:{i}"><span class="num">{i + 1}</span><h3>{e(a)}</h3><p>{e(t)}</p><p class="gets"><span>You get</span> {e(g[0].lower() + g[1:])}</p></li>' for i, (a, t, g) in enumerate(PROCESS))
    return f'<section class="steps1"><div class="wrap"><h2>How we work with you</h2><ol>{li}</ol></div></section>'


def cardrow(title, skip="", cases=True, first=""):
    """Cards that scroll sideways, with arrows."""
    cards = [("Guide", g["title"], g["lead"], g["slug"] + ".html", g["icon"], f"{b.minutes(g)} minute read") for g in GUIDES if g["slug"] != skip]
    if cases:
        cards += [("Case study", c["title"], c["problem"], f'case-studies.html#{c["id"]}', CASE_ART[c["id"]], f'{c["results"][0][0]} {c["results"][0][1]}') for c in CASES]
        cards = [cards[i] for i in (0, 4, 1, 5, 2, 6, 3)]
    cards.sort(key=lambda c: c[3].split("#")[-1].removesuffix(".html") not in first.split())
    li = "".join(f'<li><a href="{u}">{art(pic)}<div><p class="kind">{k}</p><h3>{e(t)}</h3><p>{e(x)}</p><p class="read">{e(n)}</p></div></a></li>' for k, t, x, u, pic, n in cards)
    arrow = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
    return (f'<section class="cardrow"><div class="wrap"><div class="row-head"><h2>{title}</h2><div class="arrows js-only"><button type="button" class="prev" aria-label="Previous">{arrow}</button><button type="button" class="next-card" aria-label="Next">{arrow}</button></div></div>'
            f'<ul tabindex="0" aria-label="{e(title)}">{li}</ul></div></section>')


def logo_wall():
    """Three columns of platform logos that pass each other. The second copy of each column makes the loop seamless."""
    cols = ""
    for k in range(3):
        li = "".join(f'<li>{logo(p)}</li>' for p in PLATFORMS[k::3])
        cols += f'<div class="wall-col"><ul>{li}</ul><ul>{li}</ul></div>'
    _, text, label, to = HEADS["solutions"]
    return (f'<section class="wall-sec"><canvas class="net" aria-hidden="true"></canvas><div class="wrap"><div><h2>{e(HEADS["solutions"][0])}</h2><p>{e(text)}</p><p class="actions"><a class="btn" href="solutions.html{to}">{e(label)}</a>'
            f'<a class="btn btn-clear" href="partner.html">Our partnerships</a></p><button type="button" class="wall-pause js-only">Pause the logos</button></div><div class="wall" aria-hidden="true">{cols}</div></div></section>')


def related(items, cur, title, more):
    li = "".join(f'<li><a href="{s["slug"]}.html">{art(s["icon"]) if "icon" in s else logo(s)}<div><h3>{e(s["name"])}</h3><p>{e(s["short"])}</p></div></a></li>' for s in items if s["slug"] != cur)
    return f'<section class="related"><div class="wrap"><div class="row-head"><h2>{title}</h2><a class="more" href="{more[1]}">{more[0]}</a></div><ul>{li}</ul></div></section>'


def faq():
    items = "".join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in FAQ)
    deeper = "".join(f'<li><a class="more" href="{g["slug"]}.html">{e(g["title"])}</a></li>' for g in GUIDES)
    return f'<section class="faq faq1"><div class="wrap"><div><h2>Common questions before a project</h2><p>Something else on your mind? Write to <a href="mailto:{M}">{M}</a>.</p><h3>Go deeper</h3><ul class="deeper">{deeper}</ul></div><div>{items}</div></div></section>'


def form(topic=""):
    def options(items):
        return "".join(f'<option value="{s["slug"]}"{" selected" if s["slug"] == topic else ""}>{e(s["name"])}</option>' for s in items)
    endpoint = SITE["form_endpoint"] if SITE["form_key"] else ""
    return f"""<form id="contact" data-endpoint="{e(endpoint)}" data-key="{e(SITE["form_key"])}" data-mail="{M}" action="mailto:{M}" method="post" enctype="text/plain">
<p class="need">All fields are needed unless marked optional.</p>
<div class="fields"><label>Full name<input name="name" autocomplete="name" required></label>
<label>Email address<input type="email" name="email" autocomplete="email" required></label>
<label><span>Phone number <small>(optional)</small></span><input type="tel" name="phone" autocomplete="tel"></label>
<label>What is it about?<select name="topic"><option value="">General question</option><optgroup label="Services">{options(SERVICES)}</optgroup><optgroup label="iPaaS solutions">{options(PLATFORMS)}</optgroup></select></label>
<label class="wide">Message<textarea name="message" rows="5" required></textarea></label></div>
<input type="checkbox" name="botcheck" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">
<button class="btn" type="submit">Send message</button>{b.book}<p class="status" role="status"></p></form>"""


def talk(title="Have a system that needs connecting?", text="Tell us what you run today and what you want it to do. We will reply by email.", topic="", after=None):
    steps = "".join(f"<li><strong>{e(a)}</strong>{e(t)}</li>" for a, t in b.NEXT)
    return (f'<section class="talk" id="talk"><canvas class="net" aria-hidden="true"></canvas><div class="wrap"><div class="talk-text"><h2>{e(title)}</h2><p>{e(text)}</p>{after or f"<ol>{steps}</ol>"}</div>'
            f'<div class="talk-form"><h3>Send us a message</h3>{form(topic)}</div></div></section>')


def presence():
    """World map in points, with the three offices."""
    places = [("Prosper, Texas", "Headquarters", SITE["hq"], 20.91, 33.67), ("Acacia Gardens, Australia", "Office", SITE["australia"], 91.69, 82.95), ("Bangalore, India", "Development center", SITE["offshore"], 70.77, 48.64)]
    pins = "".join(f'<span class="pin" style="left:{x}%;top:{y}%"><b>{n.split(",")[0]}</b></span>' for n, _, _, x, y in places)
    li = "".join(f"<li>{icon('pin')}<div><h3>{n}</h3><p>{r}</p><p>{a}</p></div></li>" for n, r, a, *_ in places)
    return f'<section class="presence"><div class="wrap"><h2>Where to find us</h2><div class="map" aria-hidden="true"><div></div>{pins}</div><ul>{li}</ul></div></section>'


def zigzag(rows):
    return '<section class="zig">' + "".join(f'<div class="zig-row"><div class="zig-pic">{pic}</div><div class="zig-text"><div>{text}</div></div></div>' for pic, text in rows) + "</section>"


def proof(cid):
    c = next(x for x in CASES if x["id"] == cid)
    a, t = figure(c)
    who = {"logistics": "logistics company", "retail": "retailer"}.get(cid, "manufacturer")
    return f'<section class="proof1"><div class="wrap figures"><p class="figure">{rise(a)}</p><div><h2>{e(t)}</h2><p>{e(c["title"])}, for a {who}.</p><a class="btn btn-clear" href="case-studies.html#{cid}">Read the case study</a></div></div></section>'


# ---------- Home ----------
facts = [("shield", "18 years of experience", "In data and application integration."), ("clock", "24/7 support", f'<a href="mailto:{M}">{M}</a>'), ("globe", "Offices in three countries", "United States, Australia and India.")]
page("index", hero() + f"""
<section class="state"><div class="wrap"><h2>One team for both sides of integration</h2>
<p class="light-up">Application integration keeps your systems in step. Data integration gives you one reliable picture of the business. Most companies need both, and we know how to join them.</p></div></section>
<section class="stats arcs"><div class="wrap">{arcs()}</div></section>
<section class="assure"><div class="wrap"><ul>{"".join(f"<li>{icon(i)}<div><h3>{a}</h3><p>{t}</p></div></li>" for i, a, t in facts)}</ul></div></section>
{explorer()}{b.clients()}{b.order_demo()}{b.cases()}{why_cards()}{b.quotes()}{steps_row()}{logo_wall()}{cardrow("Insights and project stories")}{faq()}"""
     + talk("Tell us what is not working", "Describe the problem in your own words. You do not need a specification."))

# ---------- About ----------
page("about-us", band("About us", slug="about-us", photo="why-team") + f"""
<section class="state"><div class="wrap"><h2>We know where application integration ends and data integration begins</h2>
<p>Acclence works with clients on data and application integration. We know the difference between the two, and how to connect application and data platforms that were never designed to talk to each other.</p></div></section>
<section class="stats numbers"><div class="wrap"><h2>Our experience in numbers</h2><dl>{"".join(f"<div><dd>{rise(a)}</dd><dt>{t}</dt></div>" for a, t in STATS)}</dl></div></section>"""
     + zigzag([(img("about-desk", "A consultant reviewing project charts at her desk", 484, 503), "<h2>Who you work with</h2><p>You work with architects, developers and migration specialists who cover the business side as well as the technical side.</p>"),
               (art("code", small=False), "<h2>DevOps and development</h2><p>We build efficient, easy-to-use interfaces and the digital applications behind them.</p>"),
               (art("chart", small=False), "<h2>Automated software and analysis</h2><p>We use statistical analysis to help you find insight in large volumes of information.</p>")])
     + b.compare() + why_cards() + b.leadership() + presence() + b.clients() + talk())


# ---------- Services ----------
page("services", band("Services", slug="services", scene="rings", side=orbit([f'<span class="chip word">{icon(s["icon"])}{e(s["name"])}</span>' for s in ALL_SERVICES]))
     + f'<section class="plain1"><div class="wrap"><h2>Which of these sounds familiar?</h2>{service_cards(ALL_SERVICES, "light")}</div></section>' + b.results_strip() + steps_row() + b.platform_row() + b.clients()
     + talk("Not sure which service you need?", "Describe the problem and we will suggest where to start."))


def sheet(parts, title="On this page"):
    """Long page with a list of its sections on the left that follows the reader."""
    menu = "".join(f'<li><a href="#{i}">{e(n)}</a></li>' for i, n, _ in parts)
    body = "".join(f'<section id="{i}">{x}</section>' for i, _, x in parts)
    return f'<div class="wrap sheet"><nav class="contents" aria-label="{title}"><h2>{title}</h2><ul>{menu}</ul><a class="btn" href="#talk">Get a quote</a></nav><div class="sheet-main">{body}</div></div>'


DIAGRAM_NAME = {"workato": "Example: quote to cash with Workato", "websphere": "What Cast Iron connects, explained"}


def detail(s, items, section, section_name, icon_name=""):
    slug, name = s["slug"], s["name"]
    def text(x):
        return f'<ul class="points">{"".join(f"<li>{e(i)}</li>" for i in x)}</ul>' if isinstance(x, list) else f"<p>{e(x)}</p>"
    lead = s.get("lead") or s["short"]
    visuals = "".join(b.VISUALS.get(slug, []))
    more = PLATFORM_MORE.get(slug)
    signs, sign_title = (more[0], "A good fit when") if more else (s.get("signs", []), "Signs you may need this")
    box = f'<div class="signs"><h2>{sign_title}</h2><ul>{"".join(f"<li>{e(x)}</li>" for x in signs)}</ul></div>' if signs else ""
    parts = [("overview", "Overview", "<h2>Overview</h2>" + "".join(f"<p>{e(x)}</p>" for x in s["body"]) + box)]
    if slug in b.ORIGINALS:
        parts.append(("architecture", "Architecture", "<h2>Architecture</h2>" + original(slug) + explained(visuals, DIAGRAM_NAME.get(slug, "The same diagram, explained"))))
    elif slug == "mulesoft":
        projects = "".join(f'<section class="project"><h3>{e(c["title"])}</h3><p>{e(c["build"])}</p>{original(c["id"])}<p class="won">{" and ".join(f"<strong>{e(a)}</strong> {e(t)}" for a, t in c["results"])}</p>'
                           f'<p><a class="more" href="case-studies.html#{c["id"]}">Read the {c["tab"].lower()} case study</a></p></section>' for c in CASES)
        parts.append(("projects", "Projects", "<h2>Three projects and their architecture</h2>" + projects + explained(visuals, "How the API layers work together")))
    elif visuals:
        parts.append(("architecture", "Architecture", visuals))
    if s.get("flow"):
        parts.append(("how", "How it works", f'<h2>{e(s["flow_title"])}</h2>{flow_list(s["flow"], "light")}'))
    cards = "".join(f'<li>{card_icon(a)}<h3>{e(a)}</h3>{text(x)}</li>' for a, x in s["items"])
    parts.append(("covers", "What it covers" if more else "What we do", f'<h2>{e(s["items_title"])}</h2><ul class="cards{" three" if isinstance(s["items"][0][1], list) else ""}">{cards}</ul>'))
    guide = "".join(f'<a class="more" href="{g["slug"]}.html">{e(g["title"])}</a>' for g in GUIDES if g["service"] == slug)
    if more:
        qa = "".join(f'<details{" open" if i == 0 else ""}><summary>{e(q)}</summary><p>{e(a)}</p></details>' for i, (q, a) in enumerate(more[1]))
        parts.append(("questions", "Questions", f'<h2>Questions about {e(name)}</h2><div class="faq1">{qa}</div><p class="links"><a class="more" href="solutions.html">Compare all nine platforms</a><a class="more" href="cloud-integration.html">Our cloud integration services</a>{guide}</p>'))
    elif guide:
        parts[-1] = (*parts[-1][:2], parts[-1][2] + f'<p class="links">{guide}</p>')
    if icon_name:
        top = band(name, [(section, section_name)], slug, lead, SEO[slug][2], picture=icon_name)
    else:
        top = band(name, [(section, section_name)], slug, lead, SEO[slug][2], scene="rings", side=f'<div class="centre">{logo(s)}</div>')
    title, words = b.CLOSE.get(slug, (f"Thinking about {name}?", "Tell us which systems you need to connect. We will tell you if it is a good fit."))
    extra = related(PLATFORMS, slug, "Platforms we work with", ("Compare all nine", "solutions.html")) if slug == "cloud-integration" else ""
    extra += related(items, slug, "Our other services" if icon_name else "Other iPaaS solutions", ("View all services", "services.html") if icon_name else ("Compare all nine", "solutions.html"))
    page(slug, top + sheet(parts) + (proof(s["proof"]) if s.get("proof") else "") + why_row() + extra
         + cardrow("Insights and project stories", first=" ".join([g["slug"] for g in GUIDES if g["service"] == slug] + [s.get("proof", "")])) + talk(title, words, slug), section)


for s in SERVICES:
    detail(s, ALL_SERVICES, "services", "Services", s["icon"])

# ---------- Case studies ----------
over = "".join(f'<li><a href="#{c["id"]}">{art(CASE_ART[c["id"]])}<div><p class="figure">{e(figure(c)[0])}</p><h2>{e(figure(c)[1])}</h2><p>{e(c["title"])}</p><span class="go">{c["tab"]}</span></div></a></li>' for c in CASES)
jump = "".join(f'<li><a href="#{c["id"]}">{c["tab"]}</a></li>' for c in CASES)
page("case-studies", '<div class="read-line" aria-hidden="true"></div>' + band("Our work", slug="case-studies", photo="consultant")
     + f'<section class="plain1 over"><div class="wrap"><ul class="tiles light">{over}</ul></div></section><nav class="jump" aria-label="Projects on this page"><div class="wrap"><ul>{jump}</ul><a href="#talk">Discuss your project</a></div></nav>'
     + '<div class="stories">' + "".join(b.story(c) for c in CASES) + "</div>" + b.quotes() + b.clients() + talk("Facing something similar?", "Ask us how we would approach it with the systems you have."))

# ---------- iPaaS ----------
eco = "".join(f'<li>{logo(p)}<h3><a href="{p["slug"]}.html">{e(p["name"])}</a></h3><p>{e(p["short"])}</p><span class="go">See {e(p["name"])}</span></li>' for p in PLATFORMS)
page("solutions", band("iPaaS solutions", slug="solutions", scene="rings", side=orbit([logo(p) for p in PLATFORMS]))
     + f'<section class="state"><div class="wrap"><h2>One platform for all your integrations</h2><p>{e(IPAAS)}</p></div></section><section class="eco"><div class="wrap"><h2>Platforms we work with</h2><ul>{eco}</ul></div></section>'
     + b.chooser() + f'<section class="plain1" id="compare"><div class="wrap"><h2>Compare the platforms</h2>{b.platform_table()}</div></section>' + b.results_strip("Three projects we built with MuleSoft")
     + talk("Choosing between platforms?", "Tell us which systems you need to connect and we will help you compare."))
for p in PLATFORMS:
    detail(p, PLATFORMS, "solutions", "iPaaS solutions")

# ---------- Partner / Industries / Careers ----------
partners = ""
for key, site in (("informatica", "informatica.com"), ("workato", "workato.com")):
    p = next(x for x in PLATFORMS if x["logo"] == key)
    can = "".join(f"<li>{e(a)}</li>" for a, _ in p["items"])
    partners += (f'<li>{logo(p)}<h3>{e(p["name"])}</h3><p>{e(p["short"])}</p><h4>What we can help you with</h4><ul class="points">{can}</ul>'
                 f'<p class="links"><a class="btn" href="{p["slug"]}.html">Our {e(p["name"])} services</a><a class="more" href="https://www.{site}/">Visit {site}</a></p></li>')
page("partner", band("Partnerships", slug="partner", scene="rings", side=orbit([logo(p) for p in PLATFORMS if p["logo"] in ("informatica", "workato")]), button=("Talk to us", "#talk"))
     + f'<section class="plain1"><div class="wrap"><h2>Our partnerships</h2><ul class="duo1">{partners}</ul></div></section>'
     + f'<section class="eco means1"><div class="wrap"><h2>What a partnership means for your project</h2><ul>{"".join(f"<li>{icon(i)}<h3>{e(a)}</h3><p>{e(t)}</p></li>" for i, a, t in b.MEANS)}</ul></div></section>'
     + b.clients() + talk("Interested in partnering with us?", "Tell us about your platform or practice, and the clients you work with."))

rows = ""
for n, i, d, x in INDUSTRIES:
    won = ""
    if i in b.STORY:
        a, t = b.by_id[b.STORY[i]]["results"][0]
        won = f'<p class="won"><strong>{a}</strong> {e(t)}. <a class="more" href="case-studies.html#{b.STORY[i]}">Read the case study</a></p>'
    rows += f'<li id="{b.anchor(n)}">{art(i)}<div><h2>{e(n)}</h2><p>{e(d)}</p>{won}</div><div class="needs1"><h3>Systems to connect</h3><ul>{"".join(f"<li>{e(y.strip()[0].upper() + y.strip()[1:])}</li>" for y in x.split(","))}</ul></div></li>'
page("industries", band("Industries", slug="industries", scene="city") + f'<section class="ind1"><div class="wrap"><ul>{rows}</ul></div></section>'
     + '<section class="proof1"><div class="wrap figures"><p class="figure"><span class="rise"><span style="--i:0">40%</span></span></p><div><h2>We work in retail too</h2><p>A retailer ran Shopify, Salesforce, Marketo and SAP with little connection between them. After integration, orders are processed 40% faster.</p><a class="btn btn-clear" href="case-studies.html#retail">Read the retail case study</a></div></div></section>'
     + b.clients() + talk("Is your industry not listed?", "The systems are often the same. Tell us what you run and we will tell you where we would start."))

areas = "".join(f'<li>{icon(i)}<h3>{e(a)}</h3><p>{e(t)}</p></li>' for i, (a, t) in zip(("code", "layers", "person", "chart"), SERVICES[3]["items"]))
page("career", band("Careers", slug="career", photo="why-team") + f'<section class="eco four"><div class="wrap"><h2>Areas we recruit for</h2><ul>{areas}</ul></div></section>'
     + f'<section class="compare"><div class="wrap"><h2>From your CV to your first day</h2>{flow_list(b.HIRING, "light")}</div></section>'
     + zigzag([(img("consultant", "A consultant working at his laptop", 1200, 745), '<h2>What to put in your email</h2><ul class="points"><li>Your CV, and a link to your work if you have one</li><li>The area that fits you best</li><li>Permanent, contract, or open to both</li><li>Where you are, and when you could start</li></ul>'
                f'<p>Send it to our HR team at <a href="{b.CV}">{SITE["hr_email"]}</a>.</p><p><a class="btn" href="{b.CV}">Email your CV</a></p>')]))

# ---------- Insights ----------
cards = "".join(f'<li><a href="{g["slug"]}.html">{art(g["icon"])}<div><p class="kind">Guide</p><h3>{e(g["title"])}</h3><p>{e(g["lead"])}</p><p class="read">{b.minutes(g)} minute read</p></div></a></li>' for g in GUIDES)
page("insights", band("Insights", slug="insights", scene="wave") + f'<section class="plain1"><div class="wrap"><h2>Start with your question</h2><ul class="guides1">{cards}</ul></div></section>' + b.self_check()
     + talk("Is your question not here?", "Ask us. We will reply by email, and it may become the next guide."), "insights")
for g in GUIDES:
    day = date.fromisoformat(UPDATED)
    parts, now = [("short", "In short", f'<p class="read">{b.minutes(g)} minute read. Updated {day.day} {day:%B %Y}.</p><div class="signs"><h2>In short</h2><ul>{"".join(f"<li>{e(x)}</li>" for x in g["short"])}</ul></div>')], None
    for x in g["blocks"]:
        if x[0] == "h":
            parts.append([f"part-{len(parts)}", x[1], ""])
        parts[-1][2] += b.block(*x)
    service = b.SERVICE_NAMES[g["service"]]
    parts[-1][2] += f'<p class="links"><a class="more" href="{g["service"]}.html">See {e(service)}</a></p>'
    page(g["slug"], '<div class="read-line" aria-hidden="true"></div>' + band(SEO[g["slug"]][2], [("insights", "Insights")], g["slug"], picture=g["icon"], button=("Ask us", "#talk")) + sheet(parts)
         + cardrow("More guides", g["slug"], cases=False) + talk("Do you want to talk it through?", "Tell us which systems are involved and what you have tried.", g["service"]), "insights")

# ---------- Contact ----------
wa = whatsapp()
direct = f'<dl class="direct"><div>{icon("mail")}<dt>Email</dt><dd><a href="mailto:{M}">{M}</a><br><a href="mailto:{SITE["hr_email"]}">{SITE["hr_email"]}</a> for careers</dd></div>'
if b.SHOW_PHONE:
    direct += f'<div>{icon("phone")}<dt>Phone</dt><dd>{b.phone(True)}</dd></div>'
if wa:
    n = SITE["whatsapp"]
    direct += f'<div>{icon("whatsapp")}<dt>WhatsApp</dt><dd>+{n[:2]} {n[2:7]} {n[7:]} {b.SAMPLE if SITE["whatsapp_sample"] else ""}<br><a href="{e(wa)}"{b.NEW}>Chat on WhatsApp</a></dd></div>'
maps = f'https://www.google.com/maps/search/?api=1&amp;query={SITE["hq"].replace(" ", "+").replace("#", "%23").replace(",", "%2C")}'
direct += f'<div>{icon("pin")}<dt>Headquarters, North America</dt><dd>{SITE["hq"]}<br><a href="{maps}">Open in Google Maps</a></dd></div></dl>'
page("contact-us", band("Contact us", slug="contact-us", photo="consultant") + talk("Reach us directly", "Or use the form, and we will reply by email.", after=direct)
     + """<section class="next next1"><div class="wrap"><div><h2>Helpful to include</h2><ul><li>The systems you use today</li><li>What goes wrong, or takes too long</li><li>Any date you are working towards</li></ul><p>No specification? That is fine. A few sentences are enough.</p></div>
<div><h2>What happens next</h2><ol><li><strong>We read your message</strong> and reply by email.</li><li><strong>We meet</strong> to talk through your goals, systems and constraints.</li><li><strong>You receive a plan</strong> with our recommended approach, scope and next steps.</li></ol></div></div></section>""" + presence())

# ---------- the assistant, with links that stay in this version ----------
js = (b.ROOT / "docs/assets/js/assistant.js").read_text(encoding="utf-8")
new = js.replace("new URL(slug + '/' +", "new URL('v2_' + slug + '/' +").replace(r"/\/contact-us\/$/", r"/\/v2_contact-us\/$/")
# on the homepage the chat waits until the opening has been seen, because it would cover it
assert new.count("}, 1500);") == 1
new = new.replace("}, 1500);", "}, document.querySelector('.xhero.is-live') && !calm.matches ? 17600 : 1500);")
assert new.count("v2_") == 2, "assistant.js has changed: check the two replacements above"
(b.ROOT / "docs/assets/js/v2-assistant.js").write_text("// Made by src/build_v2.py from assistant.js. Change that file instead.\n" + new, encoding="utf-8")
print(f"Built {len(made)} version 2 pages: {made[0]}, {made[1]} ... in {b.OUT}")
