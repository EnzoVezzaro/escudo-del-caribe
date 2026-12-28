> **SUPERSEDED — archived previous HD-2D implementation.** For the new cinematic side-scrolling pixel-art game, use [PIXEL-ACTION-RECONSTRUCTION](PIXEL-ACTION-RECONSTRUCTION.md) and [OhMyGame handoff](pixel-action/OHMYGAME-HANDOFF.md). Old art, 3D renderer plans, asset routes, and screenshots are not approved sources for production. Preserve historical facts only after verification.

# Handoff · reconstrucción visual pantalla por pantalla · 15:23 ET

**Orden de Enzo:** detener Astra al 3% restante. No reactivarlo; continuar en OhMyGame con Opus 5.6 si hay cuota, agentes gratuitos o Dot, sin gastos. No utilizar ninguna imagen de referencia como fondo, portada jugable, plano 3D ni textura: es una guía de composición y calidad, no un asset del juego.

## Hecho y verificado
- Astra quedó inactivo: 97% de la ventana Codex utilizado. Reconstruyó menú y selección de cuatro familias y vinculó 12 retratos originales. Su uso del cover como imagen de pantalla fue rechazado.
- Dot eliminó el cover del DOM/CSS, creó intro y título sobre la escena real de Three.js y reutiliza el renderer para seleccionar familias; logo aislado únicamente. Pruebas HD2D 28/28, incluyendo guardia contra uso de referencias como pantalla.
- Playtest de Opus a 1152×648 tras la corrección: `.ohmygame/playtest/2026-12-28T20-23-04-765Z/` contiene cuatro capturas reales y report.json sin errores, fallos de requests ni consola. Inicio 1965, Marín, cambio a Lucía. **No es aceptación visual ni prueba final.** Todavía se ve demasiado vacío, suelo naranja repetitivo, escala y encuadre por mejorar.
- 12 retratos WebP originales y 12 atlas animados, seis antagonistas, 14 kits precortados, 13 registros semánticos; muchos aún candidatos. Canvas actualizado. GLM y Nemotron agotaron cuota gratuita; no comprar créditos.
- Mantener las reglas aprobadas de cuatro familias, cambios interactivos, recursos, patrimonio/genealogía, derrota/reagrupación y pérdida de botín no asegurado, cronología histórica real 1965–2026, aventura/roguelite/minijuegos, ficción limitada señalada. No destruir ni rehacer funcionalidades probadas.

## Continuación
1. Prioridad visual: real apertura con cámara, composición, escena poblada y logo, no referencias; selección con cuatro familias reales y retratos consistentes; comparar capturas con las referencias de docs/production-reference, no insertarlas.
2. Llegada/HUD, exploración, combate rápido, desafíos y minijuegos específicos, legado familiar, archivo histórico, pausa, derrota, transiciones y final. Cada pantalla requiere screenshot runtime y controles comprobados. Reemplazar visuales débiles, no hacer simples cambios de color.
3. Mejorar primer distrito: densidad coherente de fachadas, escala, oclusión, pavimento, luces, sombras, NPCs y composición; integrar kits semánticos del resto de capítulos sólo tras validar. No declarar campaña completa hasta una partida real, variedad de gameplay y 60 FPS medidos.
4. Fuente de verdad: docs/ESCUDO-HD2D-PRODUCTION.md, HD2D-SCREEN-SPEC.md, HD2D-LEVEL-DESIGN.md, HD2D-ART-REGISTER.md, QA-VISUAL-REGRESSION-20261228.md. Los mockups son inspiración. No reutilizar la UI que Enzo rechazó.
5. Disco interno <1 GiB: sólo cambios ligeros, evitar builds/descargas grandes, no tocar disco externo, no publicar. La versión sigue incompleta. Relevar sin duplicar ediciones ni gastar cuota en repetir contexto.
