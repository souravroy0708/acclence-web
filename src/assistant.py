"""What the website assistant knows. Everything comes from the website's own content, so it cannot make things up.

build.py writes the result to assets/js/assistant.json. Add your own questions to EXTRA.
An entry: question, answer, [(link text, page)], extra words that visitors may use.
"""
from content import CASES, CHOOSER, COMPARE, FAQ, INDUSTRIES, PLATFORM_MORE, PLATFORMS, PRINCIPLES, PROCESS, SERVICES, SITE, STATS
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
     [("Our partnerships", "partner"), ("Compare the platforms", "solutions")], "partner partners partnership vendor"),
    ("Which industries do you work in?", "Manufacturing, food and beverages, restaurants and hospitality, transportation and logistics, energy, non-profits, software, and media. We have worked in retail too.",
     [("See industries", "industries")], "industry industries sector retail logistics manufacturing energy hospitality media"),
    ("Can I see your work?", "Yes. Three projects are on the website, with the problem, the architecture diagram and the result: a logistics company, a retailer and a manufacturer.",
     [("See our work", "case-studies")], "see show past case study studies results example examples project projects portfolio clients customers reference proof"),
    ("Can you connect Salesforce, SAP or other business applications?", "Yes. In our retail project we connected Shopify, Salesforce, Marketo and SAP. In our logistics project we connected Salesforce, a mainframe and a customs portal. Tell us which systems you use.",
     [("See our work", "case-studies"), ("Compare the platforms", "solutions")], "integrate connect salesforce sap shopify marketo erp crm mainframe as400 application system sync link"),
    ("Can you connect NetSuite?", "Yes. Celigo and Workato are good places to start, because both connect NetSuite to other applications.", [("About Celigo", "celigo"), ("About Workato", "workato")], "netsuite integrate connect"),
    ("Do you work with AWS, Azure or Google Cloud?", "Yes. Our consultants integrate data to AWS, Azure, Google and Oracle, and to new cloud platforms as they appear.", [("Cloud integration", "cloud-integration")], "aws azure google amazon microsoft cloud lake s3"),
    ("Do you build apps or websites?", "Our services are integration, data and staffing, so app and website development is not listed on this website. Our team can tell you if they can help with your project.",
     [("See our services", "services"), ("Contact us", "contact-us")], "build develop development app android ios website web design software"),
    ("How do we start?", "Tell us what is not working, in your own words. You do not need a specification. Then we meet to talk it through, and you receive a plan to review.",
     [("Contact us", "contact-us"), ("How to prepare", "prepare-integration-project")], "start begin started first step next"),
    ("Do you have certifications?", "No certifications are listed on this website. We partner with Informatica and Workato. Ask our team about the certificates you need.",
     [("Our partnerships", "partner"), ("Contact us", "contact-us")], "certified certification certificate iso soc accredited qualified"),
    ("Who are your clients?", "The website shows logos of companies such as Cox, Helen of Troy, Industria, MKD Electric, Coastal, K2, Dolby and WWE. Our case studies describe clients by industry, not by name.",
     [("See our work", "case-studies")], "client clients company companies reference logo brand cox dolby wwe"),
    ("Do you build dashboards and reports?", "Yes. We build and set up reports, dashboards, scorecards and visualizations, and we bring the data together behind them. Tell our team which reporting tool you use.",
     [("BI & Data Warehousing", "bi-data-warehousing")], "dashboard report reporting tableau power bi visualization analytics scorecard kpi chart"),
    ("Can you migrate our data?", "Yes. Our architects and migration specialists help you move, cleanse and manage data. We also help you move from one BI platform to another.",
     [("Cloud integration", "cloud-integration"), ("BI & Data Warehousing", "bi-data-warehousing")], "migrate migration move transfer data cloud"),
    ("Which big data technologies do you work with?", "Our big data page shows a stack with Hadoop, Spark, Kafka, Hive, HBase, Cassandra, Storm and others. Start with the question you want to answer, and we will work back to the technology.",
     [("Big data", "big-data")], "hadoop spark kafka hive hbase cassandra storm flume sqoop pig mahout big data technology stack"),
    ("Why should we choose Acclence?", "We have 18 years of experience in data and application integration. We start with your systems and not with a product, we keep what already works, and we plan for what can go wrong. Three projects on this website show the results.",
     [("See our work", "case-studies"), ("About us", "about-us")], "why choose trust better different advantage experience years best reason"),
    ("Is our data secure?", "Security is part of how we plan an integration: who may reach which system, what is logged, and what happens when something fails. Tell our team about your requirements, and they will answer for your situation.",
     [("Contact us", "contact-us")], "security secure safe safety encryption gdpr compliance privacy protect confidential hipaa"),
    ("Do you have an app or product to buy?", "No product is listed on this website. We provide services: we design, build and support integrations on platforms such as MuleSoft, Boomi and Workato.", [("See our services", "services")], "product buy license licence software purchase sell demo trial"),
    ("Can you train our team?", "Training is not listed as a service on this website. Our team can tell you what is possible for your project.", [("Contact us", "contact-us")], "train training course learn teach workshop certification"),
    ("Can you take over an existing integration?", "Tell us which platform it runs on and what does not work. Our team will reply by email and say if we can help.", [("Contact us", "contact-us")], "take existing broken fix failing repair rescue migrate migration replace upgrade"),
    ("Can you find technical people for our project?", "Yes. We find, screen and place permanent and contract professionals in development, infrastructure, functional IT, and data and analytics.",
     [("Technology staffing", "technology-staffing")], "engineer developer java contract contractor staff staffing people hire consultant resource talent recruit analyst administrator"),
    ("Do you offer support?", f"Yes, we offer 24/7 support. Write to {SITE['email']}.", [("Contact us", "contact-us")], "support maintenance help desk monitoring issue problem urgent"),
]


# Plain explanations of common terms. General knowledge, in the same words as the rest of the website
TERMS = [
    ("What is iPaaS?", "iPaaS means integration platform as a service. It is a cloud platform where you build, run and monitor the connections between your applications, instead of writing each connection by hand.", [("Compare nine platforms", "solutions")], "ipaas integration platform service definition meaning"),
    ("What is an API?", "An API is a controlled way for one application to ask another for data or an action. With APIs, systems can exchange information without anyone retyping it.", [("Systems without an API", "systems-without-api")], "api apis interface definition meaning"),
    ("What is RPA?", "RPA means robotic process automation. A software robot uses an application through its screens, as a person would. It helps when a system has no API.", [("See how we used it", "case-studies#logistics")], "rpa robot robotic bot screen automation definition meaning"),
    ("What is ETL?", "ETL means extract, transform, load. Data is taken from your systems, cleaned and put in one format, then loaded into a data warehouse for reporting.", [("BI & Data Warehousing", "bi-data-warehousing")], "etl elt extract transform load definition meaning"),
    ("What is a data warehouse?", "A data warehouse is one place that brings together data from several systems, prepared for reporting. Every report then starts from the same numbers.", [("BI & Data Warehousing", "bi-data-warehousing")], "warehouse dwh datawarehouse definition meaning"),
    ("What is master data management?", "Master data management (MDM) keeps one agreed record for each customer, product or supplier, and shares it with every system that needs it.", [("About Informatica Cloud", "informatica-cloud")], "mdm master golden record definition meaning"),
    ("What is OCR?", "OCR means optical character recognition. It reads text from scans and images, so the data can be used by other systems.", [("See how we used it", "case-studies#logistics")], "ocr scan scanned pdf document read definition meaning"),
    ("What is B2B integration?", "B2B integration exchanges documents such as orders and invoices directly between your systems and those of suppliers, customers and partners.", [("About Boomi", "dell-boomi")], "b2b edi supplier trading partner exchange definition meaning"),
    ("What is SaaS?", "SaaS means software as a service: an application you use over the internet, such as Salesforce, without installing it on your own servers.", [("Cloud integration", "cloud-integration")], "saas software service subscription definition meaning"),
    ("What is the difference between application and data integration?", "Application integration keeps systems in step, for example when an order in the online store updates stock. Data integration collects data from several systems to give one reliable picture for reports. Many companies need both.", [("See the comparison", "about-us")], "difference versus application data integration eai compare"),
    ("What is system integration?", "Integration connects the applications a business uses, so information entered once reaches every system that needs it.", [("Cloud integration", "cloud-integration")], "integration definition meaning why need benefit benefits advantage"),
]

# More words that visitors may use for the common questions in content.py
FAQ_WORDS = {"Do we have to replace our current systems": "replace replacing keep new erp sap crm instead remove", "What if one of our systems has no API": "mainframe old legacy api without as400 terminal",
             "Can you work with both cloud and on-premise systems": "hybrid server servers own data center local private"}


def details():
    """The detail on each page, so that specific questions find a specific answer."""
    out = []
    def add(q, a, text, page, k=""):
        a = a if isinstance(a, str) else ". ".join(a) + "."
        out.append(dict(q=q, a=a, links=[(text, page)], k=k, d=1))
    for s in SERVICES:
        for a, b in s["items"]:
            add(f"{s['name']}: {a}", b, f"About {s['name']}", s["slug"])
    for p in PLATFORMS:
        for a, b in p["items"]:
            add(f"{p['name']}: {a}", b, f"About {p['name']}", p["slug"])
    for n, _, d, x in INDUSTRIES:
        add(n, f"{d} Systems that often need connecting: {x}.", "See industries", "industries", "industry sector")
    for c in CASES:
        page = f"case-studies#{c['id']}"
        add(f"{c['tab']} project: the challenge", c["problem"], "See the project", page, c["systems"] + " problem")
        add(f"{c['tab']} project: the results", " ".join(c["outcomes"]), "See the project", page, "result outcome benefit roi saving improvement " + c["systems"])
        if "steps" in c:
            add(f"{c['tab']} project: how it works", " ".join(c["steps"]), "See the project", page, "manual filing paper document scan " + c["systems"])
        add(f"{c['tab']} project: systems and approach", f"Systems connected: {c['systems']}. Approach: {c['approach']}.", "See the project", page, "technology architecture stack")
    for g in GUIDES:
        head = g["title"]
        for b in g["blocks"]:
            if b[0] == "h":
                head = b[1]
            elif b[0] == "p" and not head.startswith("Try it"):
                add(head, b[1], "Read the guide", g["slug"], g["title"])
            elif b[0] == "ul":
                add(head, " ".join(b[1]), "Read the guide", g["slug"], g["title"])
            elif b[0] == "table":
                for r in b[2]:
                    add(f"{head}: {r[0]}", " ".join(f"{h}: {x}." for h, x in zip(b[1][1:], r[1:])), "Read the guide", g["slug"], g["title"])
    for _, a, b in PRINCIPLES:
        add(a, b, "About us", "about-us", "approach why choose different trust")
    return out


ONLY_WITH = {"Do you build apps or websites?": "build develop make create design redesign code program"}


def knowledge(whatsapp=""):
    out = [dict(q=q, a=a, links=l + ([("Chat on WhatsApp", whatsapp)] if whatsapp and "contact you" in q else []), k=k) for q, a, l, k in EXTRA + TERMS]
    out += [dict(q=q, a=a, links=[("Contact us", "contact-us")] if "platform" not in q else [("Compare the platforms", "solutions")], k=FAQ_WORDS.get(q.split("?")[0], "")) for q, a in FAQ]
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
    for x in out:
        if x["q"] in ONLY_WITH:
            x["n"] = ONLY_WITH[x["q"]]
    short = [dict(name=p["name"], slug=p["slug"], a=p["short"]) for p in PLATFORMS]
    return dict(platforms=short, services=[dict(name=s["name"], slug=s["slug"]) for s in SERVICES], items=out + details(), needs=needs, mail=SITE["email"], booking=SITE["booking"], whatsapp=whatsapp.split("?")[0])
