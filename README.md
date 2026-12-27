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
├── favicon.ico
├── README.md
├── about/index.html
├── contact/index.html
├── faq/index.html
├── gallery/index.html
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
└── assets/
    ├── css/styles.css
    ├── fonts/README.md
    ├── icons/
    ├── images/
    └── js/
        ├── analytics.js
        ├── main.js
        └── quotation.js
```

## Pre-Launch Configuration Steps

### 1. Owner Content Confirmations
- **Service Areas:** `service-areas/index.html` and the homepage Service Coverage section mark the 16 local/regional target locations and 8 intercity corridors as **proposed service areas** within the Mumbai to All Over India coverage. Confirm this list with the business owner before publication.
- **Legal Pages:** Review `privacy-policy/index.html` and `terms-and-conditions/index.html` with the business owner before publishing.

### 2. Final Domain Configuration (Required Before Launch)
No domain name was invented during build. Once your production domain is finalized (for example, `https://example.com`):
1. Update `robots.txt`: uncomment `Sitemap:` and set `https://YOUR-DOMAIN/sitemap.xml`.
2. Update `sitemap.xml`: replace `REPLACE_WITH_FINAL_DOMAIN` with your actual domain across all `<loc>` entries.
3. Update `<head>` across all HTML pages:
   - Add `<link rel="canonical" href="https://YOUR-DOMAIN/...">` matching each page's exact directory URL.
   - Add `<meta property="og:url" content="https://YOUR-DOMAIN/...">`.
   - Convert relative `og:image` and `twitter:image` URLs to absolute `https://YOUR-DOMAIN/assets/images/hero-truck-og.jpg`.
   - Add `"url"` and `"logo"` fields to the JSON-LD `MovingCompany`/`LocalBusiness` blocks.
4. For `404.html`: if your hosting platform serves `404.html` directly on nested invalid paths, update relative asset/link paths in `404.html` to root-relative paths (e.g., `/assets/css/styles.css`, `/`, `/services/`) once deployed at your root domain.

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
