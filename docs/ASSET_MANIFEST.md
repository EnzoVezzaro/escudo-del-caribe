# Asset provenance and runtime boundary
- `docs/production-reference/`: twelve owner-approved concept images. Reference only, never imported as game assets.
- `public/assets/season1-candidates-28/`, `hd2d-art-pilot/`, `architecture-1965/`, `architecture-1965-props/`, and `pixy-icons/`: previous generated art preserved solely because the native canvas and source/provenance records reference them. ALL are reference-only. Do not load, crop, copy or ship them as actual gameplay assets.
- `public/assets/branding/`: project metadata; only the separately approved standalone logo is a branding source, never the cover as a gameplay/title-screen background.
- `public/assets/pixel-action/sprite-forge-test/`: newly generated Tomás one-frame test, user-approved visual style, atlas and pixel geometry validated, pending runtime motion. [QA](pixel-action/sprite-forge-test/QA.json).
- New production runtime assets need independently created source, identity/action/direction, alpha/pivot/frame metadata, provenance, scale, hash and real animation/render validation. Use explicit import/allowlist; Vite public-directory copying is disabled to avoid bundling old images.
- Owner and dot are assigned art production. See [asset register](pixel-action/RECOVERED-ASSET-REGISTER.json), [art bible](pixel-action/ART-BIBLE.md), and [plan](pixel-action/ASSET-PRODUCTION.json).
