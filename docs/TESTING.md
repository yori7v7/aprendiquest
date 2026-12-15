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
- Las capturas históricas se conservan en `test-results/fase-03/`. Al repetir la suite actual, las nuevas capturas quedan en `test-results/fase-04/`, sin reemplazar las de fase 03. Todas quedan fuera de Git.

## Números y aritmética

- Se mantienen los 54 casos Vitest previos, los 40 recorridos Playwright por motor y los 10,000 casos matemáticos de pilotos. Las aserciones de disponibilidad se actualizaron de doce mundos en preparación a cinco con lecciones y siete en preparación. Las demás comprobaciones conservan su cobertura.
- Una prueba de propiedades por cada una de las 68 lecciones recorre 200 semillas por dificultad, para **68,000 casos nuevos** con oráculos de naturales, aritmética aditiva, multiplicación y división. Se añaden verificaciones de límites, emparejamiento, procedimientos y distribución de opciones. Los 50 recorridos de prueba de las diez tablas comprueban 500 preguntas configuradas; las muestras de sesiones y casos límite no se suman al conteo principal.
- Se comprueba la recuperación de un respaldo v1 mixto con un piloto previo y una actividad nueva, la identidad de factores conmutados y el cupo compartido entre las tablas. En navegador se verifica la reanudación de una evaluación con el intento anterior registrado y el total exacto de recompensas.
- Ejecutar `npm.cmd run test:e2e -- --output test-results/fase-04-verificacion --reporter=dot` con un build reciente. Se incluyen las 68 rutas en los cinco mundos, procedimientos escritos, ejemplos, teclado, tacto a 320 px, contraste con Axe, movimiento reducido, recursos locales y la matriz responsive existente. Las capturas representativas están en `test-results/fase-04/aritmetica/` y pueden abrirse desde `test-results/fase-04/index.html`. La evidencia de los recorridos anteriores queda bajo `interfaz/`, `pilotos/` y `perfiles/`.

## Cobertura al crecer

1. Por actividad, miles de semillas con oráculo independiente, límites, reproducibilidad y reducción a caso mínimo. Verificar fracciones equivalentes, centavos, precisión y para divisor positivo la identidad dividendo = divisor × cociente + residuo con residuo entre cero y divisor excluido. Detectar ambigüedad, opciones equivalentes y sesgo de posición.
2. Probar dominio sin pistas, diagnósticos, repaso con reloj controlado y recompensas idempotentes ante doble envío. Integrar perfiles, aislamiento, recargas, transacciones, migración, importación corrupta y eliminación.
3. Ampliar rutas y alternativas accesibles, pruebas manuales con tecnologías de asistencia y dispositivos. En auditoría, comprobar rendimiento, accesibilidad y recuperación local. En fase 09 validar HTTPS, base, GitHub Pages y enlaces profundos.

Registrar siempre resultados por estado y bloqueos concretos en [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Matemáticas complementarias

- `src/catalog/lessons/complement.test.ts` comprueba 200 semillas por dificultad y lección. Son 91,000 casos nuevos, además de los 78,000 anteriores. Las pruebas de redes verifican también el espacio exhaustivo de 216 hexominós fijos, que corresponde a 35 formas libres y 11 redes de cubo libres. La cifra principal excluye esas enumeraciones, las pruebas de frontera y comprobaciones adicionales de reanudación.
- Los oráculos contrastan operaciones racionales, centavos, conversiones, geometría, áreas, calendarios, manecillas, escalas honestas y moda con empates. Los límites de formato y deduplicación se verifican aparte. Los respaldos mixtos reproducen estructuras nuevas y antiguas sobre el esquema existente.
- `npm.cmd run test:e2e -- --output test-results/fase-05-cierre --reporter=dot` ejecuta la suite de navegador. La repetición dirigida de acceso, geometría, datos y navegación se guardó en `test-results/fase-05-resolucion/`. Consulte el [estado](PROJECT_STATUS.md#verificación-de-cierre) para el resultado consolidado. `e2e/complement.spec.ts` cubre los doce mundos y elevación de disponibilidad, 91 rutas nuevas, carrito, redes, figuras, superficies, reloj, gráficas, ayuda directa durante evaluación, reanudación de misión, resultados y tacto. Se conservaron los otros recorridos y sus aserciones excepto por las adaptaciones necesarias de disponibilidad. Las pruebas usan perfiles ficticios.
- Las capturas de entrega quedan en `test-results/fase-05/complementarias/`. La galería local `test-results/fase-05/index.html` abre las imágenes reales en su tamaño de captura. Las capturas de regresión se guardan por separado y las fases anteriores conservan su evidencia.

## Aprendizaje adaptativo

La regresión unificada de fase 05 se ejecutó sobre el árbol del punto `ec05f77`: 242 pruebas Vitest y 168 Playwright sobre una sola compilación, sin reintentos. `test-results/fase-05-regresion-unificada/` conserva el registro.

`src/domain/adaptive/adaptive.test.ts` prueba grafo, formación de evidencias, diagnóstico, dificultad, dominio, calendario, recomendaciones y 128 historiales sintéticos. `src/infra/progress.test.ts` comprueba la transacción de diagnóstico entre conexiones, el aislamiento de perfiles, la restauración y compatibilidad de v1/v2 y la protección contra comandos obsoletos. `e2e/adaptive.spec.ts` practica el recorrido desde los mismos controles del estudiante, con perfiles ficticios de prueba. La suite completa conserva los 169,000 casos matemáticos y usa Chromium, Firefox y WebKit. Resultados y capturas se enlazan desde [estado](PROJECT_STATUS.md).

La corrida final `npm.cmd run test:e2e -- --output test-results/fase-06-cierre --reporter=dot` aprobó 177 casos sobre una compilación. Vitest aprobó 254. La galería local se abre desde `test-results/fase-06/index.html`. Consulte el [registro de cierre](PROJECT_STATUS.md#verificación-de-cierre) para las medidas y limitaciones.

## Fase 07 · Acompañamiento

`src/domain/adaptive/companion.test.ts` comprueba perfiles sin historia, precisión con evidencias equivalentes, categorías de acierto, cobertura, sesiones y lectura sin mutación. `e2e/companion.spec.ts` importa respaldos v1 y v2 de perfiles ficticios, verifica los totales, el filtro de mundo, las recomendaciones, el acceso mediante teclado y la reserva de evaluaciones activas. Verifica que los respaldos exportados antes y después de consultar coincidan y que otro perfil conserve cifras independientes. Incluye axe, 320 px y dos capturas reales en Chromium. Los resultados completos se publican en el [registro de estado](PROJECT_STATUS.md).

## Fase 08 · Auditoría

La [auditoría final](FINAL_AUDIT.md) distingue la corrida de diagnóstico de la regresión de cierre. Para reproducirla desde PowerShell, deja libre el puerto 4173 y ejecuta en orden, sin cambios de código entre comandos.

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd run build
npm.cmd test
npm.cmd audit
npm.cmd run test:e2e -- --output test-results/fase-08-cierre --reporter=list
```

El build incluye `tsc --noEmit`. Los tres proyectos Playwright usan ese mismo `dist/`. Guarda registros anteriores con nombres distintos antes de reutilizar la ruta de salida. Para investigar la prueba de concurrencia usa `--project=webkit --grep "dos pestañas" --trace=on` con otro directorio. Revisa la secuencia de la traza y las aserciones de IndexedDB antes de concluir que una espera agotada implica un defecto del saldo.

Se conserva la cobertura de fase 07 y se agregan cuatro casos Vitest y dos recorridos por navegador. Se reforzaron pruebas existentes sin contarlas dos veces. El acceso desde recomendaciones espera una actividad utilizable antes de volver al panel. Las comprobaciones de gráficos incluyen lectura de escala, teclado, axe, ausencia de superposición a 118 % y foco en una ventana reducida. Los registros de navegador son sintéticos y quedan fuera de Git.
