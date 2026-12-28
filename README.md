# Escudo del Caribe
**La soberanía no se hereda.** An original historical action roguelite in cinematic HD-2D pixel art, spanning the Caribbean from 1965 to 2026.

Choose one of four fictional families, freely explore interconnected districts, switch between family members, fight with distinct abilities, master varied encounters and preserve your legacy across generations. Public history stays grounded in documented sources; private stories and symbolic enemies are explicitly fictional.

## Current development
This is the clean reconstruction foundation, not a completed playable game. The formerly published build remains separate until the new game passes its visual, gameplay and performance gates. The old renderer, placeholder sprites and incompatible prototypes were removed from active source; their history is available in Git.

**Start here:** [Design and production index](docs/README.md) → [Canonical GDD](docs/PIXEL-ACTION-RECONSTRUCTION.md) → [Visual identity and gameplay loop](docs/pixel-action/CANONICAL-VISUAL-AND-LOOP.md) → [Art bible](docs/pixel-action/ART-BIBLE.md) → [Astra workstream](docs/pixel-action/ASTRA-RESTART-PROMPT.md).

## Development
```sh
npm ci
npm test
npm run check
npm run dev
```
The current tests cover retained family/history rules and production contracts, **not a completed game**. Use OhMyGame's native workflow for the new playable implementation; no old renderer, reference screenshots, generic cutout art or placeholder scenes as final.

All images in the canvas are references only. The separately created Tomás sample demonstrates the approved sprite pipeline, not a complete animated character. Original assets must be authored for the new game. No automatic deployment until a playable release is explicitly approved.
