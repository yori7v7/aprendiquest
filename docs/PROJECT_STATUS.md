# Estado de AprendiQuest

Fase 07 completada técnicamente, pendiente de aprobación del propietario. Última fase aprobada: 06, preservada en `5d9fdd8`. Puntos anteriores: `ec05f77`, `7b94b00`, `64bc218`, `d686222`, `eafe3eb` y `174e82e`.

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

En total, 441 pruebas y 169,000 casos matemáticos conservados. Comandos `npm.cmd run format:check`, `npm.cmd run lint`, `npm.cmd run test`, `npm.cmd run build` (incluye tipos) y `npm.cmd run test:e2e -- --output test-results/fase-07-regresion-final --reporter=dot`. Pasaron además las comprobaciones de formato y lint del archivo de prueba cuyo tiempo se ajustó. El panel usa IndexedDB v2 y respaldos v1/v2 sin migraciones ni nuevas dependencias. La vista no estima tiempo de estudio. Quedan pendientes comprobaciones manuales con dispositivos físicos y lectores de pantalla. Los cambios de fase 07 permanecen disponibles para revisión local en `main`.

## Base y alcance

AprendiQuest es una web estática para uso doméstico supervisado, principalmente en un dispositivo. Conserva 12 mundos, 29 unidades, 159 lecciones, 179 actividades y 13 modalidades de respuesta. Publicación en GitHub Pages reservada para fase 09. El panel de fase 07 se abre desde Perfil y consulta exclusivamente el avance local. La fase 08 cubre auditoría, optimización, accesibilidad y corrección de errores. PWA, instalación y uso offline quedan como posibles ampliaciones futuras. El alcance vigente es local y excluye sincronización y autenticación remotas. [Plan vigente](ROADMAP.md) · [Alcance](PROJECT_SPEC.md)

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
