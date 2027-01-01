"""The original diagrams from acclence.com. The files in docs/assets/img/original/ are exact copies: never redraw, crop or recompress them.

page -> list of (file, width, height, title, description for people who cannot see it)
To replace a diagram, put the new file in that folder and change its line here.
"""

ORIGINALS = {
    "logistics": [("diagram1.svg", 1199, 565, "MuleSoft orchestration with RPA and Salesforce integration",
                   "Email and an S3 bucket send documents to MuleSoft Process APIs. MuleSoft calls an OCR service, updates Salesforce Cloud through the Salesforce System API, and triggers an RPA bot controller. RPA bots automate the AS/400 mainframe and the web customs portal.")],
    "retail": [("diagram2.svg", 908, 512, "SaaS integration data flow",
                "An internal dashboard and an analytics app use two Experience APIs. These call the Order-to-Cash, Customer Sync and Campaign Performance Process APIs, which reach SAP, Salesforce, Shopify and Marketo through one System API each.")],
    "manufacturing": [("diagram3.svg", 1280, 637, "Layered API system overview",
                       "An analytics portal, a customer portal and a supplier platform each use their own Experience API. Process APIs for production orders and inventory availability call the ERP and MES System APIs, which reach the legacy ERP, data center and MES.")],
    "bi-data-warehousing": [("bi-data-warehousing.jpg", 592, 385, "Data warehouse architecture",
                             "An operational system, ERP, CRM and flat files feed an ETL step. It loads a data warehouse with metadata, summary data and raw data, used for OLAP analysis, reporting and data mining.")],
    "cloud-integration": [("data-integration.png", 300, 300, "Data integration", "Data integration in the center, connected to data modeling, profiling, cleansing, structured and unstructured data, merging, migration and replication, ETL design, data warehousing, and legacy and third-party interfaces."),
                          ("application-integration.png", 300, 300, "Enterprise application integration", "Enterprise application integration on a laptop, connected to CRM, business intelligence, third parties, financial systems, a data warehouse, legacy systems, internet portals and e-commerce.")],
    "big-data": [("big-data.png", 640, 325, "Big data technology stack", "Flume, Kafka and Sqoop bring data into Hadoop HDFS. Above it run Hadoop YARN, MapReduce and Apache Spark with Mahout, Hive, Pig, Spark Streaming, Spark SQL, GraphX and MLlib. Storm, Lucene and Solr, HBase, Cassandra and ZooKeeper stand beside them.")],
    "informatica-cloud": [("informatica.png", 1024, 471, "Integrate, trust, use", "A pyramid with three levels. Integrate: app integration, data integration and dev management. Trust: cleansing, de-duplication and validation. Use: mobility, relationships and business process.")],
    "dell-boomi": [("boomi.png", 737, 339, "Boomi iPaaS in healthcare", "Boomi iPaaS connects cloud services, patient portal, mobile and telemedicine with payers, providers, life sciences, government agencies and the health information exchange.")],
    "snaplogic": [("snaplogic.png", 737, 339, "What SnapLogic connects", "SnapLogic in the center, connected to social, mobile, analytics, cloud, Internet of Things, databases, enterprise systems and custom apps.")],
    "workato": [("workato.jpg", 1280, 720, "Workato capabilities", "Seven capabilities: LCNC automation, AI driven automation, hyper automation, secure and scalable, cloud and on-premise, APIs, and SDK.")],
    "celigo": [("celigo.jpg", 686, 386, "What is Celigo?", "Celigo in the center, connected to applications for procurement, service desk, billing, expenses, time, HCM, marketing, collaboration, accounts payable and customer success.")],
    "jitterbit": [("jitterbit-platform.png", 638, 150, "One platform", "iPaaS, ETL and ELT, API management, workflow automation and conversational bots."),
                  ("jitterbit-design.png", 1024, 471, "Design", "The design screen with a list of connectors, from Autodesk PLM 360 to Siebel."),
                  ("jitterbit-deploy.png", 1024, 471, "Deploy", "Cloud agents connect Salesforce and NetSuite. Secure local agents connect SAP and Oracle behind the firewall. The two agents communicate across the firewall."),
                  ("jitterbit-manage.png", 1024, 471, "Manage", "The activities screen with the operations of today and yesterday, and how many succeeded or failed.")],
    # Not copied yet. Save https://acclence.com/images/websphere.png into the folder. Until then the preview loads it from the current website
    "websphere": [("websphere.png", 0, 0, "Cast Iron cloud integration", "The original WebSphere Cast Iron picture from the Acclence website.")],
}
