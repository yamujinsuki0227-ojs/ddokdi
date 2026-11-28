import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const expected = [
  'index.html', 'about/index.html', 'programs/index.html',
  'programs/business-ai/index.html', 'programs/senior-smartphone/index.html',
  'field/index.html', 'reviews/index.html', 'contact/index.html',
  'sitemap/index.html', '404.html', 'sitemap.xml', 'robots.txt',
  'assets/site.css', 'assets/site.js', 'assets/oh-jungsook-profile.png',
  'assets/ttokdi-logo.png',
];
const failures = [];

for (const file of expected) {
  try { await access(path.join(dist, file)); }
  catch { failures.push(`missing: ${file}`); }
}

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else files.push(full);
  }
  return files;
}

const htmlFiles = (await walk(dist)).filter(file => file.endsWith('.html'));
const routeToFile = href => {
  const clean = href.split('#')[0].split('?')[0];
  if (clean === '/') return path.join(dist, 'index.html');
  if (!clean.startsWith('/')) return null;
  return path.join(dist, clean.replace(/^\//, ''), 'index.html');
};

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const rel = path.relative(dist, file).replaceAll('\\', '/');
  if (!/<html lang="ko">/.test(html)) failures.push(`${rel}: missing lang=ko`);
  if (!/<title>[^<]+<\/title>/.test(html)) failures.push(`${rel}: missing title`);
  if (!/http-equiv="refresh"/.test(html)) {
    if (!/<meta name="description"/.test(html)) failures.push(`${rel}: missing description`);
    if (!/<main id="main">/.test(html)) failures.push(`${rel}: missing main`);
    if (!/<h1[ >]/.test(html)) failures.push(`${rel}: missing h1`);
    if (!/<link rel="canonical"/.test(html)) failures.push(`${rel}: missing canonical`);
  }
  if (/href="#(?:home|about|programs|business|senior|field|reviews|contact|map)"/.test(html)) failures.push(`${rel}: contains legacy hash route`);
  for (const match of html.matchAll(/href="(\/[^"#?]*)"/g)) {
    const href = match[1];
    if (/\.[a-z0-9]+$/i.test(href)) continue;
    const target = routeToFile(href);
    if (target) {
      try { await access(target); }
      catch { failures.push(`${rel}: broken internal route ${href}`); }
    }
  }
}

const contact = await readFile(path.join(dist, 'contact', 'index.html'), 'utf8');
for (const id of ['inquiry-type','name','contact-method','audience','schedule','message','privacy']) {
  if (!contact.includes(`id="${id}"`)) failures.push(`contact: missing field ${id}`);
  if (!contact.includes(`for="${id}"`)) failures.push(`contact: missing label for ${id}`);
}
if (!contact.includes('aria-live="polite"')) failures.push('contact: missing accessible live status');
const home = await readFile(path.join(dist, 'index.html'), 'utf8');
if (!home.includes('class="logo-image"') || !home.includes('/assets/ttokdi-logo.png')) failures.push('home: missing final brand logo');
if (/<a class="logo"[^>]*>[\s\S]*?<span>똑디쌤/.test(home)) failures.push('home: duplicated brand text beside logo');
if ((home.match(/class="brand-instructor">오정숙 강사<\/span>/g) || []).length !== 2) failures.push('home: instructor brand label must appear in header and footer');
for (const marker of ['id="submenu-programs"', 'id="submenu-field"', '/programs/business-ai/', '/field/#organization']) {
  if (!home.includes(marker)) failures.push(`home: missing navigation marker ${marker}`);
}
const fieldPage = await readFile(path.join(dist, 'field', 'index.html'), 'utf8');
for (const id of ['business-ai', 'senior-smartphone', 'organization']) {
  if (!fieldPage.includes(`id="${id}"`)) failures.push(`field: missing case anchor ${id}`);
}
for (const number of ['01', '02', '03']) {
  if (!fieldPage.includes(`/assets/field-photo-${number}.jpg`)) failures.push(`field: missing field photo ${number}`);
  try { await access(path.join(dist, 'assets', `field-photo-${number}.jpg`)); } catch { failures.push(`assets: missing field-photo-${number}.jpg`); }
}
const reviewsPage = await readFile(path.join(dist, 'reviews', 'index.html'), 'utf8');
if ((reviewsPage.match(/class="review-card"/g) || []).length !== 4) failures.push('reviews: expected 4 published review cards');
for (const author of ['김○○', '이○○', '박○○', '최○○']) {
  if (!reviewsPage.includes(author)) failures.push(`reviews: missing masked author ${author}`);
}
if (reviewsPage.includes('후기 등록 대기')) failures.push('reviews: placeholder review remains');
const script = await readFile(path.join(dist, 'assets', 'site.js'), 'utf8');
for (const behavior of ['Escape', 'aria-expanded', 'setSubmenu', 'submenu-toggle', '문의 채널 준비 중', 'fetch(']) {
  if (!script.includes(behavior)) failures.push(`site.js: missing behavior ${behavior}`);
}
const css = await readFile(path.join(dist, 'assets', 'site.css'), 'utf8');
for (const breakpoint of ['max-width: 900px', 'max-width: 620px', 'max-width: 380px', 'prefers-reduced-motion']) {
  if (!css.includes(breakpoint)) failures.push(`site.css: missing ${breakpoint}`);
}
for (const navigationStyle of ['nav-group', 'focus-within', 'submenu']) {
  if (!css.includes(navigationStyle)) failures.push(`site.css: missing ${navigationStyle}`);
}

if (failures.length) {
  console.error(`Site checks failed (${failures.length}):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log(`Site checks passed for ${htmlFiles.length} HTML files.`);
