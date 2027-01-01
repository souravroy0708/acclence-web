"""What the website assistant knows. Everything comes from the website's own content, so it cannot make things up.

build.py writes the result to assets/js/assistant.json. Add your own questions to EXTRA.
An entry: question, answer, [(link text, page)], extra words that visitors may use.
"""
from content import CASES, CHOOSER, FAQ, PLATFORM_MORE, PLATFORMS, SERVICES, SITE
from insights import GUIDES

EXTRA = [
    ("What does Acclence do?", "We connect the systems a business runs on, so data is entered once and reports agree. Our services are BI and data warehousing, cloud integration, big data and technology staffing.",
     [("See our services", "services"), ("About us", "about-us")], "company about services offer provide business acclence"),
    ("How much does a project cost?", "It depends on your systems and the scope, so we discuss it with you directly. Tell us what you want to connect, and our team will reply by email.",
     [("Contact us", "contact-us")], "price pricing cost costs quote budget rate fee fees charge estimate expensive"),
    ("How long does a project take?", "It depends on the systems and the scope. After a first meeting you receive a plan with our approach, the scope and the next steps.",
     [("How to prepare", "prepare-integration-project")], "long time duration weeks months timeline deadline start quickly fast schedule"),
    ("How do you work with clients?", "You describe the problem, we meet to talk it through, and you receive a plan to review. Then we build, test and support the solution with your team.",
     [("How we work", "services")], "process steps approach method begin start next happens"),
    ("How can I contact you?", f"Write to {SITE['email']}, or leave a message here. For careers, write to {SITE['hr_email']}.",
     [("Contact us", "contact-us")], "contact whatsapp chat email mail phone call telephone number reach talk speak person human agent someone support"),
    ("Where are your offices?", f"Headquarters: {SITE['hq']}. Australia: {SITE['australia']}. Offshore development: {SITE['offshore']}.",
     [("See our offices", "contact-us")], "office offices address location located where city texas usa america australia india bangalore map visit"),
    ("Do you have open jobs?", f"We recruit for permanent and contract roles in IT, for our own team and for clients. Send your CV to {SITE['hr_email']}.",
     [("Careers", "career")], "hiring hire job jobs career careers vacancy hiring work apply cv resume internship recruit position"),
    ("Who are your partners?", "We partner with Informatica and Workato, and we work with nine integration platforms in total.",
     [("Our partnerships", "partner"), ("Compare the platforms", "solutions")], "partner partners partnership vendor certified"),
    ("Which industries do you work in?", "Manufacturing, food and beverages, restaurants and hospitality, transportation and logistics, energy, non-profits, software, and media. We have worked in retail too.",
     [("See industries", "industries")], "industry industries sector retail logistics manufacturing energy hospitality media"),
    ("Can I see your work?", "Yes. Three projects are on the website, with the problem, the architecture diagram and the result: a logistics company, a retailer and a manufacturer.",
     [("See our work", "case-studies")], "see show past case study studies results example examples project projects portfolio clients customers reference proof"),
    ("Can you connect Salesforce, SAP or other business applications?", "Yes. In our retail project we connected Shopify, Salesforce, Marketo and SAP. In our logistics project we connected Salesforce, a mainframe and a customs portal. Tell us which systems you use.",
     [("See our work", "case-studies"), ("Compare the platforms", "solutions")], "integrate connect salesforce sap shopify marketo erp crm mainframe as400 application system sync link"),
    ("Can you connect NetSuite?", "Yes. Celigo and Workato are good places to start, because both connect NetSuite to other applications.", [("About Celigo", "celigo"), ("About Workato", "workato")], "netsuite integrate connect"),
    ("Do you work with AWS, Azure or Google Cloud?", "Yes. Our consultants integrate data to AWS, Azure, Google and Oracle, and to new cloud platforms as they appear.", [("Cloud integration", "cloud-integration")], "aws azure google amazon microsoft cloud lake s3"),
    ("Do you build apps or websites?", "Our services are integration, data and staffing, so app and website development is not listed on this website. Our team can tell you if they can help with your project.",
     [("See our services", "services"), ("Contact us", "contact-us")], "build develop development mobile app apps android ios website web design software custom"),
    ("Can you find technical people for our project?", "Yes. We find, screen and place permanent and contract professionals in development, infrastructure, functional IT, and data and analytics.",
     [("Technology staffing", "technology-staffing")], "engineer developer java contract contractor staff staffing people hire consultant resource talent recruit analyst administrator"),
    ("Do you offer support?", f"Yes, we offer 24/7 support. Write to {SITE['email']}.", [("Contact us", "contact-us")], "support maintenance help desk monitoring issue problem urgent"),
]


def knowledge(whatsapp=""):
    out = [dict(q=q, a=a, links=l + ([("Chat on WhatsApp", whatsapp)] if whatsapp and "contact you" in q else []), k=k) for q, a, l, k in EXTRA]
    out += [dict(q=q, a=a, links=[("Contact us", "contact-us")] if "platform" not in q else [("Compare the platforms", "solutions")], k="") for q, a in FAQ]
    for s in SERVICES:
        out.append(dict(q=s["name"], a=s["lead"] if "lead" in s else s["short"], links=[(f"About {s['name']}", s["slug"])], k=" ".join(a for a, _ in s["items"])))
    for p in PLATFORMS:
        out.append(dict(q=p["name"], a=p["short"] + " A good fit when: " + " ".join(PLATFORM_MORE.get(p["slug"], ([], []))[0][:2]), links=[(f"About {p['name']}", p["slug"]), ("Compare the platforms", "solutions")], k="platform tool ipaas " + " ".join(a for a, _ in p["items"])))
        for q, a in PLATFORM_MORE.get(p["slug"], ([], []))[1]:
            q = q if p["name"].split()[0].lower() in q.lower() or "Snap" in q or "Cast Iron" in q else f"{p['name']}: {q[0].lower() + q[1:]}"
            out.append(dict(q=q, a=a, links=[(f"About {p['name']}", p["slug"])], k=""))
    for g in GUIDES:
        out.append(dict(q=g["title"], a=" ".join(g["short"][:2]), links=[("Read the guide", g["slug"])], k=g["lead"]))
    for c in CASES:
        r = " and ".join(f"{a} {b}" for a, b in c["results"])
        out.append(dict(q=f"{c['tab']}: {c['title']}", a=f"{c['build']} Result: {r}.", links=[("See the project", f"case-studies#{c['id']}")], k=c["tab"] + " case study project"))
    names = {p["slug"]: p["name"] for p in PLATFORMS}
    needs = [dict(need=n, links=[(names[s], s) for s in slugs]) for n, slugs in CHOOSER]
    short = [dict(name=p["name"], slug=p["slug"], a=p["short"]) for p in PLATFORMS]
    return dict(platforms=short, items=out, needs=needs, mail=SITE["email"], booking=SITE["booking"], whatsapp=whatsapp.split("?")[0])
