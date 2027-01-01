"""All site copy and company facts. Edit here, then run: python3 src/build.py"""

SITE = dict(
    name="Acclence",
    url="https://acclence.com/",
    email="info@acclence.com",
    hr_email="hr@acclence.com",
    # SAMPLE: put the real number here, then set phone_sample to False
    phone="+1 000 000 0000",
    phone_sample=True,
    hq="130 N Preston Road, Suite #224, Prosper, TX 75078",
    hq_short="Prosper, TX 75078",
    offshore="Kasavanahalli, Bangalore, India",
    australia="37 Trevor Toms Dr, Acacia Gardens NSW 2763",
    linkedin="https://www.linkedin.com/company/acclence/",
    facebook="https://www.facebook.com/people/Acclence/61555657457758/",
    # TODO: the live site has no address for this icon. Set to "" to hide it, or replace "#" with the real profile, e.g. "https://x.com/name"
    twitter="#",
    # WhatsApp: country code and number, digits only. "" hides every WhatsApp button.
    # SAMPLE: the preview uses this number. The live version leaves WhatsApp out until whatsapp_sample is False
    whatsapp="918050878479",
    whatsapp_sample=True,
    # The message that is already filled in when the chat opens. On service and platform pages the second one is used
    whatsapp_text="Hello Acclence, I visited your website and would like to talk about a project.",
    whatsapp_topic="Hello Acclence, I would like to know more about {topic}.",
    # Email: the contact form and the assistant send messages through Web3Forms (web3forms.com).
    # Create a free access key there with the address that should receive the messages, and paste it in form_key. The key may be public.
    # Without a key, the visitor's own email app opens instead.
    form_endpoint="https://api.web3forms.com/submit",
    form_key="",
    # Meeting calendar, for example a Calendly or Microsoft Bookings link. Empty = no "Book a meeting" button.
    booking="",
)

# Homepage slides: photo (hero = hero.webp and hero-m.webp), side of the text, heading, text, two buttons
SLIDES = [
    dict(photo="hero", side="left", title="Your systems, working as one business",
         text="Unlock your business’s full potential. Our data and application integration services connect what your company runs on, so people stop retyping information and start trusting it.",
         buttons=[("Discuss your project", "contact-us.html"), ("See our results", "#projects")]),
    dict(photo="hero-2", side="right", title="Real-time monitoring for your infrastructure",
         text="We keep our technical knowledge up to date, so your systems are looked after properly and to industry standards.",
         buttons=[("Get in touch", "contact-us.html"), ("See our services", "services.html")]),
]
SLIDE_SECONDS = 7

STATS = [("18", "years of experience"), ("175+", "integrations"), ("35+", "projects"), ("10+", "happy clients")]

CLIENTS = [("cox", "Cox"), ("helen-of-troy", "Helen of Troy"), ("industria", "Industria"), ("mkd-electric", "MKD Electric"),
           ("coastal", "Coastal"), ("k2", "K2 Partnering Solutions"), ("dolby", "Dolby"), ("wwe", "WWE")]

SERVICES = [
    dict(slug="bi-data-warehousing", name="BI & Data Warehousing", icon="chart",
         problem="Reports that disagree with each other?",
         short="We bring your data into one place, so every report starts from the same numbers.",
         signs=['Two teams bring different figures to the same meeting.', 'Reports are put together by hand in spreadsheets.', 'Data sits in several systems and nobody sees all of it.'],
         proof="retail",
         lead="We evaluate, design, build and tune business intelligence solutions that show you what is happening across the business.",
         body=["Most organizations have more data than they know what to do with. We help you define a strategy for it, and use it to solve your most complex business needs.",
               "We answer business questions by analyzing data across the databases, applications and systems in your enterprise. Then we deliver and manage the data warehousing, analytics and reporting applications built around your business.",
               "You get business expertise and technical expertise together, and a view of the business from several angles."],
         items_title="What we do",
         items=[("Data consolidation", "We enrich your data, remove discrepancies and bring it into one place. Your data should be the single source of truth."),
                ("Reporting and visualization", "We build and set up reports, dashboards, scorecards and visualizations, so your organization uses data more effectively and consistently."),
                ("ETL and migration", "Technical help to implement ETL tools and to move from one BI platform to another. Data is migrated and managed safely, accurately and consistently, within your timeline and budget."),
                ("BI inside your applications", "We integrate BI with CRM, ERP and web apps, so every user can make decisions for the organization.")]),
    dict(slug="cloud-integration", name="Cloud Integration", icon="cloud",
         problem="People retyping data between systems?",
         short="We connect your cloud and on-premise applications, so data is entered once.",
         signs=['People copy the same data from one system into another.', 'An update in one application does not reach the others.', 'Every new application needs its own custom connection.'],
         proof="logistics",
         lead="Our architects and migration specialists help you integrate, cleanse and manage data from your web-based applications.",
         body=["Our consultants integrate data to AWS, Azure, Google and Oracle, and to new cloud platforms as they appear.",
               "Our application integration architects specialize in integration platform as a service (iPaaS) and in cloud integration suites. As demand for cloud application integration grows, we keep pushing for better solutions.",
               "An iPaaS combines application and data integration. Workflows are developed, run and governed in one place, between on-premise and cloud applications, and with both traditional and newer data protocols."],
         flow_title="How your systems come together",
         flow=[("Cloud and on-premise", "The applications you already run"), ("Connect", "Native connectors and APIs"),
               ("Cleanse and map", "Records checked and matched"), ("Govern", "Security and monitoring in one place")],
         items_title="What an iPaaS covers",
         items=[("Batch and real-time integration", "Move data on a schedule, or the moment something changes."),
                ("Native connectivity", "A broad range of ready-made connectors."),
                ("API framework", "A robust way to build and manage APIs for everything else."),
                ("Master data management", "One agreed record, shared between applications."),
                ("Test data management", "Suitable data for testing new integrations."),
                ("Data quality", "Records are checked and corrected on the way."),
                ("Security and governance", "One place to control access and see how data moves.")]),
    dict(slug="big-data", name="Big Data", icon="layers",
         problem="More data than you can use?",
         short="We plan, build and run platforms that turn large, scattered data into answers.",
         signs=['Data arrives faster than your current systems can handle.', 'It comes from many devices, platforms and domains.', 'You collect it, but few decisions depend on it.'],
         lead="We help organizations get value from big data and turn it into insight they can act on.",
         body=["Big data can lead to new business models, products and services. Our solutions help you use that potential and draw actionable insight from your data.",
               "Data is growing quickly across many devices, platforms and domains, often in a complex mix of systems. We provide full life-cycle solutions for those challenges.",
               "Our experienced big data professionals combine business domain knowledge with technical skill, across a wide range of technologies."],
         flow_title="How we work with you",
         flow=[("Define the strategy", "Agree what big data should do for the business."),
                ("Fit it to your roadmap", "Place it within your existing IT plans and systems."),
                ("Architect and implement", "Data capture, storage, processing and provisioning."),
                ("Put it to use", "Tuning, maintenance and help for the teams who use it.")],
         items_title="What our team covers",
         items=[("Data capture", "Collecting data from many devices, platforms and domains."),
                ("Data storage", "Keeping it reliably, at the scale you need."),
                ("Data processing", "Preparing large volumes of data for analysis."),
                ("Provisioning", "Getting the right data to the people and systems that need it."),
                ("Performance tuning", "Keeping the platform fast as data grows."),
                ("Maintenance", "Keeping it dependable every day.")]),
    dict(slug="technology-staffing", name="Technology Staffing", icon="people",
         problem="Projects waiting for the right people?",
         short="We find and screen permanent and contract IT professionals for your team.",
         signs=['A technical role has been open for months.', 'You need a specialist for one project, not forever.', 'Strong candidates choose another employer.'],
         lead="In-demand technical people are hard to hire. We help you find, screen and win them.",
         body=["In a competitive market, winning technical talent takes persistence and strategy. We focus on your organization’s staffing needs and build the recruitment around them.",
               "It also takes speed. The average business needs more than two months to recruit one permanent IT employee, and strong candidates rarely wait that long.",
               "We show you how to do well in a tight candidate market: how to screen thoroughly, how to present your organization, and how to give candidates the best experience in the quickest, most efficient way. We connect companies with permanent and contract professionals."],
         flow_title="From open role to new colleague",
         flow=[("Understand", "What your organization and the role need"), ("Screen", "Thorough checks before you meet anyone"),
               ("Present", "Your organization, shown at its best"), ("Place", "A permanent or contract hire")],
         items_title="Where we place people",
         items=[("Application and development", "People who design, build and maintain your software."),
                ("Infrastructure", "People who run the networks, servers and cloud it depends on."),
                ("Functional IT", "People who connect business needs with the systems behind them."),
                ("Data and analytics", "People who engineer, analyze and report on your data.")]),
]

AUTOMATION = dict(slug="workato", name="Automation", icon="flow",
                  problem="Routine work eating up the day?",
                  short="We automate the steps between your applications, such as quote to cash.")

IPAAS = ("An integration platform as a service (iPaaS) combines application and data integration in one cloud platform. "
         "It covers batch and real-time integration, native connectors, APIs, master data, data quality and security.")

PLATFORMS = [
    dict(slug="informatica-cloud", name="Informatica Cloud", logo="informatica",
         short="Connects cloud, on-premise, mobile and social data sources, so teams share data they can trust.",
         body=["The Informatica Cloud Integration portfolio connects cloud, on-premise, mobile and social data sources, so you can share relevant, trustworthy business information efficiently.",
               "It goes beyond traditional point-to-point integration. A full suite of data services runs on one iPaaS, which helps you engage with your customers and get more from your SaaS investments."],
         items_title="What it covers",
         items=[("Batch and real-time integration", "Both patterns on the same platform."),
                ("Cloud test data management", "Data for testing, managed in the cloud."),
                ("Cloud data quality", "Find and correct problems in your data."),
                ("Cloud master data management", "One agreed record for customers, products and suppliers.")]),
    dict(slug="mulesoft", name="MuleSoft", logo="mulesoft",
         short="API-led integration on a cloud platform, with RPA for older systems that have no API.",
         body=["MuleSoft connects systems through reusable APIs. CloudHub is its fully cloud-based iPaaS, so you benefit from the economics and elasticity of the cloud.",
               "We have used MuleSoft for document processing, customer data and legacy modernization. The three projects are below, and each case study has its architecture diagram."],
         items_title="How API-led integration is organized",
         items=[("System APIs", "Give controlled access to each underlying system."),
                ("Process APIs", "Combine systems into a business process, such as order to cash."),
                ("Experience APIs", "Serve each app or portal the data it needs."),
                ("MuleSoft RPA", "Bots that work with systems that have no API.")]),
    dict(slug="dell-boomi", name="Boomi", logo="boomi",
         short="A cloud-native, multi-tenant platform for cloud, on-premise and B2B integration.",
         body=["The Boomi AtomSphere iPaaS is 100 percent native cloud and multi-tenant. It suits organizations connecting SaaS applications to each other, to on-premise systems and to trading partners."],
         items_title="Integration patterns it supports",
         items=[("Cloud to cloud", "Between services you run in the cloud."),
                ("SaaS to SaaS", "Between the subscription applications your teams use."),
                ("Cloud to on-premise", "Between cloud applications and systems in your own data center."),
                ("B2B", "Between you and your suppliers, customers and partners.")]),
    dict(slug="oracle-integration-cloud", name="Oracle Integration Cloud", logo=None,
         short="Oracle’s cloud service for connecting Oracle and third-party applications.",
         body=["Oracle Integration Cloud connects applications and automates the processes that run between them. It is a natural option for organizations that already run Oracle applications."],
         items_title="What it covers",
         items=[("Application integration", "Prebuilt adapters for Oracle and third-party systems."),
                ("Process automation", "Approvals and other steps that involve people."),
                ("Visual design", "Integrations are mapped in a browser-based designer."),
                ("Monitoring", "See which integrations ran and which need attention.")]),
    dict(slug="snaplogic", name="SnapLogic", logo="snaplogic",
         short="A visual designer and pre-built “Snaps” for IT teams and business users.",
         body=["The SnapLogic Enterprise Integration Cloud is a simple, fast and intelligent platform. It helps enterprise IT organizations and lines of business connect their systems.",
               "Integration does not have to slow down digital transformation. Pre-built patterns and Snaps speed up order to cash, hire to retire, customer experience projects and more.",
               "Teams work together to digitize processes and to connect systems, departments and subsidiaries."],
         items_title="Why teams choose it",
         items=[("Visual designer", "Business users, integration specialists and IT snap integrations together in an HTML5 designer. It takes hours, not days or weeks, with no coding."),
                ("Snaps and patterns", "Ready-made building blocks for common systems and processes."),
                ("Iris AI", "Built-in AI learns common integration patterns and recommends flows with up to 90 percent accuracy, which supports self-service."),
                ("Connected departments", "Links systems, departments and subsidiaries.")]),
    dict(slug="jitterbit", name="Jitterbit", logo="jitterbit",
         short="Pre-built templates and workflows that connect applications and automate processes.",
         body=["Jitterbit quickly connects to thousands of applications. Pre-built templates and workflows automate business processes and give you a 360-degree view of the business.",
               "It can add artificial intelligence to any application, such as real-time language translation, speech recognition and product upsell recommendations, so people make better decisions."],
         items_title="From design to day-to-day running",
         items=[("Design", ["Create any integration in an intuitive graphical interface", "Reuse existing code and business logic", "Connect with point and click", "Configure by drag and drop, with guidance", "Start quickly from pre-built templates", "Add artificial intelligence to any application"]),
                ("Deploy", ["Solve integration challenges on any tech stack", "Run 100 percent in the cloud, on-premise or as a hybrid", "Smart Agents provide security and performance", "Reuse any app or code", "Complete integrations in days, not months"]),
                ("Manage", ["Control your integrations anywhere, at any time", "Move data securely across apps", "Feed consolidated data to real-time analytics", "Monitor in real time, with comprehensive alerts", "Secure team permissions"])]),
    dict(slug="workato", name="Workato", logo="workato",
         short="Automates business workflows such as quote to cash across cloud and on-premise apps.",
         body=["We use Workato to streamline business workflows across cloud and on-premise applications. That can be a critical process such as quote to cash, which connects Salesforce, NetSuite and Apttus, or a complex workflow across many systems.",
               "Workato combines an enterprise-grade automation platform with the ease of use of a consumer app. Business and IT teams can build sophisticated automations without deep technical knowledge, so companies of any size see value sooner.",
               "We go beyond implementation. As your automation partner we provide customized solutions, support and best practices for your digital transformation, and we use the latest Workato features to keep you ahead."],
         items_title="Key capabilities",
         items=[("No-code and low-code automation", "Build and deploy automations quickly, with minimal technical expertise."),
                ("AI-driven automation", "Intelligent predictions from historical data, for better decisions."),
                ("Hyperautomation", "Complex processes automated from end to end across the enterprise."),
                ("Cloud and on-premise integration", "Systems connected wherever they run."),
                ("REST API connector", "Integrate new applications quickly, without writing code."),
                ("Connector SDK", "Create custom connectors, or extend existing ones for specialized uses."),
                ("Security and scale", "Robust security features, with capacity that grows with your business.")]),
    dict(slug="celigo", name="Celigo", logo=None,
         short="Integrates best-of-breed SaaS applications, with roots in NetSuite.",
         body=["Celigo’s mission is to enable independent best-of-breed applications to work together as one. The company is dedicated to integrating your favorite SaaS applications.",
               "It started in 2010 with a single, well-designed connector for NetSuite. By 2023 it had a full integration platform, with tiers of solutions for the most popular enterprise apps.",
               "There are two main ways to use it: a ready-made Smart Connector, or the complete iPaaS. Options scale up and down on a freemium model. Any company planning SaaS integration should take a look."],
         items_title="Why consider it",
         items=[("Streamlined processes", "Connected systems automate tasks and processes, with less manual data entry and other manual work."),
                ("Improved data accuracy", "Automated data exchange lowers the risk of errors and makes information more accurate."),
                ("Enhanced visibility", "Real-time monitoring and alerts show how operations are running, and where the issues or bottlenecks are."),
                ("Increased efficiency", "Automation saves time and resources, so people can focus on work that adds more value."),
                ("Enhanced security", "Data is protected by encryption, authentication and access controls."),
                ("Customization", "Tailored to the specific needs and requirements of your company.")]),
    dict(slug="websphere", name="IBM WebSphere Cast Iron", logo="ibm-cast-iron",
         short="Integrates cloud and on-premise applications in days, using configuration instead of custom code.",
         body=["WebSphere Cast Iron Cloud Integration connects SaaS, cloud and on-premise applications through a graphical interface. It is designed to reduce integration costs and make better use of your resources."],
         items_title="What it covers",
         items=[("Configuration, not coding", "A graphical approach in place of custom code or traditional middleware."),
                ("Pre-configured templates", "A faster start on common integration scenarios."),
                ("Data cleansing and migration", "Prepare data and move it into a new application."),
                ("Synchronization and connectivity", "Near real-time updates between applications."),
                ("Workflow and transformation", "Processes orchestrated across several applications."),
                ("Mash-ups", "Information from different sources, shown inside a cloud application."),
                ("Mobile applications", "Data and processes from across the enterprise, available to mobile apps.")]),
]

CASES = [
    dict(id="logistics", tab="Logistics", title="Shipping documents that enter themselves",
         systems="Email, S3 bucket, Salesforce, AS/400 mainframe, customs portal", approach="MuleSoft Anypoint Platform with robotic process automation (RPA)",
         problem="A logistics company typed data from scanned shipping documents into three systems. Two of them, an AS/400 mainframe and a customs portal, had no API.",
         challenge=["A logistics company faced significant delays and errors with international shipping documents. People typed data from scanned PDFs and images into a legacy AS/400 mainframe for core logistics, Salesforce for customer tracking, and a web-based customs portal.",
                    "The mainframe and the portal had no API, so direct integration was difficult. The manual work was slow, costly and a compliance risk."],
         flow=[("Scanned document", "A new file arrives"), ("MuleSoft and OCR", "Data is extracted and validated"),
               ("Salesforce", "The record is updated"), ("RPA bot", "Works where there is no API"), ("AS/400 and customs", "Entry and filing are completed")],
         build="We built a hybrid solution. MuleSoft Anypoint Platform is the central orchestration engine: a Mule application watches an S3 bucket or an email inbox for scanned documents. A MuleSoft RPA bot handles the systems without an API.",
         steps=["MuleSoft detects a new document.", "It calls an OCR (optical character recognition) service, external or part of MuleSoft, to extract the data.",
                "It validates the data and calls the Salesforce System API to update the customer record.", "It triggers the RPA bot through the MuleSoft RPA Connector and passes on the data.",
                "The bot logs in to the AS/400 terminal emulator, moves through the screens and enters the logistics data.", "The bot logs in to the customs portal and submits the information.",
                "The bot reports success or failure back to MuleSoft.", "MuleSoft handles exceptions, logs the whole process and notifies the right teams."],
         outcomes=["Document processing time is down by 75%.", "90% of data-entry errors are gone.", "Consistent processing has improved compliance.", "The team can see the full life cycle of every shipping document."],
         results=[("75%", "less document processing time"), ("90%", "fewer data-entry errors")]),
    dict(id="retail", tab="Retail", title="One view of every customer",
         systems="Shopify, Salesforce, Marketo, SAP", approach="SaaS integration with MuleSoft Anypoint Platform",
         problem="A retailer ran Shopify, Salesforce, Marketo and SAP with little connection between them. Data was reconciled by hand and reports were inaccurate.",
         challenge=["A retail company used a best-of-breed application for each job: Shopify for e-commerce, Salesforce for CRM, Marketo for marketing automation and SAP for ERP and finance. They were poorly integrated.",
                    "Customer data, orders and marketing interactions sat in silos. Customer experiences were inconsistent, marketing money was spent inefficiently, and accurate sales and inventory reports were hard to produce. Reconciling data by hand took time and caused errors."],
         flow=[("Shopify and Marketo", "Orders and campaigns"), ("System APIs", "One for each application"),
               ("Process APIs", "Customer sync and order to cash"), ("Salesforce and SAP", "Records stay in step"), ("Dashboard", "Orders and customers together")],
         build="We built the integration in layers with MuleSoft Anypoint Platform. Near real-time and scheduled synchronization jobs keep data aligned across the platforms.",
         layers=[("System APIs", "One for each core application, using MuleSoft’s pre-built connectors where possible. They expose customers, orders, products, campaigns and financials in a standard format.", []),
                 ("Process APIs", "They run the key business flows.", [("Customer Sync API", "keeps customer data consistent across Salesforce, Shopify and Marketo"), ("Order-to-Cash API", "moves order data from Shopify to Salesforce to SAP"), ("Campaign Performance API", "combines campaign data from Marketo with sales data from Salesforce and SAP")]),
                 ("Experience APIs", "They bring the data together for the client applications.", [("Internal dashboard", "shows order and customer information"), ("Analytics app", "compares customers with prospects")])],
         outcomes=["Sales, marketing and service share one 360-degree view of the customer.", "Order processing time is down by 40%.", "Better targeting and campaign analysis have improved marketing ROI.", "Inventory and finance reports are accurate and in real time."],
         results=[("40%", "faster order processing"), ("360°", "view of the customer")]),
    dict(id="manufacturing", tab="Manufacturing", title="New apps on top of legacy systems",
         systems="In-house ERP and MES", approach="API-led connectivity with MuleSoft",
         problem="A manufacturer depended on in-house ERP and MES systems. Every new digital project needed another brittle point-to-point connection.",
         challenge=["A manufacturing company relied on monolithic, in-house ERP and manufacturing execution systems (MES). They held its critical production, inventory and quality control data.",
                    "New digital projects needed that data: a customer self-service portal, a supplier collaboration platform and predictive maintenance analytics. Reaching it was difficult and slow, and needed brittle point-to-point integrations. That held back innovation and responsiveness."],
         flow=[("ERP and MES", "Existing systems stay in place"), ("System APIs", "Secure access to stock and orders"),
               ("Process APIs", "Inventory and production combined"), ("Experience APIs", "Shaped for each audience"), ("Portals and analytics", "Customers, suppliers, planners")],
         build="We used MuleSoft’s API-led connectivity to create a modern orchestration layer and a 360-degree view, without replacing the systems underneath.",
         layers=[("System APIs", "Wrappers around the legacy ERP and MES. They offer a clean, modern RESTful interface and hide the old protocols and database structures. Security and access policies are enforced here.", [("ERP System API", "for example, get inventory"), ("MES System API", "for example, get production order status")]),
                 ("Process APIs", "They apply business logic by combining calls to several System APIs.", [("Inventory Availability API", "combines ERP stock levels with MES work in progress, for a real-time picture"), ("Production Order API", "joins order details from the ERP with live status from the MES")]),
                 ("Experience APIs", "Each one is shaped for the application that uses it.", [("Customer Portal API", "order status and inventory, formatted for the portal"), ("Supplier API", "production schedules and material requirements"), ("Analytics API", "structured production and quality data for the data science team’s predictive models")])],
         outcomes=["New digital applications are developed 60% faster, with reusable APIs that are easy to use.", "Access to legacy systems is modern, without a costly and risky replacement.", "Central API management has improved data security and governance.", "New capabilities are possible, such as the customer portal with a 360-degree view and predictive analytics.", "Integration maintenance costs less, because the brittle point-to-point connections are gone."],
         results=[("60%", "faster development of new applications")]),
]

# name, icon, what we can do, the systems that usually need connecting
INDUSTRIES = [
    ("Manufacturing and product", "factory", "Join ERP, production and supplier systems, so stock and order status agree everywhere.", "ERP, production systems (MES), supplier portals"),
    ("Food and beverages", "cup", "Bring orders, inventory and distribution data together, from supplier to shelf.", "Order management, inventory, distribution"),
    ("Restaurants and hospitality", "bell", "Connect point of sale, bookings and finance across locations.", "Point of sale, bookings, finance"),
    ("Transportation and logistics", "truck", "Move shipment, customs and customer data between systems without retyping it.", "Shipment tracking, customs portals, CRM, mainframes"),
    ("Energy", "bolt", "Combine operational and business data for clearer reporting.", "Operational systems, finance, reporting"),
    ("Non-profits", "heart", "Link donor, program and finance records, and spend less time on admin.", "Donor management, program records, finance"),
    ("Software and internet", "code", "Connect CRM, billing, support and product data as you grow.", "CRM, billing, support, product analytics"),
    ("Media and entertainment", "play", "Bring audience, content and revenue data into one view.", "Audience data, content systems, revenue reporting"),
]

# name, what happens, what the client has at the end of the step
PROCESS = [("Choose a service", "Tell us which system, report or role is causing trouble.", "A clear starting point"),
           ("Request a meeting", "We talk through your goals, systems and constraints.", "A shared view of the problem"),
           ("Receive a custom plan", "We recommend an approach and say what it involves.", "A scope and next steps to review"),
           ("Let’s make it happen", "We build, test and support the solution with your team.", "A working, supported solution")]

# How Acclence works, each point backed by a project or fact on this site
PRINCIPLES = [
    ("flow", "We start with your systems, not a product", "We work with nine integration platforms, so our advice is not tied to one of them."),
    ("layers", "We keep what already works", "For a manufacturer, we opened up the data in its older systems without replacing them."),
    ("shield", "We plan for what can go wrong", "In our logistics project, exceptions are handled, every step is logged and the team is notified."),
]

FAQ = [
    ("Do we have to replace our current systems?", "Usually not. Integration works with the systems you already run. For one manufacturer, we gave new applications access to ERP and MES data while both systems stayed in place."),
    ("What if one of our systems has no API?", "It can still be connected. For a logistics company, a software robot (RPA) enters data into a mainframe and a customs portal that have no API."),
    ("Which integration platform should we choose?", "It depends on the systems you run, the people who will use it and your budget. We work with nine platforms and compare the options with you before you commit."),
    ("Can you work with both cloud and on-premise systems?", "Yes. Many of the platforms we use run in the cloud, on-premise or across both."),
    ("Can you provide people instead of a full project?", "Yes. We place permanent and contract professionals in development, infrastructure, functional IT, and data and analytics."),
    ("Where is your team?", "Our headquarters are in Prosper, Texas. We also have an office in Australia and a development center in Bangalore, India."),
]

COMPARE = [
    dict(name="Application integration", promise="Keeps your systems in step",
         flow=[("An order is placed", "In your online store"), ("Stock is updated", "In your ERP"), ("An invoice is raised", "In your finance system")],
         when="Choose it when one system needs to react to another, often right away."),
    dict(name="Data integration", promise="Gives you one reliable picture",
         flow=[("Data is collected", "From every system"), ("Records are matched", "Cleansed and consolidated"), ("Reports agree", "One version for every team")],
         when="Choose it when people need reports and analysis that span several systems."),
]

# Photo behind the page heading. Pages not listed use the standard photo.
BANDS = {"about-us": "office", "case-studies": "office", "industries": "office", "career": "office", "contact-us": "office",
         "services": "work", "bi-data-warehousing": "work", "cloud-integration": "work", "big-data": "work", "technology-staffing": "work"}

# What the visitor needs -> platform slugs
CHOOSER = [
    ("Reach older systems that have no API", ["mulesoft"]),
    ("Manage data quality and master data along with integration", ["informatica-cloud"]),
    ("Exchange data with suppliers, customers and partners", ["dell-boomi"]),
    ("Let business teams build automations themselves", ["workato", "snaplogic"]),
    ("Connect other applications to NetSuite", ["celigo", "workato"]),
    ("Extend the Oracle applications you already run", ["oracle-integration-cloud"]),
    ("Start from templates and run in the cloud, on-premise or both", ["jitterbit"]),
]

# Search titles (under 60 characters) and descriptions (about 120 to 155), one per page.
# The optional third value is the page heading, when it should say more than the menu label.
SEO = {
    "insights": ("Data and Application Integration Guides | Acclence", "Practical guides to data and application integration: reports that disagree, systems without an API, batch or real time, and how to prepare a project."),
    "why-reports-disagree": ("Why Two Reports Show Different Numbers | Acclence", "Sales and finance report different figures? See the four usual causes, a simple way to find yours, and what to fix before you build another dashboard.", "Why reports disagree"),
    "systems-without-api": ("How to Connect a System Without an API | Acclence", "Four ways to connect an older system that has no API: files, database access, an API in front or a software robot, and when each one works well.", "Systems without an API"),
    "batch-or-real-time": ("Batch or Real-Time Integration? A Guide | Acclence", "Does your data need to move in real time, or is a nightly batch enough? Compare both, and use three questions to choose the right one for each flow.", "Batch or real time"),
    "prepare-integration-project": ("Integration Project Checklist | Acclence", "Prepare for an integration project with an eight-point checklist, advice on choosing the first flow, and questions to ask any integration partner.", "Project checklist"),
    "index": ("Data and Application Integration Services | Acclence", "Acclence connects cloud applications, on-premise systems and data warehouses. 18 years of integration experience, with offices in Texas, Australia and India."),
    "about-us": ("About Acclence | Data Integration Consultants, Texas", "Meet Acclence, a data and application integration consultancy based in Prosper, Texas, with 18 years of experience and offices in Australia and India."),
    "services": ("Integration, BI, Big Data and IT Staffing | Acclence", "Five services for connected business systems: BI and data warehousing, cloud integration, big data, technology staffing and workflow automation."),
    "case-studies": ("Integration Case Studies with Results | Acclence", "See how Acclence cut document processing time by 75%, sped up orders by 40% and opened legacy ERP data to new apps, in three integration case studies."),
    "bi-data-warehousing": ("BI and Data Warehousing Services | Acclence", "Bring data from every system into one warehouse, with ETL, migration, reports and dashboards your teams can trust. BI consulting from Acclence.", "BI and data warehousing services"),
    "cloud-integration": ("Cloud Integration Services and iPaaS | Acclence", "Connect cloud and on-premise applications with iPaaS specialists. Data integration for AWS, Azure, Google and Oracle clouds, on nine platforms.", "Cloud integration services"),
    "big-data": ("Big Data Consulting Services | Acclence", "Big data strategy, architecture, implementation and support. Acclence helps you turn large, scattered data into answers your business can act on.", "Big data consulting services"),
    "technology-staffing": ("IT Staffing: Permanent and Contract | Acclence", "Hire screened IT professionals for development, infrastructure, functional IT, and data and analytics. Permanent and contract staffing from Acclence.", "Technology staffing services"),
    "solutions": ("iPaaS Solutions: Compare Nine Platforms | Acclence", "Compare Informatica, MuleSoft, Boomi, Oracle, SnapLogic, Jitterbit, Workato, Celigo and IBM Cast Iron, and find the iPaaS that fits your systems."),
    "informatica-cloud": ("Informatica Cloud Integration Services | Acclence", "Informatica Cloud consulting for batch and real-time integration, data quality and master data management across cloud and on-premise systems.", "Informatica Cloud integration services"),
    "mulesoft": ("MuleSoft Integration Services and RPA | Acclence", "MuleSoft consulting for API-led integration and RPA. See three projects in logistics, retail and manufacturing, with measured results.", "MuleSoft integration services"),
    "dell-boomi": ("Boomi Integration Services and Consulting | Acclence", "Boomi consulting for cloud, SaaS, on-premise and B2B integration. Connect your applications and trading partners on one cloud-native platform.", "Boomi integration services"),
    "oracle-integration-cloud": ("Oracle Integration Cloud Services | Acclence", "Oracle Integration Cloud consulting: connect Oracle and third-party applications, automate approvals and monitor every integration in one place.", "Oracle Integration Cloud services"),
    "snaplogic": ("SnapLogic Integration Services | Acclence", "SnapLogic consulting for IT and business teams. Build integrations visually with pre-built Snaps for order to cash, hire to retire and more.", "SnapLogic integration services"),
    "jitterbit": ("Jitterbit Integration Services | Acclence", "Jitterbit consulting: connect applications with templates, deploy in the cloud, on-premise or both, and monitor everything in real time.", "Jitterbit integration services"),
    "workato": ("Workato Automation and Integration Services | Acclence", "Workato consulting from an Acclence team that automates workflows such as quote to cash across Salesforce, NetSuite and other applications.", "Workato automation services"),
    "celigo": ("Celigo Integration Services for NetSuite | Acclence", "Celigo consulting for NetSuite and other SaaS applications. Start with a ready-made connector or build on the full integration platform.", "Celigo integration services"),
    "websphere": ("IBM WebSphere Cast Iron Integration | Acclence", "IBM WebSphere Cast Iron consulting: connect cloud and on-premise applications through configuration, templates and near real-time synchronization.", "IBM WebSphere Cast Iron integration"),
    "partner": ("Partnerships: Informatica and Workato | Acclence", "Acclence works in partnership with Informatica and Workato to deliver data integration and workflow automation for cloud and on-premise systems."),
    "industries": ("Data Integration by Industry | Acclence", "Integration ideas for manufacturing, food, hospitality, logistics, energy, non-profits, software and media, with case studies from real projects."),
    "career": ("Integration and IT Careers | Acclence", "Looking for permanent or contract IT work? Send your CV to Acclence for roles in development, infrastructure, functional IT, and data and analytics."),
    "contact-us": ("Contact Acclence | Integration Consultants, Texas", "Tell Acclence which systems you need to connect. Offices in Prosper, Texas, Acacia Gardens, Australia, and Bangalore, India. We reply by email."),
}

# Top of each main page: heading, one or two sentences, button text, button link
HEADS = {
    "insights": ("Practical guides to connecting your systems", "Short, plain answers to the questions that come before an integration project. No sales talk, and nothing to download.", "Take the two-minute check", "#check"),
    "about-us": ("We make separate systems work together",
                 "Acclence is a data and application integration consultancy with 18 years of experience, and offices in the United States, Australia and India.", "Talk to us", "contact-us.html"),
    "services": ("Start with the problem you want to solve", "Reports that disagree, data typed twice, roles that stay open. Choose the one that sounds like your week.", "Discuss your project", "contact-us.html"),
    "case-studies": ("Three integration projects, and what changed", "Each one shows the problem, what we built and the result. We describe clients by industry.", "Discuss your project", "contact-us.html"),
    "solutions": ("Nine integration platforms, and help choosing one", "The right platform depends on the systems you run and the people who will use it. We compare the options with you before you commit.", "Compare the platforms", "#compare"),
    "partner": ("Partnerships with Informatica and Workato", "We work with integration vendors whose platforms we know well, and we connect them to the systems you already run.", "", ""),
    "industries": ("What integration can do in your industry", "Every sector has its own systems, and its own gaps between them. These are common places to start.", "Discuss your project", "contact-us.html"),
    "career": ("Permanent and contract roles in IT", "We recruit for our own team and for our clients. Tell us about the kind of work you want.", "Email your CV", "mail-cv"),
    "contact-us": ("Tell us what is not working", "Describe the problem in your own words. You do not need a specification.", "", ""),
}

# The interactive example on the homepage. The order is invented.
# system, then for customer, address and quantity: (typed by hand, connected), and how the data arrived in each case
ORDER = dict(customer="Harbor Lane Foods", ship="Dallas, TX 75201", quantity="120 cases")
ORDER_SYSTEMS = [
    ("CRM", ("Harbour Lane", "Harbor Lane Foods"), None, None, "Typed in by sales"),
    ("ERP", None, None, ("12 cases", "120 cases"), "Typed again by operations"),
    ("Warehouse", None, ("Dallas, TX 75210", "Dallas, TX 75201"), None, "Typed again by shipping"),
    ("Finance", ("Not entered", "Harbor Lane Foods"), ("Not entered", "Dallas, TX 75201"), ("Not entered", "120 cases"), "Still waiting"),
]

# Comparison table: platform -> choose it when, what it connects, how you build
PLATFORM_COMPARE = {
    "informatica-cloud": ("Data quality and master data matter as much as moving the data", "Cloud, on-premise, mobile and social data sources", "One suite of data services"),
    "mulesoft": ("Several apps need the same data, or older systems have no API", "Any system with an API, and RPA for those without", "Reusable APIs in layers"),
    "dell-boomi": ("You exchange data with suppliers, customers and partners", "Cloud, SaaS, on-premise and B2B", "A cloud-native, multi-tenant platform"),
    "oracle-integration-cloud": ("Oracle applications are at the center of your business", "Oracle and third-party applications", "Prebuilt adapters and a browser-based designer"),
    "snaplogic": ("Business teams want to build some integrations themselves", "Cloud services, databases, enterprise systems and devices", "A visual designer with ready-made Snaps"),
    "jitterbit": ("Integrations must run in the cloud, on-premise or both", "Thousands of applications", "Templates, point and click"),
    "workato": ("Workflows such as quote to cash cross several applications", "Cloud and on-premise applications", "No-code and low-code automation"),
    "celigo": ("NetSuite is one of your core systems", "Popular SaaS applications", "Ready-made Smart Connectors, or the full platform"),
    "websphere": ("You already run Cast Iron, or prefer configuration to code", "SaaS, cloud and on-premise applications", "Configuration and templates"),
}

# The parts of each project that can be played in its diagram: button, explanation, boxes that light up (names from src/diagrams.py)
SCENES = {
    "logistics": [("1", "", "email s3 in mule"), ("2", "", "mule ocr"), ("3", "", "mule sfapi sf"), ("4", "", "mule ctl"), ("5", "", "ctl bots as400"),
                  ("6", "", "bots customs"), ("7", "", "customs as400 bots ctl mule"), ("8", "", "email s3 in mule ocr sfapi sf ctl bots as400 customs")],
    "retail": [("Orders", "The Order-to-Cash API keeps order data in step between Salesforce and SAP. The dashboard shows the same orders.", "dash xd o2c s1 s2 a1 a2"),
               ("Customers", "The Customer Sync API keeps one customer record across Salesforce, Shopify and SAP. The dashboard and the analytics app both use it.", "dash app xd xa sync s1 s2 s3 a1 a2 a3"),
               ("Marketing", "The Campaign Performance API combines data from Marketo and Shopify, so the analytics app can show what a campaign achieved.", "app xa camp s3 s4 a3 a4")],
    "manufacturing": [("A customer", "A customer asks for an order status. The Customer Portal API collects it from the ERP and the MES. The customer never touches those systems.", "c2 x2 gp p1 p2 gs s1 s2 b1 b2 b3"),
                      ("A supplier", "A supplier looks up production schedules and material needs. The request uses the same lower layers as the customer portal.", "c3 x3 gp p1 p2 gs s1 s2 b1 b2 b3"),
                      ("The data team", "The analytics portal receives structured production and quality data for predictive models, through layers that already exist.", "c1 x1 p2 gs s1 s2 b1 b2 b3")],
}
SCENE_TITLES = {"logistics": "Follow one document", "retail": "Follow the information", "manufacturing": "Who is asking?"}

# One line under each platform name in the menu
MENU_NOTES = {"about-us": "Who we are and how we work", "partner": "Informatica and Workato", "career": "Permanent and contract roles",
              "informatica-cloud": "Data quality and master data", "mulesoft": "APIs, and RPA for older systems", "dell-boomi": "SaaS and trading partners",
              "oracle-integration-cloud": "Oracle and other applications", "snaplogic": "Visual, ready-made building blocks", "jitterbit": "Templates that run anywhere",
              "workato": "Workflow automation", "celigo": "NetSuite and other SaaS", "websphere": "Cloud to on-premise"}

# ---------------------------------------------------------------------------
# SAMPLES TO REPLACE. Put in the real text, then change sample=True to sample=False.
# While sample is True, the preview shows a "Sample" label, and the live version (--live) leaves the item out.
# ---------------------------------------------------------------------------

# Client quotes. Use the client's own words, with written permission. photo: a file in docs/assets/img/, or "" for an icon
QUOTES = [
    dict(sample=True, text="Sample quote. Here the client describes the problem they had before the project, in one or two sentences.",
         name="Client name", role="Job title, Company", photo=""),
    dict(sample=True, text="Sample quote. Here the client says what it was like to work with the Acclence team, from the first meeting to the launch.",
         name="Client name", role="Job title, Company", photo=""),
    dict(sample=True, text="Sample quote. Here the client describes what changed afterwards, with a number if they can share one.",
         name="Client name", role="Job title, Company", photo=""),
]

# Leadership team. photo: a wide picture in docs/assets/img/, about 1600 x 700, JPG, PNG or WebP. alt: describe the picture for people who cannot see it
LEADERSHIP = dict(sample=True, photo="leadership.webp", alt="Sample picture for the leadership team photo",
                  people=[("Full name", "Chief Executive Officer", "Sample text. One sentence about experience and what this person is responsible for."),
                          ("Full name", "Head of Integration", "Sample text. One sentence about experience and what this person is responsible for."),
                          ("Full name", "Head of Client Services", "Sample text. One sentence about experience and what this person is responsible for.")])

# Extra depth for each platform page: when it fits, and two questions buyers search for
PLATFORM_MORE = {
    "informatica-cloud": (["Data quality matters as much as moving the data.", "You need one agreed record for customers, products or suppliers.", "You run both scheduled and real-time integrations."],
        [("Is Informatica Cloud only for cloud systems?", "No. It connects cloud, on-premise, mobile and social data sources, so older systems can take part."),
         ("How is it different from point-to-point integration?", "Point-to-point links connect two systems at a time. Informatica Cloud manages integration, data quality and master data in one suite, so there are fewer separate links to maintain.")]),
    "mulesoft": (["Several new apps or portals need the same underlying data.", "You want central control over who can reach which system.", "Some of your systems have no API and need RPA."],
        [("What is API-led integration?", "Each system gets a reusable API. Those APIs are combined into business processes, and then shaped for each app or portal. New projects reuse what exists instead of starting again."),
         ("Can MuleSoft connect systems that have no API?", "Yes, with MuleSoft RPA. In our logistics project, a bot enters data into an AS/400 mainframe and a customs portal that have no API.")]),
    "dell-boomi": (["Most of your applications are SaaS or cloud-based.", "You exchange data with suppliers, customers or partners.", "You want one platform for cloud, on-premise and B2B integration."],
        [("Is Boomi the same as Dell Boomi?", "Yes. Boomi was part of Dell for several years and is now an independent company, so you may see both names."),
         ("Can Boomi reach on-premise systems?", "Yes. The platform runs in the cloud and supports integration between cloud applications and systems in your own data center.")]),
    "oracle-integration-cloud": (["Oracle applications are at the center of your business.", "You need to connect them to systems from other vendors.", "Your processes include approvals or other human steps."],
        [("Does it work with applications that are not from Oracle?", "Yes. It includes adapters for third-party applications as well as Oracle’s own."),
         ("Can it automate approvals?", "Yes. Process automation covers steps that need a person, alongside the data that moves between systems.")]),
    "snaplogic": (["Business teams want to build some integrations themselves.", "You have many similar integrations across departments.", "You want to begin from proven patterns."],
        [("What is a Snap?", "A Snap is a ready-made building block that connects to one application or performs one task. Snaps are joined visually to form a complete integration."),
         ("Do you need developers to use SnapLogic?", "Not for every integration. The visual designer lets business users and integration specialists build without coding, while IT keeps an overview.")]),
    "jitterbit": (["You want to start from templates instead of a blank page.", "Integrations must run in the cloud, on-premise or both.", "You plan to add AI features to existing applications."],
        [("Where can Jitterbit integrations run?", "Fully in the cloud, on-premise, or as a hybrid of the two. Smart Agents handle security and performance where the integration runs."),
         ("Can Jitterbit reuse our existing code?", "Yes. Existing code, business logic and applications can be reused in new integrations.")]),
    "workato": (["Workflows cross several applications, such as quote to cash.", "Business and IT teams will build automations together.", "You need custom connectors for some applications."],
        [("What can Workato automate?", "Workflows that cross applications. In quote to cash, for example, data moves between Salesforce, NetSuite and Apttus without being typed in again."),
         ("What if there is no connector for our application?", "Workato has a configurable REST API connector, and a Connector SDK for building custom connectors.")]),
    "celigo": (["NetSuite is one of your core systems.", "You use several specialist SaaS applications side by side.", "You want to begin with one connection and grow from there."],
        [("Does Celigo only work with NetSuite?", "No. It began with a NetSuite connector and now offers a full integration platform for popular business applications."),
         ("What is the difference between a Smart Connector and the platform?", "A Smart Connector is a ready-made link between particular applications. The complete iPaaS lets you build and manage your own integrations as well.")]),
    "websphere": (["You already run Cast Iron and need to extend or maintain it.", "You connect SaaS applications to on-premise systems.", "You prefer configuration to custom code."],
        [("Does Cast Iron need custom coding?", "Integrations are set up through a graphical interface, with templates for common scenarios, instead of custom code."),
         ("Can it feed mobile applications?", "Yes. It can supply mobile apps with data and processes from other parts of the business.")]),
}
