# Estado de AprendiQuest

Actualizado el 12 de diciembre de 2026 (México). Las fases 00 y 01 están preservadas en los commits locales `174e82e` y `eafe3eb`, respectivamente. Fase 02 concluida y lista para revisión. Dictamen conforme con observaciones de accesibilidad manual.

## Entrega de fase 02

- Diez pilotos de Matemáticas de cuarto en Práctica y en siete mundos. Seis modalidades y cinco dificultades. Los límites se documentan en la [matriz curricular](CURRICULUM.md).
- Generación reproducible con versiones, semillas y posición cuando aplica. El [motor educativo](EDUCATION_ENGINE.md) separa catálogo, generación, validación, sesión y presentación. Usa racionales con `bigint`, división con residuo, decimales como coeficiente y escala, y moneda en centavos.
- Cinco ejercicios con ayudas y reintentos o diez en evaluación independiente. La evaluación revela las soluciones al finalizar. El resumen distingue aciertos al primer intento, correcciones y ayudas. El ID de presentación y la revisión impiden envíos duplicados y eventos antiguos. Los intentos se conservan en memoria hasta salir o recargar.
- El crédito del pie de página, Información y README muestra Diego Yorel Castelán Silva. Sin dependencias nuevas ni cambios al lockfile.

## Verificación

Pasaron formato, lint, tipos, compilación y 37 pruebas unitarias con Node 22.17.1 y npm 11.21.3. Se comprobaron 10,000 casos matemáticos con oráculo independiente, 1,000 por piloto repartidos entre cinco dificultades, además de los casos límite y 500 reproducciones de claves en 50 sesiones. La primera prueba de sesiones detectó poca variedad en fracciones visuales de nivel Principiante. Se incorporaron sextos dentro de los límites curriculares.

Se corrigieron los selectores de opciones y campos, y se ajustó la sincronización de la prueba táctil de WebKit. Al revisar las capturas se adaptó la barra de avance a la paleta del sitio y se corrigió su retroceso al reintentar. Las dos acciones de revisión quedan juntas en móvil. Las ocho evidencias de la compilación incluyen ejercicio, pista, error, acierto, resumen, selección visual y evaluación. Se abren en `test-results/fase-02/index.html`. Los resultados generados quedan fuera de Git. La corrida E2E de cierre utiliza `npm.cmd run test:e2e -- --output test-results/fase-02-verificacion --reporter=dot`.

La corrida previa aprobó 104 de 105 casos. La traza de WebKit mostró una solicitud del ícono cancelada durante una recarga consecutiva. Se retiró la navegación redundante y se espera la fuente y las imágenes antes de recargar. La corrida final aprobó 105 de 105 casos de navegador.

| Suite    | Aprobadas | Fallidas | Omitidas |
| -------- | --------: | -------: | -------: |
| Vitest   |        37 |        0 |        0 |
| Chromium |        35 |        0 |        0 |
| Firefox  |        35 |        0 |        0 |
| WebKit   |        35 |        0 |        0 |

Se inspeccionaron las ocho capturas a 320 × 568, 390 × 844 y 1440 × 900. Se comprobaron los enlaces de la galería. La validación automatizada incluye axe, foco, teclado, tacto emulado y barra inferior. El servidor de desarrollo respondió con HTTP 200 en Práctica e Información. Los servidores se detuvieron al terminar.

## Límites y continuación

El tiempo efectivo de estudio no se estima. Los datos y el código local se pueden inspeccionar con las herramientas del navegador. Los resultados piloto no acreditan dominio. Quedan pendientes la revisión manual con lectores de pantalla y equipos físicos, el contenido adicional de los mundos y la persistencia. La fase 02 permanece sin commit de cierre. Sin remotos, push ni publicación.

Para revisar, ejecutar `npm.cmd run dev` y abrir [Práctica local](http://127.0.0.1:5173/aprendiquest/#/practica). Tras la revisión y autorización de la fase 03, diseñar el almacenamiento local de perfiles e intentos con migraciones y deduplicación.
