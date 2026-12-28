# Escudo del Caribe

**La soberanía no se hereda.** Juego de estrategia política, aventura narrativa y aprendizaje histórico.

## Jugar en la web
https://enzovezzaro.github.io/escudo-del-caribe/

La activación inicial de Pages requiere seleccionar GitHub Actions en [Settings → Pages](https://github.com/EnzoVezzaro/escudo-del-caribe/settings/pages). Consulta [la guía de despliegue](docs/DEPLOYMENT.md).

Ejecutar localmente: `python3 -m http.server 8000` y abrir `http://localhost:8000`. No hay dependencias runtime externas.

## Build 0.3.1
- Campaña dominicana de estrategia histórica, con 12 rondas, ocho indicadores y cinco facciones.
- RPG: XP, niveles, puntos de habilidad y cinco ramas.
- Tienda de herramientas y equipo de protección civil.
- Cinco minijuegos de mecánicas distintas.
- Archivo histórico y guardado local.
- Epílogo de la Temporada I: ataques estadounidenses contra Cuba reportados el 28 de diciembre de 2026 y cena del Escudo de las Américas convocada para el 29 de diciembre en Mar-a-Lago.

## Canon de Temporada I
La disidencia persiste en distintos países, pero no desplaza a los gobiernos ni prevalece sobre el equilibrio de poder en esta temporada. Los gobiernos conservadores se alinean con Washington. El epílogo imagina un respaldo político colectivo a la operación en Cuba; **esa parte es ficción y no se atribuye a los mandatarios reales**.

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
- `docs/`: diseño, lifecycle, canon e investigación.

## Alcance honesto
La build actual no contiene campañas completas para todos los países de América Latina. La campaña jugable sigue centrada en República Dominicana y usa el epílogo regional como cierre de temporada. Guatemala, Cuba, Chile, Nicaragua, Panamá y otros países requieren campañas propias, fuentes locales, pruebas y validación histórica. También quedan pendientes E2E, balance con jugadores, accesibilidad y revisión histórica externa.

Licencia pendiente de decisión. No se incluyen imágenes ni audio de terceros.
