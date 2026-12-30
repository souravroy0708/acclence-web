"""Diagrams, drawn from data. Edit the data at the end of this file, then run: python3 src/build.py

Each graph is an SVG. Small screens can swipe it, and every graph has a text version for people who prefer or need it.
"""
from html import escape as e

LINE = 17


def _box(n):
    lines = n["label"].split("|")
    sub = n.get("sub", "").split("|") if n.get("sub") else []
    h = n.get("h") or max(46, 22 + LINE * len(lines) + 15 * len(sub))
    w = n.get("w", 150)
    return n["x"] - w / 2, n["y"] - h / 2, w, h, lines, sub


def graph(key, title, size, nodes, edges, groups=(), legend=(), note=""):
    """nodes: id -> dict(x, y, label, sub, kind, w, h). '|' breaks a line.
    edges: (from, to, label, kind, options). Options: 'both' ways, 'quiet' label (list only), 'plain' without arrows.
    groups: id -> (title, x, y, w, h, member ids)"""
    W, H = size
    groups = dict(groups)
    rect = {k: _box(n)[:4] for k, n in nodes.items()}
    rect.update({k: g[1:5] for k, g in groups.items()})
    edges = [(tuple(x) + ("", "", ""))[:5] for x in edges]
    # which side each edge uses, and an even spread of the connection points
    ports = {}
    for i, (a, b, *_) in enumerate(edges):
        right = rect[a][0] + rect[a][2] / 2 < rect[b][0] + rect[b][2] / 2
        ports.setdefault((a, right), []).append((rect[b][1] + rect[b][3] / 2, i, "a"))
        ports.setdefault((b, not right), []).append((rect[a][1] + rect[a][3] / 2, i, "b"))
    at = {}
    for (n, right), use in ports.items():
        x, y, w, h = rect[n]
        gap = min(14, (h - 16) / len(use))
        for k, (_, i, end) in enumerate(sorted(use)):
            at[i, end] = (x + w if right else x, y + h / 2 + (k - (len(use) - 1) / 2) * gap)
    cols = sorted({round(rect[a][0]) for a, *_ in edges})
    out = []
    for g, (t, x, y, w, h, _) in groups.items():
        out.append(f'<g class="g-group"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6"/><text x="{x + w / 2}" y="{y + 22}">{e(t)}</text></g>')
    labels = []
    for i, (a, b, label, kind, opt) in enumerate(edges):
        (x1, y1), (x2, y2) = at[i, "a"], at[i, "b"]
        s = 1 if x2 > x1 else -1
        plain = "plain" in opt
        ex1, ex2 = x1 + (3 * s if "both" in opt else 0), x2 - (0 if plain else 3 * s)
        d = max(24, abs(x2 - x1) * .5) * s
        path = f"M{ex1:.0f} {y1:.0f}C{ex1 + d:.0f} {y1:.0f} {ex2 - d:.0f} {y2:.0f} {ex2:.0f} {y2:.0f}"
        mark = "" if plain else ' marker-end="url(#a-%s)"' % (kind or "line") + (' marker-start="url(#a-%s)"' % (kind or "line") if "both" in opt else "")
        out.append(f'<g class="g-edge {kind}" data-a="{a}" data-b="{b}" style="--i:{cols.index(round(rect[a][0]))}"><path d="{path}"{mark}/><path class="pulse" pathLength="1" d="{path}"/></g>')
        if label and "quiet" not in opt:
            ls = label.split("|")
            mx, my = (x1 + x2) / 2, (y1 + y2) / 2 - (len(ls) - 1) * 7 + 4
            labels.append(f'<text class="g-label" data-a="{a}" data-b="{b}" y="{my:.0f}">' + "".join(f'<tspan x="{mx:.0f}" dy="{0 if k == 0 else 15}">{e(t)}</tspan>' for k, t in enumerate(ls)) + "</text>")
    out += labels
    for k, n in nodes.items():
        x, y, w, h, lines, sub = _box(n)
        step = 24 if n.get("kind") == "hub" else LINE
        ty = n["y"] - ((len(lines) - 1) * step + len(sub) * 15) / 2 + 5
        t = "".join(f'<tspan x="{n["x"]}" y="{ty + j * step:.0f}">{e(s)}</tspan>' for j, s in enumerate(lines))
        t += "".join(f'<tspan class="g-sub" x="{n["x"]}" y="{ty + (len(lines) - 1) * step + (j + 1) * 16:.0f}">{e(s)}</tspan>' for j, s in enumerate(sub))
        out.append(f'<g class="g-node {n.get("kind", "")}" data-id="{k}"><rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4"/><text>{t}</text></g>')
    kinds = sorted({x[3] or "line" for x in edges})
    defs = "".join(f'<marker id="a-{k}" class="g-arrow {k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1 9 5 1 9z"/></marker>' for k in kinds)
    svg = f'<svg class="graph" viewBox="0 0 {W} {H}" aria-hidden="true"><defs>{defs}</defs>{"".join(out)}</svg>'.replace("#a-", f"#{key}-").replace('id="a-', f'id="{key}-')

    # the same information as a list
    name = {k: n["label"].replace("|", " ") for k, n in nodes.items()}
    name.update({k: g[0] for k, g in groups.items()})
    member = {m: g for g, v in groups.items() for m in v[5]}
    stages, order = [], sorted(nodes, key=lambda k: (nodes[k]["x"], nodes[k]["y"]))
    for k in order:
        g = member.get(k)
        head = name[g] if g else None
        if g and any(x[0] == g for x in stages):
            next(x for x in stages if x[0] == g)[2].append(k)
        else:
            stages.append([g or k, head, [k]])

    def link(src):
        t = []
        for a, b, label, kind, opt in edges:
            if a == src and "plain" not in opt:
                w = label.replace("|", " ")
                t.append(("Works both ways with " if "both" in opt else "Connects to ") + name[b] + (f" ({w})" if w else ""))
        return "".join(f"<span>{e(x)}</span>" for x in t)

    items = ""
    for sid, head, ks in stages:
        inner = "".join(f'<li><strong>{e(name[k])}</strong>' + (f'<span>{e(nodes[k]["sub"].replace("|", " "))}</span>' if nodes[k].get("sub") else "") + link(k) + "</li>" for k in ks)
        items += (f'<li class="stage"><p>{e(head)}</p><ul>{inner}</ul>{link(sid)}</li>' if head else inner)
    leg = f'<p class="legend">{"".join(f"<span class={k}>{e(t)}</span>" for k, t in legend)}</p>' if legend else ""
    cap = f"<p>{e(note)}</p>" if note else ""
    return (f'<figure class="diagram"><figcaption><h3>{e(title)}</h3>{cap}</figcaption>{leg}<div class="swipe" tabindex="0" role="region" aria-label="{e(title)}, diagram">{svg}</div>'
            f'<details class="as-text"><summary>Read this diagram as text</summary><ul class="graph-list">{items}</ul></details></figure>')


def hub(key, title, centre, left, right, note="", arrows=False, sub=""):
    """A centre with topics on both sides. A topic is a text, or (text, examples)."""
    rows = max(len(left), len(right))
    H = rows * 84 + 20
    nodes, edges = {"hub": dict(x=390, y=H / 2, label=centre, sub=sub, kind="hub", w=190, h=130)}, []
    for side, x, topics in (("l", 112, left), ("r", 668, right)):
        for i, t in enumerate(topics):
            t, ex = t if isinstance(t, tuple) else (t, "")
            nodes[f"{side}{i}"] = dict(x=x, y=(i + .5) * H / len(topics), label=t, sub=ex, w=208)
            edges.append(("hub", f"{side}{i}", "", "", "" if arrows else "plain"))
    html = graph(key, title, (780, H), nodes, edges, note=note).replace('class="diagram"', 'class="diagram hubbed"')
    topics = "".join(f"<li><strong>{e(t.replace('|', ' '))}</strong>" + (f"<span>{e(x)}</span>" if x else "") + "</li>" for t, x in (t if isinstance(t, tuple) else (t, "") for t in left + right))
    start, end = html.index('<details class="as-text">'), html.index("</figure>")
    return html[:start] + f'<div class="hub-list"><p>{e(centre.replace("|", " "))}</p><ul>{topics}</ul></div>' + html[end:]


def board(title, groups, note="", head=None):
    """Labelled groups of items. An item is a text, or (text, detail)."""
    def item(t):
        t, d = t if isinstance(t, tuple) else (t, "")
        return f"<li><strong>{e(t)}</strong>" + (f"<span>{e(d)}</span>" if d else "") + "</li>"
    top = f'<p class="board-head">{e(head)}</p>' if head else ""
    cap = f"<p>{e(note)}</p>" if note else ""
    cols = "".join(f'<div><h4>{e(h)}</h4><ul>{"".join(item(t) for t in ts)}</ul></div>' for h, ts in groups)
    return f'<figure class="diagram"><figcaption><h3>{e(title)}</h3>{cap}</figcaption>{top}<div class="board">{cols}</div></figure>'


def stack(title, rows, note=""):
    """Layers of a technology stack, top to bottom. A row: (layer, what it does, [items or (base, [tools])])"""
    out = ""
    for layer, does, items in rows:
        cells = "".join(f'<li class="on"><ul>{"".join(f"<li>{e(t)}</li>" for t in i[1])}</ul><strong>{e(i[0])}</strong></li>' if isinstance(i, tuple) else f"<li><strong>{e(i)}</strong></li>" for i in items)
        out += f'<li><div><h4>{e(layer)}</h4><p>{e(does)}</p></div><ul>{cells}</ul></li>'
    return f'<figure class="diagram"><figcaption><h3>{e(title)}</h3><p>{e(note)}</p></figcaption><ol class="stack">{out}</ol></figure>'


def tiers(title, rows, note=""):
    """A pyramid: the first row is the top."""
    out = "".join(f'<li style="--w:{44 + i * 28}%"><strong>{e(n)}</strong><ul>{"".join(f"<li>{e(t)}</li>" for t in ts)}</ul></li>' for i, (n, ts) in enumerate(rows))
    return f'<figure class="diagram"><figcaption><h3>{e(title)}</h3><p>{e(note)}</p></figcaption><ol class="tiers">{out}</ol></figure>'


# ------------------------------------------------------------------ data

M = "core"  # MuleSoft components

ARCHITECTURE = {
    "logistics": graph("lg", "How the documents travel", (1200, 500), {
        "email": dict(x=95, y=125, label="Email"), "s3": dict(x=95, y=225, label="S3 bucket"),
        "mule": dict(x=390, y=175, label="MuleSoft|Process APIs", kind=M, h=76),
        "ocr": dict(x=690, y=60, label="OCR service"),
        "sfapi": dict(x=690, y=175, label="Salesforce|System API", kind=M),
        "ctl": dict(x=690, y=410, label="RPA bot|controller"), "bots": dict(x=915, y=410, label="RPA bots"),
        "sf": dict(x=1110, y=175, label="Salesforce Cloud"),
        "as400": dict(x=1110, y=355, label="AS/400|mainframe", w=130), "customs": dict(x=1110, y=465, label="Web customs|portal", w=130)},
        [("email", "mule", "document|and data"), ("s3", "mule", "document|and data"), ("mule", "ocr", "send for OCR"), ("mule", "sfapi", "API call"),
         ("mule", "ctl", "trigger|automation"), ("sfapi", "sf", "data sync"), ("ctl", "bots", "dispatch|tasks"),
         ("bots", "as400", "automate mainframe tasks", "", "quiet"), ("bots", "customs", "automate web tasks", "", "quiet")],
        {"in": ("Inbound sources", 8, 60, 174, 215, ["email", "s3"]), "rpa": ("RPA layer", 596, 325, 408, 140, ["ctl", "bots"])},
        note="MuleSoft orchestrates everything. The RPA bots automate the mainframe tasks and the web tasks that no API can reach."),
    "retail": graph("rt", "How the applications share data", (1200, 545), {
        "dash": dict(x=95, y=190, label="Internal|dashboard", w=140), "app": dict(x=95, y=390, label="Analytics app", w=140),
        "xd": dict(x=345, y=190, label="Dashboard|Experience API", kind=M), "xa": dict(x=345, y=390, label="Analytics|Experience API", kind=M),
        "o2c": dict(x=600, y=120, label="Order-to-Cash|Process API", kind=M), "sync": dict(x=600, y=290, label="Customer Sync|Process API", kind=M),
        "camp": dict(x=600, y=460, label="Campaign|Performance|Process API", kind=M),
        "s1": dict(x=890, y=95, label="SAP|System API", kind=M, w=140), "s2": dict(x=890, y=225, label="Salesforce|System API", kind=M, w=140),
        "s3": dict(x=890, y=355, label="Shopify|System API", kind=M, w=140), "s4": dict(x=890, y=485, label="Marketo|System API", kind=M, w=140),
        "a1": dict(x=1115, y=95, label="SAP", w=130), "a2": dict(x=1115, y=225, label="Salesforce", w=130),
        "a3": dict(x=1115, y=355, label="Shopify", w=130), "a4": dict(x=1115, y=485, label="Marketo", w=130)},
        [("dash", "xd", "dashboard|interaction", "", "both"), ("xa", "app", "analytics|feed"),
         ("xd", "o2c", "", "", "both"), ("xd", "sync", "", "", "both"), ("xa", "sync", "", "", "both"), ("xa", "camp", "", "", "both"),
         ("o2c", "s1", "order information", "order", "both quiet"), ("o2c", "s2", "order information", "order", "both quiet"),
         ("sync", "s1", "customer information", "customer", "both quiet"), ("sync", "s2", "customer information", "customer", "both quiet"), ("sync", "s3", "customer information", "customer", "both quiet"),
         ("camp", "s3", "marketing information", "marketing", "both quiet"), ("camp", "s4", "marketing information", "marketing", "both quiet"),
         ("s1", "a1", "", "", "both"), ("s2", "a2", "", "", "both"), ("s3", "a3", "", "", "both"), ("s4", "a4", "", "", "both")],
        {"g1": ("Experience layer", 10, 120, 170, 320, ["dash", "app"]), "g2": ("Experience API layer", 255, 120, 180, 320, ["xd", "xa"]),
         "g3": ("Process API layer", 500, 45, 200, 465, ["o2c", "sync", "camp"]), "g4": ("System API layer", 805, 25, 170, 510, ["s1", "s2", "s3", "s4"]),
         "g5": ("SaaS applications", 1035, 25, 160, 510, ["a1", "a2", "a3", "a4"])},
        legend=[("order", "Order information"), ("customer", "Customer information"), ("marketing", "Marketing information")]),
    "manufacturing": graph("mf", "How new applications reach the legacy systems", (1200, 435), {
        "c1": dict(x=100, y=105, label="Analytics portal"), "c2": dict(x=100, y=235, label="Customer portal", sub="web and mobile"), "c3": dict(x=100, y=365, label="Supplier platform"),
        "x1": dict(x=350, y=105, label="Analytics API", kind=M), "x2": dict(x=350, y=235, label="Customer|Portal API", kind=M), "x3": dict(x=350, y=365, label="Supplier API", kind=M),
        "p1": dict(x=600, y=165, label="Production|Order API", kind=M), "p2": dict(x=600, y=305, label="Inventory|Availability API", kind=M),
        "s1": dict(x=850, y=165, label="ERP|System API", kind=M), "s2": dict(x=850, y=305, label="MES|System API", kind=M),
        "b1": dict(x=1100, y=105, label="Legacy ERP"), "b2": dict(x=1100, y=225, label="Legacy|data center"), "b3": dict(x=1100, y=365, label="Legacy MES")},
        [("c1", "x1"), ("c2", "x2"), ("c3", "x3"), ("x1", "p2"), ("x2", "gp"), ("x3", "gp"), ("p1", "gs"), ("p2", "gs"), ("s1", "b1"), ("s1", "b2"), ("s2", "b3")],
        {"gc": ("Consumers", 10, 35, 180, 390, ["c1", "c2", "c3"]), "gx": ("Experience API layer", 260, 35, 180, 390, ["x1", "x2", "x3"]),
         "gp": ("Process API layer", 510, 95, 180, 270, ["p1", "p2"]), "gs": ("System API layer", 760, 95, 180, 270, ["s1", "s2"]),
         "gb": ("Backend systems", 1010, 35, 180, 390, ["b1", "b2", "b3"])}),
}

VISUALS = {
    "bi-data-warehousing": [graph("bi", "From scattered data to daily decisions", (780, 330), {
        "op": dict(x=72, y=55, label="Operational|system", w=130), "erp": dict(x=72, y=135, label="ERP", w=130), "crm": dict(x=72, y=215, label="CRM", w=130), "ff": dict(x=72, y=295, label="Flat files", w=130),
        "etl": dict(x=257, y=175, label="ETL", sub="extraction,|transformation,|loading", kind=M, w=120, h=130),
        "m": dict(x=470, y=100, label="Metadata"), "s": dict(x=470, y=175, label="Summary data"), "r": dict(x=470, y=250, label="Raw data"),
        "o": dict(x=705, y=75, label="OLAP analysis", w=130), "rep": dict(x=705, y=175, label="Reporting", w=130), "dm": dict(x=705, y=275, label="Data mining", w=130)},
        [("op", "etl"), ("erp", "etl"), ("crm", "etl"), ("ff", "etl"), ("etl", "dw"), ("dw", "o"), ("dw", "rep"), ("dw", "dm")],
        {"dw": ("Data warehouse", 380, 35, 180, 260, ["m", "s", "r"])},
        note="Data leaves each source once, is cleaned on the way, and every report reads from the same warehouse.")],
    "cloud-integration": [
        hub("di", "What data integration includes", "Data|integration", ["Data modeling", "Data profiling", "Data cleansing", "Data warehousing"],
            ["Structured and|unstructured data", "Merging, migration|and replication", "ETL, ELT and ETLT|design and development", "Legacy and third-party|interfaces"], arrows=True),
        hub("ea", "What enterprise application integration connects", "Enterprise|application|integration", ["CRM", "E-commerce", "Internet portals", "Business intelligence"],
            ["Financial systems", "Data warehouse", "Third parties", "Legacy systems"])],
    "big-data": [stack("The big data technologies we work with", [
        ("Analyze and process", "Batch, fast and real-time work", [("Hadoop MapReduce", ["Mahout", "Hive", "Pig"]), ("Apache Spark", ["Spark Streaming", "Spark SQL", "MLlib", "GraphX"]), "Storm", "Lucene and Solr"]),
        ("Manage resources", "Shares the cluster between jobs", ["Hadoop YARN"]),
        ("Store", "Files and databases", ["Hadoop HDFS", "HBase", "Cassandra"]),
        ("Bring data in", "Logs, streams and databases", ["Flume", "Kafka", "Sqoop"]),
        ("Coordinate", "Keeps the whole cluster in step", ["ZooKeeper"])],
        note="Data enters near the bottom, is stored and shared, and is analyzed at the top.")],
    "informatica-cloud": [tiers("Integrate, trust, then use", [("Use", ["Mobility", "Relationships", "Business process"]), ("Trust", ["Cleansing", "De-duplication", "Validation"]), ("Integrate", ["App integration", "Data integration", "Dev management"])],
        note="Each level rests on the one below. Data is connected first, then checked, and then put to work.")],
    "mulesoft": [stack("API-led integration in a real project", [
        ("People and apps", "Who uses the data", ["Customer portal", "Supplier platform", "Analytics portal"]),
        ("Experience APIs", "Shaped for each app", ["Customer Portal API", "Supplier API", "Analytics API"]),
        ("Process APIs", "Combine data into one answer", ["Inventory Availability API", "Production Order API"]),
        ("System APIs", "Controlled access to each system", ["ERP System API", "MES System API"]),
        ("Existing systems", "Stay where they are", ["Legacy ERP", "Legacy MES"])],
        note="From our manufacturing project. A new app reuses the layers below it, so it does not need its own connection to the ERP.")],
    "oracle-integration-cloud": [hub("oc", "What Oracle Integration Cloud brings together", "Oracle|Integration|Cloud", ["Oracle applications", "Third-party|applications"],
        [("Approvals", "steps that need a person"), ("Monitoring", "what ran, what needs attention")], note="Applications are connected on one side. People keep control on the other.")],
    "websphere": [hub("ws", "What Cast Iron connects", "Cast Iron", ["SaaS applications", "Cloud applications", "On-premise|applications"],
        [("Synchronized records", "in near real time"), ("Mobile applications", "data from across the business"), ("Mash-ups", "several sources on one screen")], note="Connections are configured in a graphical interface, not coded.")],
    "dell-boomi": [board("Example: Boomi in healthcare", [
        ("Cloud", ["SaaS", "PaaS", "Cloud services"]),
        ("Patient access", ["Patient portal", "Mobile", "Telemedicine"]),
        ("Payers", [("Health insurance", "Claim processing system"), ("Pharmacy benefits management", "Membership and benefits"), ("CMS (Medicare)", "Edge")]),
        ("Providers", [("Hospitals", "EHR and EMR"), ("Clinics", "Clinical system")]),
        ("Life sciences", [("Pharmaceuticals", "Research, clinical trial, supply chain and manufacturing data"), ("Labs", "LIMS and LIS"), ("Contract research organizations", "Clinical trial data")]),
        ("Public sector and exchange", [("Government agencies", "Public health data"), "Health information exchange"])],
        head="Boomi iPaaS: clinical, financial and operational data", note="One platform sits between every party and keeps their data in step.")],
    "snaplogic": [hub("sn", "What SnapLogic connects", "SnapLogic", ["Social", "Mobile", ("Analytics", "Tableau, Redshift, Cloudera"), "Databases"],
        [("Cloud", "AWS, ServiceNow, Workday"), "Internet of Things", ("Enterprise systems", "SAP, Oracle, MS Dynamics"), "Your custom apps"])],
    "jitterbit": [
        board("One platform, five capabilities", [("iPaaS", ["Connects applications in the cloud"]), ("ETL and ELT", ["Moves and prepares data"]), ("API management", ["Publishes and controls APIs"]), ("Workflow automation", ["Runs multi-step processes"]), ("Conversational bots", ["Answers and acts through chat"])]).replace('class="board"', 'class="board five"'),
        board("Design: examples of ready-made connectors", [("CRM and commerce", ["Salesforce", "Microsoft Dynamics CRM", "Siebel"]), ("ERP and finance", ["SAP", "Oracle EBS", "NetSuite", "Microsoft Dynamics AX", "Microsoft Dynamics GP", "QuickBooks"]), ("Projects, product and messaging", ["Autodesk PLM 360", "Clarizen", "JMS"])]),
        graph("jb", "Deploy: Smart Agents on both sides of the firewall", (780, 330), {
            "sf": dict(x=95, y=70, label="Salesforce"), "ca": dict(x=390, y=70, label="Cloud agents", kind=M, w=190), "ns": dict(x=685, y=70, label="NetSuite"),
            "fw": dict(x=390, y=165, label="Firewall", kind="wall", w=760, h=32),
            "sap": dict(x=95, y=260, label="SAP"), "la": dict(x=390, y=260, label="Secure local agents", kind=M, w=190), "or": dict(x=685, y=260, label="Oracle")},
            [("sf", "ca", "", "", "both"), ("ca", "ns", "", "", "both"), ("sap", "la", "", "", "both"), ("la", "or", "", "", "both")],
            note="Cloud agents work with cloud applications. Local agents work with systems inside your network. The two communicate across the firewall."),
        board("Manage: what the activity view tells you", [("Today", [("60 operations", "succeeded 60 times"), ("142 operations", "failed 6 times"), ("0 operations", "running or pending"), ("42 source files", "processed")]), ("Yesterday", [("24 operations", "failed 0 times")])],
              note="Example figures from the Jitterbit screen, not from a client.")],
    "workato": [hub("wk", "Quote to cash with Workato", "Workato", ["Salesforce", "Apttus"], ["NetSuite", "Bill.com"], sub="one automated workflow", note="Each application keeps its own job. Workato moves the data between them.")],
    "celigo": [board("What Celigo can connect", [
        ("Sales and customers", [("Salesforce", "CRM"), ("Marketo", "Marketing"), ("Gainsight", "Customer success")]),
        ("Finance", [("Recurly", "Billing"), ("SAP Concur", "Expenses"), ("Tipalti", "Accounts payable"), ("Coupa", "Procurement")]),
        ("People", [("ADP and Namely", "HCM"), ("TSheets", "Time"), "Cornerstone"]),
        ("IT and teamwork", [("ServiceNow", "Service desk"), ("Jira Software", "DevOps"), ("Slack", "Collaboration")])],
        head="Celigo integration platform", note="Best-of-breed applications for each job, working together as one.").replace('class="board"', 'class="board four"')],
}
