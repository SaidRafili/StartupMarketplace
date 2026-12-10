# Azerbaijan Football Startups tracker

GitHub Actions scrapes feeds every 30 minutes into Neon. A Next.js site on Vercel displays them.

## Setup (about 20 minutes)

1. **Neon**: in your project open Branch > Databases and make sure a database named `mercanowski` exists.
   Open the SQL Editor, select `mercanowski`, paste `db/schema.sql`, run it.
   Copy the **pooled** connection string. It must end with `/mercanowski?sslmode=require`.
2. **GitHub**: create a repository and upload this folder's contents (include the hidden `.github` folder).
3. **Secrets**: repo > Settings > Secrets and variables > Actions > New repository secret. Add two:
   - `DATABASE_URL` = the Neon connection string
   - `ANTHROPIC_API_KEY` = a key from console.anthropic.com (without it the scraper works but skips AI summaries)
4. **Run the workflow**: repo > Actions tab > enable workflows if asked > "Scrape feeds" > Run workflow.
5. **Vercel**: Add New > Project > import the repo. Add the environment variable `DATABASE_URL`. Deploy.
   (Vercel only reads the database; the API key is needed only on GitHub.)

The scraper stops with a clear error if it is connected to any database other than `mercanowski`.

## Customize
- Sources: `scraper/sources.json` (replace the example.az placeholder with real feeds)
- Keywords and tags: top of `scraper/scrape.mjs`
- Schedule: `cron` line in `.github/workflows/scrape.yml`

## Local run
cp .env.example .env.local   (fill in DATABASE_URL)
npm install && npm run dev

- AI model, batch size: `AI_MODEL` and `AI_MAX_ITEMS` env vars in the workflow (default claude-haiku-5-5, 40 items per run)
- Disabled sources (databases like Tracxn, Dealroom): set `"enabled": true` in `scraper/sources.json`
