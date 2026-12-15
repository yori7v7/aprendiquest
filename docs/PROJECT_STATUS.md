# Estado de AprendiQuest

Fases 00–09 concluidas. AprendiQuest está publicado y verificado por HTTPS. La fase 08 fue aprobada y cerrada en `21cdd9d`. Fase 07 aprobada y preservada en `2f3daf2`. Puntos anteriores: `5d9fdd8`, `ec05f77`, `7b94b00`, `64bc218`, `d686222`, `eafe3eb` y `174e82e`.

## Publicación de fase 09

- A · Cerrada la auditoría en el commit local `21cdd9d`, hijo de `2f3daf2`. Revisados los ocho commits anteriores, archivos versionados, patrones de credenciales y rutas personales. Los metadatos Git históricos contienen un correo personal que no coincide con el perfil público. El propietario autorizó conservar y publicar el correo en los metadatos Git históricos. La CLI está autenticada como `yori7v7`.
- B · Publicados el README de portafolio y cuatro capturas WebP de Chromium con datos sintéticos. El flujo de Pages ejecuta `npm ci`, formato, lint, Vitest y build con TypeScript. La regresión de fase 08 aprobó 451 pruebas y 169,000 casos matemáticos. La fase 09 verificó 262 pruebas Vitest tanto localmente como en CI. Los cambios de esta fase en la aplicación se limitaron a metadatos.
- C · [Repositorio público](https://github.com/yori7v7/aprendiquest) con `main` como rama principal y Pages con origen GitHub Actions. Versión inicial `0.0.0` de `package.json`, desplegada desde `704da316e79334200554bafc7c1e495e560e2b6a` el 14 de diciembre de 2026 a las 20:33 (Ciudad de México), 15 de diciembre a las 02:33 UTC. [Ejecución exitosa de GitHub Actions](https://github.com/yori7v7/aprendiquest/actions/runs/49447566602).
- D · [AprendiQuest en GitHub Pages](https://yori7v7.github.io/aprendiquest/) respondió HTTP 200 con HTTPS obligatorio. Chromium verificó el inicio, fuentes e ilustraciones, doce mundos, acceso directo y recarga, perfil sintético, práctica, fracciones táctiles, respuestas correctas e incorrectas, recompensas, reserva y recuperación de una evaluación y panel de acompañamiento. La comprobación a 320, 390, 768 y 1440 px terminó sin errores de consola, recursos ni solicitudes a localhost o a otros orígenes.
- Rendimiento · Cinco visitas nuevas en Chromium a 390 × 844 dieron una mediana de 248 ms hasta la primera pintura de contenido y 193.2 ms hasta el fin de la carga. Medición desde un entorno, sin limitación artificial. El arranque realizó cinco solicitudes. El JS inicial publicado de 402,640 bytes coincidió en SHA-256 con el build local. El gzip local mide 128,956 bytes y el `dist/` local completo, 723,000 bytes.
- Mantenimiento y pendientes · [Guía de publicación](PUBLICACION.md). El cierre documental se registra en un commit posterior al despliegue. Pendientes del propietario, pruebas físicas con teclado virtual y orientación, lector de pantalla, zoom al 200 %, traslado de respaldo en su navegador habitual y revisión educativa. Los datos de localhost sólo se trasladan mediante respaldo. Se cierra el alcance actual sin fases adicionales.

## Auditoría de fase 08

**Conforme con observaciones.** [Informe, evidencias y lista manual](FINAL_AUDIT.md). Se conservan 169 objetivos, 159 lecciones y 179 actividades. Sin cambios de esquema, versiones de generador ni dependencias. No hay fallos críticos o altos conocidos pendientes en los recorridos verificados. Sigue la revisión del propietario en teléfono, con lector de pantalla, zoom y traslado de respaldo. Sin commit de fase 08 ni remotos. La fase 09 se autorizó y se documenta arriba.

- A · Revisados archivos, datos sintéticos, credenciales y Git. Árbol limpio después del commit local. Medición de fase 07 en Chromium, cinco visitas nuevas a Inicio, 5 solicitudes, FCP mediano 156 ms, 717,634 bytes de producción.

- B · Inspección de los 12 mundos y 13 modalidades con la semilla audit-08. Se encontraron repeticiones por sorteos invisibles en cinco actividades. Se separó la selección de semillas nuevas de la reproducción histórica. Pasaron 18 pruebas dirigidas de sesión y adaptación. Corregidas pistas involuntarias en diagnóstico y lectura de escalas.

- C · 44 pruebas dirigidas aprobadas en almacenamiento, juego y adaptación. Cubren la recreación de perfiles con la misma revisión, el aislamiento de filas dañadas, los resultados reservados y la retención con rondas copiadas. Se conservan las 128 trayectorias.

- D · Hallazgo reproducido en data-build al introducir 99 a 320 px. El contenido llegaba a 412 px. Se ajustaron eje y controles, nombres de grupos y textos de soluciones. Seis pruebas dirigidas de gráfica aprobadas en los tres motores, incluida la ventana reducida y axe. Inspeccionada la captura del eje. El recorrido de concurrencia aislado con traza pasó en WebKit en 9.4 s.

- E · El arranque sin perfil pasó de 532,513 a 402,640 bytes JS. Cinco solicitudes, sin aviso de tamaño de Vite ni cambio del límite. Un servidor de archivos sin redirección sirvió 26 rutas de recursos sin errores. Chromium conservó una respuesta de evaluación tras cerrar y reabrir el navegador aislado. Verificados el crédito y seis recargas directas. npm audit sin vulnerabilidades reportadas.

- F · Se detectó en Chromium la cancelación de AnswerInput por retroceso y recarga antes de que terminara la navegación del panel. Se reforzó la prueba, sin filtrar fallos de recursos. La inspección visual de diagnóstico, perfil, panel, resta, fracciones, reloj, cuadriláteros, gráfica, inicio horizontal y división reveló un contador duplicado en fracciones. Se eliminó y se exige una sola lectura. Se reforzó la comprobación independiente de las 216 disposiciones para redes del cubo. La compilación final `index-Bc7xInjw.js` pesa 402,640 bytes (128,956 gzip). Pasaron formato, lint, tipos, build, npm audit y 262 pruebas Vitest tras los ajustes. La regresión completa de cierre aprobó 189 pruebas Playwright en una misma compilación (63 por motor, sin reintentos). Total de 451 aprobadas, 0 fallidas, 0 omitidas, 169,000 casos matemáticos y 1,536 sesiones sintéticas en 128 trayectorias. WebKit completó la concurrencia en 10.7 s. Se inspeccionó la captura corregida de fracciones. Registros finales en `test-results/fase-08-vitest.log` y `test-results/fase-08-cierre.log`. El archivo `fase-08-final.log` conserva por separado el primer intento de 188 aprobadas y un fallo.

## Cierre de fase 07

- Punto de recuperación local de la fase 06 en `5d9fdd8`, hijo de `ec05f77`. Revisados el diff, los nombres de archivos, los datos de prueba y los patrones de credenciales. No se detectaron evidencias generadas ni datos reales de estudiantes en los cambios.
- Implementadas la proyección de consulta, la vista de acompañamiento con filtro por mundo y los accesos a Perfil y Configuración. La vista reserva los resultados de evaluaciones independientes en curso. Pasaron formato, lint, tipos, compilación y 258 pruebas unitarias. La primera corrida completa de navegador aprobó 182 de 183; la traza del único fallo confirmó una compra registrada una sola vez y agotamiento del tiempo al equipar en WebKit. Se amplió a 60 segundos solo el recorrido de dos pestañas, con las mismas aserciones y sin reintentos. La regresión final aprobó en los tres navegadores sobre la misma compilación.
- Se inspeccionaron las capturas de [móvil](../test-results/fase-07/panel-movil.png) y [escritorio](../test-results/fase-07/panel-escritorio.png). La vista final compacta los indicadores en móvil, pliega el detalle por objetivo, resalta la sección activa y aplica la paleta a las barras de cobertura. El recorrido móvil verifica 320 px.
- La compilación de producción tiene 532,513 bytes de JavaScript inicial (175.02 kB gzip) y 611,546 bytes totales de JavaScript. El panel se carga bajo demanda y pesa 9,028 bytes (3.21 kB gzip). Se conserva el aviso de Vite por el archivo inicial. La vista previa respondió HTTP 200 en `/aprendiquest/`.

| Verificación final    | Aprobadas | Fallidas | Omitidas |
| --------------------- | --------: | -------: | -------: |
| Vitest                |       258 |        0 |        0 |
| Playwright · Chromium |        61 |        0 |        0 |
| Playwright · Firefox  |        61 |        0 |        0 |
| Playwright · WebKit   |        61 |        0 |        0 |

En total, 441 pruebas y 169,000 casos matemáticos conservados. Comandos `npm.cmd run format:check`, `npm.cmd run lint`, `npm.cmd run test`, `npm.cmd run build` (incluye tipos) y `npm.cmd run test:e2e -- --output test-results/fase-07-regresion-final --reporter=dot`. Pasaron además las comprobaciones de formato y lint del archivo de prueba cuyo tiempo se ajustó. El panel usa IndexedDB v2 y respaldos v1/v2 sin migraciones ni nuevas dependencias. La vista no estima tiempo de estudio. Quedan pendientes comprobaciones manuales con dispositivos físicos y lectores de pantalla. La fase 07 quedó preservada en `2f3daf2`.

## Base y alcance

AprendiQuest es una web estática para uso doméstico supervisado, principalmente en un dispositivo. Conserva 12 mundos, 29 unidades, 159 lecciones, 179 actividades y 13 modalidades de respuesta. Publicación en GitHub Pages verificada en fase 09. El panel de fase 07 se abre desde Perfil y consulta exclusivamente el avance local. La fase 08 cubre auditoría, optimización, accesibilidad y corrección de errores. Quedan fuera de alcance PWA, instalación y uso offline. El alcance vigente es local y excluye sincronización y autenticación remotas. [Plan vigente](ROADMAP.md) · [Alcance](PROJECT_SPEC.md)

## Bloques cerrados de fase 06

| Bloque                    | Entrega y verificación                                                                                                                                                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A · Regresión y evidencia | 410 pruebas sobre el árbol de fase 05 `fb8bcf8ec0ee2d89cdebc28e9e2ccd72c9c13896` y una compilación antes de crear el punto local. Proyección canónica por objetivo con independencia, pistas, forma, antigüedad y transferencia. |
| B · Prerrequisitos        | Grafo validado de 169 objetivos vinculados a las 159 lecciones y las 179 actividades. Relaciones necesarias, de refuerzo y complementarias.                                                                                      |
| C · Diagnóstico           | Once mundos, hasta tres seguimientos según las respuestas, omisiones y recuperación local. La vista distingue evidencia favorable, dificultad, insuficiencia y mundos sin evaluar.                                               |
| D · Dificultad            | Cinco niveles por objetivo. Ventana de resultados distintos, umbrales de subida y bajada y cambios graduales al terminar una sesión.                                                                                             |
| E · Dominio               | Seis estados, confirmación posterior y retención diferenciadas de la aprobación de una sesión. Verificadas la dificultad mínima y la deduplicación.                                                                              |
| F · Repaso                | Intervalos de 1, 3, 7, 14, 30 y 60 días. Se conserva la sesión iniciada y se recalcula la siguiente fecha con el reloj local y el resultado.                                                                                     |
| G · Ruta y vistas         | Portada, diagnóstico, preparación de la aventura, sugerencias por interés y estados educativos por mundo y lección. Cinco capturas revisadas.                                                                                    |
| H · Persistencia y cierre | IndexedDB v2, respaldo v2 para acciones adaptativas y lectura de v1. Concurrencia, aislamiento, recuperación y regresión final aprobados.                                                                                        |

## Verificación de cierre

| Suite                 | Aprobadas | Fallidas | Omitidas |
| --------------------- | --------: | -------: | -------: |
| Vitest                |       254 |        0 |        0 |
| Playwright · Chromium |        59 |        0 |        0 |
| Playwright · Firefox  |        59 |        0 |        0 |
| Playwright · WebKit   |        59 |        0 |        0 |

Total: 431 pruebas. Se conservaron los 169,000 casos matemáticos y se comprobaron 128 historiales sintéticos de doce sesiones cada uno. Pasaron `npm.cmd run format:check`, `npm.cmd run lint`, `npm.cmd run test` y `npm.cmd run build`, que incluye tipos. El comando de cierre de navegador fue `npm.cmd run test:e2e -- --output test-results/fase-06-cierre --reporter=dot`. La corrida unificada de fase 05 queda en `test-results/fase-05-regresion-unificada/`. Ambas corridas pasaron sin reintentos. La vista previa respondió HTTP 200 en `/aprendiquest/`.

Se aplicaron los estilos de entrada al diagnóstico abierto por enlace directo y se priorizó la lectura del resultado parcial en móvil. Se inspeccionaron cinco capturas reales en 390 × 844 y 1440 × 900, y se comprobó en Chromium que la ruta, el diagnóstico y el detalle de mundo caben en 320 × 640 y 844 × 390. Galería en `test-results/fase-06/index.html`.

El JavaScript inicial pasó de 521,185 a 531,825 bytes (174.80 kB gzip). El total de JavaScript es de 601,506 bytes. Las vistas adaptativas se cargan bajo demanda. Vite conserva el aviso de tamaño y se mantuvieron las dependencias y los generadores. El crédito es «Creado por Diego Yorel Castelán Silva».

## Límites y siguiente paso

Los criterios adaptativos son configurables y requieren revisión docente y validación con estudiantes. La disponibilidad del repaso depende del reloj del dispositivo. Quedan pendientes pruebas manuales con lectores de pantalla y dispositivos físicos. [Reglas y simulaciones](ADAPTIVE_LEARNING.md)

Para revisar el panel, ejecutar `npm.cmd run dev` y abrir `http://127.0.0.1:5173/aprendiquest/#/tutores`. La siguiente fase, tras autorización, es la 08 de auditoría y optimización.
