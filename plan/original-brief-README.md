# CEMS website: developer handover

Handover date: 14 December 2026
Company: CEMS (Creative Engineering & Management Services), Peshawar
Owner contact at CEMS: Muhammad Umer Khan (Head of BD & Marketing)

This package holds the full source of the new CEMS website. It is a plain static site: HTML, CSS, JavaScript and images. You don't need a build step, a framework or a server-side language. Every page works when it is opened from any static web server.

Treat the site as a **working prototype that already has approved content**. Umer has approved the content (sections and facts) page by page. You may rebuild the design or move the site to a CMS such as WordPress. If you do, keep the content and the content rules below.

---

## 1. What's in the package

```
TMP-UK-261214 CEMS_Website_Source/
├── README.md            this file
├── netlify.toml         Netlify settings (publishes the site/ folder)
└── site/                the website itself (upload this folder)
    ├── index.html       Home
    ├── about.html       About us
    ├── team.html        Our team
    ├── energy.html      CEMS Energy (business page)
    ├── mep.html         CEMS MEP (business page)
    ├── om.html          CEMS O&M (business page, Peshawar BRT)
    ├── hospitality.html CEMS Hospitality / Florid Hotel Kalam
    ├── poultry.html     CEMS Poultry
    ├── projects.html    Projects list, case studies, work-order downloads
    ├── contact.html     Contact us + enquiry form
    └── assets/
        ├── site.css     shared header, Businesses menu, mobile menu, footer
        ├── site.js      shared header/menu behaviour + link helper (window.GH)
        ├── cems-*.png   CEMS logo and the 5 business logos
        ├── *.jpg        page photos (BRT, solar sites, sheds, MEP buildings, recognition)
        ├── hosp/        Florid Hotel photos (rooms, huts, dining, Kalam scenery)
        ├── logos/       client and partner logos (logo banner)
        ├── docs/        11 work-order / certificate PDFs (downloadable on Projects)
        ├── sdg-*.svg    official UN SDG icons
        └── pakistan-districts.json  district outlines for the maps (Unlicense)
```

137 files, about 22 MB in total. Nothing loads from claude.ai. The only outside request is to Google Fonts (Archivo).

## 2. How the code is organised

* **One HTML file per page.** Each page has its own `<style>` block in the `<head>` and its own `<script>` at the end of `<body>`. Every page also loads the shared `assets/site.css` and `assets/site.js`.
* **The header and footer are copied into each page** (no includes). To change the menu or footer, edit them in all 10 files, or move them into a template or partial if you rebuild.
* **Most content lives in JavaScript data arrays** near the top of each page's script. The page renders from these arrays. To change text, numbers, projects or photos, edit the array rather than the HTML. The main ones:

| Page | Data to edit |
|---|---|
| index.html | `SLIDES` (hero), `BIZ` (5 businesses), `FEAT` (featured work), `REC` (recognition), `SDGS`, `LOGOS` / `WORDMARKS` (logo banner) |
| about.html | `BIZ`, `MS` (journey milestones), `LOC` / `PROV` (outreach map), `IMP`, `SDG`, `VAL` (values) |
| team.html | `DIR`, `CEO`, `UNITS` (departments and people), `GROUPS`, `LEADERS` |
| energy.html, mep.html, om.html | one object `D` holding all of that page's sections (story, services, projects, map, FAQs…) |
| hospitality.html | `ROOMS`, `FAC`, `DIFF`, `EXP`, `KAL` (Kalam places), `DIST`, `PKG`, `REV` |
| poultry.html | `ZONES` (biosecurity), `ENV`, `FARMS`, `CYC`, `KW` |
| projects.html | `P` (project list), `MEP` (MEP project list), `CASES` (case studies), `DOCS` (PDF downloads) |
| contact.html | `BIZ` (who to contact per business), `SOCIAL`, `MAIL` |

* **Images** are compressed JPGs, at most 1600 px wide. Keep new photos at that size or smaller so the pages stay fast.
* The code has been reformatted for readability. It looks and behaves exactly like the approved version: all 10 pages were compared screenshot for screenshot.

## 3. Run it on your computer

Any static server works. From the `site/` folder:

```bash
python3 -m http.server 8000      # then open http://localhost:8000
# or
npx serve .
```

Opening the HTML files straight from disk (`file://`) mostly works. The maps load `pakistan-districts.json` with `fetch`, so use a local server.

## 4. Deploy

**Netlify (quickest)**
* Drag and drop: log in at app.netlify.com, open **app.netlify.com/drop**, and drag the `site/` folder onto it.
* With GitHub: push this whole package to a repository, then in Netlify choose **Add new site → Import from Git**. `netlify.toml` already tells Netlify to publish `site/`, and the site has no build command.
* Custom domain (cemsglobal.org): **Domain management** in Netlify, then point the domain's DNS at Netlify.

**Any other host** (cPanel, an S3 bucket, a VPS): upload the contents of `site/` to the web root.

**Moving to WordPress or another CMS**: use the pages as the design and content reference, and move each page's data arrays into CMS fields.

## 5. Page guides (content specs)

Each page has a content guide that lists its sections and what information goes in each. The guides cover content only. The prototype shows the intended look, but you don't have to copy it exactly.

| Page | Guide |
|---|---|
| Home | https://claude.ai/artifact/SHsvkPsW1dc9DvZXPpiCkd |
| About us | https://claude.ai/artifact/WfysJU9tEWWWvCfbtrjDJD |
| Our team | https://claude.ai/artifact/3oFdV7vMaREiDxrXYBXGXb |
| Energy | https://claude.ai/artifact/8WMEJv1naUrmydfQmA1E4M |
| MEP | https://claude.ai/artifact/6YpRJTPbDyeztYAJbtWaX9 |
| O&M | https://claude.ai/artifact/8mqF4CdFLg2hb51sd4Nz5i |
| Hospitality | https://claude.ai/artifact/K5fREXAQwbKxDf67NrTX4T |
| Poultry | https://claude.ai/artifact/3yheeiGKy7ebjPAwSZPGMJ |
| Projects | https://claude.ai/artifact/Fi4sEdJsh18wmBSZp5X1Pz |
| Contact | https://claude.ai/artifact/G6zzVnsmJivkJszC2PRKad |

If a link asks you to sign in or says you don't have access, ask Umer to share that guide with you.

## 6. Content rules from CEMS (please keep)

* Brand colours: charcoal `#1E1E1E`, orange `#EA7622`, white background. Font: Archivo.
* **Energy logo:** on white backgrounds use `cems-energy-dark.png` (black centre). Use `cems-energy.png` (white centre) only on dark backgrounds.
* **Never show** contract values, PO numbers, any joint venture or partner company names on BRT work, or personal emails. The work-order PDFs in `assets/docs/` have already been redacted. Do not add unredacted ones.
* Peshawar BRT figures: 300M+ journeys through the end of 2024 (86.5M in 2024), and 300,000 to 345,000+ commuters a day. The site presents these as what CEMS O&M services made possible. Do not use the old "74M passengers" figure.
* BRT appears on the O&M page only, not on Energy.
* Social links: LinkedIn, Facebook and Instagram only. No placeholder icons for channels CEMS doesn't use yet.
* Business pages show flagship projects only. The full list belongs on Projects.
* Performance: no endlessly looping animations, except the logo marquee, which pauses when it is off screen. Keep images at 1600 px or less.

## 7. Open items before launch

1. **Contact form doesn't send anything.** It checks the fields and shows a thank-you message, but it has no backend. On Netlify, the simplest fix is Netlify Forms: add `name="enquiry" data-netlify="true"` to the `<form>` in `contact.html`, give each field a `name`, and remove the `preventDefault` in the submit handler (around line 2011). Any form service or a small server endpoint also works.
2. **SEO basics are missing.** The pages have `<title>` but no meta description, favicon, Open Graph tags, `sitemap.xml` or `robots.txt`.
3. **Content still to come from CEMS:**
   * Full name of the poultry partner whose logo is `assets/logos/rf.png`.
   * Permission to show the client and partner logos in the logo banner.
   * Year and client for about 40 MEP entries on Projects (the `MEP` array in `projects.html`).
   * WhatsApp number, YouTube channel, office hours, contact emails for each business, and Florid Hotel social links.
   * Founding year (2017, taken from the old site and not yet confirmed).
   * Job titles for the wider team on Our team (written as placeholders, not yet confirmed).
   * BRT station names on the O&M route map (from a public source, not yet confirmed).
   * Florid Hotel: how many of the 24 rooms are Deluxe and how many are Standard.
   * Poultry biosecurity practices, to be confirmed by Dr Inam.
4. **Photos:** some photos were taken from the web, with CEMS's agreement, including several on the MEP page and the Haval showroom photo, which hasn't been confirmed as a CEMS job. Replace them with CEMS's own photos where possible.
5. **Hospitality page weight:** the Florid photos are the largest part of the site, about 12 MB. Consider lazy-loading the gallery or serving WebP.
