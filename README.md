# Youssef Sabbahy — Portfolio

A React, TypeScript and Vite portfolio site.

## Run and build

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Tests

```bash
pip install -r tests/requirements.txt
playwright install chromium
npm run build
npm run test:e2e
```

## Deploy

`.github/workflows/deploy.yml` lints, builds, tests and deploys to GitHub Pages on every push to `main`.
The site is served from `/Portfolio/` (see `vite.config.js`).

## Where to edit content

- `src/data/projects.ts`: projects (the first one is shown as featured)
- `src/data/caseStudies.ts`: case study pages
- `src/data/assistantQa.ts`: the preset questions and answers in the chat
- `src/data/skills.ts`, `src/data/journey.ts`, `src/data/nav.ts`
- `worker/`: a Cloudflare Worker for typed questions. The site's chat does not call it.
