> **SUPERSEDED — archived previous HD-2D implementation.** For the new cinematic side-scrolling pixel-art game, use [PIXEL-ACTION-RECONSTRUCTION](PIXEL-ACTION-RECONSTRUCTION.md) and [OhMyGame handoff](pixel-action/OHMYGAME-HANDOFF.md). Old art, 3D renderer plans, asset routes, and screenshots are not approved sources for production. Preserve historical facts only after verification.

# Reconstrucción directa · 28 dic 2026
## Auditoría de producción
- Local main is based on tactical baseline e4268ae; the working tree already replaces its public tactical entry and deleted old public/game-data.js, game-core.js, content/ and obsolete design docs. The current root index is canonical; public/index.html does not exist. hd2d-pilot.html is only a redirect. src/main.js and legacy render/ui modules remain unreachable from the canonical entry; they are migration candidates, not an alternative shipped entry.
- Vite 8 + Three 0.188, browser static. .github/workflows/pages.yml already npm-ci/test/builds and uploads only dist. Deployment is not verified; no publishing until the game meets acceptance.
- Working: four initial families, separate persistent saves, direct movement, collision, switching, action timing, archive and chapter header, M1/M2 interaction prototype. 28 targeted tests, real desktop and mobile captures. Arts have alpha damage, low-res props and insufficient world density.
- Failure: previously used a reference cover as live UI (removed); multiplied perspective-painted façade and roof prop as UV material. Fixed with separate original planar material artwork and actual 3D geometry. Remaining world quality, animated descendants, varied challenges, dialogue, inventory, mission debriefing, eleven distinct environments, full cinematic and FPS/browser campaigns incomplete. No final claim.
- Architecture: preserve Three.js, src/data.js + progression.js canonical historical/family state; src/hd2d/ canonical runtime. Keep simulation separate from renderer. New 3D geometry with authored planar textures, anchored sprites, collision, actual interaction. Explicitly no new engine or dependency. 11 playable missions; transitional interludes can provide optional context, not inflate playable mission count. Final future/uncorroborated political events remain clearly marked fiction/announced, no invented real quotes.
- Game-development router reviewed: apply build–play–inspect–improve, game-visuals and asset validation methods directly, without reinstalling extra skills Enzo ordered removed. No additional model cost.
## Visual analysis of all approved references (guidance only)
| File | Production takeaway |
|---|---|
| 01-city-exploration | Small expressive sprites, true dimensional colonial façades, cobblestone variation, dense props; blue-purple shadows vs warm sun, foliage frames foreground, compact HUD. |
| 02-combat | Warm practical lamps against cool dusk; readable ring/action effects, actual enemies distinct from backdrop; preserve HUD. |
| 03-rescue | Environmental gameplay through waterfront and bridge, water glints, wet stone, actual crates and assistance points. |
| 04-family-legacy | Multi-generational personal identity and period markers; environment evolves, family remains core. |
| 10-maritime-rescue | Navigable water, isolated vessel, cargo and rescue mechanics, port geometry, coast depth. |
| 11-boss-encounter-1 | Distinct symbolic fantasy encounter, readable silhouette, restrained gold/violet telegraphs, context remains fictional. |
| 11-boss-encounter-2 | Clear attack anticipation and recovery, rings aligned to physical world; no real attack recreated. |
| 14-hd2d-cover-final | Branding and political satire are cover direction only, never projected into playable scene. |
| 16-chapter-arrival-redesign | Brief editorial chapter ribbon in actual 3D world; clears for gameplay. |
| 18-wide-world | Real navigable semi-open districts and zoom; skyline and layered density, foreground/midground/background. |
| 19-four-families | Four groups visibly staged, no card dashboard; readable selection, cost/role distinction. |
| 20-ux-screen-design-sheet | Dialogue at bottom, compact inventory and retry screen, narrative inside world. |
## Art bible baseline
Golden sun against cooler shadows, neutral gray/ochre limestone, burnt terracotta, verdant tropical foliage, clear contact and light variation. Fixed orthographic 3/4 camera, coherent scale, 3D walls/roofs not repeated perspective sprites; authored planar opaque material textures; original isolated pixel-painted figures with anchored feet and explicit alpha. Navy/gold restrained UI, legible serif editorial dates, small portrait/health/role/map. Never use a reference or cropped screenshot in runtime. Each asset has original source, crop, SHA and role. No fake placeholders passed as production.
