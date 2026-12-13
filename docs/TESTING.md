# Verificación

En la raíz con PowerShell, tras instalar con `npm.cmd ci`, preparar los [navegadores locales de Playwright](https://playwright.dev/docs/browsers) una vez por versión.

```powershell
.\node_modules\.bin\playwright.cmd install chromium firefox webkit
npm.cmd run format:check
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e
```

`npm.cmd run format` aplica Prettier. El build repite tipos y regenera `dist/`. E2E necesita una compilación reciente y el puerto 4173 libre. Inicia y detiene su propio servidor de vista previa bajo `/aprendiquest/`.

## Cobertura actual

- Vitest mantiene la cobertura de fases previas. Añade exactitud de racionales, centavos, cociente y residuo, formatos, transiciones y eventos repetidos o antiguos. Diez pruebas de propiedades ejecutan 1,000 semillas por piloto, con comprobación independiente de operandos, respuestas, enunciados y explicación. Otra prueba verifica 50 configuraciones de sesión y reproduce 500 claves de ejercicio.
- Playwright conserva 27 casos por motor para recursos locales, teclado, diálogo, rutas, recargas, historial, disponibilidad y créditos. Práctica ahora expone su catálogo. El nombre del autor se verifica en Información y en el pie de página.
- Ocho casos nuevos por motor comprueban las seis modalidades, reintentos, pulsaciones duplicadas, eventos de ejercicios anteriores, evaluación independiente, foco, recarga y tacto a 320 px.
- Axe cubre diez combinaciones de vista y ruta, más el diálogo abierto, con etiquetas A y AA hasta WCAG 2.2. La matriz responsive conserva los once anchos de fase 00 y agrega 844 × 390 horizontal. Verifica desbordamiento, separación de texto e ilustración, tamaño táctil, acceso al final de la lista y del contenido y movimiento reducido.
- Capturas de la interfaz general en Chromium en `test-results/fase-03/interfaz/<ancho>x<alto>/<vista>.png`. En móvil y tableta muestran la ventana y la barra inferior. En escritorio se captura la página completa. Usar `--output test-results/fase-02-verificacion` mantiene las evidencias históricas fuera de la carpeta que Playwright reemplaza. Quedan pendientes lectores de pantalla y pruebas en equipos físicos.

Las evidencias de los pilotos se guardan en `test-results/fase-02/`. Incluyen ejercicio, pista, error, acierto, resumen, selección visual con tacto y evaluación independiente. El índice local de la entrega está en `test-results/fase-02/index.html`. Los PNG quedan fuera del control de versiones.

## Persistencia y gamificación

- Ejecutar `npm.cmd run test:e2e -- --output test-results/fase-03-verificacion --reporter=dot` para conservar las evidencias anteriores. El perfil invitado mantiene el comportamiento temporal y los cinco casos adicionales por motor usan IndexedDB real. Cubren perfiles, ajustes, restauración, versión de esquema, intentos tras recargar y operaciones desde dos pestañas.
- Las pruebas con fake-indexeddb usan conexiones independientes y fuerzan la reversión de una transacción tras escribir. También verifican migración de v1 a v2, identidad de restauración, rechazo de saldos o historiales manipulados, montos exactos y límites de recompensas. Los 10,000 casos matemáticos se mantienen.
- Las ocho capturas específicas se guardan en `test-results/fase-03/`. La regresión visual de los pilotos se guarda en `test-results/fase-03/ejercicios/`. Todas quedan fuera de Git.

## Cobertura al crecer

1. Por actividad, miles de semillas con oráculo independiente, límites, reproducibilidad y reducción a caso mínimo. Verificar fracciones equivalentes, centavos, precisión y para divisor positivo la identidad dividendo = divisor × cociente + residuo con residuo entre cero y divisor excluido. Detectar ambigüedad, opciones equivalentes y sesgo de posición.
2. Probar dominio sin pistas, diagnósticos, repaso con reloj controlado y recompensas idempotentes ante doble envío. Integrar perfiles, aislamiento, recargas, transacciones, migración, importación corrupta y eliminación.
3. Ampliar rutas y alternativas accesibles, pruebas manuales con tecnologías de asistencia y dispositivos. Para PWA probar instalación, sesión interrumpida, actualización y arranque offline. En publicación validar HTTPS, base y recarga profunda.

Registrar siempre resultados por estado y bloqueos concretos en [PROJECT_STATUS.md](PROJECT_STATUS.md).
