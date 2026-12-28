#!/usr/bin/env node
/**
 * Lightweight static sitemap.xml generator for SK Group Cargo Logistics.
 * Runs standalone without any server or external dependencies.
 * Automatically discovers indexable directory pages, excludes noindex/404 pages,
 * uses file modification dates for <lastmod>, and reads site.config.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const CONFIG_PATH = path.join(ROOT, 'site.config.json');
const SITEMAP_PATH = path.join(ROOT, 'sitemap.xml');

const SKIP_DIRS = new Set(['.git', 'assets', 'scripts', 'node_modules']);

function readConfigDomain() {
  if (!fs.existsSync(CONFIG_PATH)) return '';
  try {
    const cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    return (cfg.domain || '').trim().replace(/\/+$/, '');
  } catch {
    return '';
  }
}

function collectHtmlFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) {
        collectHtmlFiles(path.join(dir, entry.name), files);
      }
    } else if (entry.name.endsWith('.html')) {
      files.push(path.join(dir, entry.name));
    }
  }
  return files.sort();
}

function getPriorityAndFreq(relRoute) {
  if (relRoute === '') return { priority: '1.0', changefreq: 'weekly' };
  if (relRoute === 'services/' || relRoute === 'quotation/' || relRoute === 'contact/') {
    return { priority: '0.9', changefreq: 'weekly' };
  }
  if (relRoute.startsWith('services/') || relRoute.startsWith('packers-and-movers-in-')) {
    return { priority: '0.9', changefreq: 'monthly' };
  }
  if (relRoute === 'privacy-policy/' || relRoute === 'terms-and-conditions/') {
    return { priority: '0.3', changefreq: 'yearly' };
  }
  return { priority: '0.8', changefreq: 'monthly' };
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function collectPageImages(html, baseUrl, relRoute) {
  const seen = new Set();
  const images = [];
  const pageDirRoute = relRoute ? `/${relRoute}` : '/';
  const imgRegex = /<img\b[^>]*\bsrc="([^"]+)"[^>]*>/gi;
  let m;
  while ((m = imgRegex.exec(html)) !== null) {
    const src = m[1].trim();
    if (!src || src.startsWith('data:') || src.endsWith('.svg') || src.includes('logo-')) continue;
    const altMatch = m[0].match(/\balt="([^"]*)"/i);
    const alt = altMatch ? altMatch[1].trim() : '';
    if (!alt) continue;
    const resolved = path.posix.normalize(path.posix.join(pageDirRoute, src));
    const absUrl = `${baseUrl}${resolved}`;
    if (seen.has(absUrl)) continue;
    seen.add(absUrl);
    images.push({ loc: absUrl, caption: alt });
    if (images.length >= 10) break;
  }
  return images;
}

export function generateSitemap() {
  const configuredDomain = readConfigDomain();
  const baseUrl = configuredDomain || 'https://REPLACE_WITH_FINAL_DOMAIN';
  const allHtml = collectHtmlFiles(ROOT);
  const urlEntries = [];

  for (const absFile of allHtml) {
    const relFile = path.relative(ROOT, absFile).replace(/\\/g, '/');
    if (relFile === '404.html') continue;
    if (relFile !== 'index.html' && !relFile.endsWith('/index.html')) continue;

    const html = fs.readFileSync(absFile, 'utf8');
    const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]+)"/i);
    if (robotsMatch && /noindex/i.test(robotsMatch[1])) continue;

    const relRoute = relFile === 'index.html' ? '' : relFile.replace(/index\.html$/, '');
    const stat = fs.statSync(absFile);
    const lastmod = stat.mtime.toISOString().slice(0, 10);
    const { priority, changefreq } = getPriorityAndFreq(relRoute);
    const images = collectPageImages(html, baseUrl, relRoute);

    urlEntries.push({
      loc: `${baseUrl}/${relRoute}`,
      lastmod,
      changefreq,
      priority,
      relRoute,
      images
    });
  }

  urlEntries.sort((a, b) => {
    if (a.relRoute === '') return -1;
    if (b.relRoute === '') return 1;
    return a.relRoute.localeCompare(b.relRoute);
  });

  const xmlUrls = urlEntries
    .map((u) => {
      const imageTags = u.images
        .map(
          (img) => `    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:caption>${escapeXml(img.caption)}</image:caption>
    </image:image>`
        )
        .join('\n');
      return `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${imageTags ? `\n${imageTags}` : ''}
  </url>`;
    })
    .join('\n');

  const headerNote = configuredDomain
    ? `<!-- Generated for ${configuredDomain} by scripts/generate-sitemap.mjs -->`
    : `<!--
  DOMAIN CONFIGURATION REQUIRED:
  Run "node scripts/configure-domain.mjs https://YOUR-DOMAIN" (or set "domain" in site.config.json
  and run "node scripts/generate-sitemap.mjs") once your final domain is confirmed.
-->`;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
${headerNote}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${xmlUrls}
</urlset>
`;

  fs.writeFileSync(SITEMAP_PATH, xml, 'utf8');
  console.log(`Generated sitemap.xml with ${urlEntries.length} indexable URLs (base: ${baseUrl}).`);
  return urlEntries.length;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  generateSitemap();
}
