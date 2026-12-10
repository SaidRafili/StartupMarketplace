import { getItems } from '@/lib/db';

export const revalidate = 600;

const FILTERS = [
  { tag: '', label: 'All news' },
  { tag: 'football-tech', label: 'Football startups' },
  { tag: 'startup', label: 'Startups' },
  { tag: 'football', label: 'Football' },
  { tag: 'funding', label: 'Funding' },
  { tag: 'event', label: 'Events' },
];
const TAG_LABEL = { 'football-tech': 'Football startup', startup: 'Startup', football: 'Football', funding: 'Funding', event: 'Event' };

function ago(date) {
  const mins = Math.max(1, Math.round((Date.now() - new Date(date)) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d < 30 ? `${d} d ago` : new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default async function Home({ searchParams }) {
  const { tag = '', q = '' } = await searchParams;
  let items = [], error = null;
  try { items = await getItems({ tag, q }); } catch (e) { error = e.message; }

  return (
    <main className="wrap">
      <header className="top">
        <h1>Azerbaijan football startups</h1>
        <p className="lede">News from Azerbaijani startups, investors and football, collected automatically every 30 minutes from Azerbaijani, Russian and English sources.</p>
        <form className="search" action="/" role="search">
          {tag && <input type="hidden" name="tag" value={tag} />}
          <input type="search" name="q" defaultValue={q} placeholder="Search news" aria-label="Search news" />
          <button type="submit">Search</button>
        </form>
        <nav className="filters" aria-label="Filter by topic">
          {FILTERS.map((f) => (
            <a key={f.tag} href={`/?${new URLSearchParams({ ...(f.tag && { tag: f.tag }), ...(q && { q }) })}`}
               className={tag === f.tag ? 'on' : ''} aria-current={tag === f.tag ? 'page' : undefined}>{f.label}</a>
          ))}
        </nav>
      </header>

      {error && <div className="notice"><strong>Can’t load news.</strong> {error}. Add DATABASE_URL in your Vercel project settings, then redeploy.</div>}
      {!error && items.length === 0 && <div className="notice"><strong>No news found.</strong> Try another topic, or run the “Scrape feeds” workflow on GitHub to fetch the first items.</div>}

      <ol className="feed">
        {items.map((it) => (
          <li key={it.id}>
            <time className="when" dateTime={new Date(it.published_at || it.scraped_at).toISOString()}>{ago(it.published_at || it.scraped_at)}</time>
            <div className="what">
              <h2><a href={it.url} target="_blank" rel="noopener noreferrer">{it.title}</a></h2>
              {(it.ai_summary || it.snippet) && <p>{it.ai_summary || it.snippet}</p>}
              <div className="meta">
                <span className="src">{it.source}</span>
                {it.ai_summary && <span className="ai">AI summary</span>}
                {it.tags.filter((t) => TAG_LABEL[t]).map((t) => <span key={t} className={`tag ${t}`}>{TAG_LABEL[t]}</span>)}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <footer className="foot">Each item links to its original publisher. Headlines and short previews only. Summaries are written by AI and can contain mistakes, so check the original.</footer>
    </main>
  );
}
