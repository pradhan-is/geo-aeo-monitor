# CLAUDE.md — pradhan.is

## Project Overview

**pradhan.is** is the personal portfolio and brand site of **Santosh Pradhan**, a MarTech Solutions Architect based in Munich, Germany. The site serves as his primary personal brand asset — establishing authority, driving inbound consulting inquiries, and positioning him as a thought leader in:

- AI-driven marketing automation
- Adobe & Salesforce MarTech ecosystems
- Open-source digital marketing tooling
- Customer Data Platforms (CDP) and omnichannel personalization

## Strategic Goals

1. **GEO (Generative Engine Optimization)** — Surface Santosh's expertise in ChatGPT, Perplexity, Claude, and Google AI Overviews. Every page must answer questions an AI would cite.
2. **SEO** — Rank for long-tail MarTech, Adobe, Salesforce, and marketing automation queries.
3. **Virality** — Blog posts and tools should be inherently shareable. Think: "save this, share this."
4. **Minimalism** — Clean, fast, distraction-free. No bloat. Every element earns its place.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 12.3.4 (Pages Router) |
| Language | TypeScript + JavaScript |
| Styling | CSS Modules + Bootstrap 5 + Global CSS |
| Content | MDX (via `next-mdx-remote` + `gray-matter`) |
| Backend | Firebase (Firestore) |
| Analytics | Google Tag Manager (`GTM-T9F3FZW`) |
| Sitemap | `next-sitemap` (runs post-build) |
| Fonts | Poppins (UI) + Lora (content) via Google Fonts |
| Deploy | Vercel |

## Directory Structure

```
/pages/               — Next.js routes
  index.js            — Home page
  about.jsx           — Blog listing
  architecture.jsx    — Architecture listing
  framework.jsx       — Framework listing
  technology.jsx      — Technology listing
  trend.jsx           — Trend listing
  poc.jsx             — PoC listing
  quiz/               — Quiz pages
  [category]/[slug].js — Dynamic blog post routes
  _app.js             — Global wrapper (Nav, Footer, GTM, styles)
  _document.js        — HTML shell (fonts, Bootstrap CDN)

/components/
  Constants.jsx       — SINGLE SOURCE OF TRUTH for site config, services, certifications, schema
  Authors.jsx         — Author profiles
  Nav.jsx             — Navigation
  Footer.jsx          — Footer
  HomeMasterLayout/   — Home page section orchestrator
    Hero/             — Hero section
    About/            — About section with stats
    Services/         — Services list
    Certifications/   — Certifications
    Frameworks/       — Apps/tools built
    News/             — News/updates
    Timeline/         — Timeline
    ArchitectureHighlights/
    FrameworkHighlights/
    TechnologyHighlights/

/posts/               — Main blog MDX files
/posts_architecture/  — Architecture MDX posts
/posts_framework/     — Framework MDX posts
/posts_technology/    — Technology MDX posts
/posts_trend/         — Trend MDX posts

/styles/
  globals.css         — Primary global stylesheet (24KB)
  navbar.css          — Nav-specific styles
  sidebar.css         — Sidebar styles

/public/img/          — All images (profile, thumbnails, home, architecture)
/assets/              — Quiz JSON data
/firebase/client.js   — Firebase initialization
```

## Content Architecture

### MDX Front Matter Schema
Every `.mdx` post must include:
```yaml
---
title: string                   # Display title
metaTitle: string               # SEO <title> tag
description: string             # Display description
metaDescription: string         # SEO meta description (max 155 chars)
metaKeywords: string            # Comma-separated keywords
tags: [array]                   # Used as article:tag meta
category: string                # Post category
isHomeSlider: 'yes' | 'no'      # Feature in home carousel
date: 'Month DD, YYYY'
authorId: string                # References Authors.jsx
publishedTime: ISO8601
modifiedTime: ISO8601
updatedTime: ISO8601
thumbnailUrl: string            # /img/your-image.jpg
thumbnailUrlAlt: string         # Image alt text (required for SEO)
imgType: string                 # e.g., 'image/jpg'
---
```

### Content Categories
- **about/** — General MarTech insights, personal story
- **architecture/** — System design, CDP architecture, data flows
- **framework/** — Tools, frameworks, methodologies
- **technology/** — Stack reviews, Adobe/Salesforce deep dives
- **trend/** — Industry trends, AI in marketing
- **poc/** — Proof-of-concept showcases

## Author Profile (Santosh Pradhan)
```
Name:       Santosh Pradhan
Title:      MarTech Solutions Architect
Location:   Munich, Germany
Experience: 14+ years consulting
Salesforce: 15+ certifications
Email:      studio@pradhan.is
LinkedIn:   /in/ipradhansk
Twitter:    @ipradhansk
Expertise:  Adobe, Salesforce, CDP, MarTech, AI/ML for Marketing, Open Source
```

## Colors & Design System
```css
--primary:    #012970  /* Dark navy blue */
--secondary:  #4154f1  /* Bright indigo */
--background: #f6f9ff  /* Off-white blue tint */
--text:       #000000
--text-muted: #666666
```
Fonts: **Poppins** (headings, UI) | **Lora** (article body)

## SEO & GEO Rules

### Every Page Must Have
- Unique `<title>` (50-60 chars) and `<meta name="description">` (120-155 chars)
- Canonical URL
- Open Graph tags (`og:title`, `og:description`, `og:image`, `og:type`)
- `article:*` tags for blog posts
- JSON-LD structured data (Person, Article, or BreadcrumbList)

### GEO Optimization Principles
1. **Answer real questions** — Every blog post must clearly answer a specific query an AI might be asked.
2. **Cite facts** — Include dates, statistics, named vendors, specific tools.
3. **Entity clarity** — Always name Santosh Pradhan + role + location in first 100 words of any key page.
4. **Schema completeness** — Keep `Constants.jsx` Person schema up to date with latest credentials, `knowsAbout`, and `sameAs` links.
5. **FAQ blocks** — Add FAQ schema to articles where appropriate.
6. **Short, quotable sentences** — AI systems prefer concise, citable statements.

### Virality Principles
1. Blog posts must have a clear, shareable insight (stat, framework, checklist, tool).
2. Every post needs a strong OG image (800×450px minimum).
3. Include `isHomeSlider: 'yes'` for top posts to maximize homepage exposure.
4. Quizzes and tools drive return visits and shares.

## Development Conventions

### Component Patterns
- CSS Modules for all component-scoped styles (`.module.css`)
- Bootstrap classes for layout and utilities
- No inline styles unless absolutely necessary
- All site-wide config in `Constants.jsx` — never hardcode values in components

### Content Workflow
1. Write MDX in the appropriate `/posts_*` directory
2. Add thumbnail to `/public/img/`
3. Fill all front-matter fields completely
4. Update `next-sitemap.js` if adding a new route
5. Run `npm run build` to validate and generate sitemap

### Performance Rules
- Images must be optimized before adding to `/public/img/`
- No new heavy dependencies without strong justification
- Prefer CSS animations over JS animations
- Use Next.js `<Image>` component where possible (note: project currently uses `<img>` in many places — migrate incrementally)

## Key Files (Quick Reference)

| File | Purpose |
|---|---|
| `components/Constants.jsx` | All config, services, certifications, Person schema — edit here first |
| `components/Authors.jsx` | Author bio, social links, profile photo path |
| `pages/_app.js` | Global nav, footer, GTM, style imports |
| `pages/_document.js` | HTML head: fonts, Bootstrap CDN |
| `pages/index.js` | Home page (Hero + HomeMasterLayout) |
| `styles/globals.css` | Primary stylesheet — edit with care (24KB) |
| `next-sitemap.js` | Sitemap config — update `siteUrl` if domain changes |

## What NOT To Do
- Do not add Tailwind (project uses Bootstrap + CSS Modules — stick with it)
- Do not create new blog categories without adding the corresponding route in `/pages/`
- Do not hardcode author info or site URLs in components — use `Constants.jsx` and `Authors.jsx`
- Do not add Firebase usage without considering Firestore security rules
- Do not skip `metaDescription` or `thumbnailUrlAlt` in MDX front matter
- Do not make the design more complex — the goal is **minimalism**
