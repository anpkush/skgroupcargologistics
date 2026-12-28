#!/usr/bin/env node
/**
 * Finalizes canonical URLs, Open Graph / Twitter absolute URLs, JSON-LD URLs,
 * robots.txt Sitemap directive, and sitemap.xml once the production domain is supplied.
 * Usage: node scripts/configure-domain.mjs https://yourdomain.com
 */
import fs from 'node:fs';
import path from 'node:path';
import { generateSitemap } from './generate-sitemap.mjs';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const CONFIG_PATH = path.join(ROOT, 'site.config.json');
const ROBOTS_PATH = path.join(ROOT, 'robots.txt');
const SKIP_DIRS = new Set(['.git', 'assets', 'scripts', 'node_modules']);

const argDomain = (process.argv[2] || '').trim();
let config = {};
if (fs.existsSync(CONFIG_PATH)) {
  config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
}

const rawDomain = (argDomain || config.domain || '').trim().replace(/\/+$/, '');
if (!rawDomain || !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(rawDomain)) {
  console.error('Error: Provide a valid HTTPS domain, e.g.: node scripts/configure-domain.mjs https://yourdomain.com');
  process.exit(1);
}

config.domain = rawDomain;
fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n', 'utf8');

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walkHtml(path.join(dir, entry.name), list);
    } else if (entry.name.endsWith('.html')) {
      list.push(path.join(dir, entry.name));
    }
  }
  return list.sort();
}

const htmlFiles = walkHtml(ROOT);
let updatedCount = 0;

for (const absFile of htmlFiles) {
  const relFile = path.relative(ROOT, absFile).replace(/\\/g, '/');
  if (relFile === '404.html') continue;

  let html = fs.readFileSync(absFile, 'utf8');
  const pagePathMatch = html.match(/<meta\s+name="sk-page-path"\s+content="([^"]*)"/i);
  const pagePath = pagePathMatch ? pagePathMatch[1] : relFile === 'index.html' ? '' : relFile.replace(/index\.html$/, '');
  const fullPageUrl = `${rawDomain}/${pagePath}`;
  const ogImgUrl = `${rawDomain}/assets/images/hero-truck-og.jpg`;

  // Replace/insert canonical + og:url
  const canonicalBlock = `  <link rel="canonical" href="${fullPageUrl}">\n  <meta property="og:url" content="${fullPageUrl}">`;
  if (/<!--\s*DOMAIN_CONFIG:.*?-->/.test(html)) {
    html = html.replace(/<!--\s*DOMAIN_CONFIG:.*?-->/, canonicalBlock);
  } else {
    html = html.replace(/<link rel="canonical" href="[^"]*">\s*<meta property="og:url" content="[^"]*">/, canonicalBlock);
  }

  // Update OG and Twitter images to absolute URLs
  html = html.replace(/(<meta\s+property="og:image"\s+content=")[^"]*(")/i, `$1${ogImgUrl}$2`);
  html = html.replace(/(<meta\s+name="twitter:image"\s+content=")[^"]*(")/i, `$1${ogImgUrl}$2`);

  // Update JSON-LD graph URLs and BreadcrumbList item URLs
  html = html.replace(/(<script\s+type="application\/ld\+json">\s*)([\s\S]*?)(\s*<\/script>)/gi, (all, pre, jsonStr, post) => {
    try {
      const data = JSON.parse(jsonStr);
      const nodes = Array.isArray(data['@graph']) ? data['@graph'] : [data];
      for (const node of nodes) {
        const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
        if (types.includes('Organization')) {
          node.url = `${rawDomain}/`;
          node.logo = `${rawDomain}/assets/images/logo-circular.png`;
        }
        if (types.includes('WebSite')) {
          node.url = `${rawDomain}/`;
        }
        if (types.includes('WebPage') || types.includes('AboutPage') || types.includes('ContactPage') || types.includes('CollectionPage') || types.includes('ImageGallery')) {
          node.url = fullPageUrl;
          node.primaryImageOfPage = { '@type': 'ImageObject', url: ogImgUrl };
        }
        if (types.includes('LocalBusiness') || types.includes('MovingCompany')) {
          node.url = `${rawDomain}/`;
          node.image = ogImgUrl;
          if (node.hasOfferCatalog && Array.isArray(node.hasOfferCatalog.itemListElement)) {
            node.hasOfferCatalog.itemListElement.forEach((offer) => {
              if (offer.itemOffered && offer.itemOffered.name) {
                const slug = offer.itemOffered.name.toLowerCase().replace(/\s+and\s+/g, '-').replace(/\s+/g, '-');
                offer.itemOffered.url = `${rawDomain}/services/${slug}/`;
              }
            });
          }
        }
        if (types.includes('BreadcrumbList') && Array.isArray(node.itemListElement)) {
          node.itemListElement = node.itemListElement.map((el, idx, arr) => {
            const isLast = idx === arr.length - 1;
            let itemUrl = `${rawDomain}/`;
            if (isLast) itemUrl = fullPageUrl;
            else if (el.name === 'Services') itemUrl = `${rawDomain}/services/`;
            else if (el.name === 'Service Areas') itemUrl = `${rawDomain}/service-areas/`;
            return { ...el, item: itemUrl };
          });
        }
      }
      return `${pre}${JSON.stringify(data, null, 2)}${post}`;
    } catch {
      return all;
    }
  });

  fs.writeFileSync(absFile, html, 'utf8');
  updatedCount++;
}

// Update robots.txt
const robotsTxt = `# robots.txt for SK Group Cargo Logistics
User-agent: *
Allow: /
Disallow: /scripts/

Sitemap: ${rawDomain}/sitemap.xml
`;
fs.writeFileSync(ROBOTS_PATH, robotsTxt, 'utf8');

// Regenerate sitemap.xml
generateSitemap();
console.log(`Configured domain "${rawDomain}" across ${updatedCount} HTML pages, robots.txt, and sitemap.xml.`);
