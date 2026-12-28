# Publicación web — GitHub Pages

## Estado
El repositorio incluye `.github/workflows/pages.yml`, que construye y publica el sitio estático en cada push a `main`. El destino previsto es:

https://enzovezzaro.github.io/escudo-del-caribe/

## Activación inicial requerida
El primer intento de despliegue encontró que GitHub Pages aún no está habilitado para este repositorio. El token de automatización conectado no tiene permiso administrativo para crear el sitio. El propietario debe hacer esta activación única:

1. Abrir https://github.com/EnzoVezzaro/escudo-del-caribe/settings/pages
2. En **Build and deployment**, elegir **Source: GitHub Actions**.
3. Guardar si GitHub lo solicita.
4. Volver a **Actions** y ejecutar **Deploy game to GitHub Pages** con **Run workflow**, o hacer un nuevo push a `main`.

Después de esa activación, el workflow publica automáticamente las siguientes actualizaciones. El despliegue se considera terminado cuando el job `deploy` termina en `success` y el enlace público carga el juego.

## Qué publica
El artefacto es el sitio estático del repositorio: `index.html`, `src/` y `content/`. No requiere servidor ni backend.
