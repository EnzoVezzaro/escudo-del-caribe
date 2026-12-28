> **SUPERSEDED — archived previous HD-2D implementation.** For the new cinematic side-scrolling pixel-art game, use [PIXEL-ACTION-RECONSTRUCTION](PIXEL-ACTION-RECONSTRUCTION.md) and [OhMyGame handoff](pixel-action/OHMYGAME-HANDOFF.md). Old art, 3D renderer plans, asset routes, and screenshots are not approved sources for production. Preserve historical facts only after verification.

# Escudo del Caribe · asset provenance
- docs/production-reference/ contains the twelve user-approved visual targets. They are NOT runtime art and must not be included in dist.
- public/assets/architecture-1965/ contains original 2D material textures generated in Google Flow from an explicit new-asset prompt, with reference only for style. Original 1024px source in project media; manifest.json records SHA256, source rectangles, dimensions, and provenance. No reference pixels cropped. Commercial output terms review pending before publication.
- public/assets/season1-candidates-28/ contains original generated candidate sprite/prop/animation sheets; individual manifests preserve provenance and named frames. Current 12 animated starting cast members, other cast identities and art acceptance incomplete. Not all candidates accepted.
- public/assets/branding/ contains the separately isolated approved brand identity. Never display the concept cover as in-game background.
- public/assets/pixy-icons/ contains locally generated candidate UI icons, provenance and validation in HD2D-ART-REGISTER.md. Not a commercial licensing certification.
- Third-party runtime: Three.js 0.188 MIT, Vite 8.4.6 MIT build tool. Review dependency licenses and the earlier CC0 declaration before releasing; do not label generated assets CC0 by assumption.
