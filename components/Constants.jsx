const CONFIG = {
    "APP_NAME": "Santosh",
    "APP_LOGO_BRAND": "Santosh",
    "NAV_HEADER": "< pradhan.is />",
    "APP_COPYRIGHT": "© 2020 Copyright: pradhan.is",
    "CONTACT_PHONE_1": "",
    "CONTACT_EMAIL_1": "ipradhansk@gmail.com",
    "META_OG_SITENAME": "Santosh Pradhan",
    "META_OG_TYPE_WEBSITE": "Website",
    "META_OG_TYPE_ARTICLE": "article",
    "HOST_URL": "https://www.pradhan.is/",
    "HOME_PAGE": {
        "META_DESCRIPTION": "All about Technology and Product. Passionate about solving Customer problems with Engineering.",
        "META_TITLE": "Santosh Pradhan - Digital Marketing Technology Solutions Architect",
        "HERO_TITLE": "Data-driven & automated digital marketing",
        "HERO_SLOGAN": "Transform Customer Experience with"
    },
    "BLOGS_PAGE": {
        "META_DESCRIPTION": "Blog about technology, product and business",
        "META_TITLE": "Santosh | Blogs"
    },
    CATEGORY_NAMES: {
        "DIGITAL_MARKETING": "Digital Marketing",
        "MY_STORY": "My Story",
    },
    CONTENT_CATEGORIES: [
        {
            label: "Product Management",
            url: "/category/product-management"
        },
        {
            label: "Human & Technology",
            url: "/category/human-tech"
        },
    ],
    STATIC_CONTENT: {
        "en": {
            "BLOG": "Blog",
            "ARCHITECTURE": "Architecture ",
            "FRAMEWORKS": "Frameworks",
            "TECHNOLOGY": "Technology",
            "TREMDS": "Trends",
            "POC": "PoCs",
            "WHITE_PAPERS": "Whitepapers",
            "ABOUT_ME": "About Me",
            "HOME": "Home",
            "QUIZ": "Quiz",
            "BIO": "About Us",
            "SERVICES": "Services",
            "NEWS_LETTER_SUBSCRIBE": "Subscribe to Newsletter",
            "NEWS_LETTER_BENEFITS": "Get access to most recent blogs and tips.",
            "SERVICES_LIST": [
                {
                    "id": "1",
                    "category": "Strategy",
                    "service": "Customer Experience",
                    "desciption":"Design and implement customer experience strategies that drive engagement and conversion across all touchpoints.",
                    "items": ["Marketing Cloud setup and configuration",
                        "Customer journey automation",
                        "Email marketing optimization",
                        "Data management and segmentation"
                    ]
                },{
                    "id": "2",
                    "category": "Optimization",
                    "service": "MarTech Stack Optimization",
                    "desciption":"Audit, optimize, and integrate your marketing technology stack for maximum efficiency and ROI.",
                    "items": ["Technology stack assessment",
                        "Integration strategy and implementation",
                        "Data flow optimization",
                        "Performance measurement"
                    ]
                },{
                    "id": "3",
                    "category": "Transformation",
                    "service": "Digital Transformation",
                    "desciption":"Guide your organization through digital transformation initiatives with focus on marketing technology and processes.",
                    "items": ["Digital strategy development",
                        "Change management",
                        "Team training and enablement",
                        "Process optimization"
                    ]
                }
            ],
            "FRAMEWORKS_LIST": [
                {
                    "id": "1",
                    "category": "Visualization",
                    "service": "EventModeler",
                    "desciption":"Visual Event Storming / DDD canvas built into VS Code. Diagrams are plain .eventmodel.json files that live in your repo alongside your code.",
                    "items": ["Event Modelling",
                        "Customer journey visualization"
                    ],
                    "url": "https://marketplace.visualstudio.com/items?itemName=pradhan.eventmodeler"
                }
            ],
            "RECOGNITIONS": [
                "Marketing Cloud Champion (2020-2022)"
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
                },{
                    "id": "2",
                    "provider": "Salesforce",
                    "technology": "Core Platform",
                    "items": [
                        "Application Architect",
                        "System Architect"
                    ]
                },{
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
        "jobTitle": "Digital Marketing Technology (MarTech) Solutions Architect",
        "description": "MarTech Solutions Architect specializing in customer experience, digital marketing and digital transformation consulting.",
        "url": "https://pradhan.is",
        "email": "hello@pradhan.is",
        "address": {
            "@type": "PostalAddress",
            "addressLocality": "Munich",
            "addressRegion": "Bavaria",
            "addressCountry": "Germany"
        },
        "worksFor": {
            "@type": "Organization",
            "name": "Independent Consultant"
        },
        "hasCredential": [
            { "@type": "EducationalOccupationalCredential", "name": "Salesforce Marketing Cloud Champion", "dateCreated": "2020", "expires": "2022" },
            { "@type": "EducationalOccupationalCredential", "name": "Salesforce Certified Marketing Cloud Consultant" }
        ],
        "knowsAbout": ["Marketing Technology", "Salesforce", "Salesforce Marketing Cloud", "Customer Experience", "Digital Transformation", "Marketing Automation"]
    }
}
export default CONFIG