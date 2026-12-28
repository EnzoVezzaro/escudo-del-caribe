# Escudo del Caribe

**La soberanía no se hereda.** Juego de estrategia, aventura narrativa y aprendizaje histórico sobre instituciones, presión exterior, protección civil y cooperación regional en el Caribe.

## Jugar en la web
Cuando el workflow de Pages complete su primer despliegue, el juego estará disponible en:
https://enzovezzaro.github.io/escudo-del-caribe/

La activación inicial de Pages requiere seleccionar GitHub Actions en [Settings → Pages](https://github.com/EnzoVezzaro/escudo-del-caribe/settings/pages). Consulta [la guía de despliegue](docs/DEPLOYMENT.md).\n\nTambién puedes ejecutar localmente: `python3 -m http.server 8000` y abrir `http://localhost:8000`. No hay dependencias runtime externas.

## Build 0.3.0 — RPG estratégico con minijuegos
- Campaña de 12 rondas, seis etapas, economía y ocho indicadores.
- Cinco facciones y catorce políticas con consecuencias.
- Progresión RPG: XP, niveles y puntos de habilidad.
- Cinco ramas: investigación, diplomacia, logística, comunicaciones y organización popular.
- Taller para comprar y equipar herramientas con fichas obtenidas durante la campaña.
- Cinco minijuegos con mecánicas diferentes: deducción de archivo, descifrado de señales, planificación logística, negociación y verificación periodística.
- Minijuegos rotativos: un reto por ronda, recompensas y registro de logros.
- Ocho acontecimientos, cuatro frentes finales y cinco desenlaces.
- Archivo histórico, mapa esquemático y guardado local compatible con partidas anteriores.

## Filosofía de diseño
No es un shooter ni una secuencia repetitiva de preguntas. Las herramientas mejoran la forma de resolver retos y las habilidades desarrollan estilos de juego distintos. El equipo defensivo se representa de manera abstracta y no letal, coherente con el foco en protección civil y estrategia política.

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
- `content/campaign-do.js`: contenido de campaña.
- `src/engine.js`: reglas, simulación, finales y persistencia.
- `src/progression.js`: XP, habilidades, tienda y minijuegos.
- `src/app.js`: interfaz e interacciones.
- `tests/`: pruebas del motor y progresión.
- `docs/`: diseño, lifecycle e investigación.

## Alcance
Esta build ofrece una campaña jugable con una capa RPG inicial. No es todavía el catálogo multinacional completo ni una versión 1.0. Guatemala, Cuba, Chile, Nicaragua y Panamá requieren campañas independientes e investigación local. Pendientes: pruebas E2E reales, balance con jugadores, más variedad de minijuegos por campaña, arte/audio, accesibilidad y revisión histórica externa.

Licencia pendiente de decisión. No se incluyen imágenes ni audio de terceros.
