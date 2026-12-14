# Estado de AprendiQuest

Fase 06 completada técnicamente, con observaciones de validación educativa y manual. Fase 05 preservada en `ec05f77`. Puntos anteriores: `7b94b00`, `64bc218`, `d686222`, `eafe3eb` y `174e82e`.

## Base y alcance

AprendiQuest es una web estática para uso doméstico supervisado, principalmente en un dispositivo. Conserva 12 mundos, 29 unidades, 159 lecciones, 179 actividades y 13 modalidades de respuesta. Publicación en GitHub Pages reservada para fase 09. El trabajo de fase 07 será un panel sencillo de tutores con estadísticas y gestión local de datos. La fase 08 cubre auditoría, optimización, accesibilidad y corrección de errores. PWA, instalación y uso offline quedan como posibles ampliaciones futuras. El alcance vigente es local y excluye sincronización y autenticación remotas. [Plan vigente](ROADMAP.md) · [Alcance](PROJECT_SPEC.md)

## Bloques cerrados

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

Los cambios de fase 06 quedan para revisión local en `main`, sin commit de cierre, remotos ni publicación. Ejecutar `npm.cmd run dev` y abrir `http://127.0.0.1:5173/aprendiquest/`. Siguiente paso tras autorización: fase 07, panel sencillo de tutores y datos locales.
