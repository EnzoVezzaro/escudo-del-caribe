# Escudo del Caribe

**La soberanía no se hereda.** Juego de estrategia política, aventura narrativa y aprendizaje histórico.

## Jugar en la web
https://enzovezzaro.github.io/escudo-del-caribe/

La publicación utiliza GitHub Actions. Consulta [la guía de despliegue](docs/DEPLOYMENT.md).

Ejecutar localmente: `python3 -m http.server 8000` y abrir `http://localhost:8000`. No hay dependencias runtime externas.

## Build 0.3.1
- Campaña dominicana de estrategia histórica, con 12 rondas, ocho indicadores y cinco facciones.
- RPG: XP, niveles, puntos de habilidad y cinco ramas.
- Tienda de herramientas y equipo de protección civil.
- Cinco minijuegos de mecánicas distintas.
- Archivo histórico y guardado local.
- Final de Temporada I: ataque estadounidense a Cuba y reunión de dirigentes invitados del Escudo de las Américas en Mar-a-Lago.

## Final de temporada
Las redes disidentes sobreviven, pero no prevalecen sobre las estructuras de poder. La temporada termina con los dos acontecimientos indicados y queda abierta para las siguientes temporadas. No se atribuye a los asistentes de Mar-a-Lago una decisión conjunta sobre el ataque a Cuba que las fuentes no confirman.

Frase final: **«Quien confunde obediencia con alianza, termina sentado debajo de la mesa.»**

El bloque político real se llama **Escudo de las Américas**. Escudo del Caribe es el título del videojuego. Lee el [canon narrativo](docs/SEASON_ONE_STORY.md) y la [investigación histórica](docs/HISTORICAL_RESEARCH.md).

## Desarrollo
```sh
npm test
npm run check
python3 -m http.server 8000
```

## Estructura
- `index.html`: interfaz responsive.
- `content/campaign-do.js`: campaña dominicana.
- `content/season-one-finale.js`: epílogo contemporáneo.
- `src/engine.js`: reglas, simulación, finales y persistencia.
- `src/progression.js`: XP, habilidades, tienda y minijuegos.
- `src/app.js`: interfaz e interacciones.
- `tests/`: pruebas.
- `docs/`: diseño, canon e investigación.

## Alcance honesto
La build actual no contiene campañas completas para todos los países de América Latina. La campaña jugable sigue centrada en República Dominicana y usa el epílogo regional como cierre de temporada. Las demás campañas requieren investigación local, fuentes primarias, pruebas y validación histórica.
