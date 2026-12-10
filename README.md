# Asset Studio

**Chat-first, fully autonomous game asset production.**

Deployed as Cloudflare Worker `asset`.

## Local

```bash
npm install
npm run dev
```

## Deploy to Cloudflare

```bash
# one-time: wrangler login
npm run deploy
```

Set the secret once:

```bash
wrangler secret put XAI_API_KEY
```

The Worker name is `asset`. Static frontend is served from the assets binding; `/api/imagine` and `/api/plan` proxy to xAI so the key never reaches the browser.

## Architecture

- Vite + React frontend (chat-first)
- Cloudflare Worker (`src/worker.ts`) + assets binding
- Grok Imagine + Grok planning via proxy

Built for Neuralwiz.
