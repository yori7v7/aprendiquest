# Estado de AprendiQuest

Actualizado el 12 de diciembre de 2026 (México). La fase 00 se aprobó y quedó preservada en el commit local `174e82e32c92ed059c51ad861b8adeeb9ff30435`. Fase actual **01 — identidad visual, sistema de diseño y navegación**. Fase 01 concluida técnicamente con observaciones de accesibilidad manual y lista para revisión. Cambios disponibles en el árbol de trabajo. La fase 02 requiere autorización expresa.

## Entrega de fase 01

- Marca, favicon y escenas originales, Nunito local, tokens visuales y Questy en siete poses. Portada con lema, ayuda y mundos destacados.
- Doce destinos con identificador, ilustración, objetivos, pistas y enlaces a la matriz curricular. Mapa y lista navegables. La disponibilidad es informativa y señala que las actividades están en preparación.
- Navegación por fragmentos bajo `/aprendiquest/`. Inicio, mundos, detalles, práctica, logros, perfil, configuración e información. Práctica, logros y perfil describen su estado futuro. Configuración modifica texto y movimiento en memoria durante la sesión.
- Barra inferior accesible en pantallas estrechas y superior desde 60 rem. Diálogo nativo, estados activos, gestión de foco y estilos adaptables. Se conservan los contratos y las pruebas útiles de la fase 00.

## Verificación

Entorno reutilizado con Node 22.17.1, npm 11.21.3 y Git 2.53.0.windows.1. Sin dependencias nuevas, reinstalación ni cambios al lockfile. Las primeras corridas motivaron correcciones de selectores, manejo de Tab en WebKit y tolerancias de medidas fraccionales del navegador. Se reservó espacio propio para la barra inferior. En horizontal se compactaron la portada, la cabecera del mapa, los detalles y los avisos de funciones pendientes. Las pruebas de recarga esperan que Nunito termine de cargar para distinguir la cancelación de una descarga por recarga de un fallo del recurso.

Se ejecutaron `npm.cmd run format:check`, `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`, `npm.cmd run build` y `npm.cmd run test:e2e -- --reporter=dot`. Formato, lint, tipos y build aprobados. El servidor de desarrollo respondió con HTTP 200 en los tres motores. Las E2E probaron la compilación en la ruta base de producción.

| Suite                  | Aprobadas | Fallidas | Omitidas |
| ---------------------- | --------: | -------: | -------: |
| Vitest 5.1.2           |        15 |        0 |        0 |
| Chromium 160.0.8195.19 |        27 |        0 |        0 |
| Firefox 162.0          |        27 |        0 |        0 |
| WebKit 27.2            |        27 |        0 |        0 |

Se inspeccionaron visualmente las nueve vistas en cuatro tamaños y se comprobaron 36 vínculos a PNG en `test-results/fase-01/index.html`. Las pruebas cubren 12 tamaños con navegación, foco, tacto emulado y ajuste de movimiento. Axe no detectó infracciones en las reglas A y AA seleccionadas y se verificaron razones de contraste de 5.15:1 para el botón principal y 6.03:1 para el estado de preparación. La revisión automatizada no certifica conformidad integral. Los servidores locales se detuvieron.

## Límites y continuación

Quedan pendientes las pruebas manuales con lectores de pantalla y dispositivos físicos, y la publicación en una fase autorizada. Los ajustes actuales se restablecen al recargar. Los perfiles persistentes, la generación de ejercicios y el progreso pertenecen a fases posteriores. Sin remotos, push ni commit de cierre de fase 01.

Para revisar, ejecutar `npm.cmd run dev` y abrir [AprendiQuest local](http://127.0.0.1:5173/aprendiquest/). Tras aprobar la entrega y cuando se autorice la fase 02, partir de los contratos educativos y crear el primer generador versionado con validador exacto y pruebas por semillas.
