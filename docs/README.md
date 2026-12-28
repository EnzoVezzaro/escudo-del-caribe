# Design and production — single source of truth
The current specification is the owner-approved three-quarter HD-2D action roguelite; no other style is active. Read in this order:
1. [Canonical GDD](PIXEL-ACTION-RECONSTRUCTION.md): complete game, four families, historical campaign, systems and acceptance.
2. [Canonical visual identity and game loop](pixel-action/CANONICAL-VISUAL-AND-LOOP.md): binding style and gameplay rules.
3. [Art bible](pixel-action/ART-BIBLE.md), [asset manifest](ASSET_MANIFEST.md), [asset production](pixel-action/ASSET-PRODUCTION.json), [recovered reference index](pixel-action/RECOVERED-ASSETS.md): original assets and reference separation.
4. [M1 vertical slice](pixel-action/M1-VERTICAL-SLICE.md), [OhMyGame workflow](pixel-action/OHMYGAME-HANDOFF.md), [Astra handoff](pixel-action/ASTRA-RESTART-PROMPT.md).
5. [Historical source register](HD2D-HISTORICAL-SOURCES.md), [historical research](HISTORICAL_RESEARCH.md), [story](SEASON_ONE_STORY.md). Preserve fact/fiction distinctions; verify sources before release.
6. [Reference matrix](PIXEL-ACTION-REFERENCE-MATRIX.md): inspiration only. The 12 original [production references](production-reference/) and all recovered images are never textures, sprites, covers or UI in the runtime. Produce new game-ready components.
Portable canvas definitions are in pixel-action/CANVAS-*.json; native OhMyGame adds local-only reference sources. Old renderer, procedural sprite scripts and incompatible tests have been deleted from active source. Historical versions are recoverable from Git commit 8692042; do not use them as current instructions.
