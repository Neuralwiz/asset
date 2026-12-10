# Asset Studio

**Chat-first, fully autonomous game asset production.**

Inspired by Ninja’s Asset Intelligence Engine (Factory → Doctor → Vault, style bible, immutable provenance, horror/tentacle recipes) and NyaNinja’s pipelines — but open-ended and AI-driven instead of hardcoded recipes.

## Goal

User writes a prompt in chat (e.g. "tentakel-boss, rosa kärleksklot med 8 tentakler, mörk horror, 8 animationer").  
**AI does everything.** No buttons, no manual recipe selection, no hardcoded body types.  
The system plans, generates concepts, builds a structured recipe, produces multi-view/sprite/3D-ready outputs, and presents a viewable result.

## Current capabilities (v0.2)

- Chat-first UI
- Direct Grok Imagine (`grok-imagine-image-2.0`) for high-quality concepts
- Agentic planning stub: Grok interprets the prompt and expands it into a production-oriented style + role description
- Gallery of generated assets
- Foundation for style bible, variants, multi-view, and later 3D/GLB

## Roadmap toward full auto (Ninja-level and beyond)

1. **Agent loop** — Grok chat API plans style bible + asset recipe (role, anatomy, materials, animation clips, scale) from free text. No fixed lists.
2. **Multi-view + concept pack** — front/side/back/3/4 + clean background for later image-to-3D.
3. **Asset Doctor** — basic QA on silhouette, readability, consistency.
4. **3D path** 
   - Short term: high-quality concepts + structured recipe JSON.
   - Medium: call external text-to-3D / image-to-3D (or generate Three.js/Blender code).
   - Long term: own procedural generator driven by the AI recipe (like Ninja’s SDF but open).
5. **Animation** — recipe includes clip list; later drive skeleton or procedural motion.
6. **Vault + provenance** — immutable versions, parent lineage, hash.
7. **Backend proxy** so the API key never hits the browser.

## Quick start

```bash
npm install
cp .env.example .env   # VITE_XAI_API_KEY=...
npm run dev
```

Built for Neuralwiz. Goal: the master of prompt-to-game-asset, fully automatic.