# CEMS Website: Product Spec

| | |
|---|---|
| Status | Draft v0.1, for review |
| Date | 14 December 2026 |
| Client | CEMS (Creative Engineering & Management Services), Peshawar |
| Client contact | Muhammad Umer Khan, Head of BD & Marketing |
| Starting point | Static prototype in `site/` (demo live at https://cems-website-five.vercel.app) |

---

## 1. Background

CEMS handed over a working prototype: 10 static HTML pages. Content is held in JavaScript arrays inside each page, the header and footer are copied into every file, and nothing has a backend. CEMS has approved the content and structure page by page, but the prototype can't run as a real website:

- The enquiry form doesn't send anything.
- Nobody at CEMS can update content without editing code.
- Each page repeats the same header, footer and styles (27k lines of HTML).
- It has no SEO basics: meta descriptions, Open Graph tags, favicon, sitemap or robots.txt.
- Projects, case studies and Kalam places can't be linked to, because they have no pages of their own.
- Images aren't optimised (the Hospitality page alone is about 12 MB).

## 2. Goal

Rebuild the prototype as a maintainable, production-ready website that:

1. Keeps the approved content, brand and content rules (section 9) exactly.
2. Lets CEMS staff edit content themselves through a CMS.
3. Has working forms with spam protection and email delivery.
4. Is fast, accessible, and findable on Google.
5. Gives projects, case studies and businesses proper pages that can be linked to.

**Success measures**
- Lighthouse score of 90 or more for Performance, Accessibility, Best Practices and SEO on every page template (mobile).
- Largest Contentful Paint under 2.5 s on 4G.
- Every enquiry reaches the right CEMS inbox within 1 minute.
- Umer can add a project, or change a page's text, without a developer.

### Out of scope (v1)
- Online hotel booking or payments. Florid Hotel links to floridhotels.com or takes enquiries.
- Customer or staff login areas.
- Urdu translation. The structure should still allow i18n later.

---

## 3. Users

| User | Needs |
|---|---|
| Prospective clients (NGOs, UN agencies, developers, hospitals, government) | Understand what CEMS does, see proof (projects, work orders, recognition), get in touch |
| Hotel guests (Florid, Kalam) | Rooms, facilities, packages, reviews, how to book or enquire |
| Job seekers | Team, culture, how to apply |
| Partners and the poultry trade | Farm capacity, biosecurity, contact |
| CEMS staff (editors) | Update content, projects, team and documents; receive enquiries |

---

## 4. Sitemap

The pages marked **new** are the "proper pages" the prototype lacks. They need sign-off from Umer before build, because they go beyond the approved content.

```
/                               Home
/about                          About us
/team                           Our team
/businesses/energy              CEMS Energy
/businesses/mep                 CEMS MEP
/businesses/om                  CEMS O&M (Peshawar BRT)
/businesses/hospitality         CEMS Hospitality / Florid Hotel Kalam
/businesses/poultry             CEMS Poultry
/projects                       All projects (filter, search, sort)
/projects/[slug]                Project detail                 (new)
/case-studies/[slug]            Case study detail (5)          (new; currently inline on Projects)
/documents                      Work orders & certificates     (optional split from Projects)
/careers                        Careers / open roles           (new; prototype has a "Join us" CTA only)
/contact                        Contact + enquiry form
/privacy                        Privacy policy                 (new; needed for form consent)
/404                            Not found page                 (new)
```

Redirects: map the old `*.html` URLs (for example `/energy.html` → `/businesses/energy`) with 301s, so the demo links and any shared links keep working.

---

## 5. Page requirements

Each page keeps the sections below, in this order, as approved in the prototype and in the content guides (README §5). Sections in *italics* are interactive.

### 5.1 Home (`index.html`)
Hero slider (`SLIDES`) → Five businesses (`BIZ`) → Company intro band → Selected projects (`FEAT`) → BRT highlight → Businesses we own and run → Recognition (`REC`) → *Client logo marquee* (`LOGOS`/`WORDMARKS`) → UN SDGs (`SDGS`) → Contact CTA.

### 5.2 About (`about.html`)
Who we are → Values (`VAL`) → Businesses (`BIZ`) → *Journey timeline* (`MS`) → *Outreach map of Pakistan districts* (`LOC`/`PROV`, uses `pakistan-districts.json`) → Impact figures (`IMP`) → SDGs (`SDG`) → CTA.

### 5.3 Team (`team.html`)
Leadership (`DIR`, `CEO`, `LEADERS`) → *Interactive organogram* (`UNITS`, `GROUPS`) → Everyone at CEMS → Join us CTA (links to /careers).

### 5.4 Business pages: Energy, MEP, O&M
All three share one template: story/overview → services → approach (process steps) → flagship projects (flagship only, with links to /projects/[slug]) → gallery (MEP, O&M) → *"Where we work" district map* → journey → impact figures → team → other businesses → contact CTA.
- **Energy only:** "Solar we built and run ourselves" and a *solar sizing calculator* (monthly kWh in, system size out, using `YIELD`).
- **O&M only:** "From one contract to all three" story, and a *BRT route map with stations* (`ST`). BRT figures follow section 9.

### 5.5 Hospitality (`hospitality.html`)
Story → What makes Florid different (`DIFF`) → *Find your stay: room selector* (`ROOMS`) → Facilities (`FAC`) → Experiences (`EXP`) → Kalam places (`KAL`, `DIST`) → Solar power story → Packages (`PKG`) → Reviews (`REV`) → Team → Plan your visit (enquiry or link to floridhotels.com) → Other businesses.

### 5.6 Poultry (`poultry.html`)
Approach → *Biosecurity zones* (`ZONES`) → Controlled environment (`ENV`) → Farms (`FARMS`: 2 farms, 5 sheds) → Production cycle (`CYC`) → Solar → Team → Other businesses → CTA.

### 5.7 Projects (`projects.html`)
Client logos → 5 case studies (`CASES`) → *Explore every project*: search, filter by business, region and year, and sort (`P`, `MEP`, `SECS`, `REGS`, `YRS`) → *Work-order and certificate downloads* (`DOCS`, the 11 redacted PDFs) → Growth timeline across ten years and three countries → Recognition → CTA.

### 5.8 Contact (`contact.html`)
*Enquiry form* → contacts per business (`BIZ`) → social links (`SOCIAL`) → Florid Hotel block → FAQ.

---

## 6. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| F1 | **Enquiry form** with fields name\*, organisation, email\*, phone, business of interest, message\* and consent\*. Server-side validation, spam protection (Cloudflare Turnstile or hCaptcha, plus a honeypot) and rate limiting. Sends an email to the right business inbox, plus an auto-reply to the sender. Stores every enquiry in the CMS or a database as a backup. | Must |
| F2 | **CMS** so editors can manage every collection in section 7 and every page's text and images, with draft/preview before publishing. | Must |
| F3 | **Projects explorer** with client-side search, filters and sort, and URL query params so a filtered view can be shared. | Must |
| F4 | **Project and case-study detail pages**, generated from the CMS. | Must |
| F5 | **Document downloads.** PDFs are uploaded through the CMS, with a reminder to editors that only redacted files may be uploaded. | Must |
| F6 | **Interactive maps** (district outreach, where we work, BRT route) driven by CMS data. | Must |
| F7 | **Solar calculator** (Energy page) whose formula is editable as a config value. | Should |
| F8 | **Hospitality enquiry**: a date-range and guests enquiry form, or a link to floridhotels.com (decision D5). | Should |
| F9 | **Careers**: a list of open roles plus an application form with CV upload (PDF, 5 MB max). | Could |
| F10 | **Analytics** that respect privacy (Vercel Analytics or Plausible), plus form-submit conversion events. | Should |
| F11 | **WhatsApp click-to-chat** button, once CEMS provides the number. | Could |

---

## 7. Content model (CMS collections)

| Collection | Key fields | Source in prototype |
|---|---|---|
| Business | name, slug, logo (light/dark), tagline, story, services[], process steps[], impact stats[], FAQs[], contact email | `BIZ`, page `D` objects |
| Project | title, slug, business, client, location (district/region/country), year, status, summary, photos[], flagship (bool), featured on home (bool) | `P`, `MEP`, `FEAT` |
| Case study | title, slug, business, challenge/solution/result, stats[], photos[], related project | `CASES` |
| Document | title, client, type (work order/certificate), PDF file, related project | `DOCS` |
| Person | name, role, unit, photo, leadership (bool), order | `DIR`, `CEO`, `UNITS`, `LEADERS` |
| Milestone | year, title, text, business | `MS` |
| Recognition | title, issuer, year, image | `REC` |
| Client / partner logo | name, logo, show in banner (bool, set only once CEMS has permission) | `LOGOS`, `WORDMARKS` |
| Location | district, province, business, coordinates | `LOC`, `PROV` |
| Room (Florid) | type, count, beds, amenities, photos | `ROOMS` |
| Package, Review, Kalam place, Facility | as in the prototype | `PKG`, `REV`, `KAL`, `FAC` |
| Site settings | nav, footer, social links (LinkedIn, Facebook and Instagram only), contact details, SDGs | header/footer, `SOCIAL` |
| Enquiry (read-only) | form submissions | new |

---

## 8. Non-functional requirements

- **Performance:** images go through the framework's image component (AVIF/WebP, responsive sizes, lazy-loaded below the fold), with a 1600 px maximum source width. Fonts are self-hosted (Archivo, no Google Fonts request). Pages are statically generated, with incremental revalidation when content changes.
- **Accessibility:** WCAG 2.2 AA, with keyboard-usable menus, sliders, maps and filters, alt text on every image, visible focus states and `prefers-reduced-motion` respected.
- **SEO:** per-page title and meta description, Open Graph and Twitter cards, canonical URLs, `sitemap.xml`, `robots.txt`, JSON-LD (Organization, LocalBusiness, and Hotel for Florid), and a favicon set.
- **Responsive:** 360 px to 1920 px wide, with the mobile menu from the prototype.
- **Security:** secrets only in environment variables, form endpoints rate-limited, security headers (CSP, HSTS), and no personal emails anywhere on the site.
- **Animation:** no endless loops, except the logo marquee, which pauses when off screen.
- **Browsers:** the last 2 versions of Chrome, Safari, Firefox and Edge, plus iOS Safari and Android Chrome.

---

## 9. Content rules (from CEMS, must keep)

- Brand: charcoal `#1E1E1E`, orange `#EA7622`, white background. Font: Archivo.
- Energy logo: `cems-energy-dark.png` on light backgrounds, `cems-energy.png` only on dark ones.
- **Never show** contract values, PO numbers, JV or partner company names on BRT work, or personal emails. Only redacted PDFs.
- BRT: 300M+ journeys through the end of 2024 (86.5M in 2024), and 300,000 to 345,000+ commuters a day, framed as what CEMS O&M made possible. Never "74M passengers".
- BRT appears on the O&M page only, not on Energy.
- Social links: LinkedIn, Facebook and Instagram only.
- Business pages show flagship projects only. The full list lives on Projects.

---

## 10. Recommended tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Static generation for speed, server actions for forms, a large ecosystem, first-class on Vercel |
| Styling | Tailwind CSS, with design tokens from the brand rules | Replaces the 10 copied `<style>` blocks with one system |
| CMS | **Sanity** (hosted) | A free tier that fits CEMS, live preview, a structured content model, image CDN, and an easy editor UI for non-technical staff |
| Forms / email | Next.js server action + **Resend** + Cloudflare Turnstile | Reliable delivery, simple setup |
| Maps | Keep the existing SVG/GeoJSON approach (`pakistan-districts.json`), as React components | No map API key and no extra cost |
| Hosting | **Vercel** (already set up: project `cems-website`) | Preview deploy for every branch |
| Analytics | Vercel Analytics | No cookie banner needed |
| Repo / CI | GitHub, with lint, type-check and Playwright smoke tests on every PR | |

Alternative if CEMS insists on WordPress: headless WordPress with ACF as the CMS, keeping the same Next.js front end. Decide this before Phase 1 (decision D1).

---

## 11. Delivery plan

| Phase | Scope | Output |
|---|---|---|
| **0. Setup** | Repo, Next.js scaffold, Tailwind tokens, Sanity project, CI, Vercel previews | Empty site deploys on every push |
| **1. Foundations** | Layout (header, Businesses menu, mobile menu, footer), shared components (section header, stat block, card, CTA, logo marquee, SDG grid), content schemas | Component library + CMS schemas |
| **2. Content migration** | Script that extracts the JS data arrays from the prototype into Sanity; copy images and PDFs | All content in the CMS |
| **3. Pages** | Home, About, Team, then the business template (Energy → MEP → O&M), Hospitality, Poultry, Projects + detail pages, Contact | Feature parity with the prototype |
| **4. Functionality** | Enquiry form + email, projects explorer, maps, solar calculator, documents | Working features |
| **5. SEO & quality** | Metadata, sitemap, JSON-LD, redirects, accessibility pass, Lighthouse tuning, Playwright tests | Launch-ready build |
| **6. Launch** | Umer's review, content sign-off, connect cemsglobal.org DNS, Search Console, editor training (a short guide or video) | Live site |

Each phase ends with a Vercel preview link for review.

---

## 12. Open decisions (for us)

| # | Decision | Recommendation |
|---|---|---|
| D1 | Stack: Next.js + Sanity, or WordPress | Next.js + Sanity |
| D2 | Add the new pages (project and case-study details, careers, privacy)? | Yes. Get Umer's OK |
| D3 | URL scheme: `/businesses/energy` or `/energy` | `/businesses/energy` |
| D4 | Where enquiries go: one inbox, or one per business | One per business, once CEMS gives the emails; one shared inbox until then |
| D5 | Florid: own enquiry form, or link to floridhotels.com | Enquiry form, plus a link |
| D6 | Keep the prototype design as is, or refresh it | Keep the design, rebuild clean |

## 13. Waiting on CEMS (from the handover)

- Full name of the poultry partner (`logos/rf.png`).
- Permission to show client and partner logos.
- Year and client for about 40 MEP projects.
- WhatsApp number, YouTube channel, office hours, per-business emails, and Florid social links.
- Founding year (2017 is not yet confirmed).
- Job titles for the wider team.
- BRT station names.
- Florid's split of Deluxe and Standard rooms (24 rooms in total).
- Poultry biosecurity practices (Dr Inam).
- CEMS's own photos to replace the web photos (MEP page, Haval showroom).

None of these block the build. Launch needs items 1, 2, 4 and 10.
