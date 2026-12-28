# Escudo del Caribe

**La soberanía no se hereda.** Juego de estrategia política histórica sobre instituciones, presión exterior, protección civil y cooperación regional en el Caribe.

## Jugar
Abre `index.html` en un navegador moderno con soporte para ES modules. Para desarrollo local: `python3 -m http.server 8000`, después visita `http://localhost:8000`. No hay dependencias runtime externas.

## Build 0.2.0 — primera campaña completa
- 6 etapas, 12 rondas de políticas y dos acciones por ronda.
- Tesoro limitado, ocho indicadores nacionales y cinco facciones.
- 14 políticas de economía, seguridad, diplomacia, justicia, instituciones y protección social.
- Ocho acontecimientos con decisiones y consecuencias.
- Confrontación final de cuatro frentes: económico, diplomático, político y social.
- Cinco desenlaces, mapa esquemático, archivo histórico, guardado/carga local.
- Motor determinista y datos de campaña separados de UI.

## Integridad histórica
La campaña documenta el contexto dominicano de 1965–1966. El consejo civil, personajes, diálogos, decisiones del jugador y trayectoria posterior a 1966 son ficción / historia alternativa. Los indicadores son abstracciones lúdicas, no estadísticas históricas. Las fuentes oficiales estadounidenses documentan la perspectiva de Washington, pero no bastan para representar por sí solas la experiencia dominicana. Ver [investigación](docs/HISTORICAL_RESEARCH.md).

## Desarrollo
```sh
npm test
npm run check
python3 -m http.server 8000
```

## Estructura
- `index.html`: interfaz responsive.
- `content/campaign-do.js`: datos de campaña, políticas, facciones, eventos y fuentes.
- `src/engine.js`: reglas, transiciones, finales y persistencia.
- `src/app.js`: interfaz e interacciones.
- `tests/`: pruebas del motor y smoke test.
- `docs/`: diseño, lifecycle e investigación.

## Alcance
Esta build completa una campaña jugable, no el catálogo multinacional original. Guatemala, Cuba, Chile, Nicaragua y Panamá requieren campañas independientes, investigación local y pruebas propias. No se deben reciclar eventos dominicanos como sustitutos de sus historias.

Licencia pendiente de decisión. No se incluyen imágenes ni audio de terceros.
