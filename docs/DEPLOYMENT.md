# Publicación web — GitHub Pages

## Estado
El workflow `.github/workflows/pages.yml` ya ha completado una publicación correcta mediante GitHub Actions. El job `deploy` finalizó en `success` en la ejecución [52307401362](https://github.com/EnzoVezzaro/escudo-del-caribe/actions/runs/52307401362). El destino configurado es:

https://enzovezzaro.github.io/escudo-del-caribe/

## Verificación
La ejecución correcta del workflow confirma que GitHub aceptó el artefacto y completó la acción de despliegue. Para comprobar la configuración visible del repositorio, abrir https://github.com/EnzoVezzaro/escudo-del-caribe/settings/pages y verificar que **Build and deployment → Source** muestra **GitHub Actions**. El endpoint de configuración de Pages no está disponible para lectura mediante la conexión GitHub usada en esta sesión.

## Qué publica
El artefacto es el sitio estático del repositorio: `index.html`, `src/` y `content/`. No requiere servidor ni backend.
