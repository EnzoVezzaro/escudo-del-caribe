> **SUPERSEDED — archived previous HD-2D implementation.** For the new cinematic side-scrolling pixel-art game, use [PIXEL-ACTION-RECONSTRUCTION](PIXEL-ACTION-RECONSTRUCTION.md) and [OhMyGame handoff](pixel-action/OHMYGAME-HANDOFF.md). Old art, 3D renderer plans, asset routes, and screenshots are not approved sources for production. Preserve historical facts only after verification.

# Registro de arte HD-2D · producción vigente

Estado: candidatos visuales, no certificación de runtime. 15:04 ET: los doce personajes iniciales tienen 19 fotogramas y siete clips en una dirección (228 fotogramas, 84 clips). Otras direcciones, generaciones y QA en contexto pendientes. Los PNG se normalizan a 160×160, pivote (80,150), atlas 656×1148. No se reutilizan sprites antiguos.

| Personaje | Familia | PNG/JSON | Clips | Fotogramas | Dirección | Estado |
|---|---|---|---:|---:|---|---|
| tomas | Marín | `motion/tomas.png/json` | 7 | 19 | down-right | Metadatos validados; QA en juego pendiente |
| lucia | Marín | `motion/lucia.png/json` | 7 | 19 | down-right | Metadatos validados; QA en juego pendiente |
| samuel | Marín | `motion/samuel.png/json` | 7 | 19 | down-right | Metadatos validados; QA en juego pendiente |
| valentina | Montalvo | `motion/valentina.png/json` | 7 | 19 | down-right | Metadatos validados; QA en juego pendiente |
| efrain | Montalvo | `motion/efrain.png/json` | 7 | 19 | down-right | Metadatos validados; QA en juego pendiente |
| camila | Montalvo | `motion/camila.png/json` | 7 | 19 | down-right | Metadatos validados; QA en juego pendiente |
| aurora | Duvergé | `motion/aurora.png/json` | 7 | 19 | down-right | Metadatos validados; QA en juego pendiente |
| anibal | Duvergé | `motion/anibal.png/json` | 7 | 19 | down-right | Metadatos validados; QA en juego pendiente |
| beatriz | Duvergé | `motion/beatriz.png/json` | 7 | 19 | down-right | Metadatos validados; QA en juego pendiente |
| lora1934 | Lora | `motion/lora1934.png/json` | 7 | 19 | down-right | Metadatos validados; QA en juego pendiente |
| lora1938 | Lora | `motion/lora1938.png/json` | 7 | 19 | down-right | Metadatos validados; QA en juego pendiente |
| lora1943 | Lora | `motion/lora1943.png/json` | 7 | 19 | down-right | Metadatos validados; QA en juego pendiente |

**Antagonistas:** seis nuevas figuras originales de ChatGPT Image, con alfa real, pie alineado; cinco humanos ficticios (burócrata, autoridad de acceso, comerciante, cobrador, censor), una figura simbólica discreta. No son retratos de personas reales, ni recreaciones de ataques. Los nombres de figuras públicas y los conflictos reales sólo se incluyen con fuente histórica verificable. Manifest: `public/assets/season1-candidates-28/grounded-antagonists/manifest.json`.

**Herramientas:** ChatGPT Image genera a partir de referencias originales, Agent Sprite Forge valida geometría del atlas. Recorte y alineación de píxeles deterministas. Google Flow alternativo: documenta 0 créditos por generación de imagen con límites diarios (Nano Banana 3 1K hasta 20/día en plan gratuito); no activar facturación. Google AI Studio disponible para evaluar si funciona sin coste adicional.

**QA:** revisión de hojas transparentes en fondos oscuros; revisar identidad, proporción adulta, vestuario 1965, movimiento y anclas en runtime antes de aprobar. El arte de jefe simbólico debe usarse con moderación; incorporar antagonistas humanos y mecanismos de negociación, acceso, rescate y exploración. No aplicar una imagen como fondo estático del nivel.

**Estado código:** Astra reportó 76/76 pruebas Node en corte 14:42; elección de cuatro familias y transición 1965→1966, sin evidencia visual/WebGL/FPS. A las 15:04, su script independiente check-art-contracts.mjs validó 12 atlas, 38 paths M1 y 6 antagonistas. GLM gratuito se ocupa del renderer; Astra revisa pantallas en paralelo con límite de 3% restante; Dot mantiene arte, documentos y QA.

**Distrito m1 · segunda pasada (2026-12-28, reanudación con modelo gratuito):** el layout del primer distrito usa solo los 37 roles revisados del kit M1 (57 referencias: iglesia, campanario, filas, casas, tiendas, arco, fuente, mercado, pavimentos por zonas, tejas 013), los seis PNG piloto quedan fuera de m1 pero no se borran del disco (m2 aún los usa). `district-scene.js` rechaza en carga cualquier arte `levels/*` sin rol semántico revisado. 76/76 pruebas Node y contrato semántico verificados; aceptación visual en navegador pendiente por el usuario, sin generación de arte, builds, gasto ni publicación.

### Retratos de interfaz (28 dic, 15:17)
Doce retratos originales HD-2D, 340×256 WebP, con fondo pictórico deliberado. Ruta `public/assets/season1-candidates-28/portraits/`; `manifest.json` registra cada recorte y SHA-256. Total ~230 KB. Candidatos, no aceptación visual: contrastar identidad con cast original. Usar en selección de familia y HUD, nunca como sprites de mundo. No estirar ni sustituir por recortes de atlas 160px.
