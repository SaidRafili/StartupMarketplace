# Azerbaijan Football Startups tracker

GitHub Actions scrapes feeds every 30 minutes into Neon. A Next.js site on Vercel displays them.

## Setup (about 15 minutes)

1. **Neon**: create a project at neon.tech. Open SQL Editor, paste `db/schema.sql`, run it.
   Copy the connection string (Dashboard > Connect, choose "Pooled connection").
2. **GitHub**: create a new repository, upload this folder's contents (the `.github` folder must be included).
3. **Add the secret**: repo > Settings > Secrets and variables > Actions > New repository secret.
   Name `DATABASE_URL`, value = your Neon connection string.
4. **Enable and run the workflow**: repo > Actions tab. If asked, click "I understand my workflows, go ahead and enable them".
   Click "Scrape feeds" in the left list > "Run workflow" > Run. Wait for the green check.
5. **Vercel**: vercel.com > Add New > Project > import the repo.
   Under Environment Variables add `DATABASE_URL` (same value). Click Deploy.
6. Open your Vercel URL. Items appear after the first successful scrape.

## Customize
- Sources: `scraper/sources.json` (replace the example.az placeholder with real feeds)
- Keywords and tags: top of `scraper/scrape.mjs`
- Schedule: `cron` line in `.github/workflows/scrape.yml`

## Local run
cp .env.example .env.local   (fill in DATABASE_URL)
npm install && npm run dev
