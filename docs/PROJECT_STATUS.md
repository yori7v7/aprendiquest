# Estado de AprendiQuest

Actualizado el 11 de diciembre de 2026 (México). Fase actual y última completada **00 — fundación y arquitectura**. Dictamen **conforme con observaciones**. Fase 01 pendiente de autorización.

## Punto de partida

Repositorio local inicialmente vacío en main. No hay commits ni remotos. Los archivos se dejan sin preparar para revisión. Sin publicación, backend, perfiles, datos de menores, almacenamiento, service worker ni servicios en ejecución requeridos en segundo plano.

- Portada provisional es-MX, ilustraciones SVG originales y diálogo accesible con cinco objetivos futuros. `npm.cmd run dev` sirve [la aplicación](http://127.0.0.1:5173/aprendiquest/). Servidor comprobado y detenido.
- React 19.3.1, Vite 8.4.2, TypeScript estricto 6.0.3 y Tailwind 4.3.5. Se descartó TypeScript 7 por el rango de typescript-eslint 8.75.0. Dependencias exactas en `package.json` y `package-lock.json`.
- Dominio puro y contratos versionados de curso y datos, clave de generación, validador, intentos, recompensas y repositorio. Solo están operativos el mapeo grado-fase y el criterio de acierto independiente. El umbral 9/10 es una configuración provisional. Una sola página con base fija, fragmentos previstos al incorporar navegación.
- [Matriz curricular](CURRICULUM.md) de Matemáticas con fuentes de la SEP y relaciones propias. La columna de tercero incluye mediciones de longitud, masa y capacidad. En cuarto se priorizan perímetro y área.

## Evidencia local

Windows PowerShell 5.1, Node 22.17.1, npm 11.21.3 y Git 2.53.0.windows.1. Instalación limpia `npm.cmd ci --strict-peer-deps --engine-strict --no-fund` correcta. `npm.cmd audit` informó cero vulnerabilidades en la consulta. Arranque en desarrollo con HTTP 200 y apertura y cierre con tacto emulado en Chromium a 360 px.

| Control                                      | Resultado                   |
| -------------------------------------------- | --------------------------- |
| Prettier, ESLint, tsc --noEmit y vite build  | Aprobados                   |
| Vitest 5.1.2                                 | 8 aprobadas en dos archivos |
| Playwright 1.66.0 con Chromium 160.0.8195.19 | 14 aprobadas                |
| Firefox 162.0                                | 14 aprobadas                |
| WebKit 27.2                                  | 14 aprobadas                |

Sin fallos ni omisiones en la ejecución final. Playwright probó la compilación en `http://127.0.0.1:4173/aprendiquest/` y produjo 36 capturas locales ignoradas por Git. Se revisaron muestras y se ajustó la disposición vertical de tableta antes de repetir las pruebas. Ver [comandos y alcance](TESTING.md).

## Observaciones y siguiente paso

Sin defectos bloqueantes conocidos. El entorno emitió avisos de preferencias de color de consola al iniciar Playwright. Axe sin infracciones detectadas por las reglas seleccionadas en ambos estados. Pendientes lectores de pantalla, equipos físicos, revisión docente por unidad y validación pública en la fase correspondiente. Los límites del navegador y de la síntesis curricular están en [arquitectura](ARCHITECTURE.md) y [currículo](CURRICULUM.md).

Al recibir autorización, comenzar fase 01 definiendo los elementos visuales reutilizables y el mapa de navegación. Conservar la ruta base y las pruebas. No iniciar todavía motores ni persistencia.
