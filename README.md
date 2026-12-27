# SK Group Cargo Logistics — Static Website

Production-ready static website built with **HTML5**, **CSS3**, **Bootstrap 5**, and **modern vanilla JavaScript** for **SK Group Cargo Logistics** (*Your Trusted Moving & Logistics Partner*).

## Official Business Details Used Across All Pages

- **Company Name:** SK Group Cargo Logistics
- **Tagline:** Your Trusted Moving & Logistics Partner
- **Phone / WhatsApp:** +91 7470918225
- **Email:** skgroup8120@gmail.com
- **Address:** Kamothe, Juhi Gaon, Hanuman Mandir, Gala No. 4, Near Mansarovar Railway Station.
- **Service Coverage:** Mumbai to All Over India

## Project Structure

```text
skgroup/
├── index.html
├── 404.html
├── robots.txt
├── sitemap.xml
├── site.webmanifest
├── site.config.json
├── favicon.ico
├── _headers                             # Cache & security headers (Netlify / Cloudflare Pages)
├── .htaccess                            # Cache, compression & 404 routing (Apache / cPanel)
├── vercel.json                          # Clean URLs & cache headers (Vercel)
├── README.md
├── about/index.html
├── contact/index.html
├── faq/index.html
├── gallery/index.html
├── packers-and-movers-in-kamothe/index.html
├── packers-and-movers-in-navi-mumbai/index.html
├── packers-and-movers-in-mumbai/index.html
├── privacy-policy/index.html
├── quotation/index.html
├── service-areas/index.html
├── terms-and-conditions/index.html
├── services/
│   ├── index.html
│   ├── household-shifting/index.html
│   ├── office-relocation/index.html
│   ├── car-transportation/index.html
│   ├── bike-transportation/index.html
│   ├── packing-moving/index.html
│   ├── loading-unloading/index.html
│   ├── local-shifting/index.html
│   └── domestic-relocation/index.html
├── scripts/
│   ├── configure-domain.mjs             # Sets final domain across HTML canonicals, OG, JSON-LD, robots & sitemap
│   ├── generate-sitemap.mjs             # Standalone sitemap.xml generator (no local server required)
│   └── minify-assets.mjs                # Minifies CSS & JS into .min.css / .min.js bundles
└── assets/
    ├── css/ (styles.css + styles.min.css)
    ├── fonts/README.md
    ├── icons/
    ├── images/
    └── js/ (analytics.min.js, main.min.js, quotation.min.js + unminified sources)
```

## Pre-Launch Configuration Steps

### 1. Owner Content Confirmations
- **Service Areas:** `service-areas/index.html` and the homepage Service Coverage section mark the proposed local target locations and 8 intercity corridors as **proposed service areas** within Mumbai to All Over India coverage. Confirm this list with the business owner before publication.
- **Legal Pages:** Review `privacy-policy/index.html` and `terms-and-conditions/index.html` with the business owner before publishing.

### 2. Final Domain Configuration (Single Command Before Launch)
No dummy domain name was inserted. Once your production HTTPS domain is finalized, run:

```zsh
node scripts/configure-domain.mjs https://YOUR-ACTUAL-DOMAIN
```

This automatically updates:
- `site.config.json`
- `<link rel="canonical">` and `<meta property="og:url">` across all indexable HTML pages
- Absolute `og:image`, `twitter:image`, and JSON-LD (`Organization`, `WebSite`, `LocalBusiness`, `MovingCompany`, `BreadcrumbList`) URLs
- `robots.txt` (`Sitemap: https://YOUR-ACTUAL-DOMAIN/sitemap.xml`)
- `sitemap.xml` (automatically regenerated from all indexable pages, excluding `404.html`)

You can also regenerate `sitemap.xml` anytime after adding or removing pages without starting a server:

```zsh
node scripts/generate-sitemap.mjs
```

### 3. Asset Minification
If you edit `assets/css/styles.css` or any JS file under `assets/js/`, rebuild minified bundles with:

```zsh
node scripts/minify-assets.mjs
```

### 3. Analytics & Conversion Tracking Setup (Disabled by Default)
All external trackers in `assets/js/analytics.js` remain **disabled** (`enabled: false`) with zero dummy IDs.
When ready to activate tracking with consent:
1. Add your Google Search Console verification `<meta name="google-site-verification" content="...">` inside `<head>`.
2. Configure `window.SK_TRACKING_CONFIG` before `assets/js/analytics.js` loads (setting `enabled: true` and real IDs for GA4, Google Ads, and/or Meta Pixel).
3. Wire your Cookie/Consent Management banner to call `window.SKTracking.setConsent(true)` on user opt-in.
4. Tracked events automatically wired in the DOM:
   - `phone_click` (all `tel:` links)
   - `whatsapp_click` (all `wa.me` links)
   - `quotation_form_start` (first interaction with any quotation input)
   - `quotation_whatsapp_handoff` (successful validation + WhatsApp handoff)

## Pending Browser-Based Verification Checklist

Because no local server or headless browser was launched during development, run these live checks once hosted or previewed:
- Visual layout & responsive inspection across mobile (360px–430px), tablet (768px), laptop (1280px), and desktop (1440px+)
- Mobile sticky bottom bar clearance check across forms and footer
- Live click testing of WhatsApp quotation message opening in desktop & mobile WhatsApp
- Google Fonts (`Poppins` / `Inter`) and Bootstrap 5 CDN rendering verification
- Google Lighthouse run (Performance, Accessibility, Best Practices, SEO) & Core Web Vitals measurement
- Google Rich Results Test validation on `MovingCompany`/`LocalBusiness`, `Service`, and `FAQPage` JSON-LD blocks
