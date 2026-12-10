# Asset Studio

**Chat-first, state-of-the-art game asset production studio.**

Takes the strongest ideas from Ninja / NyaNinja (Asset Factory, Vault, Doctor, Style Bible, procedural + generative pipelines, Creative Studio, immutable provenance) and turns them into a clean, focused product.

## Philosophy

- **Chat first** — the conversation is the primary interface. Gallery, style bible, variants and export appear in context.
- **Style Bible** — one coherent art direction (palette, shape language, materials, lighting, silhouette, original-design rules) that every asset respects.
- **Immutable assets** — every generated asset is content-addressed, versioned, never overwritten. Parent → child lineage for variants.
- **Production-ready outputs** — concept, multi-view, sprite sheets, atlases, UI kits, VFX flipbooks, materials.
- **Truthful** — clear distinction between generated, QA-passed, exported and integrated.
- **Grok Imagine** — native use of xAI’s image generation API (and video when available).

## Current status

Initial clean foundation. Chat UI + Grok Imagine integration + local asset gallery + style bible stub.

## Quick start

```bash
npm install
cp .env.example .env   # add XAI_API_KEY
npm run dev
```

## Architecture

```
src/
  App.tsx                 # layout + chat-first shell
  components/
    Chat.tsx              # main conversation surface
    AssetCard.tsx
    Gallery.tsx
    StyleBible.tsx
  lib/
    imagine.ts            # Grok Imagine client (xAI API)
    styleBible.ts
    assetStore.ts         # local IndexedDB / memory store
  types.ts
```

## Next

- Full Style Bible extraction from conversation
- Multi-view / sprite-sheet generation
- Asset Doctor (basic QA)
- Export packs (PNG + JSON metadata)
- Backend proxy for API keys
- Integration with existing Ninja/NyaNinja pipelines

Built for Neuralwiz.