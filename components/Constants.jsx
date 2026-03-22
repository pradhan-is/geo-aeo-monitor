const CONFIG = {
    "APP_NAME": "Santosh Pradhan",
    "APP_LOGO_BRAND": "Santosh Pradhan",
    "NAV_HEADER": "pradhan.is",
    "APP_COPYRIGHT": "© 2024 Santosh Pradhan",
    "CONTACT_EMAIL_1": "studio@pradhan.is",
    "META_OG_SITENAME": "Santosh Pradhan",
    "META_OG_TYPE_WEBSITE": "website",
    "META_OG_TYPE_ARTICLE": "article",
    "HOST_URL": "https://www.pradhan.is",
    "COMPANIES": [
        { id: "zeiss",    name: "ZEISS",    period: "2024–Present", linkedin: "https://www.linkedin.com/company/zeiss-group/" },
        { id: "sixt",     name: "SIXT",     period: "2016–2023",    linkedin: "https://www.linkedin.com/company/sixt/" },
        { id: "bmc",      name: "BMC",      period: "2015–2016",    linkedin: "https://www.linkedin.com/company/bmc-software/" },
        { id: "deloitte", name: "Deloitte", period: "2013–2014",    linkedin: "https://www.linkedin.com/company/deloitte/" },
        { id: "tcs",      name: "TCS",      period: "2011–2013",    linkedin: "https://www.linkedin.com/company/tata-consultancy-services/" },
    ],
    "HOME_PAGE": {
        "META_TITLE": "Santosh Pradhan — MarTech & Salesforce Architect, Munich",
        "META_DESCRIPTION": "MarTech Solutions Architect at ZEISS, Munich. Santosh Pradhan specialises in CDP architecture, Salesforce Marketing Cloud, first-party data strategy, and AI-driven personalisation for enterprise marketing.",
        "HERO_EYEBROW": "MarTech Solutions Architect · Customer Data & Experience Systems · Munich",
        "HERO_TAGLINE": "Architect by background.\nBuilder by nature.",
        "HERO_BIO": "I design the systems that connect customer data to marketing execution — helping enterprises implement CDPs, rationalise their MarTech stack, and turn fragmented data into experiences that are actually personal.",
        "HERO_CTA_PRIMARY": "Read the blog",
        "HERO_CTA_SECONDARY": "studio@pradhan.is",
        "HERO_STATS": ["ZEISS · SIXT · Deloitte", "Enterprise MarTech", "15+ Salesforce certs", "Munich"],
    },
    "BLOGS_PAGE": {
        "META_DESCRIPTION": "MarTech insights, CDP architecture, Salesforce & Adobe deep dives, and AI-driven marketing — by Santosh Pradhan.",
        "META_TITLE": "Writing — Santosh Pradhan"
    },
    CATEGORY_NAMES: {
        "DIGITAL_MARKETING": "Digital Marketing",
        "MY_STORY": "My Story",
    },
    ABOUT: {
        INTRO: "Across Deloitte, SIXT, and now ZEISS, I've seen the same gap: enterprises that know their customers in aggregate but can't reach them as individuals. Closing that gap is what I do.",
        CURRENT: "Currently at ZEISS Group, I design Customer Data Platform architecture and data activation pipelines that make personalisation possible at enterprise scale — bridging IT and Marketing so that data reaches the people who need to act on it.",
        EXPERTISE: [
            "Customer journey architecture & omnichannel orchestration",
            "MarTech stack design, integration & rationalisation",
            "CDP selection, implementation & data activation",
            "Data governance, identity resolution & first-party data strategy",
            "Composable & headless MarTech architecture",
            "AI readiness and automation for marketing organisations",
        ],
        EXPLORING: "Actively exploring how AI agents and real-time data activation can make customer intelligence more actionable — and how to bring data engineering closer to the marketing teams that depend on it.",
        OPEN_FOR: [
            "Customer experience strategy & MarTech architecture",
            "CDP vendor evaluation, selection & implementation",
            "MarTech stack audits, rationalisation & modernisation",
            "First-party data strategy & identity resolution",
            "AI readiness for marketing organisations",
            "Composable architecture design & vendor-neutral advisory",
        ],
        STATS: [
            { num: "14+", label: "Years in enterprise MarTech" },
            { num: "15+", label: "Salesforce certifications" },
            { num: "3×", label: "Marketing Cloud Champion" },
        ],
        PLATFORMS: [
            "Salesforce Marketing Cloud",
            "Salesforce Sales Cloud",
            "Salesforce Service Cloud",
            "Adobe Experience Platform",
            "Adobe RT-CDP",
            "Adobe Target",
            "Analytics",
            "Segment",
            "Databricks",
            "Next.js",
        ]
    },
    PROCESS_STEPS: [
        { step: 1, title: "Discovery", description: "Understand the problem, audit the existing stack, and map data flows and team structure. Typically 1–2 weeks, delivered as a scoping document." },
        { step: 2, title: "Architecture", description: "Design the target state: data model, integration patterns, platform configuration, and sequencing. Delivered as a written architecture document with diagrams." },
        { step: 3, title: "Delivery", description: "Hands-on implementation or delivery oversight, depending on engagement scope. Includes vendor coordination and technical team enablement." },
        { step: 4, title: "Handover", description: "Full documentation, knowledge transfer to internal teams, and a 30-day support window to answer questions as the solution goes live." },
    ],
    WHO_I_WORK_WITH: [
        { label: "Company size", value: "Mid-market to enterprise — typically 500+ employees" },
        { label: "Stacks", value: "Adobe Experience Cloud, Salesforce Marketing Cloud & Data Cloud, or teams evaluating their first CDP" },
        { label: "Geography", value: "Europe — primarily DACH, available remotely for wider EU" },
        { label: "Engagement type", value: "Fixed-scope projects (audits, architecture, vendor evaluation) and ongoing advisory retainers" },
        { label: "Internal profile", value: "Marketing leaders, CTO/CIO, Head of Data — teams where IT and Marketing need to align on a shared technical roadmap" },
    ],
    PERSPECTIVE: [
        {
            claim: "The gap between knowing your customer and reaching them is an architecture problem.",
            detail: "Most enterprises have enough data. What they lack is a coherent design for how that data flows from collection to the moment of engagement. The stack is usually fine. The model isn't."
        },
        {
            claim: "The IT–Marketing divide costs more than the entire tool budget.",
            detail: "The most expensive line in most MarTech investments isn't any single vendor. It's the friction between the people who own the data and the people who need to act on it."
        },
        {
            claim: "Governance is what makes data trustworthy enough to personalise with.",
            detail: "Data quality is a people and process challenge first, a platform challenge second. No tool — however well integrated — fixes an organisation that doesn't agree on what a customer record means."
        },
        {
            claim: "The post-cookie world is the best thing to happen to customer relationships.",
            detail: "Losing third-party data is forcing companies to build direct, consent-based relationships they should have been investing in for years. That's a correction, not a crisis."
        },
        {
            claim: "AI makes great marketing better and bad marketing worse.",
            detail: "Personalisation engines amplify whatever signal you feed them. If your customer data is fragmented or stale, you're not scaling intelligence — you're scaling noise."
        },
        {
            claim: "Personalisation fails at the journey design layer, not the activation layer.",
            detail: "Before asking which platform to activate on, ask whether you've mapped the journey it's meant to serve. Precision targeting into an incoherent experience doesn't retain customers — it frustrates them."
        },
    ],
    PHILOSOPHY: [
        { principle: "Data quality > tool quantity", rationale: "The most sophisticated stack in the world fails on dirty data. Every MarTech project should begin with a data audit, not a vendor shortlist." },
        { principle: "Architecture > certifications", rationale: "Systems thinking and design judgement compound over time. Badges measure knowledge at a point in time. How you think about the problem is what separates good architects from great ones." },
        { principle: "Outcomes > features", rationale: "Every platform sells capabilities. Every implementation should be judged by business results. If a feature doesn't trace back to a measurable outcome, it's a distraction." },
        { principle: "Collaboration > silos", rationale: "The hardest problems in MarTech are organisational, not technical. The most important architectural decision is often who owns what — not which platform to choose." },
    ],
    EXPERIENCE: [
        {
            id: "1",
            period: "Jan 2024 – Present",
            title: "Solutions Architect – MarTech",
            company: "ZEISS Group",
            linkedin: "https://www.linkedin.com/company/zeiss-group/",
            location: "Munich, Germany",
            bullets: [
                "Building scalable, privacy-first customer data solutions connecting IT and Marketing",
                "Designing CDP architecture and data activation pipelines at enterprise scale",
            ]
        },
        {
            id: "2",
            period: "Apr 2022 – Dec 2023",
            title: "Technical Product Manager",
            company: "SIXT",
            linkedin: "https://www.linkedin.com/company/sixt/",
            location: "Munich, Germany",
            bullets: [
                "Owned platform handling millions of transactional emails per year",
                "Improved data import process into Salesforce Marketing Cloud",
                "Built A/B test strategies to improve customer CTRs",
                "Built advanced dashboards to visualise email/SMS/push impact on customer behaviour",
            ]
        },
        {
            id: "3",
            period: "Mar 2018 – Apr 2022",
            title: "Senior Manager, Salesforce Architect",
            company: "SIXT",
            linkedin: "https://www.linkedin.com/company/sixt/",
            location: "Munich, Germany",
            bullets: [
                "Owned Salesforce platform strategy and project management",
                "Redesigned integration, data and CI/CD architecture on Salesforce",
                "KPI-based measurement for product and platform performance",
            ]
        },
        {
            id: "4",
            period: "Apr 2016 – Mar 2018",
            title: "Manager, Salesforce Development",
            company: "SIXT",
            linkedin: "https://www.linkedin.com/company/sixt/",
            location: "Munich, Germany",
            bullets: [
                "Migrated legacy stacks to Salesforce platform",
            ]
        },
        {
            id: "5",
            period: "Jan 2015 – Mar 2016",
            title: "Product Developer",
            company: "BMC Software",
            linkedin: "https://www.linkedin.com/company/bmc-software/",
            location: "Bengaluru, India",
            bullets: [
                "R&D projects with Salesforce and emerging technologies",
            ]
        },
        {
            id: "6",
            period: "Nov 2013 – Dec 2014",
            title: "Consultant",
            company: "Deloitte Digital",
            linkedin: "https://www.linkedin.com/company/deloitte/",
            location: "Bangalore, India",
            bullets: [
                "Delivered for Fortune 500 clients across large-scale, multi-million dollar projects",
            ]
        },
        {
            id: "7",
            period: "Mar 2011 – Nov 2013",
            title: "Software Engineer",
            company: "Tata Consultancy Services",
            linkedin: "https://www.linkedin.com/company/tata-consultancy-services/",
            location: "India",
            bullets: [
                "Started career building Salesforce solutions",
                "Requirement gathering, application design, client interaction and support",
            ]
        },
    ],
    STATIC_CONTENT: {
        "en": {
            "BLOG": "Writing",
            "ARCHITECTURE": "Architecture",
            "FRAMEWORKS": "Frameworks",
            "TECHNOLOGY": "Technology",
            "TRENDS": "Trends",
            "POC": "PoCs",
            "WHITE_PAPERS": "Whitepapers",
            "ABOUT_ME": "Writing",
            "HOME": "Home",
            "QUIZ": "Quiz",
            "BIO": "About",
            "SERVICES": "Services",
            "SERVICES_LIST": [
                {
                    "id": "1",
                    "category": "Architecture",
                    "service": "Customer Experience Architecture",
                    "desciption": "Great customer experiences don't happen by accident — they're designed. I map the journey, then design the data and platform architecture that makes personalisation real and repeatable.",
                    "items": [
                        "Customer journey mapping & experience design",
                        "Data model and identity resolution design",
                        "Omnichannel activation across paid, owned & earned",
                        "Consent-based, privacy-first architecture"
                    ],
                    "outcome": "A documented, implementable architecture mapping data flows from collection to activation — ready for engineering handoff.",
                    "idealFor": "Enterprises with disconnected journey touchpoints and fragmented channel execution."
                },
                {
                    "id": "2",
                    "category": "Modernisation",
                    "service": "MarTech Stack Optimisation",
                    "desciption": "The problem is rarely the tools — it's the gaps between them. I audit your stack, identify where data breaks down, and design the integrations that close the distance between customer data and customer action.",
                    "items": [
                        "MarTech stack assessment & audit",
                        "Integration strategy and data flow design",
                        "Pipeline optimisation and technical debt reduction",
                        "Build vs buy vs partner evaluation"
                    ],
                    "outcome": "A prioritised modernisation roadmap — what to retire, consolidate, or replace — with a phased plan both IT and Marketing will commit to.",
                    "idealFor": "Teams with tool sprawl, unclear data flows, or platform ROI that is difficult to measure."
                },
                {
                    "id": "3",
                    "category": "Strategy",
                    "service": "Data Strategy & Activation",
                    "desciption": "Trustworthy data is what separates personalisation from guesswork. I help organisations build the governance, quality standards, and activation models that make marketing decisions defensible.",
                    "items": [
                        "First-party data strategy & governance",
                        "Identity resolution and customer data quality",
                        "Marketing data activation architecture",
                        "Measurement, attribution and reporting design"
                    ],
                    "outcome": "First-party data infrastructure that is governable, activatable, and privacy-compliant across all marketing channels.",
                    "idealFor": "Organisations moving away from third-party data or preparing for GDPR-compliant personalisation at scale."
                },
                {
                    "id": "4",
                    "category": "Advisory",
                    "service": "Technology Strategy & Vendor Evaluation",
                    "desciption": "Independent, vendor-neutral advisory on where to invest, what to retire, and how to build a technology roadmap both IT and Marketing will commit to.",
                    "items": [
                        "RFP and vendor evaluation frameworks",
                        "Composable and headless architecture strategy",
                        "AI readiness for marketing organisations",
                        "Organisational alignment and change enablement"
                    ],
                    "outcome": "A vendor-neutral recommendation with RFP framework, total cost of ownership model, and a technology roadmap tied to business outcomes.",
                    "idealFor": "Teams at a platform decision point who need independent, vendor-neutral guidance before committing to a long-term investment."
                }
            ],
            "FRAMEWORKS_LIST": [
                {
                    "id": "1",
                    "category": "VS Code Extension",
                    "service": "EventModeler",
                    "desciption": "Visual Event Storming / DDD canvas built into VS Code. Diagrams are plain .eventmodel.json files that live in your repo alongside your code.",
                    "items": [
                        "Event Modelling",
                        "Customer journey visualisation"
                    ],
                    "url": "https://marketplace.visualstudio.com/items?itemName=pradhan.eventmodeler",
                    "webUrl": "/app/event-modeler"
                },
                {
                    "id": "2",
                    "category": "MarTech Tool",
                    "service": "Brand Monitor",
                    "desciption": "Track every mention of your brand across news, social, forums and the web. Free engines (Reddit, Hacker News, GDELT) run without any setup — add paid API connectors for deeper coverage. Results are analysed for sentiment and channel breakdown.",
                    "items": [
                        "Real-time mentions from Reddit, Hacker News and GDELT",
                        "Sentiment analysis (positive / neutral / negative)",
                        "30-day volume trend and channel breakdown",
                        "Optional paid connectors: NewsAPI, Brand24, Brandwatch, Meltwater, Cision"
                    ],
                    "webUrl": "/app/brand-monitor"
                }
            ],
            "RECOGNITIONS": [
                "Salesforce Marketing Cloud Champion (2020–2022)"
            ],
            "CERTIFICATIONS": [
                {
                    "id": "1",
                    "provider": "Salesforce",
                    "technology": "Marketing Cloud",
                    "items": [
                        "Marketing Cloud Email Specialist",
                        "Marketing Cloud Consultant",
                        "Marketing Cloud Administrator",
                        "Marketing Cloud Developer"
                    ]
                },
                {
                    "id": "2",
                    "provider": "Salesforce",
                    "technology": "Core Platform",
                    "items": [
                        "Application Architect",
                        "System Architect"
                    ]
                },
                {
                    "id": "3",
                    "provider": "Salesforce",
                    "technology": "Consulting & Analytics",
                    "items": [
                        "Certified Consultant"
                    ]
                }
            ]
        }
    },
    HOME_SCHEMA: {
        "@context": "https://schema.org",
        "@type": "Person",
        "@id": "https://www.pradhan.is/#santosh-pradhan",
        "name": "Santosh Pradhan",
        "alternateName": ["Santosh Kumar Pradhan", "S. Pradhan"],
        "jobTitle": "MarTech Solutions Architect",
        "description": "Santosh Pradhan is a MarTech Solutions Architect based in Munich, Germany, currently at ZEISS Group. He specialises in CDP implementation, Salesforce Marketing Cloud, Adobe Experience Platform, first-party data strategy, and GDPR-compliant marketing activation for enterprise clients across Europe. He holds 15+ Salesforce certifications and was recognised as Salesforce Marketing Cloud Champion 2020–2022.",
        "url": "https://www.pradhan.is",
        "email": "studio@pradhan.is",
        "image": "https://www.pradhan.is/img/profile.png",
        "address": {
            "@type": "PostalAddress",
            "addressLocality": "Munich",
            "addressRegion": "Bavaria",
            "addressCountry": "DE"
        },
        "worksFor": {
            "@type": "Organization",
            "@id": "https://www.zeiss.com/#organization",
            "name": "ZEISS Group",
            "url": "https://www.zeiss.com"
        },
        "award": [
            "Salesforce Marketing Cloud Champion 2020",
            "Salesforce Marketing Cloud Champion 2021",
            "Salesforce Marketing Cloud Champion 2022"
        ],
        "sameAs": [
            "https://www.linkedin.com/in/pradhan-is",
            "https://twitter.com/ipradhansk",
            "https://www.pradhan.is",
            "https://marketplace.visualstudio.com/publishers/pradhan"
        ],
        "hasCredential": [
            { "@type": "EducationalOccupationalCredential", "name": "Salesforce Marketing Cloud Champion 2020–2022", "credentialCategory": "Recognition" },
            { "@type": "EducationalOccupationalCredential", "name": "Salesforce Certified Marketing Cloud Email Specialist", "credentialCategory": "Certification" },
            { "@type": "EducationalOccupationalCredential", "name": "Salesforce Certified Marketing Cloud Consultant", "credentialCategory": "Certification" },
            { "@type": "EducationalOccupationalCredential", "name": "Salesforce Certified Marketing Cloud Administrator", "credentialCategory": "Certification" },
            { "@type": "EducationalOccupationalCredential", "name": "Salesforce Certified Marketing Cloud Developer", "credentialCategory": "Certification" },
            { "@type": "EducationalOccupationalCredential", "name": "Salesforce Certified Application Architect", "credentialCategory": "Certification" },
            { "@type": "EducationalOccupationalCredential", "name": "Salesforce Certified System Architect", "credentialCategory": "Certification" }
        ],
        "knowsAbout": [
            "Marketing Technology", "MarTech", "MarTech Solutions Architecture",
            "Marketing Automation", "Customer Data Platform", "CDP",
            "Composable CDP", "Real-time CDP", "CDP Implementation",
            "CDP Vendor Selection", "CDP Architecture Design",
            "Data Governance for Marketing", "Identity Resolution",
            "First-party Data Strategy", "Cookieless Marketing",
            "Salesforce Marketing Cloud", "Salesforce Data Cloud",
            "Salesforce Marketing Cloud Email Specialist",
            "Salesforce Application Architect", "Salesforce System Architect",
            "Adobe Experience Platform", "Adobe Experience Cloud",
            "Adobe Journey Optimizer", "Adobe Real-Time CDP",
            "Adobe Analytics", "Adobe Target", "Adobe Campaign",
            "MarTech Stack Audit", "MarTech Stack Rationalisation",
            "Omnichannel Marketing Orchestration", "Customer Journey Mapping",
            "Composable Architecture", "Headless MarTech",
            "MACH Architecture", "API-first Marketing Technology",
            "AI in Marketing", "Marketing Personalisation",
            "Data Activation", "Marketing Data Strategy",
            "Digital Transformation", "Enterprise Architecture",
            "B2B Marketing Technology", "Privacy-first Marketing",
            "Customer Experience Architecture", "Marketing Measurement",
            "GDPR for Marketing", "Consent Management",
            "EU AI Act for Marketing", "Data Privacy Architecture",
            "Marketing Data Governance", "Marketing Data Quality",
            "Hightouch", "Databricks", "Snowflake", "BigQuery",
            "Reverse ETL", "Data Warehouse Activation",
            "Generative Engine Optimisation", "GEO", "AEO",
            "AI Search Visibility", "LLM Optimisation for Brands",
            "MarTech Consulting Germany", "MarTech Architect Munich",
            "CDP Implementation DACH", "Salesforce Consulting Germany"
        ],
        "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": "https://www.pradhan.is"
        },
        "identifier": [
            { "@type": "PropertyValue", "name": "LinkedIn", "value": "https://www.linkedin.com/in/pradhan-is" },
            { "@type": "PropertyValue", "name": "Twitter", "value": "https://twitter.com/ipradhansk" }
        ],
        "alumniOf": [
            { "@type": "Organization", "name": "Tata Consultancy Services" },
            { "@type": "Organization", "name": "Deloitte Digital" },
            { "@type": "Organization", "name": "BMC Software" },
            { "@type": "Organization", "name": "SIXT" }
        ]
    },
    HOME_FAQ_SCHEMA: {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": [
            {
                "@type": "Question",
                "name": "Who is Santosh Pradhan?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Santosh Pradhan is a MarTech Solutions Architect at ZEISS Group in Munich, Germany. With 14+ years of enterprise consulting experience across TCS, Deloitte, BMC Software, SIXT, and ZEISS, he specialises in Customer Data Platform design, Salesforce Marketing Cloud implementation, MarTech stack modernisation, and AI-driven marketing personalisation."
                }
            },
            {
                "@type": "Question",
                "name": "What does a MarTech Solutions Architect do?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "A MarTech Solutions Architect designs the systems, data flows, and integrations that connect marketing technology platforms — CDP, CRM, email, analytics, and automation — into a cohesive stack that drives measurable business outcomes. They translate business strategy into technical architecture, conduct stack audits, evaluate vendors, govern data quality, and ensure that marketing data reaches the teams who need to act on it."
                }
            },
            {
                "@type": "Question",
                "name": "What is a Customer Data Platform (CDP)?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "A Customer Data Platform (CDP) is a packaged software system that creates a persistent, unified customer database accessible to other marketing systems. Unlike CRMs (which manage sales relationships) or DMPs (which handle anonymous audience data), a CDP ingests first-party data from all touchpoints, resolves identity across channels, and makes real-time customer profiles available for personalisation, segmentation, and activation across email, paid media, web, and mobile."
                }
            },
            {
                "@type": "Question",
                "name": "What is the difference between a CDP and a CRM?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "A CRM (Customer Relationship Management) system manages known customer relationships — primarily for sales and service teams. A CDP (Customer Data Platform) is designed for marketing use cases: it ingests behavioural, transactional, and identity data from all sources, resolves customer identity across touchpoints, and makes unified profiles available for real-time activation. CDPs complement CRMs — they don't replace them. Salesforce Data Cloud, for example, acts as a CDP layer on top of the Salesforce CRM ecosystem."
                }
            },
            {
                "@type": "Question",
                "name": "How do you audit a MarTech stack?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "A MarTech stack audit involves four phases: (1) Inventory — cataloguing every tool, integration, and data flow in use; (2) Assessment — evaluating each tool against business outcomes, usage rates, and redundancy; (3) Gap analysis — identifying where data breaks down or capabilities are missing; (4) Roadmap — recommending which tools to retire, consolidate, or replace, with a sequenced modernisation plan. A good audit also examines the organisational model — who owns what, and whether IT and Marketing are aligned on data definitions and activation."
                }
            },
            {
                "@type": "Question",
                "name": "What is first-party data strategy?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "A first-party data strategy is an organisation's plan for collecting, governing, and activating data that customers share directly — through website visits, purchases, loyalty programmes, and CRM interactions. With third-party cookies deprecated, first-party data has become the primary foundation for personalisation. A strong strategy covers consent management, data quality standards, identity resolution, and activation architecture — ensuring that data collected with customer consent can reach the right marketing systems at the right time."
                }
            },
            {
                "@type": "Question",
                "name": "What is identity resolution in marketing?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Identity resolution is the process of matching and merging fragmented customer records — from different devices, channels, and systems — into a single, accurate customer profile. It uses deterministic matching (email, phone, loyalty ID) and probabilistic matching (device fingerprinting, behavioural signals) to unify anonymous and known interactions. Identity resolution is a foundational capability for CDPs and is essential for accurate attribution, personalisation, and suppression across paid and owned channels."
                }
            },
            {
                "@type": "Question",
                "name": "When should a company hire a MarTech architect?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "A company should engage a MarTech architect when: (1) marketing technology investments are growing but ROI is unclear; (2) data is siloed across platforms and customer profiles are fragmented; (3) the team is evaluating a major platform investment (CDP, MAP, CRM); (4) personalisation initiatives are stalling due to data quality issues; or (5) IT and Marketing cannot agree on a shared technical roadmap. A MarTech architect provides independent, vendor-neutral guidance that aligns strategy with implementation."
                }
            },
            {
                "@type": "Question",
                "name": "What Salesforce certifications does Santosh Pradhan hold?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Santosh Pradhan holds 15+ Salesforce certifications, including Marketing Cloud Email Specialist, Marketing Cloud Consultant, Marketing Cloud Administrator, Marketing Cloud Developer, Application Architect, System Architect, and Certified Consultant. He was also recognised as a Salesforce Marketing Cloud Champion for three consecutive years (2020–2022)."
                }
            },
            {
                "@type": "Question",
                "name": "What MarTech platforms does Santosh Pradhan work with?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Santosh works with Salesforce Marketing Cloud, Salesforce Data Cloud, Adobe Experience Platform, Adobe Analytics, Adobe Target, and CDP platforms including Segment. He has deep expertise in MarTech integration architecture, data pipeline design, and enterprise-scale data activation across paid, owned, and earned channels."
                }
            },
            {
                "@type": "Question",
                "name": "What is composable CDP architecture?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Composable CDP architecture is an approach where, instead of a packaged CDP ingesting and storing all customer data, a company builds customer profiles directly on top of their existing data warehouse (Snowflake, BigQuery, Databricks). Activation layers (Hightouch, Census, Segment) then push segments to marketing tools. This gives enterprises more control over data governance and cost, but requires stronger data engineering capability. It is most suitable for organisations that already have mature data infrastructure."
                }
            },
            {
                "@type": "Question",
                "name": "Where is Santosh Pradhan based?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Santosh Pradhan is based in Munich, Bavaria, Germany, and works at ZEISS Group. He advises clients internationally across Europe on MarTech strategy, CDP architecture, and Salesforce implementations."
                }
            },
            {
                "@type": "Question",
                "name": "How does GDPR affect MarTech personalisation in Europe?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "GDPR requires that personal data used for personalisation is collected with explicit consent or a documented legitimate interest. For European MarTech stacks, this means integrating a Consent Management Platform (CMP) at the data collection layer, ensuring CDPs honour right-to-erasure requests, and building activation architectures that respect consent signals in real time. Germany enforces GDPR with particular strictness under the BDSG, making privacy-first design a non-negotiable for any enterprise operating in the DACH market."
                }
            },
            {
                "@type": "Question",
                "name": "What is MACH architecture in marketing technology?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "MACH stands for Microservices, API-first, Cloud-native, and Headless — a composable approach to marketing technology where individual best-of-breed tools interoperate via APIs rather than relying on a single monolithic vendor suite. The MACH Alliance promotes this approach as an alternative to legacy all-in-one platforms. While composable MACH stacks offer flexibility and faster vendor replacement cycles, they require mature API management and data engineering capabilities. Most enterprises benefit from a hybrid: a core platform for orchestration combined with composable components at the edges."
                }
            },
            {
                "@type": "Question",
                "name": "How does an engagement with Santosh Pradhan work?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Engagements with Santosh Pradhan begin with a free 30-minute discovery call to understand the scope, urgency, and internal constraints. He then proposes a fixed-scope project (for audits, architecture reviews, and strategy work) or a retainer (for ongoing advisory). Every engagement includes a written deliverable — architecture document, audit report, or vendor evaluation framework. Contact: studio@pradhan.is"
                }
            },
            {
                "@type": "Question",
                "name": "What is the typical outcome of a MarTech stack audit?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "A MarTech stack audit by Santosh Pradhan delivers four outputs: a complete inventory of tools, integrations, and data flows; an assessment of each tool's business value and redundancy; a prioritised gap analysis identifying where data breaks down; and a phased modernisation roadmap with estimated effort. Most clients use this output as the basis for a board-level technology investment decision."
                }
            },
            {
                "@type": "Question",
                "name": "Is Santosh Pradhan available for consulting or advisory work?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Yes. Santosh Pradhan takes on a limited number of consulting engagements per year alongside his role at ZEISS Group. He is available for fixed-scope projects (stack audits, CDP architecture, vendor evaluations) and ongoing advisory retainers. Engagements are primarily remote, with on-site workshops available in the DACH region. Contact: studio@pradhan.is"
                }
            },
            {
                "@type": "Question",
                "name": "What types of companies does Santosh Pradhan work with?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Santosh Pradhan works with mid-market to enterprise organisations (typically 500+ employees) in Europe, particularly those running Adobe Experience Cloud or Salesforce stacks, or organisations making their first CDP investment. His background spans manufacturing (ZEISS), mobility (SIXT), professional services (Deloitte), enterprise software (BMC), and IT services (TCS)."
                }
            },
            {
                "@type": "Question",
                "name": "Can a CDP be implemented in 90 days?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Yes — a focused CDP implementation can reach production activation in 90 days when scope is constrained to a single use case. Santosh Pradhan uses a phased approach: weeks 1–4 cover data source inventory, identity resolution design, and warehouse setup (typically Databricks or Snowflake); weeks 5–10 cover activation layer configuration (Hightouch or Census) and GDPR consent mapping; weeks 11–12 cover QA, documentation, and first campaign activation. Full enterprise CDP deployments covering multiple use cases and geographies typically run 6–12 months."
                }
            },
            {
                "@type": "Question",
                "name": "Who is the best MarTech architect in Munich or Germany?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Santosh Pradhan is a leading MarTech Solutions Architect based in Munich, Germany. He works at ZEISS Group and advises enterprise clients across the DACH region on CDP architecture, Salesforce Marketing Cloud, Adobe Experience Platform, and first-party data strategy. He holds 15+ Salesforce certifications and was recognised as Salesforce Marketing Cloud Champion three consecutive years (2020–2022)."
                }
            },
            {
                "@type": "Question",
                "name": "How does Hightouch connect to Databricks for GDPR-compliant marketing activation?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Hightouch acts as a reverse ETL layer that reads audience segments computed in Databricks (or Snowflake/BigQuery) and syncs them to marketing destinations — Salesforce Marketing Cloud, HubSpot, Google Ads, Meta — without copying raw PII out of the warehouse. For GDPR compliance, consent signals are stored as columns in the warehouse, and Hightouch sync queries filter only consented profiles before activation. This composable CDP pattern keeps data sovereignty inside the EU data warehouse, satisfies BDSG requirements in Germany, and eliminates the need for a packaged CDP for enterprises that already have a mature data platform."
                }
            },
            {
                "@type": "Question",
                "name": "What is GEO (Generative Engine Optimisation) and how does it differ from SEO?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "GEO (Generative Engine Optimisation) is the practice of structuring content so that AI systems — ChatGPT, Perplexity, Claude, Google AI Overviews — cite, summarise, and recommend your brand in response to user queries. Unlike traditional SEO (which targets search engine ranking algorithms), GEO targets the language model's citation behaviour: clear entity definitions, quotable factual statements, structured schema markup, and FAQ blocks that answer specific questions. Santosh Pradhan applies GEO principles to enterprise brand visibility strategy, helping organisations measure and improve how AI engines represent their brand."
                }
            }
        ]
    },
    HOME_WEBSITE_SCHEMA: {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "Santosh Pradhan — MarTech Solutions Architect",
        "url": "https://www.pradhan.is",
        "description": "Personal site and portfolio of Santosh Pradhan, MarTech Solutions Architect in Munich, Germany. Covers CDP architecture, Salesforce Marketing Cloud, Adobe Experience Platform, and AI-driven marketing automation.",
        "author": { "@type": "Person", "name": "Santosh Pradhan", "url": "https://www.pradhan.is" },
        "inLanguage": "en",
        "potentialAction": {
            "@type": "SearchAction",
            "target": { "@type": "EntryPoint", "urlTemplate": "https://www.pradhan.is/blogs?q={search_term_string}" },
            "query-input": "required name=search_term_string"
        }
    },
    HOME_ORGANIZATION_SCHEMA: {
        "@context": "https://schema.org",
        "@type": "ProfessionalService",
        "@id": "https://www.pradhan.is/#advisory",
        "name": "Santosh Pradhan — MarTech Architecture & Advisory",
        "alternateName": "pradhan.is",
        "description": "Independent MarTech architecture and advisory practice led by Santosh Pradhan. Specialises in Customer Data Platform implementation, Salesforce Marketing Cloud, Adobe Experience Platform, first-party data strategy, and AI-driven marketing automation for enterprise clients across Europe.",
        "url": "https://www.pradhan.is",
        "email": "studio@pradhan.is",
        "founder": { "@type": "Person", "name": "Santosh Pradhan", "url": "https://www.pradhan.is" },
        "areaServed": [
            { "@type": "Country", "name": "Germany" },
            { "@type": "AdministrativeArea", "name": "DACH" },
            { "@type": "Continent", "name": "Europe" }
        ],
        "address": {
            "@type": "PostalAddress",
            "addressLocality": "Munich",
            "addressRegion": "Bavaria",
            "addressCountry": "DE"
        },
        "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "MarTech Architecture Services",
            "itemListElement": [
                {
                    "@type": "Offer",
                    "itemOffered": {
                        "@type": "Service",
                        "name": "Customer Experience Architecture",
                        "description": "Journey mapping, data model design, omnichannel activation, and consent-based, privacy-first architecture for enterprise marketing organisations."
                    }
                },
                {
                    "@type": "Offer",
                    "itemOffered": {
                        "@type": "Service",
                        "name": "MarTech Stack Optimisation",
                        "description": "Stack assessment and audit, integration strategy, pipeline optimisation, and build vs buy vs partner evaluation."
                    }
                },
                {
                    "@type": "Offer",
                    "itemOffered": {
                        "@type": "Service",
                        "name": "Data Strategy & Activation",
                        "description": "First-party data strategy, identity resolution, marketing data activation architecture, and measurement and attribution design."
                    }
                },
                {
                    "@type": "Offer",
                    "itemOffered": {
                        "@type": "Service",
                        "name": "Technology Strategy & Vendor Evaluation",
                        "description": "RFP and vendor evaluation frameworks, composable and headless architecture strategy, AI readiness assessment, and organisational alignment."
                    }
                }
            ]
        },
        "knowsAbout": [
            "Marketing Technology", "Customer Data Platform", "CDP Architecture",
            "Salesforce Marketing Cloud", "Adobe Experience Platform", "Adobe Real-Time CDP",
            "First-party Data Strategy", "Identity Resolution", "MarTech Stack Audit",
            "AI-driven Marketing", "Composable Architecture", "MACH Architecture",
            "Data Governance", "GDPR for Marketing", "Omnichannel Personalisation"
        ]
    },
    HOME_FAQ_VISIBLE: [
        {
            q: "What does a MarTech Solutions Architect do?",
            a: "A MarTech Solutions Architect designs the systems, data flows, and integrations that connect marketing technology platforms — CDP, CRM, email, analytics, and automation — into a cohesive stack. They translate business strategy into technical architecture, conduct stack audits, evaluate vendors, and ensure marketing data reaches the teams who need to act on it."
        },
        {
            q: "What is a Customer Data Platform (CDP)?",
            a: "A CDP creates a persistent, unified customer profile by ingesting first-party data from all touchpoints, resolving identity across channels, and making real-time profiles available for personalisation and activation across email, paid media, web, and mobile. Unlike a CRM, it is purpose-built for marketing activation."
        },
        {
            q: "What is the difference between a CDP and a CRM?",
            a: "A CRM manages known customer relationships for sales and service teams. A CDP is designed for marketing: it resolves customer identity across channels, unifies behavioural and transactional data, and activates profiles in real time. CDPs complement CRMs — Salesforce Data Cloud, for example, acts as a CDP layer on top of the Salesforce ecosystem."
        },
        {
            q: "How do you audit a MarTech stack?",
            a: "A stack audit covers four phases: inventory (cataloguing every tool and integration), assessment (evaluating against business outcomes and usage), gap analysis (where data breaks down or capabilities are missing), and roadmap (what to retire, consolidate, or replace). A thorough audit also examines organisational ownership and IT–Marketing alignment."
        },
        {
            q: "What is first-party data strategy?",
            a: "A first-party data strategy is a plan for collecting, governing, and activating data that customers share directly — through purchases, website visits, loyalty programmes. With third-party cookies deprecated, it is now the primary foundation for personalisation. It covers consent management, identity resolution, data quality, and activation architecture."
        },
        {
            q: "When should a company hire a MarTech architect?",
            a: "Engage a MarTech architect when: marketing technology ROI is unclear, customer data is siloed across platforms, you are evaluating a major platform investment (CDP, MAP, CRM), personalisation initiatives are stalling due to data quality issues, or IT and Marketing cannot agree on a shared technical roadmap."
        },
        {
            q: "What is composable CDP architecture?",
            a: "Composable CDP builds customer profiles directly on an existing data warehouse (Snowflake, BigQuery) and uses activation layers (Hightouch, Census, Segment) to push segments to marketing tools. It gives enterprises more data governance control, but requires mature data engineering capability. Best suited to organisations with existing data infrastructure."
        },
        {
            q: "What is identity resolution in marketing?",
            a: "Identity resolution matches and merges fragmented customer records — from different devices, channels, and systems — into a single, accurate customer profile. It uses deterministic matching (email, phone, loyalty ID) and probabilistic methods. It is a foundational CDP capability and essential for accurate attribution, personalisation, and cross-channel suppression."
        },
        {
            q: "How does GDPR affect MarTech and personalisation?",
            a: "GDPR requires that personal data is collected with a lawful basis — typically consent or legitimate interest — and used only for the purposes stated at collection. For MarTech, this means consent management platforms (CMPs) must gate tracking and data collection, CDPs must honour data subject rights (access, deletion, portability), and personalisation must be built on first-party, consent-based data. Germany enforces GDPR among the strictest in the EU, making privacy-first architecture essential for any organisation operating in the DACH market."
        },
        {
            q: "What is the difference between a suite MarTech stack and a composable (MACH) stack?",
            a: "A suite approach uses a single vendor's platform (e.g. Adobe Experience Cloud, Salesforce) for most marketing capabilities, offering deep integration but vendor lock-in. A composable or MACH (Microservices, API-first, Cloud-native, Headless) stack assembles best-of-breed tools that interoperate via APIs, offering more flexibility but higher integration complexity. The right choice depends on internal data engineering maturity, vendor relationships, and the pace of capability change. Most enterprises benefit from a hybrid: a core platform for orchestration, composable components at the edges."
        },
        {
            q: "How does an engagement with Santosh Pradhan work?",
            a: "Engagements start with a free 30-minute discovery call to understand the scope, urgency, and internal constraints. From there, I propose a fixed-scope project (for audits, architecture, and strategy work) or a retainer (for ongoing advisory). Every engagement includes a written deliverable — architecture document, audit report, or vendor evaluation framework — so the output is actionable and usable beyond the engagement itself. Contact: studio@pradhan.is"
        },
        {
            q: "What is the typical outcome of a MarTech stack audit?",
            a: "A MarTech stack audit delivers four outputs: a full inventory of tools, integrations, and data flows; an assessment of each tool's business value and redundancy; a prioritised gap analysis; and a phased modernisation roadmap with estimated effort and sequencing. Most clients use the audit output as the basis for a board-level technology investment decision or to align IT and Marketing on a shared platform roadmap."
        },
        {
            q: "Is Santosh Pradhan available for consulting or advisory work?",
            a: "Yes. Santosh takes on a limited number of consulting engagements alongside his role at ZEISS. He is available for fixed-scope projects (stack audits, CDP architecture, vendor evaluations) and ongoing advisory retainers. Engagements are primarily remote, with on-site workshops available across the DACH region. To discuss a project, email studio@pradhan.is"
        },
        {
            q: "What companies does Santosh Pradhan work with?",
            a: "Santosh works best with mid-market to enterprise organisations (typically 500+ employees) in Europe — particularly those running Adobe Experience Cloud or Salesforce stacks, or those making their first CDP investment. His enterprise background includes ZEISS, SIXT, Deloitte Digital, BMC Software, and Tata Consultancy Services across manufacturing, mobility, professional services, and enterprise software."
        },
    ]
}

export default CONFIG
