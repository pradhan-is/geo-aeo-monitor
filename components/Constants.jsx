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
        {
            id: "zeiss",
            name: "ZEISS Group",
            logo: "/img/logos/zeiss.svg",
            period: "2024–Present",
            linkedin: "https://www.linkedin.com/company/zeiss-group/",
        },
        {
            id: "sixt",
            name: "SIXT",
            logo: "/img/logos/sixt.svg",
            period: "2016–2023",
            linkedin: "https://www.linkedin.com/company/sixt/",
        },
        {
            id: "bmc",
            name: "BMC Software",
            logo: "/img/logos/bmc.svg",
            period: "2015–2016",
            linkedin: "https://www.linkedin.com/company/bmc-software/",
        },
        {
            id: "deloitte",
            name: "Deloitte Digital",
            logo: "/img/logos/deloitte.svg",
            period: "2013–2014",
            linkedin: "https://www.linkedin.com/company/deloitte/",
        },
        {
            id: "tcs",
            name: "Tata Consultancy Services",
            logo: "/img/logos/tcs.svg",
            period: "2011–2013",
            linkedin: "https://www.linkedin.com/company/tata-consultancy-services/",
        },
    ],
    "HOME_PAGE": {
        "META_TITLE": "Santosh Pradhan — MarTech Solutions Architect, Munich",
        "META_DESCRIPTION": "Santosh Pradhan is a MarTech Solutions Architect at ZEISS in Munich. He designs the systems that connect customer intelligence to marketing execution — turning fragmented data into coherent, personalised experiences.",
        "HERO_EYEBROW": "MarTech Strategist & Solutions Architect · Munich",
        "HERO_TAGLINE": "Architect by background.\nBuilder by nature.",
        "HERO_BIO": "I design the systems that connect customer intelligence to marketing execution — helping enterprises turn fragmented data into experiences that are actually personal.",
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
        CURRENT: "Currently at ZEISS Group, I design customer data solutions that make personalisation possible at enterprise scale — bridging IT and Marketing so that data reaches the people who need to act on it.",
        EXPERTISE: [
            "Customer journey architecture & omnichannel orchestration",
            "MarTech stack design, integration & rationalisation",
            "Data governance, identity resolution & activation",
            "Composable architecture & vendor-neutral strategy",
            "AI readiness for marketing organisations",
        ],
        EXPLORING: "Actively exploring how AI can make customer intelligence more actionable — and how to bring data engineering closer to the marketing teams that depend on it.",
        OPEN_FOR: [
            "Customer experience strategy & MarTech architecture",
            "Stack audits, rationalisation & modernisation",
            "First-party data & personalisation strategy",
            "AI readiness for marketing organisations",
            "Composable architecture design & vendor evaluation",
        ],
        STATS: [
            { num: "14+", label: "Years in enterprise MarTech" },
            { num: "15+", label: "Salesforce certifications" },
            { num: "3×", label: "Marketing Cloud Champion" },
        ]
    },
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
                    ]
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
                    ]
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
                    ]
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
                    ]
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
                    "url": "https://marketplace.visualstudio.com/items?itemName=pradhan.eventmodeler"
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
        "name": "Santosh Pradhan",
        "alternateName": "Santosh Kumar Pradhan",
        "jobTitle": "MarTech Solutions Architect",
        "description": "Santosh Pradhan is a MarTech Solutions Architect at ZEISS in Munich, Germany. He has 14+ years of enterprise consulting experience, specialising in Customer Data Platforms, MarTech stack modernisation, data governance, and AI-driven marketing automation.",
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
            "name": "ZEISS Group",
            "url": "https://www.zeiss.com"
        },
        "sameAs": [
            "https://www.linkedin.com/in/pradhan-is",
            "https://www.twitter.com/ipradhansk",
            "https://www.facebook.com/ipradhansk",
            "https://www.instagram.com/pradhan-is",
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
            "Marketing Technology", "MarTech", "Marketing Automation",
            "Customer Data Platform", "CDP", "Data Governance",
            "Salesforce Marketing Cloud", "Adobe Experience Cloud",
            "Composable Architecture", "AI in Marketing",
            "Digital Transformation", "Omnichannel Marketing",
            "Privacy-first Marketing", "Data Activation",
            "B2B Marketing Technology", "Enterprise Architecture"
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
                    "text": "Santosh Pradhan is a MarTech Solutions Architect at ZEISS Group in Munich, Germany. With 14+ years of enterprise consulting experience across TCS, Deloitte, BMC Software, SIXT, and ZEISS, he specialises in Customer Data Platform design, MarTech stack modernisation, data governance, and AI-driven marketing automation."
                }
            },
            {
                "@type": "Question",
                "name": "What does Santosh Pradhan specialise in?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Santosh specialises in CDP (Customer Data Platform) design and implementation, enterprise MarTech stack modernisation, data governance and activation at scale, and technology strategy and vendor evaluation. He is also a Salesforce Marketing Cloud Champion (2020–2022) with 15+ Salesforce certifications."
                }
            },
            {
                "@type": "Question",
                "name": "What is a MarTech Solutions Architect?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "A MarTech Solutions Architect designs the systems and data flows that connect marketing technology platforms — CRM, CDP, email, analytics, and automation — into a cohesive stack that drives measurable business outcomes. They bridge IT and Marketing strategy with technical implementation."
                }
            },
            {
                "@type": "Question",
                "name": "What MarTech platforms does Santosh Pradhan work with?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Santosh works with Salesforce Marketing Cloud (4 specialist certifications), Adobe Experience Cloud, Customer Data Platforms (CDP), and open-source marketing automation tools. He has 15+ Salesforce certifications including Application Architect and System Architect."
                }
            },
            {
                "@type": "Question",
                "name": "Where is Santosh Pradhan based?",
                "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Santosh Pradhan is based in Munich, Bavaria, Germany, and works at ZEISS Group. He works with clients internationally across Europe."
                }
            }
        ]
    }
}

export default CONFIG
