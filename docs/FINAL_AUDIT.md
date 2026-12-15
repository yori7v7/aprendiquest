# Auditoría integral · Fase 08

Base local `2f3daf2`, hija de `5d9fdd8`. Aplicación estática para Matemáticas de cuarto en uso doméstico supervisado. Se mantienen 12 mundos, 29 unidades, 159 lecciones, 179 actividades, 13 modalidades y 169 objetivos. Sin nuevas dependencias, migraciones, cambios de generador, publicación ni servicios remotos.

## Dictamen y regresión unificada

**Conforme con observaciones.** Se corrigieron nueve grupos de hallazgos, uno crítico, cuatro altos, tres medios y uno bajo. Sin fallos críticos o altos reproducibles pendientes en el alcance probado. La compilación está preparada para revisión previa a publicación. Quedan las comprobaciones físicas de esta guía y la verificación pública una vez autorizada la fase 09.

| Verificación         | Aprobadas | Fallidas | Omitidas |
| -------------------- | --------: | -------: | -------: |
| Vitest (15 archivos) |       262 |        0 |        0 |
| Chromium             |        63 |        0 |        0 |
| Firefox              |        63 |        0 |        0 |
| WebKit               |        63 |        0 |        0 |
| Total                |       451 |        0 |        0 |

Se preservaron las 441 pruebas y se añadieron diez ejecuciones. Pasaron Prettier, ESLint, TypeScript estricto, la compilación y las comprobaciones automatizadas de accesibilidad. `npm.cmd audit` reportó cero vulnerabilidades conocidas. No se elevó el umbral de Vite y desapareció el aviso de tamaño. [Comandos de reproducción](TESTING.md#fase-08--auditoría).

La corrida inicial de navegador tuvo 188 aprobaciones y el fallo del panel en Chromium, documentado en `test-results/fase-08-final.log`. Tras corregirlo se ejecutó la suite completa sobre el mismo código y un único `dist/` final. La corrida de cierre tardó 4.8 minutos en Playwright, sin reintentos ni casos clasificados como inestables. Sólo se cuentan [Vitest](../test-results/fase-08-vitest.log) y [Playwright de cierre](../test-results/fase-08-cierre.log). SHA-256 del JS de entrada `70333A70829957E4D1E58161358183B19033A69B37FEC459865CCD433F690E6B`.

## Hallazgos y correcciones

| Severidad | Evidencia y causa                                                                                                                                                                                                    | Corrección y comprobación                                                                                                                                                                                                                                                                                                                                                                                 |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Crítica   | Al borrar y recrear un perfil con el mismo identificador y revisión, una orden de borrado de otra pestaña podía alcanzar al perfil restaurado. La revisión por sí sola coincidía. Reproducción con datos sintéticos. | Se valida también la generación del perfil dentro de la transacción de borrado, edición o sustitución. `progress.test.ts` conserva la nueva fila ante las tres órdenes obsoletas.                                                                                                                                                                                                                         |
| Alta      | Una fila incompatible interrumpía la consulta completa de perfiles.                                                                                                                                                  | La suscripción a IndexedDB separa las filas inválidas y muestra un aviso. Se probó que el perfil válido sigue disponible y el inválido permanece en disco. El rescate de datos corruptos requiere revisión.                                                                                                                                                                                               |
| Alta      | En una evaluación abierta, el cambio de saldo o de historial fuera de Práctica podía delatar un acierto. El diagnóstico anterior seguía visible.                                                                     | Las vistas de consulta usan `publishedProgress` y reservan intentos y recompensas de la evaluación activa. Se protege también el informe diagnóstico. La sesión real sigue intacta. Prueba de proyección en `companion.test.ts` y recorrido del panel con evaluación activa.                                                                                                                              |
| Alta      | La recta de diagnóstico podía incluir «Marca buscada» y el encabezado de `data-scale` indicaba el salto que se preguntaba.                                                                                           | Se evita el modelo resuelto en la recta y se conservan las marcas del eje con alternativa textual. `audit.spec.ts` verifica la reserva de la escala y la alternancia por teclado.                                                                                                                                                                                                                         |
| Alta      | Sorteos invisibles podían producir dos preguntas iguales en una evaluación. Además se podía acreditar retención repitiendo una ronda anterior.                                                                       | `evidenceKey` usa el enunciado y el modelo en simetría, medida no convencional, empates y cierre de misión. `freshSession` elige de manera determinista una semilla sin duplicados y la guarda. Al restaurar, `startSession` reproduce la semilla histórica. Se excluyen copias completas de rondas acreditadas salvo objetivos marcados como finitos. Pruebas en `session.test.ts` y `adaptive.test.ts`. |
| Media     | En `data-build`, al escribir 99 en 320 px, el eje llegaba a 412 px. Tras el primer ajuste todavía se tocaban el 0 y el 5 al ampliar texto.                                                                           | Etiquetas sobre las barras en espacios estrechos, marcas equidistantes, menos rótulos para escalas densas y lista accesible completa. Siete tamaños con texto al 118 % y ventana reducida en `audit.spec.ts`. Grupos con nombre semántico en tableros y procedimientos.                                                                                                                                   |
| Media     | Inicio descargaba actividades, detalle, estilos y respaldos antes de usarlos.                                                                                                                                        | Se separaron rutas básicas y catálogo y se difirieron vistas y estilos. `routes.test.ts` comprueba rutas de actividad, repaso e identificadores inválidos. Ver mediciones.                                                                                                                                                                                                                                |
| Media     | La prueba del panel veía el cambio de URL y regresaba antes de abrir la actividad. El posterior reload cancelaba `AnswerInput` en Chromium.                                                                          | La traza mostró retroceso en 14572.5 ms, solicitud en 14587.0 y recarga en 14594.0 con `net::ERR_ABORTED`. Ahora se exigen el botón de inicio y la vuelta al panel antes de recargar. Se conserva la aserción de cero errores de red.                                                                                                                                                                     |
| Baja      | La revisión visual mostró dos contadores al colorear fracciones. Había concordancia incorrecta para un sobrante, punto doble tras «p. m.» y texto desactualizado sobre lecciones pendientes.                         | Se mantiene un contador dinámico, probado en `complement.spec.ts`. La presentación de las soluciones corrige el texto sin reescribir sesiones.                                                                                                                                                                                                                                                            |

## Cobertura y límites de la evidencia

- Los 169,000 casos corresponden a 10 pilotos × 1,000 y 159 lecciones × 5 dificultades × 200. Incluyen naturales, reagrupación, inversas, cocientes y residuos, fracciones racionales, centavos, unidades, perímetros, retículas, relojes, años de siglo, frecuencias, empates y misiones. Se revisaron enunciados y representaciones de muestra en los doce mundos. Se conservan los límites y pendientes de la [matriz curricular](CURRICULUM.md).
- Las pruebas de generación de redes consultaban también el propio verificador. Se reforzó la prueba exhaustiva existente comparando las 216 disposiciones con patrones planos de las once redes, normalizados por giro, traslación y reflexión. Ni esta comprobación ni los casos frontera se agregan al total de casos generados.
- Comprobación adicional de selección de semilla con `audit0` a `audit7`, diez preguntas por evaluación, 179 actividades y cinco dificultades. De 7,160 sesiones, 52 requirieron otra semilla y todas pudieron formarse. Se conserva la identidad de tablas. La detección de coincidencias visibles está acotada a las familias observadas.
- Se conservaron 128 trayectorias sintéticas de doce sesiones, 1,536 sesiones simuladas. Las pruebas revisan ayudas, repeticiones, estabilidad, grafo, confirmación diferida, recuperación, perfiles nuevos y recomendaciones. No hubo participación de menores ni validación psicométrica. El programa requiere revisión docente y actividades orales, físicas o en otras lenguas donde corresponda.
- Inspección estática de 94 módulos de producción y 300 relaciones locales de importación o reexportación estática, excluyendo declaraciones explícitamente de tipos. Sin ciclos detectados por ese recorrido. Las importaciones dinámicas se verifican navegando.

## Conservación de datos y concurrencia

IndexedDB v2, lectura y escritura de respaldos v1/v2 y enteros exactos conservados. La regresión incluye migración, entradas incompletas, rechazos de respaldo, reversión de escrituras parciales, cupos, saldos, compras y entregas únicas, cambios de perfil, preferencias, restauración de intentos y lectura del panel sin alterar el respaldo. Se usaron perfiles sintéticos aislados.

En el fallo histórico de WebKit la compra se había registrado una vez. Equipar ya estaba visible cerca de 29.75 s. La traza muestra varios clics de 1.3–1.54 s y navegación de 1.33 s. La medición aislada con traza de fase 08 completó todo el caso en 9.4 s. En la regresión de cierre tardó 5.3 s en Chromium, 8.3 s en Firefox y 10.7 s en WebKit. Los controles comprueban en dos pestañas el único intento confirmado, la sesión, el saldo, el inventario y el equipamiento. La evidencia apunta al costo acumulado del recorrido bajo carga. Se mantuvieron los 60 s de ese caso sin esperas fijas ni reintentos. No se garantiza ausencia de intermitencia en otros equipos.

## Producción estática, rendimiento y privacidad

Medición local de Inicio sin perfil con Chromium, cinco contextos nuevos de 390 × 844, Vite preview en `127.0.0.1:4187/aprendiquest/`, sin limitación artificial de red o CPU. Se tomaron `first-contentful-paint` y `loadEventEnd` al llegar a inactividad de red. Gzip medido con `gzipSync` de Node en ambas revisiones. El tamaño comprimido es orientativo y no mide la transferencia del servidor público.

| Métrica                                       | Fase 07 | Fase 08 |
| --------------------------------------------- | ------: | ------: |
| JS inicial en bytes                           | 532,513 | 402,640 |
| JS inicial gzip en bytes                      | 173,286 | 128,956 |
| JS diferido en bytes                          |  79,033 | 213,519 |
| JS total en bytes                             | 611,546 | 616,159 |
| CSS de entrada en bytes                       |  36,092 |  27,099 |
| Producción completa en bytes                  | 717,634 | 722,816 |
| Solicitudes iniciales                         |       5 |       5 |
| Mediana de primera pintura de contenido en ms |     156 |     108 |
| Mediana de fin de carga en ms                 |    79.5 |    47.8 |

Entrada final `dist/assets/index-Bc7xInjw.js`. Las cinco primeras pinturas fueron 204, 156, 152, 152 y 156 ms en la base y 300, 104, 108, 112 y 108 ms al cierre. Las sesiones de medición fueron distintas. La primera carga del cierre fue más lenta y las medianas no predicen el rendimiento en Pages.

Inicio solicita documento, JS, CSS, brújula y Nunito local. El JS inicial se redujo un 24.4 % (129,873 bytes). El conjunto completo crece ligeramente por las correcciones y la separación de módulos. El catálogo bajo demanda pesa unos 114 kB. Un perfil con ruta personalizada puede necesitarlo desde Inicio. No se modificó el umbral de Vite. No se infiere una mejora de velocidad general de cinco visitas locales.

Una segunda prueba con un servidor de archivos que sólo atendía `dist/` bajo `/aprendiquest/` comprobó el cierre y reapertura de Chromium con un directorio temporal exclusivo. Tras registrar una respuesta de evaluación siguieron visibles el mismo enunciado y la confirmación, sin un nuevo campo de respuesta. Se recargaron directamente Fracciones, Ayuda, Acompañamiento, Información, Configuración y Diagnóstico. Se atendieron 26 recursos distintos sin errores. El pie mostró «Creado por Diego Yorel Castelán Silva».

- La revisión de cambios y recursos no encontró credenciales, respaldos reales, información de menores, rastreadores ni código interpretado desde las respuestas. Los alias tienen validación de caracteres y longitud y se muestran como texto. Se verificaron los límites de respaldo de 8 MiB y 30,000 comandos a nivel de código. La restauración reproduce comandos y comprueba estructura, versión y coherencia. Un respaldo válido no garantiza autenticidad.
- La referencia a localhost en el paquete pertenece a una comprobación del origen de Dexie. No representa una solicitud de red. Se conservaron `licenses.txt` y `Nunito-LICENSE.txt`. El navegador permite inspeccionar respuestas y modificar IndexedDB deliberadamente. Una auditoría de dependencias sin alertas conocidas tampoco garantiza seguridad absoluta.
- Para fase 09 se necesitará servir el contenido de `dist/` bajo la base prevista y comprobar HTTPS, recursos diferidos y enlaces en el origen definitivo. No hay reescritura del servidor para las rutas con fragmento. El almacenamiento se separa por navegador y origen, incluido el puerto. Los datos de localhost o 127.0.0.1 no pasan automáticamente a Pages. Conviene exportar, conservar una copia privada e importar en el destino comprobando el perfil antes de borrar nada.

## Accesibilidad y comprobaciones del propietario

La matriz general cubre doce tamaños, desde 320 px hasta escritorio, incluida orientación horizontal. Se probaron teclado, táctil emulado, diálogos, foco, movimiento reducido, texto ampliado, alternativas tabulares, recursos locales y reglas automatizables de axe. Una ventana de 360 × 330 con un campo enfocado aproxima el espacio reducido. No reproduce un teclado virtual físico. WCAG 2.2 AA sigue siendo objetivo de diseño.

La comprobación visual de las capturas de Chromium confirmó un solo contador de fracciones y que los rótulos del eje se separan a 320 px. En esa anchura, Escape devuelve el foco al botón que abrió el diálogo. Las vistas largas necesitan desplazamiento vertical. Las pruebas verifican que se puede llegar a los controles y al pie. Las siguientes evidencias son locales y están excluidas de Git.

- [Diagnóstico, perfil, acompañamiento, resta, fracciones y reloj](../test-results/fase-08/movil.png) y [fracción corregida en tamaño original](../test-results/fase-05/complementarias/01-fracciones-movil.png).
- [Geometría, estadística, Inicio horizontal y división](../test-results/fase-08/instrumentos.png).
- [Diálogo a 320 px](../test-results/fase-08/dialogo-320.png) y [eje con texto ampliado](../test-results/fase-08/eje-320.png).

Antes de publicar, con un perfil de prueba y sin borrar datos reales:

1. En un teléfono, usar el teclado virtual, girar la pantalla y comprobar que el botón «Comprobar», el campo activo y la barra inferior queden accesibles.
2. En un lector de pantalla, revisar diálogo, pistas, corrección, recta, tabla y gráfica. Confirmar que se anuncie el cambio de selección y se recupere el foco.
3. Ampliar el navegador al 200 %, navegar con Tab y Mayús+Tab y revisar contraste, figuras, operaciones y texto largo.
4. En el navegador doméstico habitual, cerrar y reabrir una evaluación, descargar el respaldo y restaurarlo en un perfil de navegador separado. Verificar historial, preferencias y saldo.
