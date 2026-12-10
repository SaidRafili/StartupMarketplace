import Parser from 'rss-parser';
import * as cheerio from 'cheerio';
import { readFileSync } from 'node:fs';
import { connect, get, UA } from './lib.mjs';

const sql = await connect();
const parser = new Parser({ timeout: 15000, headers: { 'User-Agent': UA } });
const sources = JSON.parse(readFileSync(new URL('./sources.json', import.meta.url))).filter((s) => s.enabled !== false);

const RULES = {
  startup: /startap|startup|стартап|akselerator|accelerator|акселератор|investisiya|инвестиц|innovasiya|инноваци|venture/i,
  football: /futbol|football|футбол|premyer liqa|premier league|UEFA|AFFA|qarabağ|neftçi|qarabag|neftchi/i,
  funding: /funding|raised|investisiya|sərmayə|инвестиц|раунд/i,
  event: /hackathon|haktaton|konfrans|conference|konferensiya|meetup|demo day/i,
};
const clean = (s = '') => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 280);
function tag(text) {
  const t = Object.entries(RULES).filter(([, re]) => re.test(text)).map(([k]) => k);
  if (t.includes('startup') && t.includes('football')) t.push('football-tech');
  return t;
}

// Respect robots.txt (basic: Disallow rules for "*")
const robots = new Map();
async function allowed(url) {
  const u = new URL(url);
  if (!robots.has(u.origin)) {
    const rules = [];
    try {
      let on = false;
      for (const line of (await get(u.origin + '/robots.txt')).split('\n')) {
        const [k, ...v] = line.split(':');
        const key = k.trim().toLowerCase(), val = v.join(':').trim();
        if (key === 'user-agent') on = val === '*';
        else if (on && key === 'disallow' && val) rules.push(val);
      }
    } catch {}
    robots.set(u.origin, rules);
  }
  return !robots.get(u.origin).some((r) => u.pathname.startsWith(r));
}

function linkItems(html, base) {
  const $ = cheerio.load(html), b = new URL(base), seen = new Map();
  $('a[href]').each((_, a) => {
    const text = $(a).text().replace(/\s+/g, ' ').trim();
    if (text.length < 30 || text.length > 200) return;
    let u; try { u = new URL($(a).attr('href'), base); } catch { return; }
    if (u.hostname !== b.hostname || u.pathname === b.pathname || u.pathname === '/') return;
    u.hash = '';
    if (!seen.has(u.href)) seen.set(u.href, text);
  });
  return [...seen].slice(0, 30).map(([link, title]) => ({ link, title }));
}

async function fetchItems(src) {
  if (src.type === 'rss') return (await parser.parseURL(src.url)).items;
  if (!(await allowed(src.url))) throw new Error('blocked by robots.txt');
  const html = await get(src.url);
  const href = cheerio.load(html)('link[rel="alternate"][type*="rss"],link[rel="alternate"][type*="atom"]').first().attr('href');
  if (href) { try { return (await parser.parseURL(new URL(href, src.url).href)).items; } catch {} }
  return linkItems(html, src.url); // no feed: read headline links from the page
}

let inserted = 0;
for (const src of sources) {
  try {
    const items = await fetchItems(src);
    let n = 0;
    for (const it of items) {
      const title = (it.title || '').trim(), url = it.link;
      if (!title || !url) continue;
      const snippet = clean(it.contentSnippet || it.content || '');
      const tags = tag(`${title} ${snippet}`);
      if (!src.focus && !tags.includes('startup') && !tags.includes('football')) continue;
      const res = await sql`
        INSERT INTO items (url, title, snippet, source, lang, tags, published_at)
        VALUES (${url}, ${title}, ${snippet}, ${src.name}, ${src.lang || null}, ${tags}, ${it.isoDate ? new Date(it.isoDate) : null})
        ON CONFLICT (url) DO NOTHING RETURNING id`;
      n += res.length;
    }
    inserted += n;
    console.log(`ok   ${src.name} (+${n})`);
  } catch (e) {
    console.error(`fail ${src.name}: ${e.message}`);
  }
}
console.log(`Inserted ${inserted} new items`);
