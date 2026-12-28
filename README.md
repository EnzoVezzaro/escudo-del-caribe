# Escudo del Caribe

**Una historia de soberanía.** Juego de estrategia narrativa histórica ambientado en la República Dominicana de 1965.

## Ejecutar
Abre `index.html` en un navegador moderno. No requiere instalación, servidor, conexión a internet ni dependencias externas. El guardado utiliza `localStorage` del navegador.

## Estado
Build `0.1.0`: primera campaña jugable de principio a fin. Incluye siete decisiones narrativas, seis indicadores políticos y sociales, cinco desenlaces, guardado/carga local y archivo de contexto histórico.

## Diseño
El jugador encarna a un asesor civil ficticio dentro de un consejo de gobierno durante la crisis dominicana de 1965. Los personajes y las decisiones son dramatizados. Los acontecimientos históricos y las fuentes están separados de la ficción en `docs/HISTORICAL_RESEARCH.md`.

## Principios editoriales
- Diferenciar hechos documentados, interpretación histórica y ficción interactiva.
- No atribuir órdenes o citas a personas reales sin evidencia primaria.
- Representar la agencia de actores dominicanos, no solo la de potencias extranjeras.
- Evitar convertir víctimas y sufrimiento histórico en puntuaciones triviales.
- La soberanía no equivale automáticamente a justicia: también importan legitimidad, protección civil y rendición de cuentas.

## Controles
Todo se maneja con ratón, teclado y controles estándar del navegador. `Tab` permite recorrer controles; `Enter` activa botones.

## Estructura
- `index.html`: interfaz y estilos.
- `src/game.js`: estado, simulación narrativa, guardado y finales.
- `docs/GDD.md`: documento de diseño.
- `docs/DEVELOPMENT_PLAN.md`: ciclo de desarrollo y criterios de aceptación.
- `docs/HISTORICAL_RESEARCH.md`: base histórica y fuentes.
- `tests/smoke-test.js`: pruebas de integridad de datos y lógica.

## Licencia
Pendiente de decisión antes de publicar. No se incluyen imágenes ni documentos de terceros en esta build.
