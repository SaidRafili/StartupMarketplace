import { neon } from '@neondatabase/serverless';
import Parser from 'rss-parser';
import { readFileSync } from 'node:fs';

const sql = neon(process.env.DATABASE_URL);
const parser = new Parser({
  timeout: 15000,
  headers: { 'User-Agent': 'AzStartupTracker/1.0 (contact: you@example.com)' },
});
const sources = JSON.parse(readFileSync(new URL('./sources.json', import.meta.url)));

// Keyword filters: Azerbaijani / Russian / English
const RULES = {
  startup: /startap|startup|стартап|akselerator|accelerator|акселератор|investisiya|инвестиц|innovasiya|инноваци|venture/i,
  football: /futbol|football|футбол|premyer liqa|premier league|UEFA|AFFA|qarabağ|neftçi|qarabag|neftchi/i,
  funding: /funding|raised|investisiya|sərmayə|инвестиц|раунд/i,
  event: /hackathon|haktaton|konfrans|conference|konferensiya|meetup|demo day/i,
};

const clean = (s = '') => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 280);

function tag(text) {
  const tags = Object.entries(RULES).filter(([, re]) => re.test(text)).map(([k]) => k);
  if (tags.includes('startup') && tags.includes('football')) tags.push('football-tech');
  return tags;
}

let inserted = 0;
for (const src of sources) {
  try {
    const feed = await parser.parseURL(src.url);
    for (const it of feed.items) {
      const title = (it.title || '').trim();
      const url = it.link;
      if (!title || !url) continue;
      const snippet = clean(it.contentSnippet || it.content || '');
      const tags = tag(`${title} ${snippet}`);
      if (!tags.includes('startup') && !tags.includes('football')) continue;
      const pub = it.isoDate ? new Date(it.isoDate) : null;
      const res = await sql`
        INSERT INTO items (url, title, snippet, source, lang, tags, published_at)
        VALUES (${url}, ${title}, ${snippet}, ${src.name}, ${src.lang}, ${tags}, ${pub})
        ON CONFLICT (url) DO NOTHING RETURNING id`;
      inserted += res.length;
    }
    console.log(`ok   ${src.name}`);
  } catch (e) {
    console.error(`fail ${src.name}: ${e.message}`); // one bad source shouldn't stop the run
  }
}
console.log(`Inserted ${inserted} new items`);
