/**
 * Post-build step: writes one HTML file per public page with its own <title>, description,
 * canonical URL, robots and social tags (crawlers and link previews do not need to run JS),
 * a noindex fallback page for every other route, and sitemap.xml.
 *
 * dist/index.html          → "/"            (indexable)
 * dist/<page>.html         → "/<page>"      (indexable; served by Vercel cleanUrls)
 * dist/spa.html            → everything else (noindex; Vercel rewrite target)
 * dist/sitemap.xml         → public pages only
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { PUBLIC_PAGES, SITE_URL, seoFor, homeStructuredData } from '../src/seo/routes.js';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const template = readFileSync(path.join(dist, 'index.html'), 'utf8');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Replace the content of an existing tag, failing loudly if the template changed. */
const replaceOnce = (html, regex, replacement, label) => {
    if (!regex.test(html)) throw new Error(`prerender-seo: could not find ${label} in index.html`);
    return html.replace(regex, replacement);
};

const render = (route) => {
    const s = seoFor(route);
    let html = template;
    html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${esc(s.title)}</title>`, '<title>');
    html = replaceOnce(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(s.description)}" />`, 'description');
    html = replaceOnce(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${esc(s.canonical)}" />`, 'canonical');
    html = replaceOnce(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${esc(s.canonical)}" />`, 'og:url');
    html = replaceOnce(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(s.title)}" />`, 'og:title');
    html = replaceOnce(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(s.description)}" />`, 'og:description');
    html = replaceOnce(html, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${esc(s.title)}" />`, 'twitter:title');
    html = replaceOnce(html, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${esc(s.description)}" />`, 'twitter:description');
    html = replaceOnce(html, /<meta name="robots" content="[^"]*"\s*\/?>/, `<meta name="robots" content="${s.index ? 'index, follow' : 'noindex, nofollow'}" />`, 'robots');

    if (route === '/') {
        const ld = homeStructuredData()
            .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`)
            .join('\n    ');
        html = html.replace('</head>', `    ${ld}\n  </head>`);
    }

    // Plain links for crawlers that do not run JavaScript (React replaces #root on load).
    const page = PUBLIC_PAGES[route];
    if (page) {
        const links = Object.entries(PUBLIC_PAGES)
            .map(([p, v]) => `<li><a href="${p}">${esc(v.fullTitle ? 'Home' : v.title)}</a></li>`)
            .join('');
        html = html.replace(
            '<div id="root"></div>',
            `<div id="root"></div>\n    <noscript><main><h1>${esc(page.heading)}</h1><p>${esc(page.description)}</p><nav aria-label="Site"><ul>${links}</ul></nav><p>JavaScript is required to use the portal.</p></main></noscript>`
        );
    }
    return html;
};

let count = 0;
for (const route of Object.keys(PUBLIC_PAGES)) {
    const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`;
    writeFileSync(path.join(dist, file), render(route));
    count++;
}

// Fallback for all other routes (sign-in, dashboards, portfolios, unknown URLs): never indexed.
let spa = render('/__app__');
spa = spa.replace(/\s*<link rel="canonical" href="[^"]*"\s*\/?>/, '');
writeFileSync(path.join(dist, 'spa.html'), spa);

// Sitemap: public pages only. No student data is ever listed here.
const today = new Date().toISOString().slice(0, 10);
const urls = Object.entries(PUBLIC_PAGES)
    .map(([p, v]) => `  <url><loc>${SITE_URL}${p}</loc><lastmod>${today}</lastmod><changefreq>${v.changefreq}</changefreq><priority>${v.priority}</priority></url>`)
    .join('\n');
writeFileSync(
    path.join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
);

console.log(`prerender-seo: ${count} public pages, spa.html fallback, sitemap.xml (${Object.keys(PUBLIC_PAGES).length} URLs)`);
