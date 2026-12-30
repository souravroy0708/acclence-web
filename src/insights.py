"""The Insights section: practical guides. General integration knowledge in plain words, with no outside statistics.

Each guide is a list of blocks: ("h", heading) ("p", text) ("ul", [items]) ("table", [headings], [rows]) ("widget", name) ("link", text, page)
Widgets are drawn in build.py and brought to life in main.js.
"""

UPDATED = "2026-12-30"

GUIDES = [
    dict(slug="why-reports-disagree", icon="chart", title="Why two reports show different numbers",
         lead="Sales says one thing and finance says another. Often both are right. Here is how to find the reason, and what to fix first.",
         short=["Reports often disagree because of definitions, timing or copies, not because of bad math.", "Compare one day and one customer, not a whole quarter.", "Agree what the number means before you build another dashboard."],
         service="bi-data-warehousing",
         blocks=[("h", "Try it: close the gap"),
                 ("p", "Sales reports 1,250 orders this month. Finance reports 1,180. Nobody made a calculation error. Remove the causes one at a time."),
                 ("widget", "reconcile"),
                 ("h", "The four usual causes"),
                 ("table", ["Cause", "What you notice", "First step"], [
                     ["Different definitions", "The gap is about the same size every month", "Write down what counts as an order, a customer or revenue"],
                     ["Different moments", "The gap disappears after a day or two", "Show on every report when its data was last updated"],
                     ["Different copies", "One report comes from a spreadsheet that someone exported", "Read from the source, not from the export"],
                     ["Duplicate records", "Customer totals are too high, order totals are correct", "Match records on something stable, such as a customer number"]]),
                 ("h", "How to find your cause"),
                 ("ul", ["Choose one number that differs, and make it small: one day, one region, one customer.", "Ask both teams for the list of records behind their number, not only the total.", "Put the lists side by side. The rows that appear on one side only usually explain the gap.", "Name the cause, then check if it explains other differences too."]),
                 ("h", "What to fix first"),
                 ("p", "Start with definitions. They need one good meeting, and no tool can choose them for you. Then bring the data into one place, so that every report starts from the same records. A data warehouse does that second job. It can’t do the first.")]),
    dict(slug="systems-without-api", icon="flow", title="How to connect a system that has no API",
         lead="Older systems often hold the data that everyone needs, and offer no modern way to reach it. You have more options than replacing them.",
         short=["Having no API does not mean that a system can’t be connected.", "Try files and database access before you automate screens.", "Whatever you choose, plan for the day the old system changes."],
         service="mulesoft",
         blocks=[("h", "Four ways in"),
                 ("table", ["Option", "Works well when", "Watch out for"], [
                     ["File exchange", "The system can export or import files on a schedule", "Data is only as fresh as the last file. Check for missing and half-written files"],
                     ["Database access", "You may read the database, and someone understands its structure", "Read only. Writing directly can skip the rules that the application enforces"],
                     ["An API in front", "Several new applications need the same data", "More work at the start, which pays back when the second application arrives"],
                     ["Software robot (RPA)", "The only way in is the screen that people use", "A changed screen can stop the robot, so monitor it and keep a manual fallback"]]),
                 ("h", "Which one to try first"),
                 ("ul", ["Ask the supplier. Some systems have an interface that nobody told you about.", "If the data may be a few hours old, a file exchange is often enough.", "If several projects need the data, put an API in front once and reuse it.", "If people type into the system all day and nothing else is possible, consider a robot."]),
                 ("h", "How we did it"),
                 ("p", "For a logistics company, robots enter data into an AS/400 mainframe and a customs portal, because neither has an API. For a manufacturer, we put APIs in front of the ERP and production systems, because a customer portal, a supplier platform and an analytics team all needed the same data."),
                 ("link", "Play both projects step by step", "case-studies.html"),
                 ("h", "Before you start"),
                 ("p", "Find the person who knows the old system best, and involve them early. Write down what the system does when it receives bad data. Those two things prevent most unpleasant surprises.")]),
    dict(slug="batch-or-real-time", icon="clock", title="Batch or real time: how fresh does your data need to be?",
         lead="Real time sounds better, but it asks more of you. The right answer depends on what somebody does with the data.",
         short=["Ask what decision depends on the data, and how quickly it is made.", "Many companies need both: real time for a few events, batch for the rest.", "Real time needs more monitoring, because failures matter at once."],
         service="cloud-integration",
         blocks=[("h", "Try it: how old may the data be?"),
                 ("widget", "freshness"),
                 ("h", "The difference"),
                 ("table", ["", "Batch", "Real time"], [
                     ["How it works", "Data moves in groups, on a schedule", "Each change moves as it happens"],
                     ["Good for", "Reports, payroll, large volumes, nightly reconciliation", "Stock levels, order status, alerts, anything a customer is waiting for"],
                     ["When it fails", "Run the job again", "Messages must be stored and retried in the right order"],
                     ["The trade-off", "People work with older data", "More design, monitoring and support"]]),
                 ("h", "Three questions that settle it"),
                 ("ul", ["What does someone do differently if they know this now instead of tomorrow?", "What happens if the data is late? Is it annoying, serious or dangerous?", "How many changes are there each day, and do they come in peaks?"]),
                 ("h", "A sensible starting point"),
                 ("p", "List your data flows and mark the few where a delay lets a customer down or stops work. Build those in real time. Leave the rest in batch, and look again after a few months. It is easier to speed up one flow than to look after twenty that never needed it.")]),
    dict(slug="prepare-integration-project", icon="shield", title="How to prepare for an integration project",
         lead="The best preparation is not a long specification. It is knowing your systems, your data and your people. Use this checklist before the first meeting.",
         short=["You can prepare most of this in a few conversations.", "Unknown answers are useful too. They show where to look first.", "Start with one flow that people complain about."],
         service="cloud-integration",
         blocks=[("h", "Your checklist"),
                 ("widget", "checklist"),
                 ("h", "Choosing the first flow"),
                 ("p", "Choose one flow that is small enough to finish and annoying enough for people to notice. An order that is typed twice is a good candidate. A complete replacement of every connection is not."),
                 ("h", "What to ask any integration partner"),
                 ("ul", ["What happens when a message fails, and who is told?", "Who can change the integration after launch: you, us or both?", "Which parts can we reuse for the next project?", "What do we own at the end, such as code, documentation and accounts?"]),
                 ("h", "What often goes wrong"),
                 ("ul", ["Nobody owns the data, so nobody can decide which system is right.", "Test data is too clean, and the first real record breaks the flow.", "The project ends at launch, and nobody watches the connection afterwards."])]),
]

# The checklist on the last guide
CHECKLIST = [("Name the problem", "One sentence, in the words of the people who have it."),
             ("List the systems involved", "Name, version, and if it runs in the cloud or in your own data center."),
             ("Find the owner of each system", "The person who can say yes to access and changes."),
             ("Decide which system is right", "When two systems disagree about a customer or an order, which one wins?"),
             ("Count the volume", "How many records a day, and when the peaks are."),
             ("Say how fresh the data must be", "Within seconds, within an hour or by tomorrow morning."),
             ("Mark sensitive data", "Personal, financial or health data that needs extra care."),
             ("Define what done looks like", "For example: nobody types this order twice any more.")]

# The self-check on the Insights page: statement -> page to start with, and why
SELF_CHECK = [("People copy data from one system into another", "cloud-integration", "Cloud integration", "Connect the two systems, so data is entered once."),
              ("Two reports show different numbers for the same thing", "why-reports-disagree", "Why reports disagree", "Find the cause before you build another dashboard."),
              ("An important system has no API", "systems-without-api", "Systems without an API", "There are four ways in, and you may already have one."),
              ("Approvals and handovers happen by email", "workato", "Workflow automation", "Automate the steps between your applications."),
              ("A connection can break, and nobody notices until a user complains", "cloud-integration", "Cloud integration", "Govern and monitor every connection in one place."),
              ("We collect a lot of data, but few decisions depend on it", "big-data", "Big data", "Start with the question, then choose the technology."),
              ("A technical role has been open for months", "technology-staffing", "Technology staffing", "Find permanent or contract people, already screened.")]

# The slider on the batch guide: answer, recommendation, what it asks of you
FRESHNESS = [("A day", "Batch, once a night", "One scheduled job. If it fails, somebody runs it again in the morning. This is the simplest option to look after."),
             ("An hour", "Batch, several times a day", "The same approach, run more often. Check that each run finishes before the next one starts."),
             ("A few minutes", "Near real time", "Changes are collected and sent in small groups. You need alerts, because a delay is noticed the same hour."),
             ("Seconds", "Real time, one event at a time", "Each change is sent as it happens. Plan for retries, for the right order and for someone to respond when a message fails.")]

# The example on the reports guide: cause, orders it adds, explanation. The figures are invented
GAP = [("Different definitions", 30, "Sales counts orders placed. Finance counts orders invoiced."),
       ("Different moments", 25, "Sales is live. Finance was updated last night."),
       ("Duplicate records", 15, "Some orders were entered twice in the sales system.")]
GAP_BASE = 1180
