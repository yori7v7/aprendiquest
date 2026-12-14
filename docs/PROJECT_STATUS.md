# Estado de AprendiQuest

Fase 05 completada técnicamente el 14 de diciembre de 2026, con observaciones de validación manual. Fase 04 aprobada y preservada en `7b94b00`, con `64bc218`, `d686222`, `eafe3eb` y `174e82e` como puntos anteriores.

## Base y alcance

12 mundos con ruta de aprendizaje, 29 unidades, 159 lecciones y 179 actividades. Cotejadas las pp. 48–51 de la SEP para ampliar la [matriz curricular](CURRICULUM.md). Se mantienen IndexedDB v2, respaldo v1, identificación de actividades, límites de recompensas y créditos. JavaScript de fase 04: 477,873 bytes. JavaScript de entrada de fase 05: 521,185 bytes. El catálogo, persistencia y rutas se comparten al inicio. Práctica, biblioteca, perfil y logros se cargan bajo demanda.

| Bloque               | Resultado implementado y comprobado                                                                                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A · Fracciones       | 16 lecciones. Modelos de áreas iguales, recta, selección, unidad y equivalencia exacta. Huella compartida para escrituras equivalentes en la misma lección.                                |
| B · Decimales        | 13 lecciones. Operaciones, centésimos, recta y tienda simulada con pago y cambio en centavos enteros.                                                                                      |
| C · Geometría        | 16 lecciones. Clasificación inclusiva, construcción, diagonales, prismas y redes. Se comprobó el espacio de 216 hexominós fijos.                                                           |
| D · Medidas          | 14 lecciones. Magnitudes de tercero como apoyo, frontera, área y retícula que responde a base y altura.                                                                                    |
| E · Tiempo           | 12 lecciones. Equivalencias, manecillas proporcionales, cambio de día y calendario gregoriano.                                                                                             |
| F · Datos            | 10 lecciones. Tablas, escalas que parten en cero, construcción de barras y empates. Se alinearon las marcas del eje con las barras después de revisar la captura.                          |
| G · Misiones y ayuda | 10 misiones con cinco etapas y una decisión final propia. Biblioteca contextual; se verificó el bloqueo de ayuda por ruta directa durante evaluación y la reanudación de una misión local. |
| H · Auditoría        | Cierre verificado. Se conservan ambas corridas completas y la repetición dirigida aprobada sobre la compilación final.                                                                     |

Los casos matemáticos principales son 91,000 nuevos sobre semillas (200 por nivel y lección) y 78,000 anteriores. Los hexominós se registran aparte. Las capturas reales se guardan en `test-results/fase-05/complementarias/` y la galería se abre desde `test-results/fase-05/index.html`. Los controles y la distribución se revisaron visualmente. El crédito de autor conserva la forma «Creado por Diego Yorel Castelán Silva».

## Verificación de cierre

| Suite                 | Aprobadas | Fallidas pendientes | Omitidas |
| --------------------- | --------: | ------------------: | -------: |
| Vitest                |       242 |                   0 |        0 |
| Playwright · Chromium |        56 |                   0 |        0 |
| Playwright · Firefox  |        56 |                   0 |        0 |
| Playwright · WebKit   |        56 |                   0 |        0 |

Las cifras de Playwright consolidan los resultados por caso. La corrida amplia de cierre dejó 162 aprobadas y seis fallidas. La repetición dirigida en la compilación final aprobó las seis y nueve comprobaciones relacionadas. Se conservan los resultados de ambas en `test-results/fase-05-cierre/` y `test-results/fase-05-resolucion/`. Se preservó la cobertura de fase 04. Se corrigieron el acceso a la biblioteca desde Práctica en las pruebas, los selectores ambiguos de capturas, la ventana de tiempo para visitar los doce mundos y el aviso obsoleto en mundos con lecciones nuevas. En la app se corrigieron el descarte de etapas repetidas, la variedad de la recta decimal, el modelo de ejemplo que se aplicaba fuera de aritmética, la escala de barras y la distribución del plegado.

Pasaron `npm.cmd run format:check`, `npm.cmd run lint`, `npm.cmd run test` y `npm.cmd run build`, que incluye tipos. Se comprobó HTTP 200 bajo `/aprendiquest/`. El paquete JavaScript de entrada pasó de 477,873 a 521,185 bytes (171.40 kB gzip). El total de JavaScript, contando carga diferida, quedó en 569,658 bytes y el CSS en 40,280 bytes. Vite conserva su aviso de paquete superior a 500 kB. No se añadieron dependencias.

Se inspeccionaron diez capturas de Playwright en 390 × 844 y 1440 × 900. La comprobación automatizada de instrumentos incluyó 320 px y orientación horizontal. Se verificaron respaldos mixtos, bloqueo de ayuda durante evaluación y reanudación de la misión final con 5 de 5 aciertos y un único abono de 70 XP, 5 monedas y 3 estrellas.

## Límites y siguiente paso

Quedan pendientes revisión docente, evaluación oral en distintas lenguas, trabajo con instrumentos físicos y pruebas manuales en lectores de pantalla y equipos físicos. La vista de prismas usa esquemas SVG. El proyecto permanece en `main`, con la fase 05 sin commit y repositorio local. Para revisar, ejecutar `npm.cmd run dev` y abrir `http://127.0.0.1:5173/aprendiquest/`. Siguiente fase tras autorización: diagnóstico, adaptación, dominio y repaso.
