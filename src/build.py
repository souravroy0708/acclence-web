#!/usr/bin/env python3
"""Builds every page in docs/ from content.py. Standard library only.  Usage: python3 src/build.py"""
from html import escape as e
from pathlib import Path
from content import (AUTOMATION, CASES, CHOOSER, CLIENTS, COMPARE, INDUSTRIES, IPAAS, PLATFORMS, PROCESS, SERVICES, SITE, STATS)

OUT = Path(__file__).resolve().parent.parent / "docs"
IMG = "assets/img/"

ICONS = {
    "chart": '<path d="M4 20V4M4 20h16M8.5 16v-4M13 16V8M17.5 16v-6"/>',
    "cloud": '<path d="M7 15.5a4 4 0 0 1 .4-8A5.5 5.5 0 0 1 18 9a3.3 3.3 0 0 1-.3 6.5M12 12v8M9 17l3 3 3-3"/>',
    "layers": '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12.5l9 5 9-5M3 17l9 5 9-5"/>',
    "people": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    "flow": '<rect x="3" y="3" width="6" height="6"/><rect x="15" y="15" width="6" height="6"/><path d="M9 6h5a4 4 0 0 1 4 4v5M15 12l3 3 3-3"/>',
    "shield": '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 7.9 7.5 9.5 4.4-1.6 7.5-4.9 7.5-9.5V6L12 3ZM8.5 12l2.5 2.5 4.5-5"/>',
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
    "caret": '<path d="m6 9 6 6 6-6"/>',
    "linkedin": '<path class="s" d="M4 9h3.500v11H4zM5.750 3.500a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM10 9h3.300v1.600c.6-1 1.800-1.900 3.500-1.900 3 0 4.200 1.900 4.200 5V20h-3.500v-5.700c0-1.600-.5-2.600-1.800-2.600-1.500 0-2.200 1-2.200 2.700V20H10z"/>',
    "facebook": '<path class="s" d="M13.500 21v-7.500H16l.5-3.200h-3V8.400c0-1 .4-1.700 1.800-1.700h1.400V3.900c-.5-.1-1.400-.2-2.300-.2-2.500 0-4 1.500-4 4.200v2.400H7.700v3.200h2.700V21z"/>',
}


def icon(n):
    return f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">{ICONS[n]}</svg>'


def img(name, alt, w, h, cls="", lazy=True):
    c = f' class="{cls}"' if cls else ""
    return f'<img{c} src="{IMG}{name}.webp" alt="{e(alt)}" width="{w}" height="{h}"{" loading=lazy" if lazy else ""}>'


def logo_or_name(p):
    if p["logo"]:
        return f'<span class="plogo"><img src="{IMG}p-{p["logo"]}.webp" alt="" loading="lazy"></span>'
    return f'<h3 class="plogo plogo-text">{e(p["name"])}</h3>'


NAV = [("index", "Home", None), ("about-us", "About us", None), ("services", "Services", SERVICES),
       ("solutions", "iPaaS solutions", PLATFORMS), ("partner", "Partner", None),
       ("industries", "Industries", None), ("contact-us", "Contact us", None)]


def nav(cur, section):
    out = []
    for slug, label, subs in NAV:
        on = ' class="on"' if slug in (cur, section) else ""
        here = ' aria-current="page"' if slug == cur else ""
        if not subs:
            out.append(f'<li><a href="{slug}.html"{on}{here}>{label}</a></li>')
            continue
        items = "".join(f'<li><a href="{s["slug"]}.html"{" aria-current=page" if s["slug"] == cur else ""}>{e(s["name"])}</a></li>' for s in subs)
        out.append(f'<li class="has-sub"><a href="{slug}.html"{on}{here}>{label}</a>'
                   f'<button type="button" class="sub-btn" aria-expanded="false" aria-label="Show {label} menu">{icon("caret")}</button>'
                   f'<ul class="sub">{items}</ul></li>')
    return "".join(out)


def social():
    return (f'<a href="{SITE["linkedin"]}" aria-label="Acclence on LinkedIn">{icon("linkedin")}</a>'
            f'<a href="{SITE["facebook"]}" aria-label="Acclence on Facebook">{icon("facebook")}</a>')


def page(slug, title, desc, body, section=None):
    m = SITE["email"]
    robots = '<meta name="robots" content="noindex">\n' if SITE["staging"] else f'<link rel="canonical" href="https://acclence.com/{"" if slug == "index" else slug + ".html"}">\n'
    # The contact page already lists every office, so it skips this bar
    offices = "" if slug == "contact-us" else f"""<section class="offices" aria-label="Offices"><div class="wrap">
<div>{icon("pin")}<h2>Headquarters</h2><p>{SITE["hq"]}</p></div>
<div>{icon("pin")}<h2>Offshore development</h2><p>{SITE["offshore"]}</p></div>
<a class="btn btn-line" href="mailto:{m}">{icon("mail")}{m}</a>
</div></section>
"""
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
<meta name="theme-color" content="#263045">
<link rel="icon" type="image/png" sizes="48x48" href="{IMG}favicon-48.png">
<link rel="apple-touch-icon" href="{IMG}favicon-192.png">
<link rel="preload" href="assets/fonts/poppins-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="topbar" role="region" aria-label="Contact details"><div class="wrap">
<a href="mailto:{m}">{icon("mail")}{m}</a>
<span class="top-hq">{icon("pin")}Headquarters: {SITE["hq_short"]}</span>
<span class="social">{social()}</span>
<a class="quote" href="contact-us.html">Get a quote</a>
</div></div>
<header class="site-head"><div class="wrap">
<a class="brand" href="index.html">{img("logo", "Acclence home", 433, 136, lazy=False)}</a>
<button type="button" class="menu-btn" aria-expanded="false" aria-controls="nav">{icon("menu")}<span>Menu</span></button>
<nav id="nav" aria-label="Main"><ul>{nav(slug, section)}</ul><div class="nav-foot"><a class="btn" href="contact-us.html">Get a quote</a><a href="mailto:{m}">{m}</a></div></nav>
</div></header>
<main id="main">
{body}
</main>
{offices}<footer><div class="wrap foot">
<div class="foot-about"><h2>About our company</h2>
<p>Acclence helps clients connect their data and applications. We know where application integration ends and data integration begins, and how to join the two.</p>
<p class="social">{social()}</p></div>
<div><h2>Quick links</h2><ul>
<li><a href="index.html">Home</a></li><li><a href="about-us.html">About us</a></li><li><a href="services.html">Services</a></li><li><a href="solutions.html">iPaaS solutions</a></li><li><a href="partner.html">Partner</a></li><li><a href="industries.html">Industries</a></li><li><a href="career.html">Careers</a></li><li><a href="contact-us.html">Contact us</a></li></ul></div>
<div><h2>Services</h2><ul>{"".join(f'<li><a href="{s["slug"]}.html">{e(s["name"])}</a></li>' for s in SERVICES)}</ul></div>
<div class="foot-mail"><h2>Talk to our support</h2><p><a class="big-mail" href="mailto:{m}">{m}</a></p><p>For careers, write to <a href="mailto:{SITE["hr_email"]}">{SITE["hr_email"]}</a></p></div>
</div><div class="legal"><div class="wrap">Copyright © <span data-year>2026</span> Acclence</div></div></footer>
<script src="assets/js/main.js" defer></script>
</body>
</html>
"""
    (OUT / f"{slug}.html").write_text(html, encoding="utf-8")
    pages.append(slug)


def band(h1, trail=()):
    crumbs = '<li><a href="index.html">Home</a></li>' + "".join(f'<li><a href="{s}.html">{e(n)}</a></li>' for s, n in trail)
    return f'<div class="band"><div class="wrap"><h1>{e(h1)}</h1><nav aria-label="Breadcrumb"><ol>{crumbs}<li aria-current="page">{e(h1)}</li></ol></nav></div></div>'


def clients():
    logos = "".join(f'<li><img src="{IMG}c-{k}.webp" alt="{e(n)}" class="c-{k}" loading="lazy"></li>' for k, n in CLIENTS)
    return f'<section class="clients"><div class="wrap"><h2>Our clients</h2><ul>{logos}</ul></div></section>'


def service_line(items):
    cols = "".join(f'<li><span class="node">{icon(s["icon"])}</span><h3>{e(s["name"])}</h3><p>{e(s["short"])}</p>'
                   f'<a class="more" href="{s["slug"]}.html">Explore {e(s["name"] if s["name"] != "Automation" else "automation with Workato")}</a></li>' for s in items)
    return f'<ul class="line n{len(items)}">{cols}</ul>'


def flow_list(steps, cls=""):
    li = "".join(f"<li><strong>{e(a)}</strong><span>{e(b)}</span></li>" for a, b in steps)
    return f'<ol class="flow {cls}" style="--n:{len(steps)}">{li}</ol>'


def cases(full=False):
    tabs = "".join(f'<button type="button" role="tab" id="t-{c["id"]}" aria-controls="p-{c["id"]}" aria-selected="{"true" if i == 0 else "false"}"{"" if i == 0 else " tabindex=-1"}>{c["tab"]}</button>' for i, c in enumerate(CASES))
    panels = ""
    for c in CASES:
        more = ""
        if full:
            built = "".join(f"<li>{e(x)}</li>" for x in c["full"]["solution"])
            more = f'<div class="built"><div><h4>What we built</h4><ul>{built}</ul></div><div><h4>What changed</h4><p>{e(c["full"]["outcome"])}</p></div></div>'
        res = "".join(f"<div><dd>{e(a)}</dd><dt>{e(b)}</dt></div>" for a, b in c["results"])
        panels += (f'<div class="case" role="tabpanel" id="p-{c["id"]}" aria-labelledby="t-{c["id"]}" tabindex="0">'
                   f'<div class="case-top"><div><h3>{e(c["title"])}</h3><p>{e(c["problem"])}</p></div><dl>{res}</dl></div>'
                   f'{flow_list(c["flow"])}{more}</div>')
    link = '<p class="case-link"><a href="mulesoft.html">See these projects in full</a></p>' if not full else ""
    return (f'<section class="cases" id="projects"><div class="wrap"><div class="cases-head"><h2>Follow the data through three projects</h2>'
            f'<div class="tabs" role="tablist" aria-label="Project">{tabs}</div></div>{panels}{link}</div></section>')


def why():
    return f"""<section class="why"><div class="why-photo">{img("why-team", "Colleagues working together around a table", 1040, 720)}</div>
<div class="why-panel"><h2>Specialists in iPaaS implementation</h2>
<p>We bring business and technology experts together, so the integration fits the process it supports.</p>
<ul><li>{icon("flow")}<div><h3>Platform choice that fits</h3><p>We work across nine integration platforms and recommend one for your systems, budget and team.</p></div></li>
<li>{icon("people")}<div><h3>A professional team</h3><p>Architects, developers and migration specialists, from the first plan through to support.</p></div></li></ul></div></section>"""


def compare():
    cols = "".join(f'<div><h3>{e(c["name"])}</h3><p class="promise">{e(c["promise"])}</p>{flow_list(c["flow"], "light")}<p class="when">{e(c["when"])}</p></div>' for c in COMPARE)
    return f'<section class="compare"><div class="wrap"><h2>Two kinds of integration, and when you need each</h2><div class="pair">{cols}</div></div></section>'


def chooser():
    by = {p["slug"]: p for p in PLATFORMS}
    rows = "".join(f'<li><span>{e(need)}</span><span class="picks">{"".join(f"""<a href="{x}.html">{e(by[x]["name"])}</a>""" for x in slugs)}</span></li>' for need, slugs in CHOOSER)
    return f'<section class="chooser"><div class="wrap"><div><h2>Start from what you need</h2><p>A first pointer, not a final recommendation. We compare the options with you before you commit.</p></div><ul>{rows}</ul></div></section>'


def closing(title="Have a system that needs connecting?", text="Tell us what you run today and what you want it to do. We will reply by email.", cta="Discuss your project"):
    return f'<section class="closing"><div class="wrap"><div><h2>{title}</h2><p>{text}</p></div><a class="btn" href="contact-us.html">{cta}</a></div></section>'


def aside(items, cur, title, q):
    li = "".join(f'<li><a href="{s["slug"]}.html"{" aria-current=page" if s["slug"] == cur else ""}>{e(s["name"])}</a></li>' for s in items)
    return (f'<aside><nav aria-label="{title}"><h2>{title}</h2><ul>{li}</ul></nav>'
            f'<div class="help"><h2>How can we help?</h2><p>Tell us about your project and we will reply by email.</p><a class="btn" href="contact-us.html?topic={q}">Get a quote</a>'
            f'<a class="help-mail" href="mailto:{SITE["email"]}">{SITE["email"]}</a></div></aside>')


def detail(s, items, side_title, section, section_name, extra="", head=""):
    feats = "".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in s["items"])
    paras = "".join(f"<p>{e(p)}</p>" for p in s["body"])
    lead = s.get("lead") or s["short"]
    steps = f'<h2>{e(s["flow_title"])}</h2>{flow_list(s["flow"], "light")}' if s.get("flow") else ""
    body = (band(s["name"], [(section, section_name)]) +
            f'<div class="wrap detail"><article>{head}<p class="lead">{e(lead)}</p>{paras}{steps}<h2>{e(s["items_title"])}</h2><dl class="feats">{feats}</dl></article>'
            f'{aside(items, s["slug"], side_title, s["slug"])}</div>' + extra + closing())
    page(s["slug"], f'{s["name"]} | Acclence', lead, body, section)


def platform_cards(items):
    out = ""
    for p in items:
        name = f'<h3>{e(p["name"])}</h3>' if p["logo"] else ""
        inner = f'{logo_or_name(p)}{name}<p>{e(p["short"])}</p>'
        out += f'<li{" class=badge" if p["slug"] == "websphere" else ""}><a href="{p["slug"]}.html">{inner}<span class="more">See {e(p["name"])}</span></a></li>' if "slug" in p else f'<li><div>{inner}</div></li>'
    return f'<ul class="platforms">{out}</ul>'


pages = []

# ---------- Home ----------
steps = "".join(f'<li>{img(f"step-{i}", "", 185, 185)}<h3>{e(a)}</h3><p>{e(b)}</p></li>' for i, (a, b) in enumerate(PROCESS, 1))
half = "".join(f'<li>{e(n)}</li>' for n, _, _ in INDUSTRIES)
page("index", "Acclence | Data and application integration consulting",
     "Acclence connects cloud applications, on-premise systems and data warehouses. 18 years of experience in data and application integration.",
     f"""<section class="hero"><picture><source media="(max-width:760px)" srcset="{IMG}hero-m.webp"><img src="{IMG}hero.webp" alt="" width="1920" height="850" fetchpriority="high"></picture>
<div class="wrap"><div class="hero-text"><h1>Your systems, working as one business</h1>
<p>Acclence plans, builds and supports data and application integration, so every team works from the same trusted data.</p>
<p class="actions"><a class="btn" href="contact-us.html">Discuss your project</a><a class="btn btn-ghost" href="#projects">See our projects</a></p></div></div></section>
<div class="wrap"><ul class="strip">
<li>{icon("shield")}<div><h2>Trusted services</h2><p>Experienced people and proven platforms for every project.</p></div></li>
<li>{icon("clock")}<div><h2>24/7 support</h2><p><a href="mailto:{SITE["email"]}">{SITE["email"]}</a></p></div></li>
<li>{icon("people")}<div><h2>Expert and professional</h2><p>A team that keeps its technical knowledge up to date.</p></div></li></ul></div>
<section class="about"><div class="wrap split"><div><h2>18 years of connecting data and applications</h2>
<p>Application integration keeps your systems in step. Data integration gives you one reliable picture of the business. Most companies need both, and we know how to join them.</p>
<h3>Industries we serve</h3><ul class="ticks">{half}</ul>
<p class="links"><a class="more" href="industries.html">See what we do by industry</a><a class="more" href="about-us.html">More about Acclence</a></p></div>
<div class="collage">{img("about-team", "Acclence consultants at work", 569, 614)}</div></div></section>
{clients()}
<section class="services"><div class="wrap"><h2>Services for your applications and infrastructure</h2>{service_line(SERVICES)}<p class="after"><a class="more" href="services.html">View all services</a></p></div></section>
{cases()}
{why()}
<section class="process"><div class="wrap"><h2>How we work</h2><ol>{steps}</ol></div></section>""")

# ---------- About ----------
stats = "".join(f"<div><dd>{a}</dd><dt>{b}</dt></div>" for a, b in STATS)
page("about-us", "About us | Acclence", "Acclence is a data and application integration consultancy based in Prosper, Texas, with a development center in Bangalore.",
     band("About us") + f"""<section class="about"><div class="wrap split flip"><div class="photo">{img("about-desk", "A consultant reviewing project charts at her desk", 484, 503)}</div>
<div><h2>We make separate systems work together</h2>
<p>Acclence works with clients on data and application integration. We know the difference between the two, and how to connect application and data platforms that were never designed to talk to each other.</p>
<p>Our headquarters are in Prosper, Texas. Our offshore development center is in Bangalore, India.</p>
<dl class="duo"><div><dt>{icon("code")}DevOps and development</dt><dd>We build efficient, easy-to-use interfaces and the digital applications behind them.</dd></div>
<div><dt>{icon("chart")}Automated software and analysis</dt><dd>We use statistical analysis to help you find insight in large volumes of information.</dd></div></dl></div></div></section>
{compare()}
{why()}
<section class="stats"><div class="wrap"><h2>Our experience in numbers</h2><dl>{stats}</dl></div></section>
{clients()}""" + closing())

# ---------- Services ----------
page("services", "Services | Acclence", "BI and data warehousing, cloud integration, big data, technology staffing and automation from Acclence.",
     band("Services") + f'<section class="services"><div class="wrap"><h2>Services for your applications and infrastructure</h2>{service_line(SERVICES + [AUTOMATION])}</div></section>'
     + f'<section class="process"><div class="wrap"><h2>How we work</h2><ol>{steps}</ol></div></section>' + clients() + closing("Not sure which service you need?", "Describe the problem and we will suggest where to start."))
for s in SERVICES:
    extra = ""
    if s["slug"] == "cloud-integration":
        extra = f'<section class="plat-sec mist"><div class="wrap"><h2>Platforms we work with</h2>{platform_cards(PLATFORMS)}</div></section>'
    detail(s, SERVICES, "Our services", "services", "Services", extra)

# ---------- iPaaS ----------
page("solutions", "iPaaS solutions | Acclence", "Implementation of Informatica, MuleSoft, Boomi, Oracle, SnapLogic, Jitterbit, Workato, Celigo and IBM WebSphere.",
     band("iPaaS solutions") + f'<section class="plat-sec"><div class="wrap"><div class="intro"><h2>One platform for all your integrations</h2><p>{e(IPAAS)}</p></div>{platform_cards(PLATFORMS)}</div></section>' + chooser() + cases() + closing("Choosing between platforms?", "Tell us which systems you need to connect and we will help you compare."))
for p in PLATFORMS:
    detail(p, PLATFORMS, "iPaaS solutions", "solutions", "iPaaS solutions", cases(True) if p["slug"] == "mulesoft" else "", head=f'<div class="detail-logo">{logo_or_name(p)}</div>' if p["logo"] else "")

# ---------- Partner / Industries / Careers ----------
partners = ""
for key, site in (("informatica", "informatica.com"), ("workato", "workato.com")):
    p = next(x for x in PLATFORMS if x["logo"] == key)
    partners += (f'<li><div>{logo_or_name(p)}<h3>{e(p["name"])}</h3><p>{e(p["short"])}</p>'
                 f'<p class="links"><a class="more" href="{p["slug"]}.html">Our {e(p["name"])} services</a><a href="https://www.{site}/">Visit {site}</a></p></div></li>')
page("partner", "Partnerships | Acclence", "Acclence partners with Informatica and Workato.",
     band("Partnerships") + f'<section class="plat-sec"><div class="wrap"><div class="intro"><h2>Our partnerships</h2><p>We work with integration vendors whose platforms we know well.</p></div><ul class="platforms two">{partners}</ul></div></section>' + clients() + closing("Interested in partnering with us?", "Tell us about your platform or practice.", "Contact us"))
ind = "".join(f'<li>{icon(i)}<div><h3>{e(n)}</h3><p>{e(d)}</p></div></li>' for n, i, d in INDUSTRIES)
page("industries", "Industries | Acclence", "Data and application integration for manufacturing, logistics, energy, hospitality, non-profits, software and media.",
     band("Industries") + f'<section class="inds"><div class="wrap split"><div class="stick"><h2>What integration can do in your industry</h2><p>Every sector has its own systems and its own gaps between them. These are common places to start.</p><a class="btn" href="contact-us.html">Discuss your project</a></div><ul>{ind}</ul></div></section>' + cases() + clients())
areas = "".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in SERVICES[3]["items"])
page("career", "Careers | Acclence", "Send your CV to Acclence for permanent and contract IT roles.",
     band("Careers") + f'<section class="about"><div class="wrap split"><div><h2>Permanent and contract roles in IT</h2><p>We recruit for our own team and for our clients. Send your CV to our HR team, with a few lines about the kind of work you want.</p><p class="actions"><a class="btn" href="mailto:{SITE["hr_email"]}?subject=CV%3A%20your%20name%20and%20role">Email your CV</a></p><p>Or write to {SITE["hr_email"]}.</p></div><div class="photo">{img("consultant", "A consultant working at his laptop", 1200, 745)}</div></div></section><div class="wrap areas"><h2>Areas we recruit for</h2><dl class="feats">{areas}</dl></div>')

# ---------- Contact ----------
opts = "".join(f'<option value="{s["slug"]}">{e(s["name"])}</option>' for s in SERVICES)
popts = "".join(f'<option value="{s["slug"]}">{e(s["name"])}</option>' for s in PLATFORMS)
page("contact-us", "Contact us | Acclence", "Contact Acclence in Prosper, Texas, Australia or Bangalore, or send a message about your project.",
     band("Contact us") + f"""<div class="contact"><div class="wrap"><div class="addr"><h2>Our offices</h2><dl>
<div>{icon("pin")}<dt>Headquarters, North America</dt><dd>{SITE["hq"]}<br><a href="https://www.google.com/maps/search/?api=1&amp;query={SITE["hq"].replace(" ", "+").replace("#", "%23").replace(",", "%2C")}">Open in Google Maps</a></dd></div>
<div>{icon("pin")}<dt>Australia</dt><dd>{SITE["australia"]}</dd></div>
<div>{icon("pin")}<dt>Offshore development</dt><dd>{SITE["offshore"]}</dd></div>
<div>{icon("mail")}<dt>Email</dt><dd><a href="mailto:{SITE["email"]}">{SITE["email"]}</a><br><a href="mailto:{SITE["hr_email"]}">{SITE["hr_email"]}</a> for careers</dd></div></dl></div>
<div class="form-side"><h2>Send us a message</h2>
<form id="contact" data-endpoint="{e(SITE["form_endpoint"])}" data-mail="{SITE["email"]}" action="mailto:{SITE["email"]}" method="post" enctype="text/plain">
<p class="need">All fields are needed unless marked optional.</p>
<div class="fields"><label>Full name<input name="name" autocomplete="name" required></label>
<label>Email address<input type="email" name="email" autocomplete="email" required></label>
<label><span>Phone number <small>(optional)</small></span><input type="tel" name="phone" autocomplete="tel"></label>
<label>What is it about?<select name="topic"><option value="">General question</option><optgroup label="Services">{opts}</optgroup><optgroup label="iPaaS solutions">{popts}</optgroup></select></label>
<label class="wide">Message<textarea name="message" rows="6" required></textarea></label></div>
<button class="btn" type="submit">Send message</button><p class="status" role="status"></p></form></div></div></div>""")

# ---------- 404, extras ----------
(OUT / "404.html").write_text("""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Acclence</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;padding:24px;font:18px/1.6 Poppins,system-ui,sans-serif;color:#263045;background:#f3f6fb}h1{font-size:40px;line-height:1.15;margin:0 0 12px}a{color:#b9450d;font-weight:600}</style></head>
<body><h1>We can’t find that page</h1><p>It may have moved. <a id="home" href="/">Go to the Acclence home page</a>.</p>
<script>if(/\\.github\\.io$/.test(location.hostname)){var s=location.pathname.split("/")[1];document.getElementById("home").href="/"+(s?s+"/":"")}</script></body></html>
""", encoding="utf-8")
(OUT / ".nojekyll").touch()
sm = OUT / "sitemap.xml"
if SITE["staging"]:
    sm.unlink(missing_ok=True)
else:
    sm.write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f'<url><loc>https://acclence.com/{"" if p == "index" else p + ".html"}</loc></url>\n' for p in pages) + "</urlset>\n")
print(f"Built {len(pages)} pages + 404 into {OUT}")
