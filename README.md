## Joao Godinho personal website

- This is my personal portfolio website, with infos about my career, experiences, preferences and contacts.
- I hope you could know a bit more about me with this website.

## How to run locally

Requires the Node version in `.nvmrc` (currently **v26.15.1**).

- `nvm install && nvm use` (or `fnm use --install-if-missing`)
- `npm i`
- `npm run dev` → http://localhost:3000

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (also regenerates the sitemap and robots.txt) |
| `npm run start` | Serve the production build |
| `npm run lint` | Lint with ESLint |
| `npm run typecheck` | Type-check with TypeScript |
| `npm test` | Unit/component tests (Vitest + Testing Library) |
| `npm run test:e2e` | End-to-end tests (Playwright; builds and serves the site on port 3200) |
| `npm run check` | Lint + typecheck + unit + e2e tests |

End-to-end tests use your installed Google Chrome. To use Playwright's bundled Chromium instead, run
`npx playwright install chromium` once and set `PLAYWRIGHT_CHANNEL=""`.
