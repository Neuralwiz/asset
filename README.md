# Asset Studio

A standalone, chat-first creative production workspace for game assets.

**Production target:** https://asset.cryptchat.chat  
**Cloudflare Worker:** `asset`  
**Repository:** `Neuralwiz/asset`

## Product foundation

- Prompt-led creative agent with a structured art-direction brief.
- Grok Imagine image generation through a server-side Worker proxy.
- Role-aware prompts for characters, environments, props, sprites, VFX and UI.
- Local Asset Vault backed by IndexedDB. Original image blobs and generation metadata survive reloads in the same browser.
- Asset library, inspector, and direct original-image download.
- Style direction presets and a responsive, low-noise workspace.

The current vault is browser-local. Shared projects, cloud asset storage, team permissions, animation timelines, sprite-sheet slicing, 3D pipelines and automated asset QA are planned production layers; the UI does not claim those features are already implemented.

## Local development

```bash
npm install
npm run dev
```

## Required secret

Set `XAI_API_KEY` as a Worker secret. Never put it in a Vite `VITE_*` variable or commit it to source control.

```bash
npx wrangler secret put XAI_API_KEY
```

## Build and deploy

```bash
npm run build
npm run deploy
```

Wrangler config attaches the Worker to the custom domain `asset.cryptchat.chat`. The deployment also enables a per-IP, per-route Worker rate-limit binding for the AI endpoints and Worker observability.

## API

- `GET /api/health` — service readiness (does not reveal secret values).
- `POST /api/plan` — produce a concise art-direction brief.
- `POST /api/imagine` — generate an image.

The Worker validates payload size and fields, keeps the xAI key server-side, applies rate limits to AI routes, and rejects cross-origin browser requests.

## Checks

```bash
npm run build
```
