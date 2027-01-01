#!/usr/bin/env python3
"""Builds the website from content.py. Standard library only.

  python3 src/build.py          preview for GitHub Pages, in docs/ (hidden from search engines)
  python3 src/build.py --live   version for acclence.com, in live/ (search engines welcome)
"""
import json
import re
import shutil
import sys
from urllib.parse import quote
from datetime import date
from html import escape as e
from pathlib import Path
from content import (AUTOMATION, BANDS, CASES, CHOOSER, CLIENTS, COMPARE, FAQ, HEADS, INDUSTRIES, IPAAS, LEADERSHIP, MENU_NOTES, SCENES, SCENE_TITLES, ORDER, ORDER_SYSTEMS, PLATFORMS, PLATFORM_COMPARE, PLATFORM_MORE, PRINCIPLES, PROCESS, QUOTES, SEO, SERVICES, SITE, SLIDES, SLIDE_SECONDS, STATS)

from diagrams import ARCHITECTURE, VISUALS
from originals import ORIGINALS
from assistant import knowledge
from insights import CHECKLIST, FRESHNESS, GAP, GAP_BASE, GUIDES, SELF_CHECK, UPDATED

ROOT = Path(__file__).resolve().parent.parent
LIVE = "--live" in sys.argv
OUT = ROOT / ("live" if LIVE else "docs")
if LIVE:
    shutil.rmtree(OUT, ignore_errors=True)
    shutil.copytree(ROOT / "docs" / "assets", OUT / "assets")
else:  # remove pages from earlier builds; assets stay
    for old in [*OUT.glob("*.html"), *OUT.glob("*/index.html")]:
        old.unlink()
        if old.parent != OUT:
            old.parent.rmdir()
IMG = "assets/img/"

ICONS = {
    "chart": '<path d="M4 20V4M4 20h16M8.5 16v-4M13 16V8M17.5 16v-6"/>',
    "cloud": '<path d="M7 15.5a4 4 0 0 1 .4-8A5.5 5.5 0 0 1 18 9a3.3 3.3 0 0 1-.3 6.5M12 12v8M9 17l3 3 3-3"/>',
    "layers": '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12.5l9 5 9-5M3 17l9 5 9-5"/>',
    "people": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    "flow": '<rect x="3" y="3" width="6" height="6"/><rect x="15" y="15" width="6" height="6"/><path d="M9 6h5a4 4 0 0 1 4 4v5M15 12l3 3 3-3"/>',
    "shield": '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 7.9 7.5 9.5 4.4-1.6 7.5-4.9 7.5-9.5V6L12 3ZM8.5 12l2.5 2.5 4.5-5"/>',
    "up": '<path d="M12 20V5M5.500 11.500 12 5l6.500 6.500"/>',
    "person": '<circle cx="12" cy="8.5" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>',
    "phone": '<path d="M6.500 3.500h3l1.500 4.500-2 1.500a12 12 0 0 0 5.500 5.500l1.500-2 4.500 1.500v3a2 2 0 0 1-2 2A15.500 15.500 0 0 1 4.500 5.500a2 2 0 0 1 2-2Z"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    "pin": '<path d="M12 21.5s7-6.2 7-11.5a7 7 0 1 0-14 0c0 5.300 7 11.500 7 11.500Z"/><circle cx="12" cy="10" r="2.500"/>',
    "mail": '<rect x="3" y="5" width="18" height="14"/><path d="m3 6.500 9 7 9-7"/>',
    "factory": '<path d="M3 21V10l6 4v-4l6 4V4h6v17H3ZM8 17.500h1M12 17.500h1M16 17.500h1"/>',
    "cup": '<path d="M5 8h12v6a6 6 0 0 1-12 0V8ZM17 9.500h1.500a2.500 2.500 0 0 1 0 5H17M9 2.500v2.500M13 2.500v2.500"/>',
    "bell": '<path d="M3 18h18M4.500 18a7.500 7.500 0 0 1 15 0M12 10.500V7M9.500 7h5"/>',
    "truck": '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="6.500" cy="18" r="2" class="f"/><circle cx="17.500" cy="18" r="2" class="f"/>',
    "bolt": '<path d="M13 2.500 4.500 13.500H11l-1 8 8.500-11H12l1-8Z"/>',
    "heart": '<path d="M12 20.500S3.500 15.500 3.500 9.300A4.600 4.600 0 0 1 12 6.900a4.600 4.600 0 0 1 8.500 2.400c0 6.200-8.500 11.200-8.500 11.200Z"/>',
    "code": '<path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.500 4.500l-3 15"/>',
    "play": '<rect x="3" y="4" width="18" height="16"/><path d="m10 8.500 5 3.500-5 3.500v-7Z"/>',
    "menu": '<path d="M3 6h18M3 12h18M3 18h18"/>',
    "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5.500 5 12.500 0 18M12 3c-5 5.500-5 12.500 0 18"/>',
    "moon": '<path d="M20 14.5A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500Z"/>',
    "sun": '<circle cx="12" cy="12" r="4.200"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M19.100 4.900l-1.800 1.800M6.700 17.300l-1.800 1.800"/>',
    "caret": '<path d="m6 9 6 6 6-6"/>',
    "twitter": '<path class="s" d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"/>',
    "whatsapp": '<path class="s" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>',
    "linkedin": '<path class="s" d="M4 9h3.500v11H4zM5.750 3.500a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM10 9h3.300v1.600c.6-1 1.800-1.900 3.500-1.900 3 0 4.200 1.900 4.200 5V20h-3.500v-5.700c0-1.600-.5-2.600-1.800-2.600-1.500 0-2.200 1-2.200 2.700V20H10z"/>',
    "facebook": '<path class="s" d="M13.500 21v-7.500H16l.5-3.200h-3V8.400c0-1 .4-1.700 1.800-1.700h1.400V3.900c-.5-.1-1.400-.2-2.300-.2-2.500 0-4 1.500-4 4.200v2.400H7.700v3.200h2.700V21z"/>',
}


# Samples show in the preview with a label. The live version leaves them out.
QUOTES = [q for q in QUOTES if not (LIVE and q["sample"])]
SHOW_TEAM = not (LIVE and LEADERSHIP["sample"])
SHOW_PHONE = bool(SITE["phone"]) and not (LIVE and SITE["phone_sample"])
SAMPLE = '<span class="sample">Sample</span>'


def icon(n):
    return f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg>'


def img(name, alt, w, h, cls="", lazy=True):
    c = f' class="{cls}"' if cls else ""
    return f'<img{c} src="{IMG}{name}.webp" alt="{e(alt)}" width="{w}" height="{h}"{" loading=lazy" if lazy else ""}>'


def size(name):
    """Width and height of a WebP file, so the page does not move while it loads."""
    b = (ROOT / "docs" / IMG / f"{name}.webp").read_bytes()
    kind = b[12:16]
    if kind == b"VP8X":
        w, h = int.from_bytes(b[24:27], "little") + 1, int.from_bytes(b[27:30], "little") + 1
    elif kind == b"VP8L":
        n = int.from_bytes(b[21:25], "little")
        w, h = (n & 0x3FFF) + 1, (n >> 14 & 0x3FFF) + 1
    else:
        w, h = int.from_bytes(b[26:28], "little") & 0x3FFF, int.from_bytes(b[28:30], "little") & 0x3FFF
    return f'width="{w}" height="{h}"'


def logo_or_name(p):
    if p["logo"]:
        return f'<span class="plogo"><img src="{IMG}p-{p["logo"]}.webp" alt="" {size("p-" + p["logo"])} loading="lazy"></span>'
    return f'<h3 class="plogo plogo-text">{e(p["name"])}</h3>'


# Runs before the page is painted, so a dark page never flashes white
THEME = """(function(d){d.classList.add("has-js");try{if(localStorage.getItem("theme")==="dark")d.dataset.theme="dark"}catch(e){}})(document.documentElement)"""

ABOUT = [dict(slug="about-us", name="About us"), dict(slug="partner", name="Partnerships"), dict(slug="career", name="Careers")]
NAV = [("index", "Home", None), ("about-us", "About", ABOUT), ("services", "Services", SERVICES),
       ("solutions", "iPaaS solutions", PLATFORMS), ("case-studies", "Our work", None),
       ("industries", "Industries", None), ("insights", "Insights", None), ("contact-us", "Contact", None)]


def nav(cur, section):
    out = []
    for slug, label, subs in NAV:
        on = ' class="on"' if slug in (cur, section) or cur in [s["slug"] for s in subs or []] else ""
        here = ' aria-current="page"' if slug == cur else ""
        if not subs:
            out.append(f'<li><a href="{slug}.html"{on}{here}>{label}</a></li>')
            continue
        items = "".join(f'<li><a href="{s["slug"]}.html"{" aria-current=page" if s["slug"] == cur else ""}>{e(s["name"])}<small>{e(MENU_NOTES.get(s["slug"]) or s["problem"])}</small></a></li>' for s in subs)
        out.append(f'<li class="has-sub"><a href="{slug}.html"{on}{here}>{label}</a>'
                   f'<button type="button" class="sub-btn" aria-expanded="false" aria-label="Show {label} menu">{icon("caret")}</button>'
                   f'<ul class="sub{" wide" if len(subs) > 5 else ""}">{items}</ul></li>')
    return "".join(out)


NEW = ' target="_blank" rel="noopener"'


def whatsapp(slug=""):
    """Link that opens a WhatsApp chat with a first message, or "" when there is no number to show."""
    if not SITE["whatsapp"] or (LIVE and SITE["whatsapp_sample"]):
        return ""
    name = next((x["name"] for x in SERVICES + PLATFORMS if x["slug"] == slug), "")
    text = SITE["whatsapp_topic"].format(topic=name) if name else SITE["whatsapp_text"]
    return f'https://wa.me/{SITE["whatsapp"]}?text={quote(text)}'


def social():
    links = [("facebook", "Acclence on Facebook"), ("twitter", "Acclence on X (Twitter)"),
             ("whatsapp", "Message Acclence on WhatsApp"), ("linkedin", "Acclence on LinkedIn")]
    links = [(k, label, whatsapp() if k == "whatsapp" else "" if LIVE and SITE[k] == "#" else SITE[k]) for k, label in links]
    return "".join(f'<a href="{e(to)}"{NEW if k == "whatsapp" else ""} aria-label="{label}">{icon(k)}</a>' for k, label, to in links if to)


def address(slug):
    return SITE["url"] + ("" if slug == "index" else slug + "/")


def clean_links(html, slug):
    """Templates link to name.html. Each page is published as name/index.html, so its address is /name/."""
    up = "./" if slug == "index" else "../"
    html = re.sub(r'href="index\.html([#?][^"]*)?"', lambda m: f'href="{up}{m[1] or ""}"', html)
    html = re.sub(r'href="([a-z-]+)\.html([#?][^"]*)?"', lambda m: f'href="{up}{m[1]}/{m[2] or ""}"', html)
    return re.sub(r'(href|src|srcset)="assets/', lambda m: f'{m[1]}="{up}assets/', html)


def structured_data(slug, title, desc, section):
    """Facts for search engines, in schema.org format. Everything here is also visible on the site."""
    org = SITE["url"] + "#organization"
    places = [("130 N Preston Road, Suite #224", "Prosper", "TX", "75078", "US"),
              ("37 Trevor Toms Dr", "Acacia Gardens", "NSW", "2763", "AU"), (None, "Bangalore", None, None, "IN")]
    addresses = [{k: v for k, v in {"@type": "PostalAddress", "streetAddress": a, "addressLocality": c, "addressRegion": r,
                                    "postalCode": z, "addressCountry": n}.items() if v} for a, c, r, z, n in places]
    graph = [{"@type": "WebPage", "@id": address(slug), "url": address(slug), "name": title, "description": desc,
              "isPartOf": {"@id": SITE["url"] + "#website"}, "about": {"@id": org}}]
    if slug in ("index", "about-us", "contact-us"):
        graph.append({"@type": "Organization", "@id": org, "name": SITE["name"], "url": SITE["url"], "email": SITE["email"],
                      "logo": SITE["url"] + IMG + "favicon-192.png", "image": SITE["url"] + IMG + "share.jpg",
                      "description": SEO["index"][1], "address": addresses, "sameAs": [SITE["linkedin"], SITE["facebook"]],
                      **({"telephone": SITE["phone"]} if SITE["phone"] and not SITE["phone_sample"] else {}),
                      "knowsAbout": [s["name"] for s in SERVICES] + [p["name"] for p in PLATFORMS]})
    if slug == "index":
        graph.append({"@type": "WebSite", "@id": SITE["url"] + "#website", "url": SITE["url"], "name": SITE["name"], "publisher": {"@id": org}})
        graph.append({"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]})
    else:
        trail = [("Home", "index")]
        if section and section != slug:
            trail.append(({"services": "Services", "solutions": "iPaaS solutions", "insights": "Insights"}[section], section))
        trail.append((SEO[slug][0].split(" | ")[0] if len(SEO[slug]) < 3 else SEO[slug][2], slug))
        graph.append({"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i, "name": n, "item": address(x)} for i, (n, x) in enumerate(trail, 1)]})
    if section in ("services", "solutions") and section != slug:
        graph.append({"@type": "Service", "name": SEO[slug][2], "description": desc, "url": address(slug),
                      "provider": {"@type": "Organization", "@id": org, "name": SITE["name"], "url": SITE["url"]}})
    if section == "insights" and slug != section:
        graph.append({"@type": "Article", "headline": next(g["title"] for g in GUIDES if g["slug"] == slug), "description": desc, "url": address(slug), "datePublished": UPDATED, "dateModified": UPDATED,
                      "image": SITE["url"] + IMG + "share.jpg", "author": {"@type": "Organization", "@id": org, "name": SITE["name"], "url": SITE["url"]}, "publisher": {"@id": org}})
    return '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False).replace("<", "\\u003c") + "</script>\n"


def page(slug, title, desc, body, section=None):
    m = SITE["email"]
    title, desc = SEO[slug][:2]
    url = address(slug)
    share = SITE["url"] + IMG + "share.jpg"
    robots = (f'<link rel="canonical" href="{url}">\n<meta name="robots" content="max-image-preview:large">\n' if LIVE
              else '<meta name="robots" content="noindex">\n')
    # The contact page already lists every office, so it skips this bar
    offices = "" if slug == "contact-us" else f"""<section class="offices" aria-label="Offices"><div class="wrap">
<div>{icon("pin")}<h2>Headquarters</h2><p>{SITE["hq"]}</p></div>
<div>{icon("pin")}<h2>Offshore development</h2><p>{SITE["offshore"]}</p></div>
<a class="btn btn-line" href="mailto:{m}">{icon("mail")}{m}</a>
</div></section>
"""
    first = ""
    if slug == "index":  # fetch the main photo early
        first = (f'<link rel="preload" as="image" href="{IMG}hero-m.webp" media="(max-width:760px)">\n'
                 f'<link rel="preload" as="image" href="{IMG}hero.webp" media="(min-width:761px)">\n')
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
{robots}<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Acclence">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{share}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Acclence. Your systems, working as one business.">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#263045">
<script>{THEME}</script>
<link rel="icon" type="image/png" sizes="48x48" href="{IMG}favicon-48.png">
<link rel="apple-touch-icon" href="{IMG}favicon-192.png">
<link rel="preload" href="assets/fonts/poppins-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
{first}<link rel="stylesheet" href="assets/css/style.css">
{structured_data(slug, title, desc, section)}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="topbar" role="region" aria-label="Contact details"><div class="wrap">
<a href="mailto:{m}">{icon("mail")}{m}</a>
{f"""<span class="top-tel">{icon("phone")}{phone()}</span>""" if SHOW_PHONE else ""}<span class="top-hq">{icon("pin")}Headquarters: {SITE["hq_short"]}</span>
<span class="social">{social()}</span>
<a class="quote" href="contact-us.html">Get a quote</a>
</div></div>
<header class="site-head"><div class="wrap">
<a class="brand" href="index.html">{img("logo", "Acclence home", 433, 136, "on-light", lazy=False)}{img("logo-dark", "Acclence home", 433, 136, "on-dark")}</a>
<button type="button" class="theme" aria-pressed="false" aria-label="Dark version" title="Switch to dark version"><span class="to-dark">{icon("moon")}</span><span class="to-light">{icon("sun")}</span></button>
<button type="button" class="menu-btn" aria-expanded="false" aria-controls="nav">{icon("menu")}<span>Menu</span></button>
<nav id="nav" aria-label="Main"><ul>{nav(slug, section)}</ul><div class="nav-foot"><a class="btn" href="contact-us.html">Get a quote</a><a href="mailto:{m}">{m}</a>{phone() if SHOW_PHONE else ""}</div></nav>
</div></header>
<main id="main">
{body}
</main>
{offices}<footer><div class="wrap foot">
<div class="foot-about"><div><h2>About our company</h2>
<p>Acclence helps clients connect their data and applications. We know where application integration ends and data integration begins, and how to join the two.</p>
<p class="social">{social()}</p></div>
<div><h2>Talk to our support</h2><p><a class="big-mail" href="mailto:{m}">{m}</a></p>{f"<p>{phone(True)}</p>" if SHOW_PHONE else ""}<p>For careers, write to <a href="mailto:{SITE["hr_email"]}">{SITE["hr_email"]}</a></p></div></div>
<div><h2>Quick links</h2><ul>
<li><a href="index.html">Home</a></li><li><a href="about-us.html">About us</a></li><li><a href="services.html">Services</a></li><li><a href="solutions.html">iPaaS solutions</a></li><li><a href="case-studies.html">Our work</a></li><li><a href="partner.html">Partner</a></li><li><a href="industries.html">Industries</a></li><li><a href="insights.html">Insights</a></li><li><a href="career.html">Careers</a></li><li><a href="contact-us.html">Contact us</a></li></ul></div>
<div><h2>Services</h2><ul>{"".join(f'<li><a href="{s["slug"]}.html">{e(s["name"])}</a></li>' for s in SERVICES)}</ul></div>
<div><h2>iPaaS solutions</h2><ul>{"".join(f'<li><a href="{s["slug"]}.html">{e(s["name"])}</a></li>' for s in PLATFORMS)}</ul></div>
</div><div class="legal"><div class="wrap">Copyright © <span data-year>2026</span> Acclence</div></div></footer>
{f"""<aside aria-label="WhatsApp"><a class="wa-open" href="{e(whatsapp(slug))}"{NEW}>{icon("whatsapp")}<span class="sr">Chat with us on WhatsApp</span></a></aside>""" if whatsapp() else ""}
<a class="to-top" href="#top" hidden>{icon("up")}<span class="sr">Back to top</span></a>
<script src="assets/js/main.js" defer></script>
<script src="assets/js/assistant.js" defer></script>
</body>
</html>
"""
    folder = OUT if slug == "index" else OUT / slug
    folder.mkdir(exist_ok=True)
    (folder / "index.html").write_text(clean_links(html, slug), encoding="utf-8")
    pages.append(slug)


def band(name, trail=(), h1=None, photo=None, slug=None, lead=""):
    """Top of an inner page: where you are, what the page offers, and the next step."""
    text, button, to = lead, "Discuss your project", f"contact-us.html?topic={slug}"
    if slug in HEADS:
        h1, text, button, to = HEADS[slug]
        if to == "mail-cv":
            to = CV
    cls = f"band {photo}" if photo else "band"
    crumbs = '<li><a href="index.html">Home</a></li>' + "".join(f'<li><a href="{s}.html">{e(n)}</a></li>' for s, n in trail)
    action = f'<p class="actions"><a class="btn" href="{to}">{e(button)}</a></p>' if button else ""
    return (f'<div class="{cls}"><div class="wrap"><nav aria-label="Breadcrumb"><ol>{crumbs}<li aria-current="page">{e(name)}</li></ol></nav>'
            f'<h1>{e(h1 or name)}</h1><p class="band-text">{e(text)}</p>{action}</div></div>')


def order_demo():
    """One order in four systems, typed by hand or connected. main.js switches between the two."""
    def cell(label, pair, right):
        if pair:
            was, now = pair
            v = f'<span class="was{" none" if was == "Not entered" else ""}">{e(was)}{"" if was == "Not entered" else "<i>, wrong</i>"}</span> <span class="now">{e(now)}</span>'
        else:
            v = e(right)
        return f"<div><dt>{label}</dt><dd>{v}</dd></div>"
    rows = "".join(f'<li style="--i:{i}"><h3>{n}</h3><p><span class="was">{e(how)}</span> <span class="now">Updated from the store</span></p><dl>'
                   + cell("Customer", a, ORDER["customer"]) + cell("Ship to", b, ORDER["ship"]) + cell("Quantity", c, ORDER["quantity"]) + "</dl></li>"
                   for i, (n, a, b, c, how) in enumerate(ORDER_SYSTEMS))
    return f"""<section class="demo"><div class="wrap"><div class="demo-head"><div><h2>One order, four systems. See what integration changes.</h2>
<p class="demo-say" role="status"><span class="was">Three people typed this order in again. Three details are now wrong, and finance has not received it.</span> <span class="now">The order is entered once. Four systems receive it, and they all agree.</span></p></div>
<button type="button" class="btn demo-btn" hidden>Connect the systems</button></div>
<div class="demo-map"><div class="order-card"><h3>Online store</h3><p>A customer places an order</p><dl><div><dt>Customer</dt><dd>{e(ORDER["customer"])}</dd></div><div><dt>Ship to</dt><dd>{e(ORDER["ship"])}</dd></div><div><dt>Quantity</dt><dd>{e(ORDER["quantity"])}</dd></div></dl></div>
<ul class="systems">{rows}</ul></div><p class="demo-note">An invented order, to show the idea. <a class="more" href="case-studies.html">See real projects</a></p></div></section>"""


def platform_table():
    rows = ""
    for p in PLATFORMS:
        when, what, how = PLATFORM_COMPARE[p["slug"]]
        logo = f'<img src="{IMG}p-{p["logo"]}.webp" alt="" {size("p-" + p["logo"])} loading="lazy">' if p["logo"] else ""
        needs = " ".join(str(i) for i, (_, slugs) in enumerate(CHOOSER) if p["slug"] in slugs)
        rows += (f'<tr data-needs="{needs}" data-name="{e(p["name"])}" data-page="{p["slug"]}"><th scope="row"><a href="{p["slug"]}.html">{f"""<span class="plogo">{logo}</span>""" if logo else ""}<span>{e(p["name"])}</span></a></th>'
                 f'<td data-label="Choose it when">{e(when)}</td><td data-label="What it connects">{e(what)}</td><td data-label="How you build">{e(how)}</td></tr>')
    return ('<table class="versus"><thead><tr><th scope="col">Platform</th><th scope="col">Choose it when</th><th scope="col">What it connects</th><th scope="col">How you build</th></tr></thead>'
            f'<tbody>{rows}</tbody></table>')


def platform_row():
    out = "".join(f'<li><a href="{p["slug"]}.html">' + (f'<span class="plogo"><img src="{IMG}p-{p["logo"]}.webp" alt="{e(p["name"])}" {size("p-" + p["logo"])} loading="lazy"></span>' if p["logo"] and p["logo"] != "ibm-cast-iron" else e(p["name"])) + "</a></li>" for p in PLATFORMS)
    return (f'<section class="plat-row"><div class="wrap"><div><h2>Platforms we work with</h2><p><a class="more" href="solutions.html">Compare all nine</a></p></div><ul>{out}</ul></div></section>')


def overview():
    cols = "".join(f'<li><a href="#{c["id"]}"><p class="figure">{e(c["results"][0][0])}</p><h2>{e(c["results"][0][1][0].upper() + c["results"][0][1][1:])}</h2>'
                   f'<p>{e(c["title"])}</p><span class="more">{c["tab"]}</span></a></li>' for c in CASES)
    jump = "".join(f'<li><a href="#{c["id"]}">{c["tab"]}</a></li>' for c in CASES)
    return f'<div class="wrap overview"><ul>{cols}</ul></div><nav class="jump" aria-label="Projects on this page"><div class="wrap"><ul>{jump}</ul><a href="contact-us.html">Discuss your project</a></div></nav>'


def phone(tag=False):
    """The phone number. A sample number is not a link, so nobody calls it."""
    n = e(SITE["phone"])
    if SITE["phone_sample"]:
        return f'<span class="tel">{n}</span>{" " + SAMPLE if tag else ""}'
    return f'<a class="tel" href="tel:{re.sub(r"[^+0-9]", "", SITE["phone"])}">{n}</a>'


def quotes():
    if not QUOTES:
        return ""
    out = ""
    for q in QUOTES:
        face = f'<img src="{IMG}{q["photo"]}" alt="" width="56" height="56" loading="lazy">' if q["photo"] else f'<span class="face">{icon("person")}</span>'
        out += (f'<li><figure><blockquote><p>{e(q["text"])}</p></blockquote><figcaption>{face}<span><strong>{e(q["name"])}</strong>{e(q["role"])}</span>'
                f'{SAMPLE if q["sample"] else ""}</figcaption></figure></li>')
    return f'<section class="quotes"><div class="wrap"><h2>What clients say</h2><ul class="n{len(QUOTES)}">{out}</ul></div></section>'


def leadership():
    if not SHOW_TEAM:
        return ""
    t = LEADERSHIP
    people = "".join(f"<li><h3>{e(n)}</h3><p>{e(r)}</p><p>{e(x)}</p></li>" for n, r, x in t["people"])
    return (f'<section class="places team"><div class="wrap"><h2>Meet the leadership team</h2><div class="team-photo">'
            f'<img src="{IMG}{t["photo"]}" alt="{e(t["alt"])}" width="1600" height="700" loading="lazy">{SAMPLE if t["sample"] else ""}</div><ul>{people}</ul></div></section>')


def clients():
    logos = "".join(f'<li><img src="{IMG}c-{k}.webp" alt="{e(n)}" {size("c-" + k)} class="c-{k}"></li>' for k, n in CLIENTS)
    return f'<section class="clients"><div class="wrap"><h2>Our clients</h2><button type="button" class="pause" hidden>Pause</button></div><div class="wrap rail"><div class="track"><ul>{logos}</ul></div></div></section>'


def service_line(items):
    cols = "".join(f'<li style="--i:{i}"><span class="node">{icon(s["icon"])}</span><h3>{e(s["name"])}</h3><p><strong>{e(s["problem"])}</strong> {e(s["short"])}</p>'
                   f'<a class="more" href="{s["slug"]}.html">Explore {e(s["name"] if s["name"] != "Automation" else "automation with Workato")}</a></li>' for i, s in enumerate(items))
    return f'<ul class="line n{len(items)}">{cols}</ul>'


def rise(text):
    """Text that slides up from behind an edge. The real text is always in the page."""
    return " ".join(f'<span class="rise"><span style="--i:{i}">{e(w)}</span></span>' for i, w in enumerate(text.split()))


def flow_list(steps, cls=""):
    li = "".join(f'<li style="--i:{i}"><strong>{e(a)}</strong><span>{e(b)}</span></li>' for i, (a, b) in enumerate(steps))
    return f'<ol class="flow {cls}" style="--n:{len(steps)}">{li}</ol>'


def results(c):
    return "<dl>" + "".join(f"<div><dd>{rise(a)}</dd><dt>{e(b)}</dt></div>" for a, b in c["results"]) + "</dl>"


def cases(title="Results from three projects"):
    tabs = "".join(f'<button type="button" role="tab" id="t-{c["id"]}" aria-controls="p-{c["id"]}" aria-selected="{"true" if i == 0 else "false"}"{"" if i == 0 else " tabindex=-1"}>{c["tab"]}</button>' for i, c in enumerate(CASES))
    panels = ""
    for c in CASES:
        panels += (f'<div class="case" role="tabpanel" id="p-{c["id"]}" aria-labelledby="t-{c["id"]}" tabindex="0">'
                   f'<div class="case-top"><div><h3>{e(c["title"])}</h3><p>{e(c["problem"])}</p></div>{results(c)}</div>'
                   f'{flow_list(c["flow"])}<p class="case-link"><a href="case-studies.html#{c["id"]}">Read the {c["tab"].lower()} case study</a></p></div>')
    return (f'<section class="cases" id="projects"><div class="wrap"><div class="cases-head"><h2>{title}</h2>'
            f'<div class="tabs" role="tablist" aria-label="Project">{tabs}</div></div>{panels}</div></section>')


def hero():
    out = dots = ""
    for i, x in enumerate(SLIDES):
        tag, first = ("h1", ' fetchpriority="high"') if i == 0 else ("h2", ' loading="lazy"')
        (a, to), (b, to2) = x["buttons"]
        out += (f'<div class="hero-slide {x["side"]}{" on" if i == 0 else ""}" role="group" aria-roledescription="slide" aria-label="{i + 1} of {len(SLIDES)}">'
                f'<picture><source media="(max-width:760px)" srcset="{IMG}{x["photo"]}-m.webp"><img src="{IMG}{x["photo"]}.webp" alt="" width="1920" height="850"{first}></picture>'
                f'<div class="wrap"><div class="hero-text"><{tag} class="big">{rise(x["title"])}</{tag}><p>{e(x["text"])}</p>'
                f'<p class="actions"><a class="btn" href="{to}">{e(a)}</a><a class="btn btn-ghost" href="{to2}">{e(b)}</a></p></div></div></div>')
        dots += f'<button type="button" class="dot" aria-label="Show slide {i + 1}"{" aria-current=true" if i == 0 else ""}><span></span></button>'
    return (f'<section class="hero" aria-roledescription="carousel" aria-label="Introduction" data-seconds="{SLIDE_SECONDS}" style="--seconds:{SLIDE_SECONDS}s"><div class="slides">{out}</div>'
            f'<div class="slide-nav"><div class="wrap"><div>{dots}<button type="button" class="slide-pause">Pause</button></div></div></div></section>')


def results_strip(title="What this looks like in practice"):
    cols = "".join(f'<li><p class="figure">{rise(c["results"][0][0])}</p><p><strong>{e(c["results"][0][1][0].upper() + c["results"][0][1][1:])}</strong>{e(c["title"])}</p>'
                   f'<a href="case-studies.html#{c["id"]}">{c["tab"]} case study</a></li>' for c in CASES)
    return f'<section class="cases proofs"><div class="wrap"><h2>{e(title)}</h2><ul>{cols}</ul></div></section>'


def original(key, titles=True):
    """The client's own diagrams, unchanged. A tap opens the full size."""
    out = ""
    for file, w, h, title, alt in ORIGINALS.get(key, []):
        src, extra, dims = f"{IMG}original/{file}", "", f' width="{w}" height="{h}"'
        if not (ROOT / "docs" / src).exists():
            src, extra, dims = f"https://acclence.com/images/{file}", " onerror=\"this.closest('figure').remove()\"", ' width="720" height="400"'
            MISSING.append(file)
        limit = f' style="max-width:{round(w * 1.25)}px"' if w and not file.endswith(".svg") else ""
        out += (f'<figure class="original"><figcaption>{e(title)}</figcaption><a class="zoom" href="{src}" target="_blank" rel="noopener"{limit}><img src="{src}" alt="{e(alt)}"{dims} loading="lazy"{extra}><span>Enlarge the diagram</span></a></figure>')
    return f'<div class="originals{" pair" if key == "cloud-integration" else ""}">{out}</div>' if out else ""


def explained(content, label):
    return f'<details class="explained"><summary>{e(label)}</summary>{content}</details>'


def scenes(c):
    """The project diagram with buttons that light up one part at a time."""
    data = [dict(label=a, text=t or c["steps"][i], on=on.split()) for i, (a, t, on) in enumerate(SCENES[c["id"]])]
    numbered = c["id"] == "logistics"
    buttons = "".join(f'<button type="button" aria-pressed="false"{f""" aria-label="Step {e(x["label"])}" """ if numbered else ""}>{e(x["label"])}</button>' for x in data)
    play = '<button type="button" class="scene-play">Play</button>' if numbered else ""
    bar = (f'<div class="scenes js-only{" steps-bar" if numbered else ""}" data-scenes="{e(json.dumps(data, ensure_ascii=False))}"><p class="scene-title">{SCENE_TITLES[c["id"]]}</p>'
           f'<div class="scene-buttons">{play}{buttons}</div><p class="scene-text" role="status">{"Press Play, or choose a step." if numbered else "Choose one to see its path through the systems."}</p></div>')
    return ARCHITECTURE[c["id"]].replace("</figcaption>", "</figcaption>" + bar, 1)


def story(c):
    if c.get("steps"):
        how = f'<ol class="steps">{"".join(f"<li>{e(x)}</li>" for x in c["steps"])}</ol>'
    else:
        how = '<div class="layers">' + "".join(
            f'<div><h4>{e(t)}</h4><p>{e(d)}</p>' + (f'<ul>{"".join(f"<li><strong>{e(a)}</strong> {e(b)}</li>" for a, b in parts)}</ul>' if parts else "") + "</div>"
            for t, d, parts in c["layers"]) + "</div>"
    return (f'<article class="story" id="{c["id"]}"><div class="wrap"><div class="case-top"><div><h2>{e(c["title"])}</h2></div>{results(c)}</div>'
            f'<dl class="facts"><div><dt>Industry</dt><dd>{c["tab"]}</dd></div><div><dt>Systems connected</dt><dd>{e(c["systems"])}</dd></div><div><dt>Approach</dt><dd>{e(c["approach"])}</dd></div></dl>'
            f'<div class="two"><div><h3>The challenge</h3>{"".join(f"<p>{e(x)}</p>" for x in c["challenge"])}</div><div><h3>The solution</h3><p>{e(c["build"])}</p></div></div>'
            f'<h3 class="how">Architecture diagram</h3>{original(c["id"])}{explained(scenes(c), "Follow it step by step")}<h3 class="how">{"Step by step" if c.get("steps") else "What each layer does"}</h3>{how}'
            f'<div class="outcomes"><h3>The results</h3><ul>{"".join(f"<li>{e(x)}</li>" for x in c["outcomes"])}</ul></div></div></article>')


def proof(cid):
    c = next(x for x in CASES if x["id"] == cid)
    a, b = c["results"][0]
    return (f'<div class="proof"><p class="figure">{e(a)}</p><div><h2>{e(b[0].upper() + b[1:])}</h2><p>{e(c["title"])}, for a {"logistics company" if cid == "logistics" else "retailer" if cid == "retail" else "manufacturer"}.</p>'
            f'<a class="more" href="case-studies.html#{cid}">Read the case study</a></div></div>')


def why():
    li = "".join(f'<li>{icon(i)}<div><h3>{e(a)}</h3><p>{e(b)}</p></div></li>' for i, a, b in PRINCIPLES)
    return f"""<section class="why"><div class="why-photo">{img("why-team", "Colleagues working together around a table", 1040, 720)}</div>
<div class="why-panel"><h2>How we protect the systems you depend on</h2><ul>{li}</ul></div></section>"""


def widget(name):
    if name == "reconcile":
        rows = "".join(f'<li><label><input type="checkbox" value="{n}"><span><strong>{e(a)}</strong> {e(t)}</span></label><span class="gap-n">{n} orders</span></li>' for a, n, t in GAP)
        total = GAP_BASE + sum(n for _, n, _ in GAP)
        return (f'<div class="tool gap" data-base="{GAP_BASE}"><div class="bars js-only"><p><span>Sales</span><b class="bar sales" style="--v:1"></b><strong class="sales-n">{total:,}</strong></p>'
                f'<p><span>Finance</span><b class="bar" style="--v:{GAP_BASE / total:.4f}"></b><strong>{GAP_BASE:,}</strong></p></div><ul>{rows}</ul><p class="tool-say js-only" role="status">The reports differ by {total - GAP_BASE} orders. Tick a cause to remove it.</p>'
                '<p class="tool-note">Invented figures, to show the idea.</p></div>')
    if name == "freshness":
        rows = "".join(f'<li{" class=on" if i == 0 else ""}><h3>{e(a)}: {e(b[0].lower() + b[1:])}</h3><p>{e(t)}</p></li>' for i, (a, b, t) in enumerate(FRESHNESS))
        ticks = "".join(f"<span>{e(a)}</span>" for a, *_ in FRESHNESS)
        return (f'<div class="tool fresh"><label class="js-only"><span class="sr">How old may the data be?</span><input type="range" min="0" max="{len(FRESHNESS) - 1}" step="1" value="0"></label>'
                f'<div class="ticks-row js-only" aria-hidden="true">{ticks}</div><ul>{rows}</ul></div>')
    items = "".join(f'<li><label><input type="checkbox" value="{i}"><span><strong>{e(a)}</strong> {e(t)}</span></label></li>' for i, (a, t) in enumerate(CHECKLIST))
    return (f'<div class="tool check-list"><div class="js-only"><p class="tool-say" role="status">0 of {len(CHECKLIST)} ready</p><div class="meter" aria-hidden="true"><i></i></div></div><ol>{items}</ol>'
            '<p class="tool-note js-only">Your ticks stay in this browser only. <button type="button" class="clear-list">Clear the list</button></p></div>')


def minutes(g):
    words = len(re.sub(r"[\[\]()',\"]", " ", str(g["blocks"]) + g["lead"] + str(g["short"])).split())
    return max(2, round(words / 200))


def guide_list(cls="", skip=""):
    return f'<ul class="guides {cls}">' + "".join(f'<li>{icon(g["icon"])}<div><h3><a href="{g["slug"]}.html">{e(g["title"])}</a></h3><p>{e(g["lead"])}</p><p class="read">{minutes(g)} minute read</p></div></li>' for g in GUIDES if g["slug"] != skip) + "</ul>"


def self_check():
    rows = "".join(f'<li><label><input type="checkbox"><span>{e(q)}</span></label><p class="advice"><a class="more" href="{to}.html">{e(name)}</a> {e(why)}</p></li>' for q, to, name, why in SELF_CHECK)
    return (f'<section class="self-check" id="check"><div class="wrap"><div><h2>Two-minute integration check</h2><p>Tick what sounds like your company. You see where to start straight away.</p>'
            f'<div class="check-out js-only" role="status"><p class="figure">0</p><p>Nothing ticked yet.</p></div></div><ul>{rows}</ul></div></section>')


def faq():
    items = "".join(f'<details><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in FAQ)
    return f'<section class="faq"><div class="wrap"><div><h2>Common questions before a project</h2><p>Something else on your mind? Write to <a href="mailto:{SITE["email"]}">{SITE["email"]}</a>.</p><h3>Go deeper</h3><ul class="deeper">{"".join(f"""<li><a class="more" href="{g["slug"]}.html">{e(g["title"])}</a></li>""" for g in GUIDES)}</ul></div><div>{items}</div></div></section>'


def compare():
    cols = "".join(f'<div><h3>{e(c["name"])}</h3><p class="promise">{e(c["promise"])}</p>{flow_list(c["flow"], "light")}<p class="when">{e(c["when"])}</p></div>' for c in COMPARE)
    return f'<section class="compare"><div class="wrap"><h2>Two kinds of integration, and when you need each</h2><div class="pair">{cols}</div></div></section>'


def chooser():
    by = {p["slug"]: p for p in PLATFORMS}
    rows = "".join(f'<li><label><input type="checkbox" class="js-only" value="{i}"> <span>{e(need)}</span></label><span class="picks">{"".join(f"""<a href="{x}.html">{e(by[x]["name"])}</a>""" for x in slugs)}</span></li>' for i, (need, slugs) in enumerate(CHOOSER))
    return f'<section class="chooser"><div class="wrap"><div><h2>Start from what you need</h2><p>A first pointer, not a final recommendation. We compare the options with you before you commit.</p><div class="match js-only" role="status"><p>Select everything that applies to you. Your best matches will appear here.</p></div></div><ul>{rows}</ul></div></section>'


NEXT = [("You describe the problem", "A few sentences by email are enough"), ("We meet", "To talk through goals, systems and constraints"), ("You receive a plan", "Our approach, the scope and the next steps")]


def closing(title="Have a system that needs connecting?", text="Tell us what you run today and what you want it to do. We will reply by email.", cta="Discuss your project", topic="", steps=False):
    to = f"contact-us.html?topic={topic}" if topic else "contact-us.html"
    more = flow_list(NEXT, "light") if steps else ""
    return f'<section class="closing"><div class="wrap"><div><h2>{e(title)}</h2><p>{e(text)}</p></div><a class="btn" href="{to}">{cta}</a>{more}</div></section>'


def aside(items, cur, title, q):
    li = "".join(f'<li><a href="{s["slug"]}.html"{" aria-current=page" if s["slug"] == cur else ""}>{e(s["name"])}</a></li>' for s in items)
    return (f'<aside><nav aria-label="{title}"><h2>{title}</h2><ul>{li}</ul></nav>'
            f'<div class="help"><h2>How can we help?</h2><p>Tell us about your project and we will reply by email.</p><a class="btn" href="contact-us.html?topic={q}">Get a quote</a>'
            f'<a class="help-mail" href="mailto:{SITE["email"]}">{SITE["email"]}</a></div></aside>')


def detail(s, items, side_title, section, section_name, extra="", head=""):
    def text(b):
        return f'<ul>{"".join(f"<li>{e(x)}</li>" for x in b)}</ul>' if isinstance(b, list) else e(b)
    feats = "".join(f"<div><dt>{e(a)}</dt><dd>{text(b)}</dd></div>" for a, b in s["items"])
    three = " three" if isinstance(s["items"][0][1], list) else ""
    visuals = "".join(VISUALS.get(s["slug"], []))
    if s["slug"] in ORIGINALS:
        visuals = original(s["slug"]) + explained(visuals, {"workato": "Example: quote to cash with Workato", "websphere": "What Cast Iron connects, explained"}.get(s["slug"], "The same diagram, explained"))
    elif s["slug"] == "mulesoft":
        visuals = "<h2>Three projects and their architecture</h2>" + "".join(
            f'<section class="project"><h3>{e(c["title"])}</h3><p>{e(c["build"])}</p>{original(c["id"])}<p class="won">{" and ".join(f"<strong>{e(a)}</strong> {e(b)}" for a, b in c["results"])}</p><p><a class="more" href="case-studies.html#{c["id"]}">Read the {c["tab"].lower()} case study</a></p></section>' for c in CASES) + explained(visuals, "How the API layers work together")
    paras = "".join(f"<p>{e(p)}</p>" for p in s["body"])
    lead = s.get("lead") or s["short"]
    steps = f'<h2>{e(s["flow_title"])}</h2>{flow_list(s["flow"], "light")}' if s.get("flow") else ""
    signs = f'<div class="signs"><h2>Signs you may need this</h2><ul>{"".join(f"<li>{e(x)}</li>" for x in s["signs"])}</ul></div>' if s.get("signs") else ""
    evidence = proof(s["proof"]) if s.get("proof") else ""
    guide = [g for g in GUIDES if s["slug"] == g["service"]]
    if guide and s["slug"] not in PLATFORM_MORE:
        evidence += '<p class="links">' + "".join(f'<a class="more" href="{g["slug"]}.html">{e(g["title"])}</a>' for g in guide) + "</p>"
    if s["slug"] in PLATFORM_MORE:
        fit, qa = PLATFORM_MORE[s["slug"]]
        signs = f'<div class="signs"><h2>A good fit when</h2><ul>{"".join(f"<li>{e(x)}</li>" for x in fit)}</ul></div>'
        asked = "".join(f"<h3>{e(q)}</h3><p>{e(a)}</p>" for q, a in qa)
        evidence += (f'<h2>Questions about {e(s["name"])}</h2><div class="qa">{asked}</div>'
                     '<p class="links"><a class="more" href="solutions.html">Compare all nine platforms</a><a class="more" href="cloud-integration.html">Our cloud integration services</a>'
                     + "".join(f'<a class="more" href="{g["slug"]}.html">{e(g["title"])}</a>' for g in guide) + "</p>")
    body = (band(s["name"], [(section, section_name)], SEO[s["slug"]][2], BANDS.get(s["slug"]), s["slug"], lead) +
            f'<div class="wrap detail"><article>{head}{paras}{signs}{visuals}{steps}<h2>{e(s["items_title"])}</h2><dl class="feats{three}">{feats}</dl>{evidence}</article>'
            f'{aside(items, s["slug"], side_title, s["slug"])}</div>' + extra + closing(*CLOSE.get(s["slug"], (f'Thinking about {s["name"]}?', 'Tell us which systems you need to connect. We will tell you if it is a good fit.')), topic=s["slug"], steps=True))
    page(s["slug"], f'{s["name"]} | Acclence', lead, body, section)


def platform_cards(items):
    out = ""
    for p in items:
        name = f'<h3>{e(p["name"])}</h3>' if p["logo"] else ""
        inner = f'{logo_or_name(p)}{name}<p>{e(p["short"])}</p>'
        out += f'<li{" class=badge" if p["slug"] == "websphere" else ""}><a href="{p["slug"]}.html">{inner}<span class="more">See {e(p["name"])}</span></a></li>' if "slug" in p else f'<li><div>{inner}</div></li>'
    return f'<ul class="platforms">{out}</ul>'


CLOSE = {"bi-data-warehousing": ("Which report do you trust least?", "Tell us where its numbers come from. That is a good place to start."),
         "cloud-integration": ("Which data do your people type twice?", "Tell us the two systems involved. That is often the best first project."),
         "big-data": ("What do you want your data to tell you?", "Start with the question. We will work back to the platform."),
         "technology-staffing": ("Which role has been open too long?", "Tell us about the role and the project behind it.")}
CV = f'mailto:{SITE["hr_email"]}?subject=CV%3A%20your%20name%20and%20role'
pages = []
MISSING = []

# ---------- Home ----------
steps = "".join(f'<li style="--i:{i - 1}">{img(f"step-{i}", "", 185, 185)}<h3>{e(a)}</h3><p>{e(b)}</p><p class="gets"><span>You get</span> {e(g[0].lower() + g[1:])}</p></li>' for i, (a, b, g) in enumerate(PROCESS, 1))
def anchor(name):
    return name.lower().split(" ")[0]


half = "".join(f'<li><a href="industries.html#{anchor(n)}">{e(n)}</a></li>' for n, *_ in INDUSTRIES)
page("index", "Acclence | Data and application integration consulting",
     "Stop retyping data between systems. Acclence connects cloud applications, on-premise systems and data warehouses, with 18 years of experience.",
     f"""{hero()}
<div class="wrap"><ul class="strip">
<li>{icon("shield")}<div><h2>18 years of experience</h2><p>In data and application integration.</p></div></li>
<li>{icon("clock")}<div><h2>24/7 support</h2><p><a href="mailto:{SITE["email"]}">{SITE["email"]}</a></p></div></li>
<li>{icon("globe")}<div><h2>Offices in three countries</h2><p>United States, Australia and India.</p></div></li></ul></div>
{clients()}
{order_demo()}
<section class="services"><div class="wrap"><h2>Which of these problems sounds familiar?</h2>{service_line(SERVICES)}<p class="after"><a class="more" href="services.html">View all services</a></p></div></section>
{cases()}
{why()}
<section class="about"><div class="wrap split"><div><h2>One team for both sides of integration</h2>
<p>Application integration keeps your systems in step. Data integration gives you one reliable picture of the business. Most companies need both, and we know how to join them.</p>
<h3>Industries we serve</h3><ul class="ticks">{half}</ul>
<p class="links"><a class="more" href="industries.html">See what we do by industry</a><a class="more" href="about-us.html">More about Acclence</a></p></div>
<div class="collage">{img("about-team", "Acclence consultants at work", 569, 614)}</div></div></section>
{quotes()}
<section class="process"><div class="wrap"><h2>How we work with you</h2><ol>{steps}</ol></div></section>
{faq()}""" + closing("Tell us what is not working", "Describe the problem in your own words. You do not need a specification."))

# ---------- About ----------
stats = "".join(f"<div><dd>{rise(a)}</dd><dt>{b}</dt></div>" for a, b in STATS)
page("about-us", "About us | Acclence", "Acclence is a data and application integration consultancy with 18 years of experience and offices in the United States, Australia and India.",
     band("About us", photo="office", slug="about-us") + f"""<section class="about"><div class="wrap split flip"><div class="photo">{img("about-desk", "A consultant reviewing project charts at her desk", 484, 503)}</div>
<div><h2>We know where application integration ends and data integration begins</h2>
<p>Acclence works with clients on data and application integration. We know the difference between the two, and how to connect application and data platforms that were never designed to talk to each other.</p>
<p>You work with architects, developers and migration specialists who cover the business side as well as the technical side.</p>
<dl class="duo"><div><dt>{icon("code")}DevOps and development</dt><dd>We build efficient, easy-to-use interfaces and the digital applications behind them.</dd></div>
<div><dt>{icon("chart")}Automated software and analysis</dt><dd>We use statistical analysis to help you find insight in large volumes of information.</dd></div></dl></div></div></section>
<section class="stats"><div class="wrap"><h2>Our experience in numbers</h2><dl>{stats}</dl></div></section>
{compare()}
{why()}
{leadership()}
<section class="places"><div class="wrap"><h2>Where to find us</h2><ul>
<li><h3>Prosper, Texas</h3><p>Headquarters</p><p>{SITE["hq"]}</p></li>
<li><h3>Acacia Gardens, Australia</h3><p>Office</p><p>{SITE["australia"]}</p></li>
<li><h3>Bangalore, India</h3><p>Development center</p><p>{SITE["offshore"]}</p></li></ul></div></section>
{clients()}""" + closing())

# ---------- Services ----------
page("services", "Services | Acclence", "BI and data warehousing, cloud integration, big data, technology staffing and automation from Acclence.",
     band("Services", photo="work", slug="services") + f'<section class="services"><div class="wrap"><h2>Which of these sounds familiar?</h2>{service_line(SERVICES + [AUTOMATION])}</div></section>'
     + results_strip() + f'<section class="process"><div class="wrap"><h2>How we work with you</h2><ol>{steps}</ol></div></section>' + platform_row() + clients() + closing("Not sure which service you need?", "Describe the problem and we will suggest where to start."))
for s in SERVICES:
    extra = ""
    if s["slug"] == "cloud-integration":
        extra = f'<section class="plat-sec mist"><div class="wrap"><h2>Platforms we work with</h2>{platform_cards(PLATFORMS)}</div></section>'
    detail(s, SERVICES, "Our services", "services", "Services", extra)

# ---------- Case studies ----------
page("case-studies", "Our work | Acclence", "Three integration projects in logistics, retail and manufacturing: the problem, what Acclence built and the results.",
     '<div class="read-line" aria-hidden="true"></div>' + band("Our work", photo="office", slug="case-studies") + '<div class="stories">' + overview() + "".join(story(c) for c in CASES) + "</div>" + quotes() + clients()
     + closing("Facing something similar?", "Ask us how we would approach it with the systems you have."))

# ---------- iPaaS ----------
page("solutions", "iPaaS solutions | Acclence", "Implementation of Informatica, MuleSoft, Boomi, Oracle, SnapLogic, Jitterbit, Workato, Celigo and IBM WebSphere.",
     band("iPaaS solutions", slug="solutions") + chooser() + f'<section class="plat-sec" id="compare"><div class="wrap"><div class="intro"><h2>One platform for all your integrations</h2><p>{e(IPAAS)}</p></div>{platform_table()}</div></section>' + results_strip("Three projects we built with MuleSoft") + closing("Choosing between platforms?", "Tell us which systems you need to connect and we will help you compare."))
for p in PLATFORMS:
    detail(p, PLATFORMS, "iPaaS solutions", "solutions", "iPaaS solutions", "", head=f'<div class="detail-logo">{logo_or_name(p)}</div>' if p["logo"] else "")

# ---------- Partner / Industries / Careers ----------
partners = ""
for key, site in (("informatica", "informatica.com"), ("workato", "workato.com")):
    p = next(x for x in PLATFORMS if x["logo"] == key)
    can = "".join(f"<li>{e(a)}</li>" for a, _ in p["items"])
    partners += (f'<li><div>{logo_or_name(p)}<h3>{e(p["name"])}</h3><p>{e(p["short"])}</p><h4>What we can help you with</h4><ul class="ticks one">{can}</ul>'
                 f'<p class="links"><a class="more" href="{p["slug"]}.html">Our {e(p["name"])} services</a><a href="https://www.{site}/">Visit {site}</a></p></div></li>')
MEANS = [("flow", "Your systems come first", "We work with nine integration platforms. A partnership does not decide which one we recommend."),
         ("layers", "We go beyond implementation", "You get customized solutions, support and best practices, not only an installation."),
         ("shield", "We keep up with the platform", "We use new features as they arrive, so your integrations do not fall behind.")]
means = "".join(f'<li>{icon(i)}<h3>{e(a)}</h3><p>{e(b)}</p></li>' for i, a, b in MEANS)
page("partner", "Partnerships | Acclence", "Acclence partners with Informatica and Workato.",
     band("Partnerships", slug="partner") + f'<section class="plat-sec"><div class="wrap"><h2>Our partnerships</h2><ul class="platforms two">{partners}</ul></div></section>'
     + f'<section class="means"><div class="wrap"><h2>What a partnership means for your project</h2><ul>{means}</ul></div></section>'
     + clients() + closing("Interested in partnering with us?", "Tell us about your platform or practice, and the clients you work with.", "Contact us"))
STORY = {"factory": "manufacturing", "truck": "logistics"}
by_id = {c["id"]: c for c in CASES}
ind = "".join(f'<li id="{anchor(n)}">{icon(i)}<h2>{e(n)}</h2><div><p>{e(d)}</p>'
              + (f'<p class="won"><strong>{by_id[STORY[i]]["results"][0][0]}</strong> {e(by_id[STORY[i]]["results"][0][1])}. <a class="more" href="case-studies.html#{STORY[i]}">Read the case study</a></p>' if i in STORY else "")
              + f'</div><p class="needs"><span>Systems to connect</span>{e(x)}</p></li>' for n, i, d, x in INDUSTRIES)
page("industries", "Industries | Acclence", "Data and application integration for manufacturing, logistics, energy, hospitality, non-profits, software and media.",
     band("Industries", photo="office", slug="industries") + f'<section class="inds"><div class="wrap"><ul>{ind}</ul></div></section>'
     + f'<section class="cases one-case"><div class="wrap"><p class="figure">40%</p><div><h2>We work in retail too</h2><p>A retailer ran Shopify, Salesforce, Marketo and SAP with little connection between them. After integration, orders are processed 40% faster.</p><a href="case-studies.html#retail">Read the retail case study</a></div></div></section>'
     + clients() + closing("Is your industry not listed?", "The systems are often the same. Tell us what you run and we will tell you where we would start."))
areas = "".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in SERVICES[3]["items"])
HIRING = [("You send your CV", "With a few lines about the work you want"), ("We screen", "A thorough look at your skills and the role"), ("We present you", "To our own team or to a client"), ("You start", "In a permanent or contract role")]
page("career", "Careers | Acclence", "Send your CV to Acclence for permanent and contract IT roles.",
     band("Careers", photo="office", slug="career") + f'<section class="areas"><div class="wrap"><h2>Areas we recruit for</h2><dl class="feats">{areas}</dl></div></section>'
     + f'<section class="compare"><div class="wrap"><h2>From your CV to your first day</h2>{flow_list(HIRING, "light")}</div></section>'
     + f'<section class="about"><div class="wrap split"><div><h2>What to put in your email</h2><ul class="ticks one"><li>Your CV, and a link to your work if you have one</li><li>The area that fits you best</li><li>Permanent, contract, or open to both</li><li>Where you are, and when you could start</li></ul>'
     + f'<p>Send it to our HR team at <a href="{CV}">{SITE["hr_email"]}</a>.</p></div><div class="photo">{img("consultant", "A consultant working at his laptop", 1200, 745)}</div></div></section>')

# ---------- Insights ----------
def block(kind, *x):
    if kind == "h":
        return f"<h2>{e(x[0])}</h2>"
    if kind == "p":
        return f"<p>{e(x[0])}</p>"
    if kind == "link":
        return f'<p><a class="more" href="{x[1]}">{e(x[0])}</a></p>'
    if kind == "widget":
        return widget(x[0])
    if kind == "ul":
        return '<ul class="points">' + "".join(f"<li>{e(i)}</li>" for i in x[0]) + "</ul>"
    head, rows = x
    corner = "<td></td>" if not head[0] else f'<th scope="col">{e(head[0])}</th>'
    return ('<table class="plain"><thead><tr>' + corner + "".join(f'<th scope="col">{e(h)}</th>' for h in head[1:]) + "</tr></thead><tbody>"
            + "".join(f'<tr><th scope="row">{e(r[0])}</th>' + "".join(f'<td data-label="{e(h)}">{e(c)}</td>' for h, c in zip(head[1:], r[1:])) + "</tr>" for r in rows) + "</tbody></table>")


page("insights", "", "", band("Insights", slug="insights") + f'<section class="guide-sec"><div class="wrap"><h2>Start with your question</h2>{guide_list()}</div></section>' + self_check()
     + closing("Is your question not here?", "Ask us. We will reply by email, and it may become the next guide.", "Ask a question"), "insights")
SERVICE_NAMES = {s["slug"]: s["name"] for s in SERVICES + PLATFORMS}
for g in GUIDES:
    day = date.fromisoformat(UPDATED)
    body = "".join(block(*b) for b in g["blocks"])
    others = "".join(f'<li><a href="{o["slug"]}.html"{" aria-current=page" if o is g else ""}>{e(o["title"])}</a></li>' for o in GUIDES)
    HEADS[g["slug"]] = (g["title"], g["lead"], "", "")
    page(g["slug"], "", "", '<div class="read-line" aria-hidden="true"></div>' + band(SEO[g["slug"]][2], [("insights", "Insights")], slug=g["slug"], photo="office")
         + f'<div class="wrap detail guide"><article><p class="read">{minutes(g)} minute read. Updated {day.day} {day:%B %Y}.</p><div class="signs"><h2>In short</h2><ul>{"".join(f"<li>{e(x)}</li>" for x in g["short"])}</ul></div>{body}</article>'
         + f'<aside><nav aria-label="All guides"><h2>All guides</h2><ul>{others}</ul></nav><div class="help"><h2>Do you want a second opinion?</h2><p>Describe your situation in a few sentences.</p>'
         + f'<a class="btn" href="contact-us.html?topic={g["service"]}">Ask us</a><a class="help-mail" href="{g["service"]}.html">See {e(SERVICE_NAMES[g["service"]])}</a></div></aside></div>'
         + closing("Do you want to talk it through?", "Tell us which systems are involved and what you have tried.", topic=g["service"], steps=True), "insights")

# ---------- Contact ----------
book = f'<a class="btn btn-ghost" href="{e(SITE["booking"])}">Book a meeting</a>' if SITE["booking"] else ""
opts = "".join(f'<option value="{s["slug"]}">{e(s["name"])}</option>' for s in SERVICES)
popts = "".join(f'<option value="{s["slug"]}">{e(s["name"])}</option>' for s in PLATFORMS)
page("contact-us", "Contact us | Acclence", "Contact Acclence in Prosper, Texas, Australia or Bangalore, or send a message about your project.",
     band("Contact us", photo="office", slug="contact-us") + f"""<div class="contact"><div class="wrap"><div class="addr"><h2>Our offices</h2><dl>
<div>{icon("pin")}<dt>Headquarters, North America</dt><dd>{SITE["hq"]}<br><a href="https://www.google.com/maps/search/?api=1&amp;query={SITE["hq"].replace(" ", "+").replace("#", "%23").replace(",", "%2C")}">Open in Google Maps</a></dd></div>
<div>{icon("pin")}<dt>Australia</dt><dd>{SITE["australia"]}</dd></div>
<div>{icon("pin")}<dt>Offshore development</dt><dd>{SITE["offshore"]}</dd></div>
{f"""<div>{icon("phone")}<dt>Phone</dt><dd>{phone(True)}</dd></div>""" if SHOW_PHONE else ""}{f"""<div>{icon("whatsapp")}<dt>WhatsApp</dt><dd>+{SITE["whatsapp"][:2]} {SITE["whatsapp"][2:7]} {SITE["whatsapp"][7:]} {SAMPLE if SITE["whatsapp_sample"] else ""}<br><a href="{e(whatsapp())}"{NEW}>Chat on WhatsApp</a></dd></div>""" if whatsapp() else ""}<div>{icon("mail")}<dt>Email</dt><dd><a href="mailto:{SITE["email"]}">{SITE["email"]}</a><br><a href="mailto:{SITE["hr_email"]}">{SITE["hr_email"]}</a> for careers</dd></div></dl></div>
<div class="form-side"><h2>Send us a message</h2>
<form id="contact" data-endpoint="{e(SITE["form_endpoint"] if SITE["form_key"] else "")}" data-key="{e(SITE["form_key"])}" data-mail="{SITE["email"]}" action="mailto:{SITE["email"]}" method="post" enctype="text/plain">
<p class="need">All fields are needed unless marked optional.</p>
<div class="fields"><label>Full name<input name="name" autocomplete="name" required></label>
<label>Email address<input type="email" name="email" autocomplete="email" required></label>
<label><span>Phone number <small>(optional)</small></span><input type="tel" name="phone" autocomplete="tel"></label>
<label>What is it about?<select name="topic"><option value="">General question</option><optgroup label="Services">{opts}</optgroup><optgroup label="iPaaS solutions">{popts}</optgroup></select></label>
<label class="wide">Message<textarea name="message" rows="6" required></textarea></label></div>
<input type="checkbox" name="botcheck" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">
<button class="btn" type="submit">Send message</button>{book}<p class="status" role="status"></p></form></div></div></div>
<section class="next"><div class="wrap"><div><h2>Helpful to include</h2><ul><li>The systems you use today</li><li>What goes wrong, or takes too long</li><li>Any date you are working towards</li></ul><p>No specification? That is fine. A few sentences are enough.</p></div>
<div><h2>What happens next</h2><ol><li><strong>We read your message</strong> and reply by email.</li><li><strong>We meet</strong> to talk through your goals, systems and constraints.</li><li><strong>You receive a plan</strong> with our recommended approach, scope and next steps.</li></ol></div></div></section>""")

# ---------- 404, extras ----------
(OUT / "404.html").write_text("""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Acclence</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;font:18px/1.6 Poppins,system-ui,sans-serif;color:#263045;background:#f3f6fb}h1{font-size:40px;line-height:1.15;margin:0 0 12px}a{color:#b9450d;font-weight:600}.dark body{color:#f2f5fa;background:#121927}.dark a{color:#ff9763}</style><script>try{if(localStorage.getItem("theme")==="dark")document.documentElement.className="dark"}catch(e){}</script></head>
<body><h1>We can’t find that page</h1><p>It may have moved. <a id="home" href="/">Go to the Acclence home page</a>.</p>
<script>if(/\\.github\\.io$/.test(location.hostname)){var s=location.pathname.split("/")[1];document.getElementById("home").href="/"+(s?s+"/":"")}
var m=location.pathname.match(/^(.*\\/)([a-z-]+)\\.html$/);if(m)location.replace(m[1]+(m[2]==="index"?"":m[2]+"/")+location.search+location.hash)</script></body></html>
""", encoding="utf-8")
if LIVE:
    today = date.today().isoformat()
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                     + "".join(f"<url><loc>{address(p)}</loc><lastmod>{today}</lastmod></url>\n" for p in pages) + "</urlset>\n")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE['url']}sitemap.xml\n")
    shutil.copy(ROOT / "src" / "htaccess.txt", OUT / ".htaccess")
else:
    (OUT / ".nojekyll").touch()
data = dict(knowledge(whatsapp()), endpoint=SITE["form_endpoint"] if SITE["form_key"] else "", key=SITE["form_key"])
(OUT / "assets" / "js" / "assistant.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
if not SITE["form_key"]:
    print("Email: no form_key yet, so messages open the visitor's email app.")
if MISSING:
    print("Original pictures still loaded from acclence.com, save them in docs/assets/img/original/:", ", ".join(sorted(set(MISSING))))
left = [n for n, on in (("X link", SITE["twitter"] == "#"), ("WhatsApp number", SITE["whatsapp_sample"]), ("client quotes", len(QUOTES) < 1 or any(q["sample"] for q in QUOTES)), ("leadership team", LEADERSHIP["sample"]), ("phone number", SITE["phone_sample"])) if on]
if left:
    print(("Left out of the live version, still samples: " if LIVE else "Still samples: ") + ", ".join(left))
print(f"Built {len(pages)} pages + 404 into {OUT}")
