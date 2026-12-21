import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const DOMAIN = process.env.SITE_URL || 'https://YOUR_DOMAIN.com';
const shadesPath = path.join(rootDir, 'src', 'data', 'shades.json');
const publicDir = path.join(rootDir, 'public');
const sitemapPath = path.join(publicDir, 'sitemap.xml');

const shades = JSON.parse(fs.readFileSync(shadesPath, 'utf-8'));

// Collect unique brand slugs
const brandSlugs = Array.from(new Set(shades.map((s) => s.brandSlug)));

// High-intent anchor shades for Tier 2 sitemap coverage
const anchorShadeSlugs = [
  'mac-nc20',
  'mac-nc25',
  'mac-nc30',
  'mac-nc35',
  'mac-nc40',
  'mac-nc42',
  'mac-nc45',
  'mac-nw20',
  'maybelline-128',
  'maybelline-220-natural-beige',
  'maybelline-228-soft-tan',
  'maybelline-310-sun-beige',
  'maybelline-330-toffee',
  'estee-lauder-1w1-bone',
  'estee-lauder-2w1-dawn',
  'estee-lauder-3w1-tawny',
  'estee-lauder-4w1-honey-bronze',
  'lakme-natural-marble',
  'lakme-warm-natural',
  'lakme-shell',
  'lakme-honey-dew',
  'nars-punjab',
  'nars-stromboli',
  'nars-barcelona',
  'kay-beauty-125y-light-medium',
  'kay-beauty-145y-medium',
];

const urls = new Set([
  '/',
  '/brands',
  '/my-shade',
  '/methodology',
  '/privacy',
  '/disclaimer',
]);

// Tier 1: Brand-vs-Brand conversion chart URLs (all ordered pairs across 20 brands)
for (const brandA of brandSlugs) {
  for (const brandB of brandSlugs) {
    if (brandA !== brandB) {
      urls.add(`/compare/${brandA}-vs-${brandB}`);
    }
  }
}

// Tier 2: High-intent Anchor Shade equivalent URLs across all target brands
const shadeMap = new Map(shades.map((s) => [s.slug, s]));
for (const shadeSlug of anchorShadeSlugs) {
  const shade = shadeMap.get(shadeSlug);
  if (!shade) continue;
  for (const targetBrand of brandSlugs) {
    if (shade.brandSlug !== targetBrand) {
      urls.add(`/match/${shadeSlug}-in-${targetBrand}`);
    }
  }
}

const today = new Date().toISOString().slice(0, 10);

const xmlLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...Array.from(urls).map((route) => {
    const priority =
      route === '/'
        ? '1.0'
        : route === '/brands' || route.startsWith('/compare/')
          ? '0.8'
          : route.startsWith('/match/')
            ? '0.7'
            : '0.5';
    return `  <url>\n    <loc>${DOMAIN}${route}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
  }),
  '</urlset>',
  '',
];

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

fs.writeFileSync(sitemapPath, xmlLines.join('\n'), 'utf-8');
console.log(`Generated sitemap.xml with ${urls.size} URLs at ${sitemapPath}`);
