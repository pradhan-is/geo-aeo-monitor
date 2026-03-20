# CLAUDE.md — pradhan.is

## Project Overview

**pradhan.is** is the personal portfolio and brand site of **Santosh Pradhan**, a MarTech Solutions Architect based in Munich, Germany. The site serves as his primary personal brand asset — establishing authority, driving inbound consulting inquiries, and positioning him as a thought leader in:

- AI-driven marketing automation
- Adobe & Salesforce MarTech ecosystems
- Open-source digital marketing tooling
- Customer experience architecture and omnichannel personalization

## Strategic Goals

1. **GEO (Generative Engine Optimization)** — Surface Santosh's expertise in ChatGPT, Perplexity, Claude, and Google AI Overviews. Every page must answer questions an AI would cite.
2. **SEO** — Rank for long-tail MarTech, Adobe, Salesforce, and marketing automation queries.
3. **Virality** — Blog posts and tools should be inherently shareable. Think: "save this, share this."
4. **Minimalism** — Clean, fast, distraction-free. No bloat. Every element earns its place.

### Tone & Positioning
- Frame expertise around **customer journey and experience** — not CDP-first or tool-first.
- Avoid repeating tenure numbers ("14 years", "14+ years") across sections. Mention experience once, naturally.
- Strategic and outcome-focused over technology-stack-focused.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 12.3.4 (Pages Router) |
| Language | TypeScript + JavaScript |
| Styling | **Tailwind CSS v3** + Global CSS (`globals.css`) |
| Content | MDX (via `next-mdx-remote` + `gray-matter`) |
| Backend | Firebase (Firestore) |
| Analytics | Google Tag Manager (`GTM-T9F3FZW`) |
| Sitemap | `next-sitemap` (runs post-build) |
| Fonts | Inter (UI) via Google Fonts; Lora (article body) |
| Deploy | Vercel |

> **Bootstrap has been fully removed.** Do not add Bootstrap classes or re-import Bootstrap. Use Tailwind exclusively.

## Directory Structure

```
/pages/
  index.js              — Home page
  blogs.jsx             — Blog listing (with search + category filter)
  open-source-martech.jsx — Stack Builder tool
  applications.jsx      — Applications listing
  poc.jsx               — PoC listing
  quiz.js               — Quiz page
  about.jsx             — Redirects to /blogs (kept for legacy; use blogs.jsx)
  [category]/[slug].js  — Dynamic blog post routes
  _app.js               — Global wrapper (Nav, Footer, GTM, styles)
  _document.js          — HTML shell (fonts only — no Bootstrap CDN)

/components/
  Constants.jsx         — SINGLE SOURCE OF TRUTH for site config, services, certifications, schema
  Authors.jsx           — Author profiles
  Nav.jsx               — Navigation (React useState mobile menu — no Bootstrap JS)
  Footer.jsx            — Footer
  HomeMasterLayout/
    index.js            — Section orchestrator
    Hero/               — Hero: eyebrow, tagline, bio, CTAs, company strip
    About.jsx           — About section with stats sidebar
    Experience/         — Timeline with expand/collapse toggle (SEO-safe: all DOM nodes present)
    Perspective/        — "Patterns from the enterprise coalface" cards
    Philosophy/         — Philosophy section
    Services.jsx        — Services list
    Frameworks.jsx      — Apps/tools built

/posts/               — Main blog MDX files

/styles/
  globals.css           — Primary stylesheet: @tailwind directives + @layer base/components

/public/img/          — All images (profile, thumbnails, home, architecture)
/assets/              — Quiz JSON data
/firebase/client.js   — Firebase initialization
/tailwind.config.js   — Tailwind design tokens (colours, container, fonts, spacing)
/postcss.config.js    — PostCSS: tailwindcss + autoprefixer
```

## Tailwind Design Tokens

Defined in `tailwind.config.js`. Always use these semantic tokens — never hardcode hex values.

### Colours
| Token | Value | Usage |
|---|---|---|
| `ink` | `#202124` | Primary text |
| `ink-2` | `#5f6368` | Secondary text |
| `ink-3` | `#80868b` | Tertiary / muted text |
| `accent` | `#1a73e8` | Interactive elements, links, dots |
| `accent-dark` | `#012970` | Dark backgrounds (Perspective section) |
| `accent-mid` | `#4154f1` | Alternate accent |
| `surface` | `#ffffff` | Page background |
| `surface-alt` | `#f8f9fa` | Card / sidebar backgrounds |
| `edge` | `#e8eaed` | Borders, dividers |
| `edge-dark` | `#dadce0` | Stronger borders |

### Typography
- Font: `Inter` (sans-serif stack)
- Custom size: `text-2xs` = `0.7rem`
- `section-label` component class: uppercase, accent, tracked — defined in `@layer components`

### Container
- Centered, `max-width: 1200px` at `xl`, padding `1.25rem` (mobile) / `2rem` (desktop)

## Route Map & Redirects

| Old route | New route | Method |
|---|---|---|
| `/about` | `/blogs` | 308 permanent redirect (`next.config.js`) |
| `/about/:slug` | `/blogs/:slug` | 308 permanent redirect |

Redirects are configured in `next.config.js` `redirects()`. Do not remove them.

## Navigation Links (current)
- Blogs → `/blogs`
- Applications → `/applications`
- Stack Builder → `/open-source-martech`
- LinkedIn ↗ (external)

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
- **blogs/** — General MarTech insights, personal story (was `about/`)
- **architecture/** — System design, data flows
- **framework/** — Tools, frameworks, methodologies
- **technology/** — Stack reviews, Adobe/Salesforce deep dives
- **trend/** — Industry trends, AI in marketing
- **poc/** — Proof-of-concept showcases

## Author Profile (Santosh Pradhan)
```
Name:       Santosh Pradhan
Title:      MarTech Solutions Architect
Location:   Munich, Germany
Salesforce: 15+ certifications
Email:      studio@pradhan.is
LinkedIn:   /in/ipradhansk
Twitter:    @ipradhansk
Expertise:  Adobe, Salesforce, Customer Experience, MarTech, AI/ML for Marketing, Open Source
Companies:  ZEISS, SIXT, BMC, Deloitte, TCS (most-recent first)
```

## Homepage Sections (in order)
1. **Hero** — Eyebrow, tagline h1, bio paragraph, two CTAs, company strip (text, no logos)
2. **About** — Prose intro + expertise list + sidebar (open for / stats)
3. **Experience** — Timeline, shows 2 most-recent by default; "show more" toggle reveals the rest. All items rendered in DOM (SEO/GEO safe).
4. **Perspective** — 6 observation cards on dark background
5. **Philosophy** — Core beliefs
6. **Services** — Service offering cards
7. **Frameworks** — Apps/tools built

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
7. **SEO-safe show/hide** — Use CSS `hidden` class (not conditional rendering) when toggling content visibility, so all text remains in static HTML.

### Virality Principles
1. Blog posts must have a clear, shareable insight (stat, framework, checklist, tool).
2. Every post needs a strong OG image (800×450px minimum).
3. Include `isHomeSlider: 'yes'` for top posts to maximize homepage exposure.
4. Quizzes and tools drive return visits and shares.

## Development Conventions

### Component Patterns
- **Tailwind utility classes** for all styling — no CSS Modules, no Bootstrap
- Shared/reusable styles go in `@layer components` inside `globals.css`
- Prose styles for MDX content use `entry-content` class (defined in `@layer base`)
- All site-wide config in `Constants.jsx` — never hardcode values in components
- No inline styles unless absolutely necessary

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
- Use Next.js `<Image>` component where possible

## Key Files (Quick Reference)

| File | Purpose |
|---|---|
| `components/Constants.jsx` | All config, services, certifications, Person schema — edit here first |
| `components/Authors.jsx` | Author bio, social links, profile photo path |
| `pages/_app.js` | Global nav, footer, GTM, globals.css import |
| `pages/_document.js` | HTML head: Google Fonts only |
| `pages/index.js` | Home page (Hero + HomeMasterLayout) |
| `pages/blogs.jsx` | Blog listing with search + category filter |
| `pages/open-source-martech.jsx` | Open Source Stack Builder tool |
| `styles/globals.css` | Tailwind directives + base/component layers |
| `tailwind.config.js` | Design tokens — colours, container, fonts |
| `next.config.js` | Redirects (`/about` → `/blogs`), other Next.js config |
| `next-sitemap.js` | Sitemap config — update `siteUrl` if domain changes |

## What NOT To Do
- **Do not add Bootstrap** — fully removed; use Tailwind only
- **Do not add CSS Modules** — all styling via Tailwind + `globals.css` layers
- Do not repeat "14 years" or similar tenure phrases across multiple sections
- Do not add company logos (SVG/image) to the hero company strip — plain text only
- Do not use Clearbit or external logo APIs — they are blocked in local/sandbox environments
- Do not create new blog categories without adding the corresponding route in `/pages/`
- Do not hardcode author info or site URLs in components — use `Constants.jsx` and `Authors.jsx`
- Do not add Firebase usage without considering Firestore security rules
- Do not skip `metaDescription` or `thumbnailUrlAlt` in MDX front matter
- Do not make the design more complex — the goal is **minimalism**
