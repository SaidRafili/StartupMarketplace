import { neon } from '@neondatabase/serverless';

export async function getItems({ tag, q }) {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  const sql = neon(process.env.DATABASE_URL);
  const like = q ? `%${q}%` : null;
  return sql`
    SELECT id, url, title, snippet, source, lang, tags, published_at, scraped_at
    FROM items
    WHERE (${tag || null}::text IS NULL OR ${tag || null}::text = ANY(tags))
      AND (${like}::text IS NULL OR title ILIKE ${like}::text OR snippet ILIKE ${like}::text)
    ORDER BY COALESCE(published_at, scraped_at) DESC
    LIMIT 60`;
}
