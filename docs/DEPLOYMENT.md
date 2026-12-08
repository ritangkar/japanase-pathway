# Deployment

1. In the GitHub repository: Settings → Pages → Build and deployment → Source: **GitHub Actions**.
2. Push to `main`. `deploy.yml` runs lint, unit tests, licence check, build, budgets and Playwright, then publishes `dist/`.
3. The site is at `https://<user>.github.io/japanase-pathway/`.

Local: `npm ci`, `npm run dev` (dev server at `/japanase-pathway/`), `npm run build && npm run preview` (port 4173). Playwright here needs a Chromium: on a machine without the default browsers, `npx playwright install chromium`, or set `PW_CHROMIUM_PATH`. Lighthouse needs `CHROME_PATH`.
