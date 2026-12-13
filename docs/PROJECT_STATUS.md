# Estado de AprendiQuest

Actualizado el 13 de diciembre de 2026 (México). Los puntos de recuperación locales son `174e82e` para fase 00, `eafe3eb` para fase 01 y `d686222` para fase 02. Fase 03 terminada y lista para revisión. Dictamen conforme con observaciones de accesibilidad manual.

## Entrega

- Perfiles locales con apodo, avatar, selección, edición, preferencias y eliminación confirmada. La práctica de invitados se mantiene temporal.
- IndexedDB v2 mediante Dexie 4.4.7. Las preguntas congeladas conservan `bigint`, semilla, versión, respuestas y pistas. Las sesiones guardadas se pueden continuar o abandonar. El progreso se consulta por actividad y objetivo.
- El registro de recompensas se confirma en la misma transacción que el intento o la compra. Hay siete niveles, nueve logros, ocho accesorios, inventario, accesorio equipado, días de práctica y saldo calculado desde el historial.
- Respaldo JSON v1 para un perfil. La importación verifica integridad estructural, reconstruye saldos y exige confirmación y revisión vigente para reemplazar. [Esquema y reglas](LOCAL_PROGRESS.md)

## Verificación

La fase 02 cerró con 142 pruebas y 10,000 casos matemáticos. La fase 03 conserva esa cobertura y añade pruebas de dominio, IndexedDB simulado y navegador. Los ajustes tras retomar el trabajo incluyen protección frente a comandos anteriores a una restauración, validación de sesiones locales, corrección del control de avatar y confirmación de cada cambio de ejercicio antes de que la prueba continúe. Las preferencias muestran el cambio mientras se confirma la escritura.

Pasaron las 54 pruebas unitarias y de integración, los 10,000 casos matemáticos, Prettier, ESLint, TypeScript y la compilación. La corrida dirigida de cinco casos por motor aprobó 15 de 15. En una comprobación independiente se cerró por completo Chromium y se volvió a abrir su directorio temporal. La evaluación reanudó la misma pregunta y conservó el envío anterior. La auditoría de dependencias de ejecución reportó cero vulnerabilidades.

| Suite    | Aprobadas | Fallidas | Omitidas |
| -------- | --------: | -------: | -------: |
| Vitest   |        54 |        0 |        0 |
| Chromium |        40 |        0 |        0 |
| Firefox  |        40 |        0 |        0 |
| WebKit   |        40 |        0 |        0 |

La corrida de cierre ejecutó `npm.cmd run test:e2e -- --output test-results/fase-03-verificacion --reporter=dot`. Se inspeccionaron ocho capturas reales de fases de uso en 390 × 844, 768 × 1024 y 1280 × 900. La galería está en `test-results/fase-03/index.html`. Se compactó la incorporación móvil para mantener visibles los avatares y el botón de creación. El crédito conserva la forma «Creado por Diego Yorel Castelán Silva».

## Límites y continuación

Sin sincronización remota ni garantía de recuperación si el navegador borra el almacenamiento. Exportar un respaldo permite recuperar un perfil compatible. La autenticidad frente a modificaciones deliberadas del navegador queda fuera de la arquitectura estática. Pendientes pruebas manuales con lectores de pantalla y equipos físicos. La fase 03 queda sin commit de cierre. Tras revisión y autorización, continuar con fase 04, dedicada a números y aritmética.

Para revisar localmente, ejecuta `npm.cmd run dev` y abre [Perfil](http://127.0.0.1:5173/aprendiquest/#/perfil).
