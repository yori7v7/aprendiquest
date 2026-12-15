# Publicación y mantenimiento

AprendiQuest se compila para el subdirectorio `/aprendiquest/`. El repositorio público usa `main`. GitHub Pages toma sus archivos del artefacto `dist/`. Los cambios en esa rama activan el flujo. También se puede ejecutar manualmente desde Actions sobre `main`. [Configuración oficial de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Actualizar el sitio

1. Revisa los cambios, conserva el archivo de bloqueo y ejecuta las comprobaciones locales de [TESTING.md](TESTING.md). Para cambios funcionales, incluye los recorridos completos con Playwright. La integración continua ejecuta las pruebas de lógica y matemáticas para mantener bajo el costo de cada publicación.
2. Publica los commits en `main` por el flujo normal de Git, sin forzar envíos. El trabajo de publicación espera a que pasen formato, lint, tipos, Vitest y build.
3. Confirma que la ejecución de Pages terminó con éxito. Abre el sitio en HTTPS, prueba un enlace directo y verifica que carguen los recursos locales. Si falla una comprobación, revisa el trabajo correspondiente en Actions antes de intentar un nuevo despliegue.

El sitio almacena los perfiles en la base `aprendiquest-local` y usa `aprendiquest-profile` para la selección. GitHub Pages comparte el origen HTTPS con los demás sitios de la misma cuenta. Conviene reservar esos nombres para AprendiQuest. El avance de localhost pertenece a otro origen. Descarga el respaldo y restáuralo desde Configuración en Pages para trasladar el perfil.

Para el primer despliegue y los pendientes de verificación, consulta [PROJECT_STATUS.md](PROJECT_STATUS.md#publicación-de-fase-09).
