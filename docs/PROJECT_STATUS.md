# Estado de AprendiQuest

Fase 04 completada técnicamente, conforme con observaciones de validación manual. Última fase aprobada por el usuario: 03. Su punto de recuperación local es `64bc218`, precedido por `d686222`, `eafe3eb` y `174e82e`.

| Bloque                      | Estado                    | Evidencia                                                                                                                                                                                                                                                                                     |
| --------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A · Catálogo y números      | Implementado y comprobado | 12 lecciones. Cotejo SEP de las pp. 48–50, tablero, recta con teclas, emparejamiento y orden.                                                                                                                                                                                                 |
| B · Sumas y restas          | Implementado y comprobado | 13 lecciones por mundo. Algoritmos y oráculos de llevadas, reagrupaciones y límites de operandos. La prueba de cadenas detectó casos con un solo intercambio y se corrigió el generador.                                                                                                      |
| C · Multiplicación          | Implementado y comprobado | 15 lecciones y diez ajustes individuales. Factores faltantes, arreglos, cálculo mental y productos escritos. Las tablas comparten identidad de evidencia.                                                                                                                                     |
| D · División                | Implementado y comprobado | 15 lecciones, algoritmo, estimación, comprobación e interpretación del residuo. Se corrigió el manejo de ceros iniciales del cociente antes del cierre.                                                                                                                                       |
| E · Integración y auditoría | En verificación final     | Rutas, ejemplos, progreso y respaldos integrados. La ronda dirigida previa aprobó 18 E2E y 136 Vitest. Tras la revisión visual se compactaron los campos de procedimiento y se alineó la guía con la práctica. Pendientes nueva compilación, suite final y revisión de capturas actualizadas. |

## Recuperación de trabajo

El catálogo vive en `src/catalog/lessons/`. La integración comparte el motor de fase 02 y el perfil, esquema IndexedDB v2 y reglas de fase 03. Se conservan las diez actividades piloto. [Trazabilidad curricular](CURRICULUM.md) · [Motor](EDUCATION_ENGINE.md) · [Progreso local](LOCAL_PROGRESS.md).

## Verificación de cierre

| Suite                 | Aprobadas | Fallidas | Omitidas |
| --------------------- | --------: | -------: | -------: |
| Vitest                |       138 |        0 |        0 |
| Playwright · Chromium |        46 |        0 |        0 |
| Playwright · Firefox  |        46 |        0 |        0 |
| Playwright · WebKit   |        46 |        0 |        0 |

Total: 276 pruebas automatizadas. Se comprobaron 68,000 casos nuevos en cuatro familias, además de los 10,000 de los pilotos. Se mantuvo la cobertura de las 174 pruebas previas. Pasaron `npm.cmd run format:check`, `npm.cmd run lint`, `npm.cmd run test`, `npm.cmd run build` (incluye tipos) y `npm.cmd run test:e2e -- --output test-results/fase-04-verificacion --reporter=dot`. La vista previa respondió HTTP 200 bajo `/aprendiquest/`. Se verificó el crédito «Creado por Diego Yorel Castelán Silva».

Se inspeccionaron 12 capturas reales, entre ellas los cinco mundos, una explicación, el tablero, la suma vertical, la resta con reagrupación, la multiplicación visual, la división guiada y un resumen con recompensas. Galería en `test-results/fase-04/index.html`. En la prueba de recuperación de una evaluación, el intento fallido sobrevivió a la recarga y el cierre reportó 9 de 10 aciertos y 10 intentos con +160 XP, +15 monedas y +2 estrellas.

## Límites y siguiente paso

Pendientes revisión docente, evaluación oral o en lenguas distintas de es-MX y pruebas físicas con lectores de pantalla y dispositivos. El cierre de desafío mide una sesión. El dominio curricular se reserva para la fase 06. Sin dependencias nuevas, cambios de esquema, remotos ni publicación. Los cambios de fase 04 están disponibles para revisión sin commit. Tras la revisión y autorización, el siguiente paso es la fase 05.
