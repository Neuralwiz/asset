# Asset Studio

Chat-first autonomous game asset studio.  
Deployed as Cloudflare Worker **`asset`**.

## Local development

```bash
npm install
npm run dev
```

## Deploy to Cloudflare

```bash
npm install
wrangler login                 # once
wrangler secret put XAI_API_KEY
npm run deploy
```

The Worker is named `asset`.  
Frontend is served via the assets binding.  
`/api/imagine` and `/api/plan` proxy to xAI (key stays on the server).

## Scripts

- `npm run dev` — Vite dev server
- `npm run build` — production build
- `npm run deploy` — build + wrangler deploy
- `npm run dev:worker` — build + wrangler dev

Built for Neuralwiz.
